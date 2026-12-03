# GlitchMuseum Python SDK

This development package runs the shared evaluator through the GlitchMuseum
Node CLI. Build the monorepo with npm run build, then install this local Python
package with pip install ./sdk/python. Use Node 24 or 26 on PATH.

Set engine = GlitchMuseum("packages/cli/dist/index.js") after importing
GlitchMuseum from glitchmuseum. Pass parsed JSON objects to engine.validate,
engine.verify, or engine.compare. The returned dictionaries use the same
report fields as Node. Treat the CLI path as a trusted executable and keep
fixture paths separate from it. Data goes to the local child process over
stdin. The SDK needs no external model or account.

## CI conformance

The Python SDK uses the Node CLI's `bridge` command, which is available in
the Next Generation candidate. When using pytest, provide the CLI location
explicitly and assert the structured result.

```python
import json
from pathlib import Path

from glitchmuseum import GlitchMuseum


def test_recorded_run_has_required_evidence():
    engine = GlitchMuseum(Path("packages/cli/dist/index.js"))
    bundle = json.loads(Path("test/bundle.json").read_text(encoding="utf-8"))
    observed = json.loads(Path("test/observed.json").read_text(encoding="utf-8"))
    report = engine.verify(bundle, observed)
    assert report["status"] == "pass", report["counts"]
```

Generate your observed fixture with trusted hooks. The [FastMCP example](../../examples/mcp/)
shows a local MCP tool error and the recorded handoff evidence the evaluator
expects. Run the SDK's conformance test with `python -m unittest discover -s sdk/python/tests`
after installing the SDK locally.
