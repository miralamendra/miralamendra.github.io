/* The copies of a picture that exist on disk, smallest first, so the browser can take the one that fits.
   name-n is 640 wide, name-s about 900, name is the full size. AVIF is used where a copy exists. */
import fs from 'node:fs';
const known = new Map<string, number>();
const width = (u: string) => {
  if (known.has(u)) return known.get(u)!;
  const f = `public${u}`; let w = 0;
  if (fs.existsSync(f)) {
    const b = Buffer.alloc(30), d = fs.openSync(f, 'r'); fs.readSync(d, b, 0, 30, 0); fs.closeSync(d);
    const kind = b.toString('latin1', 12, 16);
    w = kind === 'VP8X' ? b.readUIntLE(24, 3) + 1 : kind === 'VP8L' ? (b.readUInt16LE(21) & 0x3fff) + 1 : b.readUInt16LE(26) & 0x3fff;
  }
  known.set(u, w); return w;
};
const set = (all: [string, number][]) => all.map(([u, w]) => `${u} ${w}w`).join(', ');
export const copies = (src: string) => {
  const all = ['-n', '-s', ''].map((k) => src.replace('.webp', `${k}.webp`)).map((u): [string, number] => [u, width(u)]).filter(([, w]) => w);
  /* A source has one format, so AVIF is offered only when every size has it */
  const avif = all.map(([u, w]): [string, number] => [u.replace('.webp', '.avif'), w]);
  return { webp: all.length > 1 ? set(all) : undefined, avif: avif.length && avif.every(([u]) => fs.existsSync(`public${u}`)) ? set(avif) : undefined };
};
