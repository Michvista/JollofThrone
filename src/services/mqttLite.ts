/**
 * Tiny MQTT 3.1.1 client over WebSocket (QoS 0 publish/subscribe only).
 * No dependencies: runs on web (Android Chrome, iOS Safari) and React Native,
 * which both provide a global WebSocket. Used to relay Live Match messages
 * between two phones through a public broker.
 */
type WSLike = {
  binaryType: string;
  send(data: ArrayBuffer | Uint8Array): void;
  close(): void;
  onopen: ((e?: any) => void) | null;
  onmessage: ((e: { data: any }) => void) | null;
  onclose: ((e?: any) => void) | null;
  onerror: ((e?: any) => void) | null;
};
type WSCtor = new (url: string, protocols?: string | string[], opts?: any) => WSLike;

const enc = (s: string) => {
  const out: number[] = [];
  for (const ch of unescape(encodeURIComponent(s))) out.push(ch.charCodeAt(0));
  return out;
};
const dec = (b: Uint8Array) => {
  let s = '';
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  try {
    return decodeURIComponent(escape(s));
  } catch {
    return s;
  }
};
const str = (s: string) => {
  const b = enc(s);
  return [b.length >> 8, b.length & 255, ...b];
};
const remLen = (n: number) => {
  const out: number[] = [];
  do {
    let d = n % 128;
    n = Math.floor(n / 128);
    if (n > 0) d |= 128;
    out.push(d);
  } while (n > 0);
  return out;
};
const packet = (type: number, body: number[]) => new Uint8Array([type, ...remLen(body.length), ...body]);

export interface MqttOptions {
  url: string;
  username?: string;
  password?: string;
  clientId?: string;
  keepalive?: number; // seconds
  WebSocketImpl?: WSCtor; // for tests (node)
  wsOptions?: any;
}

export class MqttLite {
  private ws: WSLike | null = null;
  private buf = new Uint8Array(0);
  private pid = 1;
  private ping: ReturnType<typeof setInterval> | null = null;
  private handlers = new Set<(topic: string, payload: string) => void>();
  onClose: (() => void) | null = null;
  connected = false;

  constructor(private o: MqttOptions) {}

  connect(timeoutMs = 6000): Promise<void> {
    return new Promise((resolve, reject) => {
      const WS: WSCtor = this.o.WebSocketImpl ?? (globalThis as any).WebSocket;
      if (!WS) return reject(new Error('no websocket'));
      let done = false;
      const fail = (e: any) => {
        if (done) return;
        done = true;
        this.close();
        reject(e instanceof Error ? e : new Error('connect failed'));
      };
      const timer = setTimeout(() => fail(new Error('timeout')), timeoutMs);
      try {
        this.ws = this.o.wsOptions ? new WS(this.o.url, ['mqtt'], this.o.wsOptions) : new WS(this.o.url, ['mqtt']);
      } catch (e) {
        clearTimeout(timer);
        return fail(e);
      }
      const ws = this.ws;
      ws.binaryType = 'arraybuffer';
      ws.onopen = () => {
        const flags = 0x02 | (this.o.username ? 0x80 : 0) | (this.o.password ? 0x40 : 0);
        const keep = this.o.keepalive ?? 30;
        const id = this.o.clientId ?? 'jt-' + Math.random().toString(36).slice(2, 12);
        const body = [...str('MQTT'), 4, flags, keep >> 8, keep & 255, ...str(id)];
        if (this.o.username) body.push(...str(this.o.username));
        if (this.o.password) body.push(...str(this.o.password));
        ws.send(packet(0x10, body));
      };
      ws.onmessage = (e) => {
        const chunk = new Uint8Array(e.data instanceof ArrayBuffer ? e.data : (e.data as Uint8Array));
        const merged = new Uint8Array(this.buf.length + chunk.length);
        merged.set(this.buf);
        merged.set(chunk, this.buf.length);
        this.buf = merged;
        this.drain((type, body) => {
          if (type === 0x20) {
            // CONNACK
            clearTimeout(timer);
            if (body[1] !== 0) return fail(new Error('refused ' + body[1]));
            this.connected = true;
            done = true;
            const keep = (this.o.keepalive ?? 30) * 1000 * 0.8;
            this.ping = setInterval(() => this.raw(new Uint8Array([0xc0, 0])), keep);
            resolve();
          } else if ((type & 0xf0) === 0x30) {
            // PUBLISH (QoS 0)
            const tl = (body[0] << 8) | body[1];
            const topic = dec(body.slice(2, 2 + tl));
            const qos = (type >> 1) & 3;
            const start = 2 + tl + (qos > 0 ? 2 : 0);
            const payload = dec(body.slice(start));
            this.handlers.forEach((h) => h(topic, payload));
          }
        });
      };
      ws.onerror = (e) => fail(e);
      ws.onclose = () => {
        const was = this.connected;
        this.connected = false;
        if (this.ping) clearInterval(this.ping);
        if (!done) fail(new Error('closed'));
        else if (was) this.onClose?.();
      };
    });
  }

  private drain(onPacket: (type: number, body: Uint8Array) => void) {
    for (;;) {
      if (this.buf.length < 2) return;
      let mult = 1;
      let len = 0;
      let i = 1;
      let byte: number;
      do {
        if (i >= this.buf.length) return;
        byte = this.buf[i++];
        len += (byte & 127) * mult;
        mult *= 128;
      } while (byte & 128);
      if (this.buf.length < i + len) return;
      const type = this.buf[0];
      const body = this.buf.slice(i, i + len);
      this.buf = this.buf.slice(i + len);
      onPacket(type, body);
    }
  }

  private raw(p: Uint8Array) {
    try {
      this.ws?.send(p);
    } catch {
      /* ignore */
    }
  }

  subscribe(topic: string) {
    const id = this.pid++ & 0xffff || 1;
    this.raw(packet(0x82, [id >> 8, id & 255, ...str(topic), 0]));
  }

  publish(topic: string, payload: string) {
    this.raw(packet(0x30, [...str(topic), ...enc(payload)]));
  }

  onMessage(h: (topic: string, payload: string) => void) {
    this.handlers.add(h);
    return () => this.handlers.delete(h);
  }

  /** Tests: drop the socket like a lost network would (fires onClose). */
  simulateDrop() {
    try {
      this.ws?.close();
    } catch {
      /* ignore */
    }
  }

  close() {
    if (this.ping) clearInterval(this.ping);
    this.connected = false;
    try {
      this.raw(new Uint8Array([0xe0, 0]));
      this.ws?.close();
    } catch {
      /* ignore */
    }
    this.ws = null;
  }
}
