# SunPay Pitch Demo

A 120-second animated pitch demo for **SunPay** — a South African Eskom Homeflex prosumer app that helps solar/battery households see and grow the Rand value of their energy.

## What's in this folder

| File | Description |
| --- | --- |
| `sunpay-demo-v1.mp4` | The demo video — 1920×1080, 30 fps, H.264 + AAC, ~6 MB |
| `sunpay-demo-poster.jpg` | Poster frame (captured at 0:08) for use as the video `poster` |
| `sunpay-demo.vtt` | WebVTT captions (for HTML5 `<track>`) |
| `sunpay-demo.srt` | SRT captions (for editors / social platforms) |

## The story

The video walks three SunPay personas, each one rung further up the value ladder, using **real numbers from the app's simulator** (no fabricated figures):

1. **Thabo** — Linden, Gauteng. Earning **R 1 568/mo**. The SunPay Brain spots 15.0 kWh of surplus solar exported uncredited (he isn't SSEG-registered): `15 kWh/day × R0.80 × 30 = R359/mo` left on the table. One tap (Eskom + SAPVIA) puts him on a path from **R 1 568 → R 3 921** at Grid Hero.
2. **Naledi** — Bishopscourt, Western Cape. Earning **R 4 511/mo**. The Brain reads *tomorrow* — peak window 17:30–19:30, 9% cloud cover — and dispatches her battery (96% SoC): `2.7 kWh × R5.50 × 30 ≈ R446/mo`. Path from **R 4 511 → R 11 278**.
3. **Sipho & Lerato** — Midrand, Gauteng. No solar yet (**R 0**). SunPay projects **R 1 500 – R 2 250/mo** and an Eskom bill drop from **R 4 269 → ~R 2 394**, with pre-approved installers (Versofy SOLAR, GoSolr) and finance (Standard Bank, Nedbank, WesBank, Capitec).

Outro: **17 partners** (4 finance · 7 hardware · 3 software · 3 regulatory). Real AI. Every step earns.

## Usage

```html
<video controls poster="/demo/sunpay-demo-poster.jpg" width="1920">
  <source src="/demo/sunpay-demo-v1.mp4" type="video/mp4" />
  <track kind="captions" src="/demo/sunpay-demo.vtt" srclang="en" label="English" default />
</video>
```

## Specs

- Duration: 120 s (±1 s)
- Resolution: 1920×1080, 30 fps
- Video: H.264 (yuv420p), `+faststart` for web streaming
- Audio: AAC 160 kbps, 48 kHz stereo — calm instrumental bed ducked −22 dB under the voiceover, fading out over the final 2 s
- Captions: Inter 500, Bone text on a 60%-opacity Karoo pill, positioned 12% from the bottom; appear 200 ms before each line, linger 300 ms after

## Source

The video is rendered from the `sunpay-demo` artifact (`artifacts/sunpay-demo`). The authoritative timeline, voiceover cues, and caption text live in `artifacts/sunpay-demo/cue-sheet.json`.
