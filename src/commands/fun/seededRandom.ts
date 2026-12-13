function hash(s: string): number {
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(h, 33) ^ s.charCodeAt(i)) >>> 0;
  }
  return h;
}

function rand(seed: number): number {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
}

export function seededInt(seed: string, min: number, max: number): number {
  return Math.floor(rand(hash(seed)) * (max - min + 1)) + min;
}

export function seededPick<T>(seed: string, arr: readonly T[]): T {
  return arr[seededInt(seed, 0, arr.length - 1)] as T;
}
