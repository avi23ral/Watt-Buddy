import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const cue = JSON.parse(readFileSync(join(ROOT, "artifacts/sunpay-demo/cue-sheet.json"), "utf8"));
const lead = cue.captionLeadSec ?? 0.2;
const tail = cue.captionTailSec ?? 0.3;
const TOTAL = cue.totalMs / 1000;
const OUT_DIR = "artifacts/wattbuddy/public/demo";
mkdirSync(join(ROOT, OUT_DIR), { recursive: true });

function clamp(t) {
  return Math.max(0, Math.min(TOTAL, t));
}
function fmt(t, comma) {
  const ms = Math.round((t - Math.floor(t)) * 1000);
  const total = Math.floor(t);
  const h = String(Math.floor(total / 3600)).padStart(2, "0");
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  const msStr = String(ms).padStart(3, "0");
  return `${h}:${m}:${s}${comma ? "," : "."}${msStr}`;
}

const cues = cue.vo.map((v) => ({
  start: clamp(v.startSec - lead),
  end: clamp(v.startSec + v.durSec + tail),
  text: v.caption,
}));

// Prevent overlapping ranges for strict subtitle players: cap each cue's end
// just before the next cue's start.
for (let i = 0; i < cues.length - 1; i++) {
  if (cues[i].end > cues[i + 1].start) {
    cues[i].end = Math.max(cues[i].start + 0.5, cues[i + 1].start - 0.05);
  }
}

// VTT
let vtt = "WEBVTT\n\n";
cues.forEach((c, i) => {
  vtt += `${i + 1}\n${fmt(c.start, false)} --> ${fmt(c.end, false)}\n${c.text}\n\n`;
});
writeFileSync(join(ROOT, OUT_DIR, "sunpay-demo.vtt"), vtt);

// SRT
let srt = "";
cues.forEach((c, i) => {
  srt += `${i + 1}\n${fmt(c.start, true)} --> ${fmt(c.end, true)}\n${c.text}\n\n`;
});
writeFileSync(join(ROOT, OUT_DIR, "sunpay-demo.srt"), srt);

console.log(`Wrote ${cues.length} cues to .vtt and .srt`);
