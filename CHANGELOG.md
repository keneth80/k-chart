# Changelog

## 1.32.0 - 2026-12-05

### Added

- Restore legend visibility before the first render with `legend.hiddenSeries`
  and change it on an existing chart with `setHiddenSeries()`.
- Update fixed guides in place with `updateGuideLines()` without interrupting
  chart animation or replacing the controller.

## 1.31.0 - 2026-12-04

### Added

- Add `showTooltipAtX()` and `hideTooltip()` to synchronize time and numeric
  tooltips with external controls without replacing local pointer or keyboard
  tooltips.

## 1.30.1 - 2026-12-04

### Fixed

- Preserve legend visibility when `updateSeries()` replaces a series with the
  same selector, including color-only updates. Forget visibility when a
  selector is removed.

## 1.30.0 - 2026-11-27

### Added

- Added an opt-in country / city / region drilldown controller shared by SVG
  geographic maps, SVG globes, and the Three.js globe and flat Earth view.
- Added custom detail-map renderers, dark dialog panels, reduced-motion-aware
  entrance effects, keyboard navigation, and immediate lifecycle cleanup.
- Added a three-country, nine-city example with real geographic positions and
  synthetic operation counts. Country detail retains Earth textures; city
  detail uses the KChart MapLibre adapter and real OpenFreeMap vector tiles.

### Tests

- Verify the hierarchy, renderer ownership, dialog focus, dark text contrast,
  animation replay, reduced motion, live city tiles, retries, and early close
  across desktop and mobile viewports.

## @keneth80/k-chart-three 0.3.0 - 2026-11-27

### Added

- Added geographic drilldown and marker click callbacks in settled globe and
  flat projections, plus canvas-relative geographic label projection.
- Require KChart 1.30.0 or later for the shared geographic controller types.

### Fixed

- Preserve texture sampling gradients at the antimeridian to avoid a bright
  seam during projection reversal without mutating caller-owned textures.
- Exclude occluded markers from picking, recover interrupted pointer capture,
  and dispose callback-created or superseded scene resources safely.

## @keneth80/k-chart-three 0.2.1 - 2026-11-26

### Fixed

- Removed adjacent world-copy meshes from the flat Earth projection. Wide
  desktop charts now show one complete world with empty side gutters instead
  of repeating the map three times.
- Retained the shared globe-to-map surface, geographic UV wrapping, centered
  antimeridian views, marker alignment, and projection reversal.

### Tests

- Count every renderable geographic mesh, including meshes whose names do not
  contain `surface`, to prevent duplicate maps escaping regression checks.
- Verify single-world rendering and actual empty gutter pixels at 1440, 2560,
  and 3440 pixels wide, including east/west antimeridian centers and zoom.

## 1.29.0 - 2026-11-26

### Added

- Added Area, horizontal Bar, Scatter, Bubble, and Canvas Candlestick chart
  presets and matching fluent builder methods using the existing renderers.
- Added automatic container resize observation, chart accessibility metadata,
  theme tokens, and opt-in loading, empty, and error status messages.
- Added keyboard-operable legends and XY tooltip navigation, touch inspection,
  edge-aware tooltip positioning, and responsive axis tick budgets.

### Fixed

- Corrected implicit Column and Bar baselines for truncated and reversed domains
  without freezing automatic domains during streaming updates.
- Cleaned up replaced series and retired controllers without removing retained
  shared canvases; made canvas names safe for special characters.
- Preserved data and renderer identity in builder snapshots and combined inferred
  OHLC fields for candlestick series sharing an axis.
- Fixed light-theme text contrast, compact layouts, long legend labels, and
  bottom legend spacing alongside the range navigator.
- Prevented resize feedback in padded intrinsic-height containers and removed
  eager full-data traversal from keyboard accessibility initialization.

### Tests

- Added lifecycle, preset, responsive layout, and native browser regressions.
- Verified desktop/mobile keyboard, touch, theme, and tooltip interactions in
  three consecutive Chromium runs, plus existing unit and adapter suites.

### Migration Notes

- Strict preset option validation is opt-in to preserve existing 1.x callers.
  Prefer series options in builder series methods, chart settings in fluent
  methods or `build(overrides)`, and axis bindings in `x(...)` / `y(...)`.
- `autoResize` defaults to enabled for unconstrained dimensions; use
  `autoResize: false` for applications that manage resizing themselves.
- Explicit `tickCount`, theme colors, dimensions, and baselines remain
  authoritative. See `docs/core-usability.md` and `docs/preset-usability.md`.
## @keneth80/k-chart-three 0.2.0 - 2026-11-26

### Added

- Added a textured Three.js globe series with pointer drag rotation,
  shortest-path center transitions, settled center callbacks, and exported
  latitude/longitude and subsolar-point utilities.
- Added optional night-light texture blending and a configurable Fresnel
  atmosphere so applications can render satellite-style day and city-light
  night views without bundling image assets in KChart.
- Added typed latitude/longitude data markers rendered as one instanced mesh,
  with constant or data-driven color, radius, and surface offset.
- Added Seoul, Europe, and Americas presets to the demo together with live
  settled coordinates, real city markers, and NASA-derived texture attribution.
- Added default polar-axis rotation with configurable speed, pausing for drag,
  hidden documents, reduced motion, center transitions, and flat-map mode.
- Added reversible globe-to-world-map unfolding with a shared textured surface,
  following markers, synchronized lighting, and atmosphere fading.

### Fixed

- Restored DPR-scaled WebGL backing buffers and redrew on repeated same-size
  KChart renders, preventing a reused globe canvas from being cleared.
- Explicitly released the renderer WebGL context during teardown.
- Fitted intermediate transition surfaces without clipping and balanced globe
  and full-world map height across desktop and mobile viewports.
- Reserved separate space for responsive globe controls and normalized invalid
  transition durations to prevent indefinitely active animation loops.

### Tests

- Added coordinate, marker preparation, 2026 solstice/equinox, interaction
  threshold, same-size redraw, context release, and cleanup coverage.
- Verified package type checking, tests, build, the root test/build suite, and
  the interactive globe in a real browser.
- Added real WebGL pixel checks, projection round trips, marker continuity,
  reduced-motion and resize checks, including three consecutive browser runs.

### Migration Notes

- Requires KChart 1.17.0 or later for series-owned pointer interaction. Three.js
  remains an optional peer dependency and is not added to the core package.
- Axial rotation is enabled by default; set `autoRotate: false` to retain an
  idle, on-demand globe. Reduced-motion preferences disable animation.

## @keneth80/k-chart-maplibre 0.3.2 - 2026-11-23

### Fixed

- Prevented a cluster click's preceding `pointerdown` from classifying the
  adapter-owned expansion `easeTo()` as a user camera move.

### Tests

- Added the browser event sequence `pointerdown -> cluster click -> easeTo` to
  the runtime suite and verified that it does not emit `onMoveEnd`.

## @keneth80/k-chart-maplibre 0.3.1 - 2026-11-23

### Fixed

- Added dual ESM and CommonJS package entry points so MapLibre GL JS 6 works
  with modern bundlers while MapLibre GL JS 5 CommonJS consumers remain
  supported.
- Preserved user move-end callbacks when MapLibre GL JS 6 omits
  `originalEvent` from camera events by correlating the immediately preceding
  pointer, wheel, or keyboard input.
- Documented the explicit MapLibre 6 worker URL required by Next.js and
  webpack applications.

### Tests

- Added an ESM import smoke test against MapLibre GL JS 6 and runtime coverage
  for native-input camera events, programmatic movement exclusion, and listener
  cleanup.
- Verified the adapter in the Next.js playground with SVG, MapLibre, and Cesium
  move-end interactions on desktop and mobile layouts.

## 1.28.0 - 2026-11-23

### Added

- Added optional `onMoveEnd` callbacks to SVG globe and region maps,
  `@keneth80/k-chart-maplibre` 0.3.0, and
  `@keneth80/k-chart-cesium` 0.2.0.
- Added a consistent move-end payload containing the geographic center
  (`lon`, `lat`) and center screen coordinates (`x`, `y`) after
  changed user pan, zoom, touch, or navigation-control interactions.
- Added the published [KChart Panel for Grafana](https://grafana.com/grafana/plugins/keneth80-kchart-panel/)
  to the optional integrations and project resources in the root README.

### Changed

- Kept initialization, resize-only work, route tracking, and application-driven
  camera moves from emitting user move-end callbacks.
- Coalesced settled user interaction reporting across SVG, MapLibre, and Cesium
  while preserving each renderer's existing interaction behavior.

### Tests

- Added MapLibre and Cesium runtime coverage for user movement, unchanged views,
  programmatic movement exclusion, navigation controls, geographic picking, and
  listener cleanup.
- Added shared projection tests and verified the root unit suite, package builds,
  production demo build, package contents, and desktop/mobile playground examples.

## 1.27.0 - 2026-09-27

### Added

- Added a MapLibre subcell scalar-field example that bilinearly interpolates
  51 x 51 node samples inside each 0.5-degree cell, preserves missing values,
  and keeps the fixed 0-100 color scale across time and zoom.
- Added standalone field tests and a StackBlitz-ready project covering frame
  changes, grid-only visibility toggling, map lifecycle cleanup, and the
  distinction between numeric zero and unobserved data.
- Added a top-down `layered` graph layout with explicit or topology-derived
  node ranks, strongly connected component handling, and dense-row wrapping.
- Added graph callbacks for node colors, edge colors, edge dash patterns, and
  optional force-layout gravity while preserving existing force defaults.

### Changed

- Reorganized the README around a concise value proposition, four primary trust
  badges, four first-step links, an early Quick Start, and a small representative
  StackBlitz set.
- Moved detailed renderer, adapter, AI, import-surface, custom-tooltip, and
  advanced API guidance into focused documentation, leaving the root README as
  a concise onboarding and navigation page.
- Updated the four representative StackBlitz projects to use KChart 1.26.1.
- Corrected development-port, React-wrapper, release-package, security-reporting,
  architecture-snapshot, and public API compatibility wording across contributor
  and integration documentation.
- Made layered graph packing account for label bounds and scale labels, nodes,
  and spacing together in constrained panels.

### Fixed

- Invalidated graph data and layout caches for same-array row replacement,
  in-place source/target/value/category changes, and dynamic rank changes.
- Preserved callback edge styling and active node-selection emphasis after
  tooltip cleanup.

### Tests

- Added graph regression coverage for force-layout compatibility, layered
  ordering and cycles, dense label packing, callback indexes and styles,
  tooltip colors, selection restoration, and in-place data updates.
- Verified the graph demo at desktop and 820px widths with no label overlap,
  clipping, horizontal overflow, or graph runtime errors.

### Removed

- Removed the unconfigured coverage badge and the obsolete duplicate
  `README 2.md` after confirming that it was unreferenced and described the former
  package name, port, and class-based API.

## 1.26.1 - 2026-09-07

### Added

- Added Dual-axis Combo and Pareto examples that combine SVG columns and
  lines with independent left and right value axes.
- Added a Calendar Heatmap example with 181 accessible daily cells, five
  intensity levels, and date/value tooltips.
- Added standalone StackBlitz-ready projects and README links for all three
  analysis examples.

### Changed

- Added an Analysis section to the main playground so the new examples are
  available directly from the sidebar and example gallery.

### Tests

- Verified the root typecheck, production build, unit suite, standalone Vite
  builds, and desktop/mobile rendering for each new example.

## 1.26.0 - 2026-08-27

### Added

- Added pixel-column min/max downsampling for dense numeric and time-series
  lines, preserving each visible column's first, minimum, maximum, and last
  points in source order.
- Added `downsample.strategy` (`lttb`, `min-max`, or `auto`) and
  `pointsPerPixel` configuration while preserving LTTB as the existing default.
- Added configurable MapLibre world clustering, single-world rendering,
  bounds, cluster styling, cluster interaction callbacks, and toolbar controls
  in `@keneth80/k-chart-maplibre` 0.2.0.
- Added a StackBlitz-ready clustered world map example and playground entry.

### Changed

- Dense Canvas and WebGL line demos now use the safe `auto` strategy so
  continuous, ordered data can retain narrow spikes with output proportional
  to plot width.
- Unsafe or unsupported automatic min/max inputs fall back to LTTB; explicit
  `min-max` keeps the original renderer input instead of silently changing
  algorithms.

### Tests

- Added regression coverage for numeric, Date, and ISO-time min/max sampling,
  viewport boundaries, extrema order, invalid data, zoomed domains, automatic
  fallback behavior, and output-size bounds.
- Added MapLibre configuration and runtime tests for clustering, world-copy
  control, callbacks, styling expressions, bounds, and toolbar behavior.

## 1.25.0 - 2026-08-27

### Added

- Added configurable pie and doughnut `sliceLabel` formatters with access to
  the original datum, value, total, percentage, index, and segment color.
- Added outside slice labels with leader lines, minimum-percentage and
  maximum-count filtering, multi-line output, collision spacing, and plot-bound
  clamping.
- Added continuous value coloring and a fixed color legend for SVG region maps,
  including configurable domains, palettes, labels, placement, and styling.
- Added StackBlitz-ready world activity map and scrollable doughnut legend
  examples.

### Changed

- Documented how to combine formatted outside doughnut labels with a separately
  scrollable detail legend for dense category sets.

### Tests

- Added regression coverage for region-map color domains and legends, pie label
  formatter contexts, filtering, collision layout, leader lines, and legacy
  label visibility.

## 1.24.1 - 2026-08-26

### Changed

- Added an internal numeric-field LTTB fast path that reads `xField` and
  `yField` values directly, avoiding millions of accessor closure calls for
  large object-array datasets.
- Kept Date, string, nullish, mixed-value, and custom-accessor downsampling on
  the existing conversion path without changing the public API.

### Tests

- Added exact point-reference equivalence coverage for numeric and generic
  LTTB paths, including thresholds, ties, non-finite values, sparse data, and
  custom accessor precedence.
- Added package export coverage to keep the optimized dispatch pipeline an
  internal implementation detail.

## 1.24.0 - 2026-08-26

### Added

- Added the `rangeNavigator` configuration and
  `createRangeNavigatorOption()` factory for number/time axes, providing a
  compact overview chart with a draggable D3 brush selection.
- Added a GitHub Contributors-style weekly commit example with columns, a
  right-side contribution axis, and an interactive bottom range navigator.

### Changed

- Reserved navigator-aware bottom margins only for supported continuous axes
  and preserved a minimum axis footer for labels and titles.
- Kept the selected navigator range synchronized across data updates,
  including reversed, partially overlapping, disjoint, and endpoint-touching
  domains.

### Fixed

- Kept grouped endpoint columns inside the plot by clamping their complete
  rendered width, including minimum bar widths and segment gaps.
- Prevented callback-triggered updates or destruction from scheduling a stale
  duplicate navigator render.

### Tests

- Added range normalization, pixel conversion, data-domain reconciliation,
  navigator layout, and dense grouped-column geometry regression coverage.

## 1.23.0 - 2026-08-25

### Added

- Added the remaining StackBlitz-ready starters for area, grouped and
  horizontal bars, scatter, bubble, box plot, histogram, gauge, waterfall,
  and the Three.js constellation example.

### Changed

- Coalesced wheel and drag zoom rendering to the latest state once per
  animation frame, preventing repeated full-series projection while preserving
  immediate zoom callbacks and a final render at gesture end.

### Tests

- Added zoom scheduling lifecycle coverage, including overlapping gesture
  boundaries and authoritative-render cancellation. Three 60-second 300k-point
  S3 runs completed with zero long tasks; the final reviewed build recorded a
  50 ms worst frame, down from the previously published multi-second stall.

## 1.22.0 - 2026-08-20

### Added

- Added `titleLayout` and `titleOffset` axis options, including readable horizontal Y-axis titles and automatic title-aware margins that avoid chart-title, legend, and top-axis overlap.

### Changed

- Bounded OffscreenCanvas line-render traffic to one active request and one newest queued frame, preventing stale high-frequency Canvas/WebGL updates from accumulating in the worker queue while preserving render-completion semantics.
- Updated the Cesium route demo and usage guide to load the optional Cesium runtime and adapter together on demand as asynchronous chunks, and documented that normal KChart chart imports do not include Cesium.

## 1.21.0 - 2026-07-25

### Changed

- Added granular `core/*`, `series/*`, and `options/*` package exports so consumers can bundle only the renderers they use.
- Documented bundle-focused imports for embedded applications and plugin packages.

### Tests

- Added package export resolution coverage for the core and line renderer entry points.

### Package

- Versioned granular renderer entry points as `@keneth80/k-chart@1.21.0`.

## 1.20.0 - 2026-07-25

### Added

- Added the provider-neutral `@keneth80/k-chart/ai` entry point with typed `ChartPlan` contracts, a generated JSON Schema, and the machine-readable KChart capability catalog.
- Added `validateKChartAIPlan()` / `assertKChartAIPlan()` for strict capability, renderer, field-binding, option-compatibility, and JSON-safe settings validation.
- Added `compileKChartAIPlan()` / `renderKChartAIPlan()` to convert validated plans into real KChart configurations without executing model-generated source.
- Added trusted runtime settings and registered custom series compilers so applications can inject callbacks, GeoJSON, providers, credentials, and custom recipes outside the model trust boundary.
- Added `llms.txt`, natural-language intent fixtures, agent guides, Cursor/Codex/Claude Code instructions, and reusable dashboard generation prompts.

### Changed

- Updated CI and package checks to validate generated AI metadata, 32 natural-language intent fixtures, compiler behavior, adapter credential stripping, and packaged AI exports.
- Migrated the Next.js Playground AI flow to validated `ChartPlan` JSON with separate server/client feature flags; QA and Live remain disabled by default.

### Package

- Versioned the provider-neutral AI planning and compilation layer as `@keneth80/k-chart@1.20.0`.

## 1.19.0 - 2026-07-17

### Changed

- Implemented `animation.mode: 'update'` for smooth `number`/`time` axis-domain transitions during `updateData()`.
- Updated the realtime time-series demo and StackBlitz starter to scroll continuously between 250ms samples while retaining the fixed 240-point memory bound.
- Limited update-frame animation to explicitly supported synchronous series; worker-backed lines retain one render per data update to avoid message backpressure.
- Avoided resetting unchanged main-thread and OffscreenCanvas backing-store dimensions on repeated renders.
- Ensured superseded render-completion promises resolve when a newer animated update replaces an in-flight frame.

### Packages

- Published `@keneth80/k-chart@1.19.0`.

## 1.18.1 - 2026-07-14

### Changed

- Improved categorical (`point`/`string`) axis `tickCount` to evenly sample displayed ticks while preserving the first and last domain values without changing the scale domain or data positions. Omitting `tickCount` or setting it to at least the domain length displays every tick; `number`/`time` axes retain the existing D3 tick hint behavior.

## 1.18.0 - 2026-07-12

### Added

- Added `createTreeSeries()` for id-parent hierarchy data with orthogonal and radial layouts, four orientations, ancestor/descendant hover emphasis, node labels, click callbacks, tooltips, and pan/zoom roaming.
- Added the Tree Chart library demo, StackBlitz starter, API reference, and hierarchy validation regression tests.
- Added a Preset-inspired Treemap library demo, StackBlitz starter, Usage snippet, and API guidance for Dimension + Metric part-to-whole analysis.

### Packages

- Published `@keneth80/k-chart@1.18.0`.

## 1.17.1 - 2026-07-11

### Changed

- Removed the Worker WebGL line renderer's per-frame pixel-to-clip coordinate copy by moving the equivalent conversion into the vertex shader.
- Reused one GPU position buffer per OffscreenCanvas and released cached WebGL resources through an acknowledged worker teardown with a termination fallback.

### Tests

- Added Worker WebGL regression coverage for coordinate equivalence, zero-copy uploads, buffer reuse, resizing, render completion messages, acknowledged teardown, pending render rejection, per-canvas isolation, and resource cleanup.

### Packages

- Published `@keneth80/k-chart@1.17.1`.

## 1.17.0 - 2026-07-10

### Added

- Added `createGraphSeries()` for weighted source-target relationship charts.
- Added force and circular layouts, endpoint symbols, weighted node/edge sizing, category colors, connected hover highlighting, roaming, and single/multiple node selection.
- Added the Graph Chart library demo, StackBlitz starter, API reference, and aggregation regression tests.
- Added `createSankeySeries()` for acyclic source-target flow diagrams with proportional node/link sizing, alignment controls, gradient links, connected hover highlighting, and click callbacks.
- Added the Sankey library demo, StackBlitz starter, API reference, and flow validation tests.

### Packages

- Published `@keneth80/k-chart@1.17.0`.

## 1.16.1 - 2026-07-10

### Added

- Added a realtime time-series line demo with a 250ms sliding time window.
- Added a `stackblitz-realtime-line-basic` starter showing fixed-size stream data and interval cleanup.

### Changed

- Updated the playground/demo realtime usage snippet to avoid unbounded data growth and duplicate axis/data renders.

### Packages

- Published `@keneth80/k-chart@1.16.1`.

## 1.16.0 - 2026-07-10

### Added

- Added `controller.whenRenderComplete()` and `onRenderComplete` so callers can wait for worker-backed Canvas/WebGL render completion.

### Changed

- Optimized numeric/time axis domain resolution with explicit min/max skip paths and allocation-free scans.
- Added a numeric fast path for default LTTB downsample accessors.

### Packages

- Published `@keneth80/k-chart@1.16.0`.

## 1.15.3 - 2026-07-09

### Fixed

- Fixed Waterfall bar width fallback so point scales do not render zero-width bars.

### Packages

- Published `@keneth80/k-chart@1.15.3`.

## 1.15.2 - 2026-07-09

### Fixed

- Fixed Waterfall label filtering so `showZero: false` hides only zero-value bars instead of hiding every value label.

### Packages

- Published `@keneth80/k-chart@1.15.2`.

## 1.15.1 - 2026-07-09

### Added

- Added Waterfall value label options with formatter, font, offset, and zero-value visibility controls.
- Added Waterfall connector dasharray and width options for infographic-style layouts.

### Packages

- Published `@keneth80/k-chart@1.15.1`.

## 1.15.0 - 2026-07-09

### Added

- Added `createBoxPlotSeries()` for SVG distribution summaries.
- Added `createHistogramSeries()` for binned frequency charts.
- Added `createTreemapSeries()` for compact part-to-whole dashboards.
- Added `createGaugeSeries()` for KPI meter displays.
- Added `createWaterfallSeries()` for cumulative delta flows.

### Packages

- Published `@keneth80/k-chart@1.15.0`.

## 1.14.0 - 2026-07-08

### Added

- Added `createAreaSeries()` for SVG area charts.
- Added `createBarSeries()` for horizontal bar charts.
- Added `createGroupedColumnSeries()` for side-by-side grouped columns.
- Added `createScatterSeries()` and `createBubbleSeries()` for correlation and size-encoded point charts.

### Packages

- Published `@keneth80/k-chart@1.14.0`.

## 1.13.0 - 2026-07-07

### Added

- Added coordinate-based `bubbles` and `markers` to SVG region maps and world country maps.
- Added circular image markers, marker labels, pin tails, and marker click callbacks for map-style branch/location visualizations.
- Added a World Photo Marker Map StackBlitz example.

### Changed

- Updated map StackBlitz examples to depend on `@keneth80/k-chart@^1.13.0`.

### Packages

- Published `@keneth80/k-chart@1.13.0`.

## 1.12.2 - 2026-07-07

### Changed

- Tuned the Korea Region Map example labels to show compact values inside the real province boundaries.

### Packages

- Published `@keneth80/k-chart@1.12.2`.

## 1.12.1 - 2026-07-07

### Added

- Added TopoJSON `Topology` support to `createGeoRegionMapSeries()` with optional `topoObjectName`.
- Added real Korea province TopoJSON data to the Korea Region Map StackBlitz example with source license notes.

### Fixed

- Replaced the temporary block-shaped Korea map example geometry with real province boundary data.

### Packages

- Published `@keneth80/k-chart@1.12.1`.

## 1.12.0 - 2026-07-03

### Added

- Added `zoom` support to `createGeoRegionMapSeries()` for wheel zoom, drag pan, and in-chart zoom controls.

### Changed

- Updated the Korea Region Map example to use centroid labels and choropleth colors instead of dense callout guide lines.
- Documented region map zoom options in the functional API guide and configuration reference.

### Packages

- Published `@keneth80/k-chart@1.12.0`.

## 1.11.0 - 2026-07-02

### Added

- Added `createGeoRegionMapSeries()` for SVG choropleth/region maps backed by user-provided GeoJSON.
- Added `createWorldCountryMapSeries()` with built-in `world-atlas` country geometry for country-level color maps.
- Added region map hover highlight, click callbacks, tooltip formatting, centroid labels, and callout labels.
- Added Korea Region Map and World Country Map StackBlitz examples.

### Changed

- Documented region map usage and linked the new map examples from README and the functional API guide.

### Packages

- Published `@keneth80/k-chart@1.11.0`.

## 1.10.0 - 2026-07-02

### Added

- Added a beginner-friendly preset API with `createLineChart()`, `createColumnChart()`, `createPieChart()`, and `createDoughnutChart()`.
- Added the chainable `chartConfig(data)` builder for composing common charts before dropping down to the full functional API.
- Added a `@keneth80/k-chart/presets` export path for lightweight beginner imports.
- Added a Simple API StackBlitz example for quick browser-based experimentation.
- Added chart animation configuration for series enter/update rendering, including SVG line, Canvas line, WebGL line, column, stacked column, plot, pie, doughnut, and radial examples.

### Changed

- Updated README and functional API docs with beginner quick starts, builder examples, and animation usage.

### Fixed

- Added segment-level hover and tooltip behavior for preset pie and doughnut charts.

### Packages

- Published `@keneth80/k-chart@1.10.0`.

## 1.9.0 - 2026-06-28

### Added

- Added the optional `@keneth80/k-chart-three` package for integrating Three.js scenes as KChart custom series.
- Added `createKThreeScene()` for reusable Three.js renderer, camera, lights, resize, pointer, and OrbitControls lifecycle management.
- Added `createThreeWaferSeries()` and `createWaferMonitorObject()` for semiconductor wafer monitoring with instanced die rendering, status colors, hover highlighting, and die click callbacks.
- Added `createWaferDies()` mock data generation for wafer demos and examples.
- Added a Three.js Wafer Monitor demo and usage snippet to the KChart playground.

### Fixed

- Ensured Three.js wafer canvases receive drag and wheel events by restoring canvas `pointer-events`, `touch-action`, cursor, and interaction z-index after KChart canvas layer updates.

### Packages

- Published `@keneth80/k-chart@1.9.0`.
- Published `@keneth80/k-chart-three@0.1.0`.

## 1.8.2 - 2026-06-26

### Added

- Added `realisticAtmosphere.disableLightingInFlatModes` to `@keneth80/k-chart-cesium` so applications can choose whether Cesium lighting remains active in 2D and Columbus View flat-map modes.

### Fixed

- Disabled Cesium globe lighting, ground atmosphere, and sky atmosphere automatically in flat-map modes by default, preventing the 3D day/night shadow from covering flat maps.

### Packages

- Published `@keneth80/k-chart-cesium@0.1.5`.
- Published `@keneth80/k-chart@1.8.2`.

## 1.8.1 - 2026-06-26

### Added

- Added `initialView` to `@keneth80/k-chart-cesium` so applications can set the first Cesium camera longitude, latitude, height, heading, pitch, and roll.
- Documented practical Cesium route setup guidance for dashboard panels, including camera height recommendations, `flyToOnAdd`, Natural Earth imagery, and provider/license cautions.

### Changed

- Updated the Cesium route demo to start from a stable Asia-Pacific camera view instead of relying on Cesium's default home camera.
- Reduced the demo atmosphere intensity so the Natural Earth texture remains visible instead of reading as a plain blue globe.

### Fixed

- Fixed the Cesium route demo appearing too low or too zoomed-in when timeline and animation controls were visible.

### Packages

- Published `@keneth80/k-chart-cesium@0.1.4`.
- Published `@keneth80/k-chart@1.8.1`.

## 1.8.0 - 2026-06-25

### Added

- Added `drilldown.transition` with `warp`, `cloud`, and `none` modes.
- Added a Canvas cloud-cover transition that waits for asynchronous external-map loading before revealing the destination.
- Added reverse cloud cover when returning from a flat map to the globe.
- Added the optional `@keneth80/k-chart-cesium` package for CesiumJS globes, static routes, timestamped movement playback, camera tracking, live route samples, and GeoJSON `LineString` input.
- Added a lazy-loaded Cesium route demo and Webpack asset deployment for Cesium Workers, ThirdParty, Assets, and Widgets.
- Added provider-neutral Cesium imagery, terrain, ion token, and attribution injection so applications own their map-data licensing choices.
- Added `realisticAtmosphere` for Cesium globe base color, sun lighting, ground atmosphere, and sky atmosphere tuning.
- Added a more natural SVG globe ocean gradient, atmosphere glow, land palette, and marker styling.

### Changed

- Slowed the recommended cloud transition to five seconds and delayed the opaque cover until the clouds have visibly gathered.
- Added separate `coverDuration` and `revealDuration` controls plus `respectReducedMotion` for preserving exact transition timing.
- Updated the Cesium demo to use the bundled Natural Earth II texture provider instead of road-map tiles, making the globe read more like Earth while keeping provider selection explicit.
- Documented CesiumJS, Cesium ion, and third-party provider licensing boundaries and clarified that KChart does not bundle map, terrain, satellite, or 3D Tiles data.

### Packages

- Published `@keneth80/k-chart@1.8.0`.
- Published `@keneth80/k-chart-cesium@0.1.0`.

## 1.7.1 - 2026-06-19

### Fixed

- Fixed automatic globe drilldown selecting a city such as Seoul while opening the flat map at a stale viewport coordinate in another region.
- Preserved the selected marker's latitude and longitude when wheel or button zoom crosses the automatic map threshold.
- Restored the globe automatically when MapLibre style or tile initialization fails instead of leaving an empty external-map view.
- Allowed local webpack HMR connections from both `localhost` and `127.0.0.1` without `Invalid Host/Origin header` errors.

### Packages

- Published `@keneth80/k-chart@1.7.1`.
- Published `@keneth80/k-chart-maplibre@0.1.1`.

## 1.7.0 - 2026-06-19

### Added

- Added `createTooltipNoteOption()` for pinning hover tooltip snapshots as editable chart annotations.
- Added draggable tooltip note headers, chart-bound position constraints, delete controls, memo textareas, and `onChange` synchronization.
- Added a Three.js custom-series example that renders the Aries constellation with glowing stars and linked nodes.
- Added reusable MapLibre place parsing and city-based place resolver utilities.
- Added public package entry points for `core`, `series`, `options`, `utils`, and `worker`.

### Changed

- Split the chart runtime into dedicated core, series, option, worker, and utility modules while preserving the root package API.
- Kept pinned annotations independent from normal hover tooltips so chart inspection continues while notes remain visible.
- Updated the playground, README, functional API guide, and handoff documentation for the modular imports and tooltip note workflow.

### Fixed

- Constrained manually positioned tooltip notes to the chart bounds after dragging or resizing.
- Prevented note delete and textarea interactions from being interpreted as header dragging.

## 1.6.0 - 2026-06-18

### Added

- Added optional globe marker drilldown with `mode: 'zoom'` for same-globe coordinate focus and `mode: 'map'` for focused Mercator map mode, both with a lightweight warp overlay and return control.
- Added separate Globe Zoom and Globe Map demo entries so zoom focus and flat-map drilldown can be tested independently.
- Added `mode: 'external-map'` for integrating a real tile map after the globe warp transition.
- Added the optional `@keneth80/k-chart-maplibre` adapter package with MapLibre place markers, address popups, map navigation, and a return-to-globe bridge.
- Added automatic map transition thresholds that use the globe's settled center coordinate after dragging.

### Changed

- Smoothed the globe-to-map transition into camera focus, centered warp, and delayed map reveal stages.
- Automatic zoom drilldown now preserves the coordinate being viewed instead of recentering on a nearby marker.
- Reused MapLibre maps are positioned at the next destination before becoming visible.
- Marker activation now occurs on stationary pointer release and is cancelled after more than 5px of movement.

### Fixed

- Fixed incorrect city selection when wheel zooming near a marker.
- Fixed low-zoom marker input being captured by globe dragging.
- Fixed unsafe globe zoom restoration when returning from the flat map.
- Fixed previous city content briefly appearing during a subsequent map transition.

## 1.5.0 - 2026-06-14

### Added

- Added `createSvgGlobeSeries` for draggable SVG orthographic globe maps with latitude/longitude markers and marker click callbacks.
- Added a default World Atlas 110m land layer for globe maps, with `landVisible` and `landGeoJson` controls.
- Added feature-level `landFill`, `landStroke`, and `landOpacity` styling callbacks for globe map land/country layers.
- Added optional globe wheel, pinch, and in-chart button zoom controls through `createSvgGlobeSeries({ zoom })`.
- Changed the default globe land rendering to a smooth World Atlas land layer with country borders as a mesh; country fills remain available through `landMode: 'countries'`.

## 1.4.0 - 2026-06-13

### Added

- Added `createCanvasCandlestickSeries` for Canvas OHLC candlestick charts.
- Added axis `domainFields` support so one axis can derive its domain from multiple fields such as `low` and `high`.
- Added `zoom.wheelZoom` and `zoom.gestureZoom` options to separate PC wheel/trackpad zoom from mobile touch gesture zoom.
- Added candlestick `colorMode: 'previous-close'` and `previousCloseField` support for previous-close based stock coloring.

## 1.3.0

### Added

- Added chart-level `zoom` configuration for number and time axes.
- Added `zoom.mode` support for `wheel`, `select`, and `both`.
- Added wheel/trackpad zoom, drag pan, double-click reset, and drag-selection zoom interactions.
- Added zoom callback context with visible x/y domains and active transform state.
- Enabled zoom examples for Canvas BigData and WebGL BigData demos.
- Added `d3-zoom` as a runtime dependency and direct `@types/d3-zoom` typing support.

### Changed

- Updated the functional API guide and README with zoom usage examples.
- Preserved initial axes separately from active zoom axes so reset returns to the original domain.

## 1.2.0

### Added

- Added `startKChartRenderWorker` for OffscreenCanvas worker rendering.
- Added optional `asyncRender` support for Canvas and WebGL line series.
- Added automatic main-thread fallback when OffscreenCanvas or a worker factory is unavailable.
- Optimized WebGL point rendering with an interleaved position/size buffer.
- Reduced WebGL line renderer array conversion overhead by building typed arrays directly.

## 1.1.0

### Added

- Added exported `downsampleLTTB` utility for generic TypeScript data arrays.
- Added optional LTTB `downsample` support for SVG, Canvas, and WebGL line series.

## 1.0.0

### Added

- Published KChart as a class-free functional TypeScript chart runtime.
- Added SVG, Canvas, and WebGL series renderer factories.
- Added `createCustomSeries` for custom SVG, Canvas, and WebGL visualizations.
- Added chart options for spec areas, guide lines, cursor lines, legends, and tooltips.
- Added optional `crossFilter` support for large numeric/time zoom-in ranges.
- Added dark/light demo styling and chart style options.

### Changed

- Refactored chart creation toward functional APIs.
- Exposed `KChartController` for UI-friendly integration and lifecycle control.
- Migrated build tooling to modern Babel, Webpack, and TypeScript versions.

### Migration Notes

- Use imports from `@keneth80/k-chart`.
- Use `createKChart(...)` and series factory functions instead of class-based chart construction.
