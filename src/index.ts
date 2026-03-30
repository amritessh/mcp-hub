#!/usr/bin/env node
import { Command } from "commander";
import * as readline from "readline";
import { fetchRegistry, searchServers } from "./registry";
import {
  installServer,
  uninstallServer,
  isInstalled,
  listInstalled,
} from "./installer";

const program = new Command();

program
  .name("mcp-hub")
  .description("Community registry for MCP servers — add any MCP server to Claude Code instantly")
  .version("0.1.0");

// LIST
program
  .command("list")
  .description("List all available MCP servers in the registry")
  .option("--registry <url>", "Custom registry URL")
  .option("--installed", "Show only installed servers")
  .action(async (opts) => {
    if (opts.installed) {
      const installed = listInstalled();
      if (installed.length === 0) {
        console.log("No MCP servers installed yet. Run: mcp-hub install <name>");
        return;
      }
      console.log(`\nInstalled MCP servers (${installed.length}):\n`);
      installed.forEach((name) => console.log(`  ✓ ${name}`));
      return;
    }

    const servers = await fetchRegistry(opts.registry);
    const installed = listInstalled();
    console.log(`\nAvailable MCP servers (${servers.length}):\n`);
    for (const s of servers) {
      const mark = installed.includes(s.name) ? "✓" : " ";
      const tags = s.tags.join(", ");
      console.log(`  [${mark}] ${s.name.padEnd(35)} ${s.description}`);
      console.log(`        tags: ${tags}\n`);
    }
    console.log(`\nInstall with: mcp-hub install <name>`);
  });

// SEARCH
program
  .command("search <query>")
  .description("Search the registry by name, description, or tags")
  .option("--registry <url>", "Custom registry URL")
  .action(async (query: string, opts) => {
    const servers = await fetchRegistry(opts.registry);
    const results = searchServers(servers, query);
    if (results.length === 0) {
      console.log(`No servers found matching "${query}"`);
      return;
    }
    const installed = listInstalled();
    console.log(`\nFound ${results.length} server(s) matching "${query}":\n`);
    for (const s of results) {
      const mark = installed.includes(s.name) ? " (installed)" : "";
      console.log(`  ${s.name}${mark}`);
      console.log(`    ${s.description}`);
      console.log(`    tags: ${s.tags.join(", ")}`);
      console.log(`    homepage: ${s.homepage}\n`);
    }
  });

// SHOW
program
  .command("show <name>")
  .description("Show details about a specific MCP server")
  .option("--registry <url>", "Custom registry URL")
  .action(async (name: string, opts) => {
    const servers = await fetchRegistry(opts.registry);
    const server = servers.find((s) => s.name === name);
    if (!server) {
      console.error(`Server "${name}" not found. Run: mcp-hub search <query>`);
      process.exit(1);
    }
    const installed = isInstalled(name);
    console.log(`\n${server.name} ${installed ? "(installed)" : ""}`);
    console.log(`  ${server.description}`);
    console.log(`\n  Command:  ${server.command} ${server.args.join(" ")}`);
    if (server.envVars.length > 0) {
      console.log(`  Env vars: ${server.envVars.join(", ")}`);
    }
    console.log(`  Tags:     ${server.tags.join(", ")}`);
    console.log(`  Homepage: ${server.homepage}`);
    console.log(`\nInstall with: mcp-hub install ${server.name}`);
  });

// INSTALL
program
  .command("install <name>")
  .description("Install an MCP server into ~/.claude/settings.json")
  .option("--registry <url>", "Custom registry URL")
  .action(async (name: string, opts) => {
    const servers = await fetchRegistry(opts.registry);
    const server = servers.find((s) => s.name === name);
    if (!server) {
      console.error(`Server "${name}" not found. Run: mcp-hub search <query>`);
      process.exit(1);
    }

    if (isInstalled(name)) {
      console.log(`${name} is already installed.`);
      return;
    }

    // Prompt for required env vars
    const envValues: Record<string, string> = {};
    if (server.envVars.length > 0) {
      console.log(`\n${server.name} requires the following environment variables:`);
      const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
      const question = (prompt: string): Promise<string> =>
        new Promise((resolve) => rl.question(prompt, resolve));

      for (const key of server.envVars) {
        const existing = process.env[key];
        if (existing) {
          console.log(`  ${key}: (using existing env var)`);
          envValues[key] = existing;
        } else {
          const val = await question(`  ${key}: `);
          if (val.trim()) envValues[key] = val.trim();
        }
      }
      rl.close();
    }

    installServer(server, envValues);
    console.log(`\n✓ Installed ${name}`);
    console.log(`  Restart Claude Code for the change to take effect.`);
    if (server.envVars.length > 0) {
      console.log(`\n  Tip: settings saved to ~/.claude/settings.json`);
      console.log(`  A backup was created at ~/.claude/settings.json.bak`);
    }
  });

// UNINSTALL
program
  .command("uninstall <name>")
  .description("Remove an MCP server from ~/.claude/settings.json")
  .action((name: string) => {
    const removed = uninstallServer(name);
    if (removed) {
      console.log(`✓ Removed ${name} from Claude Code settings.`);
      console.log(`  Restart Claude Code for the change to take effect.`);
    } else {
      console.log(`${name} is not installed.`);
    }
  });

program.parse();
