# mcp-hub

**Install any MCP server into Claude Code with one command. A community registry of ready-to-use MCP servers — no hunting, no manual config.**

[![npm version](https://img.shields.io/npm/v/mcp-hub)](https://www.npmjs.com/package/mcp-hub)
[![npm downloads](https://img.shields.io/npm/dm/mcp-hub)](https://www.npmjs.com/package/mcp-hub)
[![MCP servers](https://img.shields.io/badge/MCP%20servers-15-blue)](registry/servers.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[MCP (Model Context Protocol)](https://modelcontextprotocol.io) servers extend Claude Code with new capabilities — query a database, search the web, interact with GitHub, and more. The problem: finding them, configuring them, and wiring them into `~/.claude/settings.json` is tedious.

`mcp-hub` is the package manager for MCP servers. Search a curated registry, install with one command, and get prompted for the env vars you actually need. That's it.

No API key required to use `mcp-hub` itself.

![Demo](demo.gif)

---

## Installation

```bash
# Run directly with npx (no install needed)
npx mcp-hub <command>

# Or install globally for faster startup
npm install -g mcp-hub
mcp-hub <command>
```

---

## Usage

```bash
# List all available MCP servers
npx mcp-hub list

# Search for servers by keyword
npx mcp-hub search postgres
npx mcp-hub search "github issues"

# See details for a specific server
npx mcp-hub show mcp-server-github

# Install a server into Claude Code
npx mcp-hub install mcp-server-postgres

# Remove a server from Claude Code
npx mcp-hub uninstall mcp-server-postgres

# List servers you have installed
npx mcp-hub installed
```

---

## Available Servers

| Name | Description |
|------|-------------|
| `mcp-server-postgres` | Query PostgreSQL databases |
| `mcp-server-sqlite` | Read and write SQLite databases |
| `mcp-server-filesystem` | Read, write, and navigate local files |
| `mcp-server-github` | Search repos, read files, manage issues and PRs |
| `mcp-server-gitlab` | GitLab repos, merge requests, and CI |
| `mcp-server-slack` | Send messages and read channel history |
| `mcp-server-brave-search` | Web search via the Brave Search API |
| `mcp-server-puppeteer` | Browser automation and web scraping |
| `mcp-server-redis` | Read and write Redis key/value store |
| `mcp-server-linear` | Manage Linear issues and projects |
| `mcp-server-sentry` | Query Sentry errors and events |
| `mcp-server-aws` | Interact with AWS services |
| `mcp-server-notion` | Read and write Notion pages and databases |
| `mcp-server-jira` | Manage Jira issues, sprints, and projects |
| `mcp-server-datadog` | Query Datadog metrics, logs, and dashboards |

Run `npx mcp-hub list` for the latest list with descriptions and install counts.

---

## How Install Works

```bash
npx mcp-hub install mcp-server-postgres
```

1. **Looks up the server** in the registry and shows you what it does.
2. **Prompts for required env vars** — for `mcp-server-postgres`, that's your `DATABASE_URL`. Sensitive values are masked while typing.
3. **Backs up your existing config** — saves a copy of `~/.claude/settings.json` to `~/.claude/settings.json.backup` before making any changes.
4. **Writes the server config** — adds the server entry to the `mcpServers` block in `~/.claude/settings.json`.
5. **Tells you to restart Claude Code** — changes take effect after a restart.

The install is fully reversible with `npx mcp-hub uninstall <name>`, which restores the config without the server entry.

---

## Adding Your Server to the Registry

The registry is a single JSON file: [`registry/servers.json`](registry/servers.json). To add your MCP server:

1. Fork this repo
2. Add an entry to `registry/servers.json`:

```json
{
  "name": "mcp-server-yourserver",
  "description": "One sentence description of what this server does.",
  "npm": "mcp-server-yourserver",
  "homepage": "https://github.com/you/mcp-server-yourserver",
  "envVars": [
    {
      "name": "YOUR_API_KEY",
      "description": "API key from your-service.com/settings",
      "required": true,
      "secret": true
    }
  ],
  "command": "npx",
  "args": ["-y", "mcp-server-yourserver"]
}
```

3. Open a pull request

Requirements: the server must be published to npm, have a public homepage or README, and actually work. PRs without a working server will be declined.

---

## Configuration Reference

The `install` command writes to `~/.claude/settings.json` in the format Claude Code expects:

```json
{
  "mcpServers": {
    "postgres": {
      "command": "npx",
      "args": ["-y", "mcp-server-postgres"],
      "env": {
        "DATABASE_URL": "postgres://localhost/mydb"
      }
    }
  }
}
```

You can edit this file manually at any time. `mcp-hub` will not overwrite manual edits to other server entries.

---

## Options

| Flag | Description |
|------|-------------|
| `--json` | Output `list` and `show` results as JSON |
| `--config <path>` | Path to Claude settings file (default: `~/.claude/settings.json`) |
| `--yes` | Skip confirmation prompts during install |

---

## How It Works

`mcp-hub` is a thin CLI with no runtime dependencies beyond Node.js. The registry is bundled with the package and updated on each release. When you run `install`:

1. The server entry is read from the local registry bundle.
2. `readline` prompts collect required env vars.
3. The settings file is read, patched in memory, and written atomically (write to `.tmp`, then rename) to avoid partial writes.
4. A backup is created before any write.

There is no central API. The registry ships with the npm package. To get the latest servers, update `mcp-hub`:

```bash
npm install -g mcp-hub@latest
```

---

## Contributing

Contributions are welcome — especially new server entries and improved install UX. This tool is part of the [claude-tools](https://github.com/your-org/claude-tools) monorepo.

```bash
git clone https://github.com/your-org/claude-tools
cd claude-tools
npm install
cd packages/mcp-hub
npm run dev
```

---

## License

MIT © claude-tools contributors
