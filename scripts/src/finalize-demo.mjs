// Finalize the SunPay demo: webm -> mp4, build ducked audio, mux, two-pass
// loudnorm to -16 LUFS, poster, captions, and copy deliverables into
// artifacts/wattbuddy/public/demo/. Requires OFFSET_SEC (from render-video.ts).
import { readFileSync, mkdirSync, copyFileSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const ROOT = process.cwd();
const cue = JSON.parse(readFileSync(join(ROOT, "artifacts/sunpay-demo/cue-sheet.json"), "utf8"));
const TOTAL = cue.totalMs / 1000;
const OFFSET = Number(process.env.OFFSET_SEC || "0");
// Must match RENDER_SLOW used during the render pass. The webm was captured in
// slow-motion (SLOW× longer); setpts speeds it back up so the video is TOTAL
// seconds at real speed and the separately-built audio stays aligned.
const SLOW = Number(process.env.SLOW || "1");

const TMP = "scripts/.tmp";
const WEBM = `${TMP}/out.webm`;
const VIDEO = `${TMP}/video.mp4`;
const AUDIO = `${TMP}/audio-mix.m4a`;
const MUXED = `${TMP}/muxed.mp4`;
const FINAL = `${TMP}/final.mp4`;
const OUT_DIR = "artifacts/wattbuddy/public/demo";

mkdirSync(join(ROOT, TMP), { recursive: true });
mkdirSync(join(ROOT, OUT_DIR), { recursive: true });

function run(cmd, args, opts = {}) {
  console.log(`\n$ ${cmd} ${args.join(" ")}`);
  const r = spawnSync(cmd, args, { encoding: "utf8", ...opts });
  if (r.status !== 0) {
    console.error((r.stderr || r.stdout || "").slice(-3000));
    throw new Error(`${cmd} failed (${r.status})`);
  }
  return r;
}

// 1. webm -> mp4 video-only. Seek (input-side) to the title-scene start, speed
// the slow-motion capture back up by SLOW via setpts, then keep TOTAL seconds.
console.log(`[finalize] OFFSET_SEC=${OFFSET} TOTAL=${TOTAL} SLOW=${SLOW}`);
run("ffmpeg", [
  "-y", "-ss", String(OFFSET), "-i", WEBM, "-t", String(TOTAL),
  "-vf", `setpts=(PTS-STARTPTS)/${SLOW},fps=30,scale=1920:1080:flags=lanczos,format=yuv420p`,
  "-an", "-c:v", "libx264", "-profile:v", "high", "-preset", "medium",
  "-crf", "20", "-movflags", "+faststart", VIDEO,
]);

// 2. ducked audio mix.
run("node", ["scripts/src/build-demo-audio.mjs"]);

// 3. mux video + audio.
run("ffmpeg", [
  "-y", "-i", VIDEO, "-i", AUDIO,
  "-map", "0:v:0", "-map", "1:a:0",
  "-c:v", "copy", "-c:a", "aac", "-b:a", "160k",
  "-movflags", "+faststart", "-shortest", MUXED,
]);

// 4. loudnorm pass 1 (measure).
const pass1 = spawnSync("ffmpeg", [
  "-i", MUXED, "-af",
  "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json",
  "-f", "null", "-",
], { encoding: "utf8" });
const m = (pass1.stderr || "").match(/\{[\s\S]*?\}/g);
if (!m) { console.error(pass1.stderr?.slice(-3000)); throw new Error("loudnorm pass1 produced no JSON"); }
const stats = JSON.parse(m[m.length - 1]);
console.log("[finalize] measured:", stats.input_i, "LUFS / TP", stats.input_tp);

// 5. loudnorm pass 2 (apply), copy video.
run("ffmpeg", [
  "-y", "-i", MUXED, "-af",
  `loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=${stats.input_i}:measured_TP=${stats.input_tp}:measured_LRA=${stats.input_lra}:measured_thresh=${stats.input_thresh}:offset=${stats.target_offset}:linear=true:print_format=summary`,
  "-c:v", "copy", "-c:a", "aac", "-b:a", "160k",
  "-ar", "48000", "-movflags", "+faststart", FINAL,
]);

// 6. poster @ ~8s.
run("ffmpeg", [
  "-y", "-ss", "8", "-i", FINAL, "-frames:v", "1", "-q:v", "3",
  join(OUT_DIR, "sunpay-demo-poster.jpg"),
]);

// 7. captions.
run("node", ["scripts/src/build-demo-captions.mjs"]);

// 8. copy final.
copyFileSync(join(ROOT, FINAL), join(ROOT, OUT_DIR, "sunpay-demo.mp4"));

// 9. report.
const probe = spawnSync("ffprobe", [
  "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
  join(OUT_DIR, "sunpay-demo.mp4"),
], { encoding: "utf8" });
const sizeMb = (statSync(join(ROOT, OUT_DIR, "sunpay-demo.mp4")).size / 1e6).toFixed(2);
console.log(`\n[finalize] DONE -> ${OUT_DIR}/sunpay-demo.mp4`);
console.log(`[finalize] duration=${probe.stdout.trim()}s size=${sizeMb}MB`);
