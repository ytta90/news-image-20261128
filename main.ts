// news-image-20261128: a front-page newspaper image summing up the world news of
// Saturday 28 November 2026. Node 22, standard library only. The program draws the
// whole image from code (no network, no bundled image) and writes it to
// /output/entry.png (or $MAKEFUN_OUTPUT_DIR/entry.png outside the grader).
// Deterministic: the same bytes on every run.

import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { join } from 'node:path';

const W = 1024;
const H = 1024;

// ---- palette ----
const PAPER: RGB = [246, 241, 227];
const INK: RGB = [20, 20, 20];
const RED: RGB = [155, 27, 27];
const BLUE: RGB = [29, 78, 137];
const GREY: RGB = [90, 86, 76];
const LIGHT: RGB = [232, 224, 205];
const ORANGE: RGB = [214, 110, 30];
const GOLD: RGB = [226, 178, 60];
const SKY: RGB = [176, 205, 226];

type RGB = [number, number, number];

// ---- 5x7 bitmap font ('#' = on, '.' = off) ----
const FONT: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '10101', '01010'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ',': ['00000', '00000', '00000', '00000', '01100', '00100', '01000'],
  ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'],
  ';': ['00000', '01100', '01100', '00000', '01100', '00100', '01000'],
  "'": ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
  '-': ['00000', '00000', '00000', '01110', '00000', '00000', '00000'],
  '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
  ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  '?': ['01110', '10001', '00001', '00110', '00100', '00000', '00100'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '=': ['00000', '00000', '11111', '00000', '11111', '00000', '00000'],
  '$': ['00100', '01111', '10100', '01110', '00101', '11110', '00100'],
  '"': ['01010', '01010', '00000', '00000', '00000', '00000', '00000'],
  '\u2022': ['00000', '00000', '01100', '01100', '01100', '00000', '00000'],
};

// ---- canvas ----
const px = new Uint8Array(W * H * 3);
function setPixel(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
}
function fillRect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let j = Math.max(0, y); j < Math.min(H, y + h); j++)
    for (let i = Math.max(0, x); i < Math.min(W, x + w); i++) setPixel(i, j, c);
}
function hline(x0: number, x1: number, y: number, c: RGB, t = 1): void {
  for (let t2 = 0; t2 < t; t2++) for (let x = x0; x <= x1; x++) setPixel(x, y + t2, c);
}
function vline(x: number, y0: number, y1: number, c: RGB, t = 1): void {
  for (let t2 = 0; t2 < t; t2++) for (let y = y0; y <= y1; y++) setPixel(x + t2, y, c);
}
function rectOutline(x: number, y: number, w: number, h: number, c: RGB, t = 1): void {
  hline(x, x + w - 1, y, c, t);
  hline(x, x + w - 1, y + h - 1, c, t);
  vline(x, y, y + h - 1, c, t);
  vline(x + w - 1, y, y + h - 1, c, t);
}
function line(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy, x = x0, y = y0;
  for (;;) {
    setPixel(x, y, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x += sx; }
    if (e2 <= dx) { err += dx; y += sy; }
  }
}
function fillCircle(cx: number, cy: number, r: number, c: RGB): void {
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++)
      if (x * x + y * y <= r * r) setPixel(cx + x, cy + y, c);
}
function circleOutline(cx: number, cy: number, r: number, c: RGB): void {
  for (let a = 0; a < 360; a += 1) {
    const rad = (a * Math.PI) / 180;
    setPixel(Math.round(cx + r * Math.cos(rad)), Math.round(cy + r * Math.sin(rad)), c);
  }
}
// Filled polygon by scanline fill.
function fillPoly(pts: [number, number][], c: RGB): void {
  let minY = H, maxY = 0;
  for (const [, y] of pts) { minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  for (let y = minY; y <= maxY; y++) {
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const [x0, y0] = pts[i]!;
      const [x1, y1] = pts[(i + 1) % pts.length]!;
      if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) {
        xs.push(Math.round(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0)));
      }
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2)
      for (let x = xs[k]!; x <= xs[k + 1]!; x++) setPixel(x, y, c);
  }
}
// Starburst (explosion) centred at (cx, cy).
function starburst(cx: number, cy: number, rOuter: number, rInner: number, points: number, c: RGB): void {
  const pts: [number, number][] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = (i * Math.PI) / points - Math.PI / 2;
    pts.push([Math.round(cx + r * Math.cos(a)), Math.round(cy + r * Math.sin(a))]);
  }
  fillPoly(pts, c);
}

// ---- text ----
function glyph(ch: string): string[] {
  return FONT[ch.toUpperCase()] ?? FONT['?']!;
}
function textWidth(text: string, s: number): number {
  let w = 0;
  for (const ch of text) w += 6 * s;
  return w - s; // no trailing gap
}
function drawText(x: number, y: number, text: string, s: number, c: RGB): void {
  let cx = x;
  for (const ch of text) {
    const g = glyph(ch);
    for (let r = 0; r < 7; r++)
      for (let col = 0; col < 5; col++)
        if (g[r]![col] === '1') fillRect(cx + col * s, y + r * s, s, s, c);
    cx += 6 * s;
  }
}
function drawTextCentered(cx: number, y: number, text: string, s: number, c: RGB): void {
  drawText(cx - Math.floor(textWidth(text, s) / 2), y, text, s, c);
}
// Greedy word wrap; returns lines that fit maxW.
function wrap(text: string, maxW: number, s: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? cur + ' ' + w : w;
    if (textWidth(next, s) <= maxW) cur = next;
    else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}
function drawPara(x: number, y: number, text: string, maxW: number, s: number, c: RGB, lh: number): number {
  const lines = wrap(text, maxW, s);
  for (let i = 0; i < lines.length; i++) drawText(x, y + i * lh, lines[i]!, s, c);
  return y + lines.length * lh;
}

// ---- PNG encoder (deterministic: no timestamps anywhere) ----
const CRC_TABLE: Uint32Array = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]!) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, 'ascii'), data])), 8 + data.length);
  return out;
}
function encodePNG(): Buffer {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))]);
}

// ---- small globe icon ----
function globe(cx: number, cy: number, r: number, c: RGB): void {
  circleOutline(cx, cy, r, c);
  for (let k = -2; k <= 2; k++) {
    const y = cy + Math.round((k * r) / 3);
    const half = Math.round(Math.sqrt(Math.max(0, r * r - (y - cy) * (y - cy))));
    line(cx - half, y, cx + half, y, c);
  }
  // meridians: vertical ellipses
  for (const rx of [Math.round(r * 0.45), Math.round(r * 0.8)]) {
    for (let a = 0; a < 360; a += 2) {
      const rad = (a * Math.PI) / 180;
      setPixel(Math.round(cx + rx * Math.cos(rad)), Math.round(cy + r * Math.sin(rad)), c);
    }
  }
}

// ---- lead illustration: schoolhouse under a blast ----
function leadArt(x0: number, y0: number, w: number, h: number): void {
  rectOutline(x0, y0, w, h, INK, 2);
  fillRect(x0 + 2, y0 + 2, w - 4, h - 4, SKY);
  const groundY = y0 + h - 52;
  fillRect(x0 + 2, groundY, w - 4, 50, [122, 158, 110]);
  // explosion burst above the roof
  const bx = x0 + Math.floor(w * 0.52), by = y0 + 62;
  starburst(bx, by, 58, 26, 9, GOLD);
  starburst(bx, by, 40, 18, 9, ORANGE);
  fillCircle(bx, by, 14, RED);
  // smoke puffs
  fillCircle(bx - 74, by - 8, 12, GREY);
  fillCircle(bx + 78, by - 14, 10, GREY);
  fillCircle(bx + 58, by + 18, 8, GREY);
  // school building
  const sx = x0 + 58, sw = w - 116, sy = groundY - 96, sh = 96;
  fillRect(sx, sy, sw, sh, [214, 196, 164]);
  rectOutline(sx, sy, sw, sh, INK, 2);
  fillPoly([[sx - 8, sy], [sx + Math.floor(sw / 2), sy - 42], [sx + sw + 8, sy]], RED);
  fillRect(sx + Math.floor(sw / 2) - 16, sy + sh - 44, 32, 44, [90, 60, 40]);
  rectOutline(sx + Math.floor(sw / 2) - 16, sy + sh - 44, 32, 44, INK, 1);
  for (const wx of [sx + 22, sx + sw - 52]) {
    fillRect(wx, sy + 18, 30, 26, [200, 222, 235]);
    rectOutline(wx, sy + 18, 30, 26, INK, 1);
    vline(wx + 15, sy + 18, sy + 44, INK, 1);
  }
  // flag pole with a small flag
  vline(x0 + w - 34, sy - 58, groundY, INK, 2);
  fillPoly([[x0 + w - 34, sy - 58], [x0 + w - 6, sy - 50], [x0 + w - 34, sy - 42]], BLUE);
  drawText(x0 + 10, groundY + 16, 'ASADABAD, KUNAR', 2, [255, 255, 255]);
}

// ---- one secondary story ----
function story(x: number, y: number, w: number, kicker: string, kc: RGB, head1: string, head2: string, body: string): void {
  drawText(x, y, kicker, 2, kc);
  drawText(x, y + 24, head1, 3, INK);
  drawText(x, y + 50, head2, 3, INK);
  drawPara(x, y + 84, body, w, 2, INK, 19);
}

function draw(): void {
  fillRect(0, 0, W, H, PAPER);
  rectOutline(8, 8, W - 16, H - 16, INK, 3);
  rectOutline(16, 16, W - 32, H - 32, INK, 1);

  // masthead
  globe(72, 82, 26, BLUE);
  globe(952, 82, 26, BLUE);
  drawTextCentered(512, 46, 'THE WORLD IN ONE DAY', 5, INK);
  hline(40, 984, 116, INK, 2);
  drawTextCentered(512, 130, 'SATURDAY, 28 NOVEMBER 2026', 2, RED);

  // lead story
  drawText(40, 168, 'AFGHANISTAN - LEAD STORY', 2, RED);
  drawText(40, 198, 'BLAST BESIDE AFGHAN', 4, INK);
  drawText(40, 232, 'SCHOOL KILLS 10', 4, INK);
  drawPara(
    40, 282,
    'Most of the dead were students. About 110 people were wounded when an explosives depot beside a school in Asadabad, Kunar province, blew up on Saturday morning.',
    500, 2, INK, 20,
  );
  leadArt(560, 168, 424, 236);
  hline(40, 984, 424, INK, 2);

  // secondary stories, 2 columns x 3 rows
  const colW = 452;
  const rows = [
    { y: 446, left: { k: 'TAIWAN', h1: 'TAIWAN VOTES UNDER', h2: "CHINA'S GAZE", b: 'Opposition holds Taipei and New Taipei; voters back nuclear power as Chinese warplanes circle the island.' },
      right: { k: 'UKRAINE', h1: 'DRONE WAR HITS', h2: 'RECORD NIGHT', b: 'Russia says it downed 1,246 Ukrainian drones overnight; nine killed. Kyiv offers a Black Sea ceasefire.' } },
    { y: 590, left: { k: 'AUSTRALIA', h1: 'VICTORIA TURNS', h2: 'AFTER 12 YEARS', b: 'Conservatives win a landslide in Victoria\'s state election, ending 12 years of Labor government.' },
      right: { k: 'MYANMAR', h1: 'WEDDING HALL HIT', h2: 'IN AIRSTRIKE', b: 'About 20 people, including children, killed in an airstrike on a wedding venue, witnesses say.' } },
    { y: 734, left: { k: 'KENYA', h1: 'CULT LEADER GUILTY', h2: 'OF 123 DEATHS', b: 'Pastor Paul Mackenzie convicted over followers he told to fast to death in Shakahola forest.' },
      right: { k: 'GAZA', h1: 'TWO MSF STAFF', h2: 'KILLED IN GAZA', b: 'An Israeli strike kills two guards outside a Gaza City clinic; the charity\'s toll in Gaza reaches 17.' } },
  ];
  for (const r of rows) {
    story(40, r.y, colW, r.left.k, RED, r.left.h1, r.left.h2, r.left.b);
    story(532, r.y, colW, r.right.k, BLUE, r.right.h1, r.right.h2, r.right.b);
  }
  vline(512, 446, 868, GREY, 1);
  hline(40, 984, 586, GREY, 1);
  hline(40, 984, 730, GREY, 1);

  // bottom strip
  hline(40, 984, 884, INK, 2);
  drawText(40, 898, 'ALSO TODAY', 2, RED);
  drawPara(
    40, 922,
    'Germany passes a record EUR 556bn budget. Spain votes Sunday in a snap election. A tribunal rejects Argentina\'s bid to halt Falklands oil drilling. The US disables a ship in its Iran blockade.',
    944, 2, INK, 19,
  );
}

// ---- main ----
draw();
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const buf = encodePNG();
writeFileSync(join(outDir, 'entry.png'), buf);
console.error(`wrote entry.png: ${buf.length} bytes, ${W}x${H}`);
