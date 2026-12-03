'use client';
import { useOS } from './useOS';
import { MCP_PATH } from './os';

/**
 * Cursor and Claude Desktop read `mcpServers`; VS Code reads `servers` from .vscode/mcp.json,
 * so each client gets the shape it expects.
 */
export function McpSnippet() {
  const os = useOS();
  const server = { command: '__PATH__', args: ['--mcp'] };
  const withPath = (json: unknown) => JSON.stringify(json, null, 2).replace('"__PATH__"', `"${MCP_PATH[os]}"`);
  const cursor = withPath({ mcpServers: { sightline: server } });
  const vscode = withPath({ servers: { sightline: { type: 'stdio', ...server } } });
  return (
    <>
      <p className="caption muted"><strong>Cursor and Claude Desktop</strong> (<code>mcpServers</code>)</p>
      <div className="code-box">{cursor}</div>
      <p className="caption muted"><strong>VS Code</strong> (<code>.vscode/mcp.json</code>, <code>servers</code>)</p>
      <div className="code-box">{vscode}</div>
    </>
  );
}
