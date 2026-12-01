# Floating points in the office

Scored decisions produce bright `+number` notices above the visible character
as their work finishes in the 3-D demo. Numbers rise with a small sideways wave
and fade after 500 milliseconds. Pending earnings are yellow; credited line
totals are cyan with white sparkles and a “Banked” caption. Theft is red with a
minus sign and “Stolen”; recovery is green with a plus sign and “Recovered”.
The popup follows the character, airplane pilot or stamp carrier as the camera
moves. It works in the ordinary office and fullscreen and never intercepts clicks.

A compact pending subtotal accompanies the persistent score. Banking briefly
highlights the aggregate and the score. The “Show points animations” checkbox
appears in both new-demo and running-demo controls, checked by default. Changes
apply immediately in both places and persist within the tab. Disabling effects
clears active notices and sparkles, but accounting and the pending subtotal keep
updating. Re-enabling shows only subsequent events. Reset restores the default.

## Adjust the look

All art direction is in **`web/score-popups-config.ts`**. The checkbox controls
visibility; visual tuning stays in this one file. Rebuild after changing it.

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
| `staggerPx`, `stackGapPx`, `captionSizePx` | Separation between successive numbers and caption size. |
| `bankedColor`, `stolenColor`, `recoveredColor` and their glow colors | Distinct event palettes. |
| `bankedCounterColor`, `bankedCounterBackground` | Readable banking emphasis on the persistent score. |
| `sparkleCount`, `sparkleColor`, `sparkleSizePx`, `sparkleRadiusPx` | Small pooled banking glints. |

Keep `durationMs` positive, `fadeStart` between zero and one, and leave enough
labels for `durationMs / spawnIntervalMs`. The effect adds no scene meshes,
scene materials, WebGL textures, animation loops, or timers. The label pool also
respects available headroom, and overlapping notices stack above the character.

## What counts

The scoring service emits typed pending, earned, banked, stolen and recovered
events. An observed decision previews only work supported by the independent
Java receipt, at the same DSL formula and cycle multiplier used for its eventual
credit. Repeated step identities and exhausted receipt quantities cannot create
extra previews. No prices are duplicated in the animation code. Missing narrative
steps stay in the aggregate; they are not invented to produce more effects.

Pending points are ephemeral and excluded from stored balances and leaderboard
submissions. At publication, the ledger credits its usual full batch (including
newly determined companion and milestone awards), clears that cycle's pending
subtotal and emits the aggregate banking effect. It does not add previewed points
twice. Already credited work is not subsequently previewed as pending. Replaced
or cancelled runs discard pending presentation without changing earned balances.

Theft notifications occur every 500 ms, plus catch/end reconciliation. Each
deduction is the difference between the elapsed-time formula and the previous
deduction, preserving the same total risk, grace period, recovery and rounding.
Actual loss, recovery and catch rewards stay separate even in the same update.
All numbers use exact integers and the browser's locale formatter. Near-simultaneous
events combine only with others of their own type.

Existing balances emit no historical events. Reloading, inspecting
a completed score, or replaying retained proceedings cannot recreate old awards.
Hidden or disposed scenes discard their visual backlog. Switching runs clears
the previous run's labels. Reduced motion keeps labels and glints stationary and
only fades them; the ordinary score display remains the accessible source of truth.

`pnpm test:scoring` checks financial reconciliation and motion timing. Guarded
`tests/score-popups.spec.ts` checks real awards, fullscreen, replay, locale
formatting, reduced motion, narrow views, bounded label reuse and cleanup.
