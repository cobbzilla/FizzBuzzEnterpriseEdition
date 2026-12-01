# Floating points in the office

Every new positive score movement can produce a bright `+number` above the
visible character in the 3-D demo. Numbers rise with a small sideways wave and
fade away after 500 milliseconds. The popup follows the character's projected
position as the camera moves, including the airplane pilot and stamp carrier.
It works in the ordinary office and fullscreen, and never intercepts a click.

## Adjust the look

All art direction is in **`web/score-popups-config.ts`**. There is no settings
panel or extra control in the demo. Change this file and rebuild the web assets.

| Setting | Effect |
| --- | --- |
| `durationMs` | Entire animation lifetime; initially 500ms. |
| `risePx` | Upward travel in screen pixels. |
| `wavePx`, `waveCycles` | Sideways movement and number of waves. |
| `headroomPx` | Gap above the character. |
| `fontSizePx`, `fontWeight`, `fontFamily` | Lettering; long numbers shrink to fit. |
| `color`, `outlineColor`, `outlinePx` | Bright fill and contrasting border. |
| `glowColor`, `glowPx`, `shadowColor`, `shadowBlurPx` | Halo and shadow. |
| `entryScale` | Initial pop, settling to normal size. |
| `fadeStart` | Fraction of the lifetime before fading begins. |
| `spawnIntervalMs` | Minimum interval between labels; intervening gains combine. |
| `maxVisible` | Maximum recycled labels per office. |
| `edgeInsetPx` | Space retained at the canvas edges. |

Keep `durationMs` positive, `fadeStart` between zero and one, and leave enough
labels for `durationMs / spawnIntervalMs`. The effect adds no scene meshes,
scene materials, WebGL textures, animation loops, or timers.

## What counts

The presenter observes the scoring service's cumulative awards, completion
dividends, and returned stolen points. It uses exact integer differences and the
browser's locale formatter. Simultaneous awards combine into one exact amount;
the effect never calculates or changes a scoring rule. A theft does not create
a positive popup or cancel an unrelated award.

Existing balances are baselined when the presenter starts. Reloading, inspecting
a completed score, or replaying retained proceedings cannot recreate old awards.
Hidden or disposed scenes discard their visual backlog. Switching runs clears
the previous run's labels. Reduced motion keeps the label stationary and only
fades it; the ordinary score display remains the accessible source of truth.

`pnpm test:scoring` checks financial reconciliation and motion timing. Guarded
`tests/score-popups.spec.ts` checks real awards, fullscreen, replay, locale
formatting, reduced motion, narrow views, bounded label reuse and cleanup.
