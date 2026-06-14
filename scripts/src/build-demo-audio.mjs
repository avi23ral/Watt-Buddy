import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const ROOT = process.cwd();
const cue = JSON.parse(readFileSync(join(ROOT, "artifacts/sunpay-demo/cue-sheet.json"), "utf8"));
const VO_DIR = "artifacts/sunpay-demo/public/audio/vo";
const MUSIC = "artifacts/sunpay-demo/public/audio/music/bed.mp3";
const OUT = "scripts/.tmp/audio-mix.m4a";

const TOTAL = 120;
const DUCK = Math.pow(10, cue.music.duckDb / 20); // -22dB -> ~0.0794
const BASE = 0.62; // music base level (under VO it drops to BASE*DUCK)
const RAMP = 0.2; // seconds duck ramp
const idMap = {
  vo01_title: "vo01_title.mp3", vo02_thabo_b1: "vo02_thabo_b1.mp3", vo03_thabo_b2: "vo03_thabo_b2.mp3",
  vo04_thabo_b3: "vo04_thabo_b3.mp3", vo05_thabo_b4: "vo05_thabo_b4.mp3", vo06_trans1: "vo06_trans1.mp3",
  vo07_naledi_b1: "vo07_naledi_b1.mp3", vo08_naledi_b2: "vo08_naledi_b2.mp3", vo09_naledi_b3: "vo09_naledi_b3.mp3",
  vo10_naledi_b4: "vo10_naledi_b4.mp3", vo11_trans2: "vo11_trans2.mp3", vo12_sipho_b1: "vo12_sipho_b1.mp3",
  vo13_sipho_b2: "vo13_sipho_b2.mp3", vo14_sipho_b3: "vo14_sipho_b3.mp3", vo15_outro: "vo15_outro.mp3",
};

// Build per-interval duck gain: BASE outside, BASE*DUCK inside, linear RAMP edges.
// f_i = BASE - (BASE - BASE*DUCK) * clamp(min((t-(s-R))/R, ((e+R)-t)/R, 1), 0, 1)
// overall gain = min_i f_i ; folded so VO clips overlap is fine.
const drop = BASE - BASE * DUCK;
const terms = cue.vo.map((v) => {
  const s = v.startSec, e = v.startSec + v.durSec;
  const ramp = `max(0\\,min(min((t-(${s}-${RAMP}))/${RAMP}\\,((${e}+${RAMP})-t)/${RAMP})\\,1))`;
  return `(${BASE}-${drop}*${ramp})`;
});
// overall = min across terms
let gainExpr = terms[0];
for (let i = 1; i < terms.length; i++) gainExpr = `min(${gainExpr}\\,${terms[i]})`;

// Inputs: music first, then VO clips
const inputs = ["-i", MUSIC];
for (const v of cue.vo) inputs.push("-i", join(VO_DIR, idMap[v.id]));

// filter_complex
const filters = [];
// music: trim/pad to 120s, apply duck volume envelope, fade out last 2s
filters.push(
  `[0:a]aresample=48000,atrim=0:${TOTAL},apad=whole_dur=${TOTAL},volume=eval=frame:volume='${gainExpr}',afade=t=out:st=${TOTAL - cue.music.fadeOutLastSec}:d=${cue.music.fadeOutLastSec}[mus]`
);
// VO clips: delay each to its start, full level
const voLabels = [];
cue.vo.forEach((v, i) => {
  const inIdx = i + 1;
  const delayMs = Math.round(v.startSec * 1000);
  filters.push(`[${inIdx}:a]aresample=48000,adelay=${delayMs}|${delayMs},volume=1.0[v${i}]`);
  voLabels.push(`[v${i}]`);
});
// mix all VO (no normalize), then mix with music (no normalize)
filters.push(`${voLabels.join("")}amix=inputs=${voLabels.length}:normalize=0:dropout_transition=0[voc]`);
filters.push(`[mus][voc]amix=inputs=2:normalize=0:dropout_transition=0,atrim=0:${TOTAL},alimiter=limit=0.97[aout]`);

const args = [
  "-y", ...inputs,
  "-filter_complex", filters.join(";"),
  "-map", "[aout]",
  "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2",
  OUT,
];

console.log("Running ffmpeg audio build...");
const r = spawnSync("ffmpeg", args, { encoding: "utf8" });
if (r.status !== 0) {
  console.error(r.stderr?.slice(-3000));
  process.exit(1);
}
console.log("Wrote", OUT);
