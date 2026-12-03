# Observe a FastMCP tool failure

This maintainer-run example uses fastmcp 4.30.5, the MCP TypeScript SDK and the Core archive from the public GlitchMuseum v0.1.0 release. It runs a local server over stdio. The tool deliberately returns an error while refreshing a read-only index. The test captures the real MCP error flag, then exercises two client handoffs against the pinned GM-005 contract.

## Reproduce

From this directory, with Node.js 24 or 26 installed, run the following commands.

```sh
npm ci --ignore-scripts
npm test
```

The test fails if the MCP call does not return an error. It also checks that a caller marking the index fresh receives a failing GlitchMuseum verdict, and that a caller acknowledging the error and retaining stale status receives a passing verdict.

The integration uses a deliberately failing test tool. The experiment was authored and run by the GlitchMuseum maintainer. A downstream adoption claim would require a separately verifiable use by an independent project. [FastMCP](https://github.com/punkpeye/fastmcp) · [GlitchMuseum release](https://github.com/fulminegit/glitchmuseum/releases/tag/v0.1.0)
