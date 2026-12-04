# GlitchMuseum Python SDK

The Python SDK runs the shared evaluator through the GlitchMuseum Node CLI.
Use Python 3.10 or later and Node 24 or 26. Install the SDK from
[PyPI](https://pypi.org/project/glitchmuseum/0.3.0/) and the CLI from npm.

```sh
python -m pip install glitchmuseum==0.3.0
npm install --save-exact glitchmuseum@0.3.0
```

The [GitHub release](https://github.com/fulminegit/glitchmuseum/releases/tag/v0.3.0)
also includes a wheel for offline installation.

Pass parsed JSON objects to `engine.validate`, `engine.verify` or
`engine.compare`. The returned dictionaries use the same report fields
as Node. Set the CLI path to a trusted installed entry point. Evidence
goes to the local child process over stdin. The SDK needs no external model
or account.

## CI conformance

The Python SDK uses the Node CLI's `bridge` command. When using pytest,
provide the CLI location explicitly and assert the structured result.

```python
import json
from pathlib import Path

from glitchmuseum import GlitchMuseum


def test_recorded_run_has_required_evidence():
    engine = GlitchMuseum(Path("node_modules/glitchmuseum/dist/index.js"))
    bundle = json.loads(Path("test/bundle.json").read_text(encoding="utf-8"))
    observed = json.loads(Path("test/observed.json").read_text(encoding="utf-8"))
    report = engine.verify(bundle, observed)
    assert report["status"] == "pass", report["counts"]
```

Generate your observed fixture with trusted hooks. The [FastMCP example](../../examples/mcp/)
shows a local MCP tool error and the recorded handoff evidence the evaluator
expects. Run the SDK's conformance test with `python -m unittest discover -s sdk/python/tests`
after installing the SDK locally.
