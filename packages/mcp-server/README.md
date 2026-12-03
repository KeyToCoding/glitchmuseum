# GlitchMuseum MCP server

From this checkout, install dependencies with `npm ci` and run `npm run build`.
Launch the local server with `node packages/mcp-server/dist/index.js`. It
speaks MCP over stdio, so use an MCP client to send requests.

Point your client's local stdio configuration at the built entry point.

```json
{
  "mcpServers": {
    "glitchmuseum": {
      "command": "node",
      "args": [
        "/absolute/path/to/glitchmuseum/packages/mcp-server/dist/index.js"
      ]
    }
  }
}
```

Search uses the repository's built-in catalog. Validation, verification,
comparison and suggestions accept inline JSON evidence. Choose and sanitize
inputs before passing them to a client. The server reads its bundled catalog
and uses the shared evaluator. The tools do not resolve paths in inputs or
run tools recorded in evidence. Use `npm test` to exercise stdio with the
official MCP client.

## Registry metadata

The candidate manifest at [server.json](server.json) declares local stdio
and an npm distribution. Its namespace matches the package's `mcpName`.
Registry submission requires a matching published npm version and the
owner's authorization through GitHub. See the [MCP Registry quickstart](https://github.com/modelcontextprotocol/registry/blob/main/docs/modelcontextprotocol-io/quickstart.mdx).

## Claude Code and Codex CLI

After building the checkout, replace the example path with the absolute
path to the local server entry point.

```sh
claude mcp add --transport stdio glitchmuseum -- node "/absolute/path/to/glitchmuseum/packages/mcp-server/dist/index.js"
codex mcp add glitchmuseum -- node "/absolute/path/to/glitchmuseum/packages/mcp-server/dist/index.js"
```

These commands follow the clients' documented stdio configuration. The
server's automated integration tests use the official MCP SDK client.
[Claude Code setup](https://code.claude.com/docs/en/mcp#option-3-add-a-local-stdio-server) ·
[Codex setup](https://learn.chatgpt.com/docs/extend/mcp?surface=cli#configure-with-the-cli)
