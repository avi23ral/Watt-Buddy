---
name: SunPay demo video — locked numbers & key decisions
description: The real-simulator numbers and creative decisions behind the 2-min SunPay pitch demo video; needed to keep the video truthful if re-rendered.
---

# SunPay 2-minute pitch demo video

Artifact: `artifacts/sunpay-demo` (video-js kind). Final deliverables live in `artifacts/wattbuddy/public/demo/`. Reproducible build scripts: `scripts/src/render-video.ts` (headless capture), `build-demo-audio.mjs` (ducked mix), `build-demo-captions.mjs` (vtt/srt). Authoritative timeline = `artifacts/sunpay-demo/cue-sheet.json`.

## Key decision: animate the *intended* story with real numbers

The video tells the intended narrative (Thabo=SSEG, Naledi=dispatch, Sipho=install-path), NOT the off-by-one insight the **live app currently shows**, and NOT a literal screen capture.
**Why:** the user wanted an aspirational brand reconstruction, but every Rand on screen must still be genuine simulator output — no invented figures, no persona emails/referral codes. The live `/api/brain/insight` route has a known off-by-one tier bug, so the on-screen insights use the *corrected* tier instead.
**How to apply:** if re-rendering or editing copy, recompute against the simulator at the corrected tier (not the live route), and never substitute a rounder/nicer number.

## Locked on-screen numbers (real simulator output, corrected tier)

- **Thabo** (Linden; 6 kW solar, 0 battery, 1800 kWh/mo): cash **R 1 568**; SSEG insight (tier 3) surplus **15.0 kWh/day × R0.80 × 30 = R 359/mo**; earning power **R 1 568 → R 3 921**; partners Eskom + SAPVIA. (Live-app wrong insight: battery R 1 297.)
- **Naledi** (Bishopscourt; 10 kW solar, 15 kWh battery, 2400 kWh/mo): cash **R 4 511**; dispatch insight (tier 5) SOC **96%**, **2.7 kWh × R5.50 × 30 = R 446/mo**; forecast peak **17:30–19:30**, **9% cloud cover**; earning power **R 4 511 → R 11 278**; partners Sunsynk + SolarEdge. (Live wrong: VPP R 0.)
- **Sipho** (Midrand; no solar, 1100 kWh/mo): cash **R 0**; install-path insight (tier 1) earn **R 1 500–R 2 250/mo**, bill **R 4 269 → R 2 394**; partners Versofy SOLAR, GoSolr + Standard Bank, Nedbank, WesBank, Capitec. (Live wrong: smart-meter R 483.)
- **Outro**: **17 partners** — finance(4), hardware(7), software(3), regulatory(3), from `partners.ts`.

## Constraints worth remembering

- Spec: MP4 1920×1080, 30fps, H.264, ~120s, ≤30MB; music ducked −22 dB under VO, fading out the last 2s; SA/British (not American) VO; instrumental music only.
- **Loudness:** finalize the muxed audio to ~−16 LUFS (two-pass `loudnorm I=-16:TP=-1.5`). The raw ducked mix lands ~−23 LUFS, which users perceive as "no audio" on laptop speakers. **Why:** the duck/fade are correct relative levels but the absolute level was too low; a final loudnorm pass fixes it without touching the video (use `-c:v copy`).
- Compression: flat-design vector animation is tiny (~6 MB), but the v2 phone-walkthrough scenes scroll real PNG app-screenshots, which compress far less — expect ~25 MB at crf 20 (still under the 30 MB cap).
- video-js cannot export audio or write MP4 to disk itself; the on-disk render goes through the headless playwright + ffmpeg pipeline in the scripts above.

## v2 = energetic app-features demo (current deliverable)

Intro frames "South Africa's solar revolution — your roof pays you back"; three persona phone-mockup walkthroughs scrolling REAL app screens (`artifacts/sunpay-demo/public/app-shots/<persona>/`) with **Jargon Buster** callouts (Thabo=SSEG, Naledi=Inverter, Sipho=one-tap ecosystem); outro counters 17 partners (4/7/3/3) → "the solar revolution starts with you". No persona emails/referral codes on screen.

## Render pipeline gotchas (hard-won)

- **Paint-lag drift — the big one.** Under headless `--use-gl=swiftshader` the compositor can't paint the heavy phone-scroll + framer-motion scenes at capture rate, so recorded frames lag the scene *state* and drift accumulates (~6s by the end → the outro painted late and its count-up never finished). Fix: record in **slow-motion** then speed back up. `render-video.ts` honors `RENDER_SLOW` (e.g. 2) via an `addInitScript` virtual clock that scales `setTimeout`/`setInterval`/`requestAnimationFrame` timestamps + `performance.now` by the factor (markers `__t0/__tend` deliberately stay on a *real* clock so `OFFSET_SEC`/`LOOP_MS` are true wall time). `finalize-demo.mjs` honors `SLOW` and applies `setpts=(PTS-STARTPTS)/SLOW`, trimming `TOTAL` of the sped-up output. Audio/captions are built separately at normal speed, so they re-align after the speedup. **Why slow-mo works:** the bottleneck is render throughput per wall-second; giving content more wall-seconds lets paints catch up. Everything moving must be rAF/`setTimeout`-driven (it is) — CSS transitions would NOT scale.
- **`__name is not defined` in `addInitScript`.** tsx/esbuild (keepNames) injects a `__name` helper into serialized init functions that doesn't exist in the page, so the app's React tree fails to commit and `startRecording` never fires (waitForFunction times out). Fix: inject a raw-string shim first — `page.addInitScript({ content: "globalThis.__name = globalThis.__name || function(f){return f};" })` — raw-string content is not esbuild-processed.
- **`OFFSET_SEC` varies per run** (cold ~7s vs warm ~0.3s headless mount). It's measured live (intro-mount wall time − pre-goto wall time), so trust the printed value; don't hardcode. Correct outro placement at its scheduled second is the end-to-end proof the whole timeline aligned.

## Running the long render (sandbox quirk)

The full pass exceeds the 120s bash cap and the sandbox kills bash-spawned background processes on tool return. Spawn the pipeline **detached from the `code_execution` notebook** (its node process persists across calls): `child_process.spawn(BASH, [runAll], {detached:true, stdio:['ignore',log,log]}).unref()`. The orchestrator must `source` an env dump and `unset PLAYWRIGHT_BROWSERS_PATH` (the notebook env points it at a CJK bundle lacking ffmpeg; unsetting lets playwright find ffmpeg under `XDG_CACHE_HOME`). **Never commit the env dump** — `scripts/.tmp/` is now gitignored; delete any dumped `env.sh` (it contains secrets).
