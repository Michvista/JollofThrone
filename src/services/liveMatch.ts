/**
 * Live Match: two phones race the same seeded round in real time.
 *
 * Transport: public MQTT brokers over secure WebSocket (no account, no server
 * of our own). Each phone connects to ALL brokers it can reach and sends every
 * message through each (duplicates are dropped), so one blocked or flaky broker
 * never breaks a match. Connections that drop (iOS cuts them when you switch to
 * WhatsApp to send the invite) reconnect automatically.
 *
 * The session is a module-level singleton so the connection survives moving
 * from the lobby to the game screen and back for rematches.
 */
import { MqttLite } from './mqttLite';
import { getDeviceId } from '../utils/deviceId';
import { randomDuel, Duel } from '../data/versus';

export const BROKERS = [
  // port 443: the friendliest to strict mobile / office networks
  { url: 'wss://public.cloud.shiftr.io', username: 'public', password: 'public' },
  { url: 'wss://broker.emqx.io:8084/mqtt' },
  { url: 'wss://broker.hivemq.com:8884/mqtt' },
];
const BROKER_TAGS = ['A', 'B', 'C'];
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O, 1/I/L
const TOPIC = (code: string) => `jollofthrone/live/v1/${code}`;

export type Role = 'host' | 'guest';
export interface PlayerInfo {
  id: string;
  name: string;
}
export interface OppState {
  fill: number;
  score: number;
  combo: number;
  rush: boolean;
  status: 'waiting' | 'playing' | 'done';
}
export interface RoundResult {
  score: number;
  fill: number;
  /** seconds taken to fill the pot (only when fill reached 100) */
  finishSecs: number | null;
}
export interface LiveRound extends Duel {
  round: number;
}

export interface LiveSnapshot {
  status: 'idle' | 'connecting' | 'waiting' | 'paired' | 'in-round' | 'error';
  error?: string;
  /** no broker connected right now; reconnecting in the background */
  reconnecting?: boolean;
  code?: string;
  role?: Role;
  me?: PlayerInfo;
  opponent?: PlayerInfo;
  opponentOnline: boolean;
  lastSeen: number;
  round?: LiveRound;
  opp: OppState;
  oppResult?: RoundResult & { round: number };
  oppReady: number; // round number the opponent is ready for
  series: { me: number; opp: number };
}

const blankOpp = (): OppState => ({ fill: 0, score: 0, combo: 0, rush: false, status: 'waiting' });

let clients: (MqttLite | null)[] = [];
let active = false; // a room is open
const seen: string[] = []; // recent message ids (dedupe across brokers)
const reconnectTimers: (ReturnType<typeof setTimeout> | null)[] = [];
let snap: LiveSnapshot = { status: 'idle', opponentOnline: false, lastSeen: 0, opp: blankOpp(), oppReady: 0, series: { me: 0, opp: 0 } };
const listeners = new Set<(s: LiveSnapshot) => void>();
let helloTimer: ReturnType<typeof setInterval> | null = null;
let watchTimer: ReturnType<typeof setInterval> | null = null;

const set = (patch: Partial<LiveSnapshot>) => {
  snap = { ...snap, ...patch };
  listeners.forEach((l) => l(snap));
};

export const getLive = () => snap;
export const subscribeLive = (fn: (s: LiveSnapshot) => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

const uid = () => Math.random().toString(36).slice(2, 10);
const send = (msg: object, repeat = 1) => {
  if (!snap.code || !snap.me) return;
  for (let i = 0; i < repeat; i++) {
    const body = JSON.stringify({ ...msg, id: snap.me.id, n: snap.me.name, u: uid() });
    setTimeout(() => clients.forEach((c) => c?.connected && c.publish(TOPIC(snap.code!), body)), i * 350);
  }
};

export const makeCode = (brokerIndex: number) => {
  let c = '';
  for (let i = 0; i < 4; i++) c += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return c + BROKER_TAGS[brokerIndex];
};

export const normalizeCode = (raw: string) => raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
export const isValidCode = (c: string) => c.length === 5 && /^[A-Z0-9]{5}$/.test(c);

const onMessage = (_topic: string, payload: string) => {
  let m: any;
  try {
    m = JSON.parse(payload);
  } catch {
    return;
  }
  if (!m || !snap.me || m.id === snap.me.id) return; // ignore our own echoes
  if (m.u) {
    if (seen.includes(m.u)) return; // same message via another broker
    seen.push(m.u);
    if (seen.length > 300) seen.splice(0, 100);
  }
  // a room is for two: the first other device we hear from is the opponent
  if (snap.opponent && m.id !== snap.opponent.id) return;
  const opponent = { id: String(m.id), name: String(m.n || 'Friend').slice(0, 16) };
  const now = Date.now();
  const base: Partial<LiveSnapshot> = { opponent, opponentOnline: true, lastSeen: now };
  switch (m.k) {
    case 'hello':
      set({ ...base, status: snap.status === 'waiting' ? 'paired' : snap.status });
      if (m.reply !== false) send({ k: 'hello', reply: false }); // let them know we're here too
      break;
    case 'start':
      if (snap.role === 'guest' && (!snap.round || m.round > snap.round.round)) {
        set({ ...base, status: 'in-round', round: { cid: m.cid, d: m.d, seed: m.seed, round: m.round }, opp: blankOpp(), oppResult: undefined });
      } else set(base);
      break;
    case 'state':
      if (snap.round && m.round === snap.round.round)
        set({ ...base, opp: { fill: m.fill, score: m.score, combo: m.combo, rush: !!m.rush, status: m.status } });
      else set(base);
      break;
    case 'done':
      if (snap.round && m.round === snap.round.round && !snap.oppResult)
        set({
          ...base,
          opp: { ...snap.opp, fill: m.fill, score: m.score, status: 'done' },
          oppResult: { round: m.round, score: m.score, fill: m.fill, finishSecs: m.finishSecs ?? null },
        });
      else set(base);
      break;
    case 'ready':
      set({ ...base, oppReady: Math.max(snap.oppReady, Number(m.round) || 0) });
      break;
    case 'bye':
      set({ ...base, opponentOnline: false, lastSeen: 0 });
      break;
    default:
      set(base);
  }
};

// test hook (web only): simulate iOS dropping the connections when the app is backgrounded
if (typeof window !== 'undefined') (window as any).__jtLiveDrop = () => clients.forEach((c) => c?.simulateDrop());

const startPresence = () => {
  if (helloTimer) clearInterval(helloTimer);
  if (watchTimer) clearInterval(watchTimer);
  send({ k: 'hello' });
  helloTimer = setInterval(() => send({ k: 'hello', reply: false }), 2500);
  watchTimer = setInterval(() => {
    if (snap.opponentOnline && Date.now() - snap.lastSeen > 9000) set({ opponentOnline: false });
  }, 1000);
};

const connectTo = async (brokerIndex: number, timeoutMs = 9000) => {
  const b = BROKERS[brokerIndex];
  const c = new MqttLite({ url: b.url, username: b.username, password: b.password, keepalive: 20 });
  await c.connect(timeoutMs);
  return c;
};

const connectedCount = () => clients.filter((c) => c?.connected).length;
const updateLink = () => {
  if (!active) return;
  const n = connectedCount();
  if (n === 0 && !snap.reconnecting) set({ reconnecting: true });
  if (n > 0 && snap.reconnecting) {
    set({ reconnecting: false });
    send({ k: 'hello' }); // we're back: tell the other phone straight away
  }
};

/** (Re)connect one broker for the open room; keeps retrying with backoff while the room is open. */
const attach = async (i: number, attempt = 0): Promise<boolean> => {
  if (!active || !snap.code) return false;
  if (reconnectTimers[i]) {
    clearTimeout(reconnectTimers[i]!);
    reconnectTimers[i] = null;
  }
  try {
    const c = await connectTo(i);
    if (!active) {
      c.close();
      return false;
    }
    clients[i]?.close();
    clients[i] = c;
    c.onMessage(onMessage);
    c.onClose = () => {
      clients[i] = null;
      updateLink();
      scheduleReconnect(i, 0);
    };
    c.subscribe(TOPIC(snap.code));
    updateLink();
    return true;
  } catch (e) {
    lastErrors[i] = (e as Error)?.message || 'failed';
    scheduleReconnect(i, attempt + 1);
    return false;
  }
};
const lastErrors: string[] = [];
const scheduleReconnect = (i: number, attempt: number) => {
  if (!active || reconnectTimers[i]) return;
  const delay = Math.min(15000, [1000, 2000, 4000, 8000][attempt] ?? 15000);
  reconnectTimers[i] = setTimeout(() => {
    reconnectTimers[i] = null;
    if (active && !clients[i]?.connected) attach(i, attempt);
  }, delay);
};

/** Connect every broker in parallel; resolves once at least one is up (or all failed). */
const attachAll = () =>
  new Promise<boolean>((resolve) => {
    let pending = BROKERS.length;
    let done = false;
    BROKERS.forEach((_, i) =>
      attach(i).then((ok) => {
        pending--;
        if (ok && !done) {
          done = true;
          resolve(true);
        } else if (pending === 0 && !done) resolve(false);
      })
    );
  });

const failText = () =>
  'Couldn’t reach the live servers. Check your internet and try again. (' +
  BROKERS.map((_, i) => `${BROKER_TAGS[i]}: ${lastErrors[i] || 'no reply'}`).join(', ') +
  ')';

// back in the app (e.g. after sending the invite on WhatsApp): reconnect right away
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || !active) return;
    BROKERS.forEach((_, i) => {
      if (!clients[i]?.connected) attach(i);
    });
    setTimeout(() => send({ k: 'hello' }), 600);
  });
}

const openRoom = async (code: string) => {
  active = true;
  clients = [];
  lastErrors.length = 0;
  set({ code });
  const ok = await attachAll();
  if (!ok) {
    closeAll();
    set({ status: 'error', error: failText() });
    return false;
  }
  set({ status: 'waiting', reconnecting: false });
  setTimeout(startPresence, 300);
  return true;
};

/** Create a room and return the code to share. */
export const hostMatch = async (name: string) => {
  leaveMatch();
  const me = { id: await getDeviceId(), name: name.trim() || 'Player 1' };
  set({ status: 'connecting', me, role: 'host', error: undefined, opponent: undefined, series: { me: 0, opp: 0 }, round: undefined });
  const code = makeCode(0);
  return (await openRoom(code)) ? code : null;
};

/** Join a friend's room by its 5-character code. */
export const joinMatch = async (rawCode: string, name: string) => {
  const code = normalizeCode(rawCode);
  if (!isValidCode(code)) {
    set({ status: 'error', error: 'That code doesn’t look right. It’s 5 characters, like K7Q2A.' });
    return false;
  }
  leaveMatch();
  const me = { id: await getDeviceId(), name: name.trim() || 'Player 2' };
  set({ status: 'connecting', me, role: 'guest', error: undefined, opponent: undefined, series: { me: 0, opp: 0 }, round: undefined });
  return openRoom(code);
};

/** Host only: start the next round (new dish + seed) for both phones. */
export const startRound = (duel: Duel = randomDuel()) => {
  if (snap.role !== 'host') return;
  const round: LiveRound = { ...duel, round: (snap.round?.round ?? 0) + 1 };
  set({ status: 'in-round', round, opp: blankOpp(), oppResult: undefined });
  send({ k: 'start', ...round }, 3);
};

export const sendState = (s: Omit<OppState, 'status'> & { status: OppState['status'] }) => {
  if (!snap.round) return;
  send({ k: 'state', round: snap.round.round, ...s });
};

export const sendDone = (r: RoundResult) => {
  if (!snap.round) return;
  send({ k: 'done', round: snap.round.round, ...r }, 3);
};

export const sendReady = () => {
  if (!snap.round) return;
  send({ k: 'ready', round: snap.round.round + 1 }, 2);
};

/** Who won a round. Pot full first wins; otherwise the fuller pot; then score. */
export const decide = (me: RoundResult, opp: RoundResult): 'win' | 'lose' | 'draw' => {
  const meFull = me.fill >= 100 && me.finishSecs != null;
  const oppFull = opp.fill >= 100 && opp.finishSecs != null;
  if (meFull && oppFull) {
    if (me.finishSecs! !== opp.finishSecs!) return me.finishSecs! < opp.finishSecs! ? 'win' : 'lose';
  } else if (meFull !== oppFull) return meFull ? 'win' : 'lose';
  else if (Math.round(me.fill) !== Math.round(opp.fill)) return me.fill > opp.fill ? 'win' : 'lose';
  if (me.score !== opp.score) return me.score > opp.score ? 'win' : 'lose';
  return 'draw';
};

export const addToSeries = (r: 'win' | 'lose' | 'draw') =>
  set({ series: { me: snap.series.me + (r === 'win' ? 1 : 0), opp: snap.series.opp + (r === 'lose' ? 1 : 0) } });

const closeAll = () => {
  active = false;
  reconnectTimers.forEach((t, i) => {
    if (t) clearTimeout(t);
    reconnectTimers[i] = null;
  });
  const old = clients;
  clients = [];
  setTimeout(() => old.forEach((c) => c?.close()), 300);
};

export const leaveMatch = () => {
  if (active) send({ k: 'bye' });
  closeAll();
  if (helloTimer) clearInterval(helloTimer);
  if (watchTimer) clearInterval(watchTimer);
  helloTimer = watchTimer = null;
  set({ status: 'idle', code: undefined, opponent: undefined, opponentOnline: false, round: undefined, opp: blankOpp(), oppResult: undefined, oppReady: 0, reconnecting: false });
};
