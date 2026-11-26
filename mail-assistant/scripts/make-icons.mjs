// Generates placeholder icons: a rounded square with an envelope "check" glyph.
import { mkdirSync, writeFileSync } from "node:fs";
import { png } from "./png.mjs";

const ACCENT = [31, 78, 121, 255];
const WHITE = [255, 255, 255, 255];
const CLEAR = [0, 0, 0, 0];

function glyph(x, y, s) {
  const u = x / s, v = y / s;
  const inEnvelope = u > 0.2 && u < 0.8 && v > 0.3 && v < 0.7;
  const border = inEnvelope && (u < 0.26 || u > 0.74 || v < 0.36 || v > 0.64);
  const flap = inEnvelope && Math.abs(v - 0.3 - (0.3 - Math.abs(u - 0.5)) * 0.8) < 0.04;
  return border || flap;
}

function icon(size, { outline = false, rounded = true } = {}) {
  const r = size * 0.18;
  return png(size, (x, y) => {
    if (outline) return glyph(x, y, size) ? WHITE : CLEAR;
    const cx = Math.min(x, size - 1 - x), cy = Math.min(y, size - 1 - y);
    if (rounded && cx < r && cy < r && Math.hypot(r - cx, r - cy) > r) return CLEAR;
    return glyph(x, y, size) ? WHITE : ACCENT;
  });
}

mkdirSync("public/assets", { recursive: true });
for (const s of [16, 32, 64, 80, 128]) writeFileSync(`public/assets/icon-${s}.png`, icon(s));
writeFileSync("appPackage/color.png", icon(192, { rounded: false }));
writeFileSync("appPackage/outline.png", icon(32, { outline: true }));
console.log("Icons written to public/assets and appPackage/");
