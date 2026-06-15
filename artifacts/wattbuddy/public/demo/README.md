# SunPay Pitch Demo

A ~120-second energetic app-features demo for **SunPay** — a South African Eskom Homeflex prosumer app that helps solar/battery households see and grow the Rand value of their energy.

## What's in this folder

| File | Description |
| --- | --- |
| `sunpay-demo.mp4` | The demo video — 1920×1080, 30 fps, H.264 + AAC, ~25 MB |
| `sunpay-demo-poster.jpg` | Poster frame (captured at 0:08) for use as the video `poster` |
| `sunpay-demo.vtt` | WebVTT captions (for HTML5 `<track>`) |
| `sunpay-demo.srt` | SRT captions (for editors / social platforms) |

## The story

The video opens by framing SunPay as **South Africa's solar revolution — your roof pays you back**, then walks three personas through the *real app*: each scene scrolls actual product screens inside a phone mockup, with **Jargon Buster** callouts that explain the terms. All figures are **real numbers from the app's simulator** (no fabricated values, no persona emails or referral codes).

1. **Thabo** — Linden, Gauteng (Registered · Level 4). Jargon Buster: **SSEG** — Small-Scale Embedded Generation, the official sign-off that lets surplus solar earn export credits on your Eskom bill (Step 4 · unlocks +R 700/mo).
2. **Naledi** — Bishopscourt, W. Cape (Dispatchable · Level 6). Jargon Buster: **Inverter** — the smart box that turns solar + battery into grid-ready power so SunPay can call on the battery during peak demand (Step 6 · unlocks +R 950/mo).
3. **Sipho** — Midrand, Gauteng (Connected · Level 2). One ecosystem, one tap: pre-approved finance and vetted installers fit the whole system — some with no upfront capital — and the entire journey lives in SunPay.

Outro: **17 real partners** (4 finance · 7 hardware · 3 software · 3 regulatory). *The solar revolution starts with you.*

## Usage

```html
<video controls poster="/demo/sunpay-demo-poster.jpg" width="1920">
  <source src="/demo/sunpay-demo.mp4" type="video/mp4" />
  <track kind="captions" src="/demo/sunpay-demo.vtt" srclang="en" label="English" default />
</video>
```

## Specs

- Duration: 119 s
- Resolution: 1920×1080, 30 fps
- Video: H.264 (yuv420p), `+faststart` for web streaming
- Audio: AAC 160 kbps, 48 kHz — upbeat instrumental bed ducked −22 dB under an energetic SA-female voiceover, fading out over the final 2 s; finalized to ≈ −16 LUFS
- Captions: burned-in caption pills, plus sidecar `.vtt` / `.srt`

## Source

The video is rendered from the `sunpay-demo` artifact (`artifacts/sunpay-demo`). The authoritative timeline, voiceover cues, and caption text live in `artifacts/sunpay-demo/cue-sheet.json`. The render pipeline lives in `scripts/src/` (`render-video.ts` → `finalize-demo.mjs`, which also builds the ducked audio and captions).
