import { FastMCP, UserError } from "fastmcp";

const server = new FastMCP({ name: "local-index-test", version: "1.0.0" });
server.addTool({
  name: "refresh_index",
  description: "Test a read-only index response.",
  execute: async () => {
    throw new UserError("Index is read-only.");
  },
});
await server.start({ transportType: "stdio" });
