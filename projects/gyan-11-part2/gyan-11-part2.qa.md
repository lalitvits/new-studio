# QA · Gyan #11 Part 2 · Kohre Mein Kiski Salah Sahi Thi?

| Check | Result | Value |
|---|---|---|
| Duration within limit | ok | 44.47 s (limit 45) |
| 1080×1920 | ok | 1080×1920 |
| 30 fps | ok | 30/1 |
| H.264 yuv420p | ok | h264 yuv420p (re-encoded from the CI yuvj420p, CRF 20, SSIM 0.97) |
| AAC 48 kHz | ok | aac 48000 |
| Loudness ≈ −14 LUFS | ok | -14.4 LUFS |
| True peak ≤ −1.5 dB | ok | -2.6 dBTP (ebur128 sample+true peak) |
| No silence gap > 0.8 s (outside planned beats) | ok | none |
| No black frames | ok | none |
| No frozen frames > 0.5 s | ok | none |
| Audio/video length match | ok | 44.47 vs 44.47 |
| Words per second | ok | 2.65 w/s over the whole video |
| Person in frames of 0-3 s | ok | 12/12 checked frames |

All listed sounds were mixed.
Voice: gyan-11-part2.wav