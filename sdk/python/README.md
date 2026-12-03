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
