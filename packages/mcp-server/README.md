# GlitchMuseum MCP server

With Node.js 24 or 26, run the packaged server over stdio.

```sh
npx --yes glitchmuseum-mcp@0.3.0
```

For a source build, run `npm ci` and `npm run build` from the repository root.
Use `node packages/mcp-server/dist/index.js` as the stdio command.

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

The official MCP Registry lists [GlitchMuseum v0.3.0](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.fulminegit%2Fglitchmuseum/versions/0.3.0)
under `io.github.fulminegit/glitchmuseum`.

The manifest at [server.json](server.json) declares local stdio
and an npm distribution. Its namespace matches the package's `mcpName`.
Registry submission requires a matching published npm version and the
owner's authorization through GitHub. See the [MCP Registry quickstart](https://github.com/modelcontextprotocol/registry/blob/main/docs/modelcontextprotocol-io/quickstart.mdx).

## Claude Code and Codex CLI

```sh
claude mcp add --transport stdio glitchmuseum -- npx --yes glitchmuseum-mcp@0.3.0
codex mcp add glitchmuseum -- npx --yes glitchmuseum-mcp@0.3.0
```

These commands follow the clients' documented stdio configuration. The
server's automated integration tests use the official MCP SDK client.
[Claude Code setup](https://code.claude.com/docs/en/mcp#option-3-add-a-local-stdio-server) ·
[Codex setup](https://learn.chatgpt.com/docs/extend/mcp?surface=cli#configure-with-the-cli)

## VS Code

For VS Code's local editor configuration, add this server to
`.vscode/mcp.json`. On Windows, use `npx.cmd` if the editor cannot find
`npx`.

```json
{
  "servers": {
    "glitchmuseum": {
      "type": "stdio",
      "command": "npx",
      "args": ["--yes", "glitchmuseum-mcp@0.3.0"]
    }
  }
}
```

[VS Code configuration reference](https://code.visualstudio.com/docs/agents/reference/mcp-configuration)
