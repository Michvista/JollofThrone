/**
 * Polyfills for older Android browsers / WebViews (Chrome < 97, e.g. older
 * Tecno/Infinix/Itel phones and WhatsApp's in-app browser). The navigation
 * library calls Array.prototype.findLastIndex when changing screens; without it
 * taps silently fail and players get stuck on a blank/black screen.
 * The same code is inlined in public/index.html so it runs before any bundle.
 */
/* eslint-disable no-extend-native */
const def = (obj: any, name: string, fn: any) => {
  if (!obj[name]) Object.defineProperty(obj, name, { value: fn, writable: true, configurable: true });
};
def(Array.prototype, 'findLastIndex', function (this: any[], cb: (v: any, i: number, a: any[]) => boolean, thisArg?: any) {
  for (let i = this.length - 1; i >= 0; i--) if (cb.call(thisArg, this[i], i, this)) return i;
  return -1;
});
def(Array.prototype, 'findLast', function (this: any[], cb: (v: any, i: number, a: any[]) => boolean, thisArg?: any) {
  for (let i = this.length - 1; i >= 0; i--) if (cb.call(thisArg, this[i], i, this)) return this[i];
  return undefined;
});
def(Array.prototype, 'at', function (this: any[], n: number) {
  n = Math.trunc(n) || 0;
  if (n < 0) n += this.length;
  return n < 0 || n >= this.length ? undefined : this[n];
});
def(String.prototype, 'at', function (this: string, n: number) {
  n = Math.trunc(n) || 0;
  if (n < 0) n += this.length;
  return n < 0 || n >= this.length ? undefined : this.charAt(n);
});
def(String.prototype, 'replaceAll', function (this: string, search: any, rep: any) {
  return search instanceof RegExp ? this.replace(search, rep) : this.split(search).join(rep);
});
def(Object, 'hasOwn', (o: object, k: PropertyKey) => Object.prototype.hasOwnProperty.call(o, k));
const g: any = typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : {};
if (!g.structuredClone) g.structuredClone = (v: any) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
export {};
