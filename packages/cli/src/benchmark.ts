import { runAssertions } from "glitchmuseum-core";
import type { Bundle } from "glitchmuseum-core";

export function benchmarkCatalog(bundles: readonly Bundle[], samples = 7) {
  function measure(bundle: Bundle, mode: "failing" | "corrected") {
    const report = runAssertions(bundle, bundle[mode]);
    const timings = Array.from({ length: samples }, () => {
      const start = performance.now();
      runAssertions(bundle, bundle[mode]);
      return performance.now() - start;
    }).sort((a, b) => a - b);
    return {
      status: report.status,
      medianMs: timings[Math.floor(samples / 2)],
    };
  }
  return bundles.map((bundle) => {
    const failing = measure(bundle, "failing");
    const corrected = measure(bundle, "corrected");
    return {
      exhibitId: bundle.exhibit.id,
      failing,
      corrected,
      detected: failing.status === "fail" && corrected.status === "pass",
    };
  });
}
