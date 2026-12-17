'use strict';
const fs = require('node:fs');
const input = process.env.MAKEFUN_INPUT_DIR || '/input';
const output = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = fs.readdirSync(input).find(f => f.endsWith('.in'));
const data = fs.readFileSync(input + '/' + name);
fs.writeFileSync(output + '/' + name.slice(0, -3) + '.out', validate(data));

function validate(src) {
  // Each row describes one symbol for all 97 possible incoming remainders.
  // A space preserves the state. Non-ASCII bytes, punctuation and LF stop the scan.
  const space = 36 * 128;
  const row = new Uint16Array(256).fill(65535);
  for (let v = 0; v < 10; ++v) row[48 + v] = v << 7;
  for (let v = 10; v < 36; ++v) row[v + 55] = row[v + 87] = v << 7;
  row[32] = space;
  const next = new Uint8Array(37 * 128);
  for (let v = 0; v < 36; ++v) {
    const factor = v < 10 ? 10 : 100;
    const start = v << 7;
    for (let r = 0; r < 97; ++r) next[start + r] = (r * factor + v) % 97;
  }
  for (let r = 0; r < 97; ++r) next[space + r] = r;

  // The full test normally fits in one allocation, including all-invalid cases.
  let out = Buffer.allocUnsafe(Math.min(src.length, 110000) * 11);
  let i = 0, p = 0;
  while (i < src.length) {
    let a = 88, b = 88, valid = false;
    let c = src[i++];
    header: {
      while (c === 32) c = src[i++];
      const first = c & 223;
      if (((first - 65) >>> 0) >= 26) break header;
      c = src[i++];
      while (c === 32) c = src[i++];
      const second = c & 223;
      if (((second - 65) >>> 0) >= 26) break header;
      a = first;
      b = second;
      c = src[i++];
      while (c === 32) c = src[i++];
      const tens = c - 48;
      if ((tens >>> 0) >= 10) break header;
      c = src[i++];
      while (c === 32) c = src[i++];
      const ones = c - 48;
      if ((ones >>> 0) >= 10) break header;

      let r = 0, n = 0;
      for (;;) {
        c = src[i++];
        const x = row[c];
        if (x > space) break;
        r = next[x + r];
        n += +(x !== space);
        c = src[i++];
        const y = row[c];
        if (y > space) break;
        r = next[y + r];
        n += +(y !== space);
      }
      // Appending the expanded header shifts by six decimals, 10^6 mod 97 = 27.
      valid = c === 10 && ((n - 11) >>> 0) < 20 &&
        (r * 27 + (a - 55) * 10000 + (b - 55) * 100 + tens * 10 + ones) % 97 === 1;
    }
    // The input contract guarantees a final LF, including on short rows.
    while (c !== 10) c = src[i++];
    if (p + 11 > out.length) {
      const bigger = Buffer.allocUnsafe(out.length * 2);
      bigger.set(out);
      out = bigger;
    }
    out[p++] = a;
    out[p++] = b;
    out[p++] = 32;
    // Overwrite the optional IN on a valid line.
    out[p] = 73;
    out[p + 1] = 78;
    p += 2 - 2 * valid;
    out[p++] = 86;
    out[p++] = 65;
    out[p++] = 76;
    out[p++] = 73;
    out[p++] = 68;
    out[p++] = 10;
  }
  return out.subarray(0, p);
}
