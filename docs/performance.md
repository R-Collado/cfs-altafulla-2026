# Frontend performance audit

## Test conditions

I profiled static Astro production builds in headless Chrome 159.0.8154.113 using the Chrome DevTools Protocol. The main workload ran on the Catalan home page at 1440 × 900, DPR 1. A separate 390 × 844, DPR 2 viewport used mouse input as a narrow-screen check. There was no network or CPU throttling. The local server serves uncompressed files.

The frame probe sampled around 33.3 ms per frame on this machine. A 60 Hz display has 16.67 ms per frame and a 120 Hz display has 8.33 ms. These traces cannot certify either rate. They measure browser work under repeatable input. CDP DroppedFrame events include compositor activity and are distinct from gaps in the JavaScript frame probe. Layer area sums overlapping layer bounds in CSS pixels and cannot tell us GPU memory usage.

## Reproduction

Run from the repository root with Chrome installed. The profiler is optional and has no runtime dependencies in the site bundle.

```sh
npm run build
audit_dir=$(mktemp -d)
npm install --prefix "$audit_dir" --no-save --ignore-scripts playwright-core@1.66.1
export NODE_PATH="$audit_dir/node_modules"
node scripts/perf/profile.cjs dist "$audit_dir/desktop"
node scripts/perf/profile.cjs dist "$audit_dir/native" native
node scripts/perf/profile.cjs dist "$audit_dir/mobile" normal mobile
```

Each run creates a JSON summary and a compressed trace for the DevTools Performance panel. The harness binds a temporary server to loopback, loads the page, waits for the hero, observes 2.1 seconds idle, sends 38 wheel inputs, sweeps three teams twice, opens the drawer, traverses links both ways, closes it and visits news and sponsors. Timings begin at the load event. The separate long-task list includes startup. The frame probe starts after idle and excludes its own callbacks from the application counter. The layer listener was enabled after navigation in later runs because early runs returned no layer samples.

## Findings by change

- The original GSAP ticker registered a permanent Lenis listener. There was one smoothing loop. Switching to Lenis on-demand scheduling alone still gave 63 callbacks in the idle window because GSAP checks for sleep every 120 frames by default. Checking every 15 frames let GSAP sleep after the last tween. During scrolling with concurrent news motion both libraries now request frames for distinct work. Wheel callbacks rose from 110 to 153. No second Lenis update runs. The global override disabling GSAP lag smoothing is gone.
- Native wheel input bypassed Lenis using a passive capture listener in two baseline runs. The library remained installed. Both covered 1,596 px and showed six dropped-frame events each, versus zero in the three original Lenis runs. All had 33.4 ms p95 frame intervals and zero wheel long tasks. This does not establish a native scrolling advantage. Smooth scrolling, anchors and modal locks remain.
- Both sponsor tracks originally ran at the top of the page. A shared IntersectionObserver now pauses them offscreen while preserving each track's phase, direction and manual pause. The marquee-only trial still had 21 idle layouts. Moving the hero arrow animation from its SVG path to the clipped whole SVG and pausing offscreen brought idle layouts to zero. The cue pauses while both marquees run in view. Reduced motion keeps the static layout.
- Team row geometry reads fell from 96 to 7 over 91 pointer moves. There were no Layout events nested in team input dispatch in the inspected baseline. Caching removes repeated reads without claiming each forced a layout. Coordinates use document Y during scrolling and refresh on entry or after resize. Style reads precede class writes. GSAP quickTo retains its easing and bounds.
- Reparenting the marker and measuring immediately caused 10 layouts inside link event dispatch in the third baseline trace. A single marker now translates within the scrollable nav, with CSS handling interruptions. The marker-only comparison went from 21 to 1 total layouts and 38 to 11 paints. No layout was nested inside link dispatch in the first final trace.
- Disabling only the page push in a temporary build reduced peak opening layer area from 17.35 to 9.66 million CSS pixels. Opening paint time was 24.23 vs 22.24 ms and dropped-frame events were 0 vs 1 in that pair. The single comparison establishes a layer cost but no reliable frame benefit from changing the design. The original audit retained the page push.
- The hero decode callback now ignores a disposed motion context. Existing GSAP media contexts revert tweens, the news observer disconnects after entry, and the new observers disconnect on hot disposal. No additional application frame loop was added for pointer input or visibility.

## Rendering and assets

The static shadows are small contact-form accents. The drawer, link entrance clips, hero letter clipping and the contact shadows retain their appearance. The sponsor tracks animate transforms. No blanket layer promotion is used. A temporary hint on the news rows during their entrance raised the wheel phase from 99 to 102 paint events in one comparison, so I discarded it.

The six source photos are WebP. The two wide images are 1774 × 887 (142 and 202 KiB). The four smaller photos are 765 × 508 (38–62 KiB). The hero SVG references one 206,660-byte image across nine clips. Both viewport sizes fetched it once. The crest SVG cost 68,443 bytes. The two WOFF2 fonts totaled 46,976 bytes. The club and home team images already use lazy responsive variants. The three team previews together fetched 41,034 bytes on desktop and 19,728 bytes at the narrow viewport. The team picker keeps all three small photos eager so the first hover can switch immediately. The roster uses a single eager banner.

The news and footer dialogs were lazy but their full-size sources exceeded their display width. Responsive candidates now match the padded dialog. At DPR 1 Chrome chose a 448px huddle image for 442px of content, cutting the request from 141,372 to 19,994 bytes. At 390px viewport width and DPR 1 it chose 320px for 303px of content and fetched 12,574 bytes. These savings occur on opening the dialog. The on-page hero still uses the original image, including on mobile.

## Remaining risks and checks

The masked hero and news reveal still paint. In one matched pair, 47 of 99 wheel paint events named story buttons in both versions. The floating photographs also repaint on entry. The contribution of these paints, drawer clipping and page layer size to perceived stutter on a physical GPU remains unconfirmed. Paint event durations include nested instrumentation and must not be added to task time or read as GPU time.

I checked primary and back-marker positions against the original build at widths 390 and 1440 with reduced motion. The bounds agreed within 0.02 CSS pixels. Escape, submenu navigation and manual sponsor pause/resume worked. The team overview, first-team roster, English and Spanish home pages loaded without page errors in the smoke check.

For display validation, use the same production build on a foreground, hardware-accelerated browser at each target refresh rate. Record the wheel, rapid hover and drawer sequence with the DevTools Frames track. Compare missed presentations and raster work with the device's actual refresh interval, including on a touch device. Prioritize drawer opening if dropped frames repeat there.

## Matched desktop measurements

Each cell gives the median before → after across three production runs per version using the same layer capture settings. Two early baseline trials lacked layer data and had substantially different paint timings. They are excluded from this table. One of those trials recorded a 450 ms p95 gap during close that did not recur in the matched set. Times are phase totals in milliseconds. Long tasks use the browser's 50 ms threshold. Setup is scripted positioning between wheel and hover.

| Phase | Layouts | Layout ms | Paints | Paint ms | Main task ms | Drop events | Long tasks |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| hero | 50 → 40 | 8.06 → 2.54 | 75 → 77 | 86.16 → 97.4 | 204.19 → 193.9 | 0 → 0 | 0 → 0 |
| idle | 21 → 0 | 5.92 → 0 | 0 → 0 | 0 → 0 | 77.03 → 4.61 | 0 → 0 | 0 → 0 |
| wheel | 63 → 26 | 16.32 → 5.52 | 99 → 99 | 97.45 → 107.67 | 335.05 → 301.95 | 0 → 0 | 0 → 0 |
| setup | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 | 39.25 → 25.6 | 0 → 0 | 0 → 0 |
| teams | 47 → 0 | 8.85 → 0 | 93 → 93 | 94.21 → 107.07 | 485.24 → 435.76 | 1 → 0 | 0 → 0 |
| menu | 20 → 9 | 3.44 → 2.08 | 85 → 91 | 22.99 → 20.24 | 102.5 → 120.16 | 1 → 2 | 0 → 0 |
| links | 33 → 1 | 7.18 → 0.15 | 38 → 11 | 6.52 → 1.58 | 110.83 → 72.56 | 0 → 0 | 0 → 0 |
| close | 21 → 5 | 4.38 → 0.67 | 69 → 72 | 28.41 → 30.83 | 92.28 → 78.79 | 1 → 1 | 0 → 0 |
| news | 0 → 0 | 0 → 0 | 12 → 12 | 14.53 → 15.72 | 61.52 → 57.69 | 0 → 0 | 0 → 0 |
| sponsors | 29 → 0 | 7.07 → 0 | 4 → 4 | 6.47 → 6.92 | 85.04 → 68.71 | 0 → 0 | 0 → 0 |

One matched baseline team sweep had a 52 ms long task. The other two and all three final sweeps had none. Desktop opening drops went from 0/1/1 to 1/2/2. Closing recorded one in every matched run. Opening remains unresolved. Wheel and team paint times rose even with fewer layouts, so the data supports specific reductions in work and no universal frame-rate claim.

In the narrow viewport pair the wheel covered 798 px. Layouts fell from 68 to 26 and layout time from 15.59 to 5.49 ms. Paint time went from 70.23 to 73.31 ms and total main task time from 304.55 to 322.95 ms. Both recorded zero wheel drops, one opening drop and one closing drop. Idle callbacks fell from 63 to zero and menu link paints from 38 to 11.


## Follow-up without the page push

The page now stays stationary behind the drawer on desktop and mobile. In one desktop production run, peak opening layer area fell from 17.35 to 9.66 million CSS pixels and the layer count at that peak fell from 24 to 16. Opening recorded one dropped-frame event versus the earlier median of two, while paint time rose from 20.24 to 27.10 ms. This confirms a smaller layer footprint. Frame pacing remains inconclusive.
