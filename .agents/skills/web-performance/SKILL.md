---
name: web-performance
description: Audit or improve BDU Calculator's page speed, Core Web Vitals, and interaction responsiveness using field data, Lighthouse, PageSpeed Insights, and Chrome DevTools.
---

# Web Performance

## Measure

- Identify the affected route, device class, and user journey. For BDU Calculator, consider the landing page load and representative calculator interactions such as entering grades and recalculating. Confirm the actual controls before profiling.
- For a public deployment, use the PageSpeed Insights Chrome UX Report (CrUX) field section or Search Console's Core Web Vitals report when available. Record the device class, reporting period, and whether the numbers describe the URL, origin, or a Search Console URL group. Mark absent field data as unavailable. CrUX uses a rolling 28-day window, so deployed fixes take time to appear.
- The good thresholds at the 75th percentile are LCP ≤ 2.5 s, INP ≤ 200 ms, and CLS ≤ 0.1. Assess mobile and desktop independently. Use the [web.dev metric definitions](https://web.dev/articles/vitals) and [Google Search Central guidance](https://developers.google.com/search/docs/appearance/core-web-vitals) when interpreting results.
- For local diagnosis, inspect the project scripts and use the production Vite build and preview when permitted. Use Lighthouse or a Chrome DevTools trace with documented browser version, viewport, throttling, and cache state. For comparisons, repeat under matched settings and report the median and run-to-run spread. Use Lighthouse Total Blocking Time as a startup diagnostic. Reproduce actual interactions in the Performance panel to investigate responsiveness. Field INP requires interaction data. See [why lab and field results differ](https://web.dev/articles/lab-and-field-data-differences).

## Diagnose and verify

- **LCP.** Identify the LCP element and inspect time to first byte, resource discovery delay, download time, and render delay. Prioritize the measured bottleneck. If a critical image is slow to start, make it discoverable early and keep it eager-loaded. [Optimize LCP](https://web.dev/articles/optimize-lcp)
- **INP.** Trace the affected input or click and locate the time spent waiting for the main thread, processing callbacks, and rendering the following frame. Check script evaluation, synchronous calculation or rendering work, and forced layout when the trace points to them. [Optimize INP](https://web.dev/articles/optimize-inp)
- **CLS.** Inspect shift clusters during load and after interaction. Find elements that caused movement, then consider reserving space for media or delayed UI and checking font swaps. [Optimize CLS](https://web.dev/articles/optimize-cls)
- For each finding, give the route and interaction, measurement source and conditions, supporting trace or audit evidence, and the proposed fix. When asked to implement, repeat the same measurements and verify that the calculator produces the same results for the same inputs.
