# Sightline: notes for AI coding agents

Website audit tool in TypeScript (strict). Write new code in TypeScript, not JavaScript.

- Using the tool from code: [docs/details/README.md](docs/details/README.md), or `sightline details <language> <task>`, or the MCP tool `get_details`.
- How it fits together: [docs/details/ARCHITECTURE.md](docs/details/ARCHITECTURE.md).
- Engine: `src/engine` (entry `index.ts`, `runAudit`). CLI: `src/cli`. MCP: `src/mcp`. Website: `web/`.
- Check your work: `npm run typecheck`, `npm test`, `npm run coverage`.
- Logo: edit only `logo/logo.svg`, then `npm run icon` and `npm run check:icons`.
- `docs/details/<language>/` is generated: edit `src/engine/details/`, then `npm run docs:details`.
- Never interact with a website (memory test, key verification) without the owner's permission.
