# mcp-hub

**The community registry for MCP servers. Install any MCP server into Claude Code with one command.**

[![npm version](https://img.shields.io/npm/v/mcp-hub)](https://www.npmjs.com/package/mcp-hub)
[![npm downloads](https://img.shields.io/npm/dm/mcp-hub)](https://www.npmjs.com/package/mcp-hub)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18-brightgreen)](https://nodejs.org)

[MCP (Model Context Protocol)](https://modelcontextprotocol.io) servers extend Claude Code with new capabilities — query databases, search the web, interact with APIs, automate browsers, and more. But finding, configuring, and installing them is tedious.

`mcp-hub` is the `npm` for MCP servers. Browse a curated registry, install with one command, and get back to building.

![Demo](demo.gif)

---

## Why this exists

Claude Code's real power comes from MCP servers — tools that let Claude interact with your actual systems. But the ecosystem is fragmented. Servers are scattered across GitHub, configs are manually written, and every developer reinvents the same setup steps.

`mcp-hub` solves this with:
- A **curated, community-maintained registry** of MCP servers
- A **one-command installer** that handles `~/.claude/settings.json` for you
- **No API key needed** — it's just a registry + a file editor

---

## Installation

```bash
npx @amritessh/mcp-hub <command>              # run without installing
npm install -g @amritessh/mcp-hub             # or install globally
```

Requires Node.js 18+. No API keys needed.

---

## Usage

### Browse all available servers

```bash
npx @amritessh/mcp-hub list
```

```
Available MCP servers (15):

  [ ] mcp-server-postgres       Query and inspect PostgreSQL databases
        tags: database, sql, postgres

  [ ] mcp-server-github         Interact with GitHub — repos, issues, PRs
        tags: github, git, vcs

  [✓] mcp-server-slack          Read Slack channels, search messages, post replies
        tags: slack, messaging, communication
  ...

Install with: mcp-hub install <name>
```

The `[✓]` mark shows servers you've already installed.

### Search by keyword or tag

```bash
npx @amritessh/mcp-hub search postgres
npx @amritessh/mcp-hub search database
npx @amritessh/mcp-hub search monitoring
```

### See full details about a server

```bash
npx @amritessh/mcp-hub show mcp-server-github
```

```
mcp-server-github
  Interact with GitHub — search repos, read files, manage issues and PRs

  Command:  npx -y @modelcontextprotocol/server-github
  Env vars: GITHUB_TOKEN
  Tags:     github, git, vcs
  Homepage: https://github.com/modelcontextprotocol/servers/...

Install with: mcp-hub install mcp-server-github
```

### Install a server

```bash
npx @amritessh/mcp-hub install mcp-server-postgres
```

If the server requires environment variables, you'll be prompted:

```
mcp-server-postgres requires the following environment variables:
  DATABASE_URL: postgresql://localhost:5432/mydb
```

Then it writes to `~/.claude/settings.json` (with a backup at `.bak`):

```json
{
  "mcpServers": {
    "mcp-server-postgres": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-postgres", "postgresql://localhost:5432/mydb"],
      "env": {
        "DATABASE_URL": "postgresql://localhost:5432/mydb"
      }
    }
  }
}
```

**Restart Claude Code** after installing for the server to take effect.

### List installed servers

```bash
npx @amritessh/mcp-hub list --installed
```

### Uninstall a server

```bash
npx @amritessh/mcp-hub uninstall mcp-server-postgres
```

---

## Commands

| Command | Description |
|---|---|
| `mcp-hub list` | List all servers in the registry |
| `mcp-hub list --installed` | List only your installed servers |
| `mcp-hub search <query>` | Search by name, description, or tag |
| `mcp-hub show <name>` | Show full details for a server |
| `mcp-hub install <name>` | Install a server into Claude Code |
| `mcp-hub uninstall <name>` | Remove a server from Claude Code |

### Options

| Flag | Description |
|---|---|
| `--registry <url>` | Use a custom registry URL instead of the default |

---

## Available servers

| Server | Description | Tags |
|---|---|---|
| `mcp-server-postgres` | Query PostgreSQL databases | database, sql |
| `mcp-server-sqlite` | Read/write SQLite databases | database, sql |
| `mcp-server-filesystem` | Local filesystem access | filesystem |
| `mcp-server-github` | GitHub repos, issues, PRs | github, git |
| `mcp-server-gitlab` | GitLab repos, MRs, CI | gitlab, git |
| `mcp-server-slack` | Read/post Slack messages | slack, messaging |
| `mcp-server-brave-search` | Web search via Brave API | search, web |
| `mcp-server-puppeteer` | Browser automation | browser, scraping |
| `mcp-server-redis` | Read/write Redis | database, cache |
| `mcp-server-linear` | Manage Linear issues | project-management |
| `mcp-server-sentry` | Query Sentry errors | observability |
| `mcp-server-aws` | AWS services (S3, Lambda…) | aws, cloud |
| `mcp-server-notion` | Read/write Notion pages | docs |
| `mcp-server-jira` | Manage Jira tickets | project-management |
| `mcp-server-datadog` | Query metrics and logs | observability |

---

## How it works

```
Registry (registry/servers.json in this repo, hosted on GitHub)
  ↓
CLI fetches registry from raw.githubusercontent.com (always fresh)
  ↓ install
Prompts for required env vars
  ↓
Reads ~/.claude/settings.json
Creates backup at ~/.claude/settings.json.bak
Adds mcpServers entry
Writes updated settings
  ↓
Restart Claude Code → server is active
```

**No backend.** The registry is a JSON file in this GitHub repo. No servers, no databases, no auth.

**Always fresh.** The CLI fetches the registry from GitHub on every run, so newly added servers appear instantly without updating the CLI.

**Safe installs.** Existing settings are backed up before any changes. If something goes wrong, restore with `cp ~/.claude/settings.json.bak ~/.claude/settings.json`.

---

## Adding your MCP server to the registry

Open a pull request adding an entry to `registry/servers.json`:

```json
{
  "name": "mcp-server-your-tool",
  "description": "One sentence: what this server lets Claude do",
  "command": "npx",
  "args": ["-y", "your-npm-package", "$REQUIRED_ENV_VAR"],
  "envVars": ["REQUIRED_ENV_VAR"],
  "tags": ["relevant", "tags"],
  "homepage": "https://github.com/you/your-mcp-server"
}
```

**Schema fields:**

| Field | Required | Description |
|---|---|---|
| `name` | Yes | Unique identifier, use `mcp-server-` prefix |
| `description` | Yes | One sentence describing what Claude can do with it |
| `command` | Yes | Executable to run (`npx`, `node`, `python`, etc.) |
| `args` | Yes | Arguments array. Use `$VAR_NAME` for env var substitution |
| `envVars` | Yes | List of required environment variables (can be empty `[]`) |
| `tags` | Yes | Array of lowercase tags for search |
| `homepage` | Yes | Link to the server's documentation or source |

---

## Using a custom registry

Organizations can host a private registry with internal MCP servers:

```bash
npx @amritessh/mcp-hub list --registry https://your-internal-host/mcp-registry.json
npx @amritessh/mcp-hub install my-internal-server --registry https://your-internal-host/mcp-registry.json
```

---

## Contributing

The registry is the most valuable part — contributions of new MCP servers are very welcome.

```bash
git clone https://github.com/amritessh/mcp-hub
cd mcp-hub
npm install
node dist/index.js list     # test with local registry
```

---

## License

MIT
