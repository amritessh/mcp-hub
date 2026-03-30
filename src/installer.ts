import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import type { McpServer } from "./registry";

const SETTINGS_PATH = path.join(os.homedir(), ".claude", "settings.json");

interface ClaudeSettings {
  mcpServers?: Record<string, McpServerConfig>;
  [key: string]: unknown;
}

interface McpServerConfig {
  command: string;
  args: string[];
  env?: Record<string, string>;
}

function readSettings(): ClaudeSettings {
  if (!fs.existsSync(SETTINGS_PATH)) return {};
  try {
    return JSON.parse(fs.readFileSync(SETTINGS_PATH, "utf-8"));
  } catch {
    throw new Error(`Could not parse ${SETTINGS_PATH} — is it valid JSON?`);
  }
}

function writeSettings(settings: ClaudeSettings): void {
  const dir = path.dirname(SETTINGS_PATH);
  fs.mkdirSync(dir, { recursive: true });

  // Backup existing settings
  if (fs.existsSync(SETTINGS_PATH)) {
    const backup = SETTINGS_PATH + ".bak";
    fs.copyFileSync(SETTINGS_PATH, backup);
  }

  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2) + "\n", "utf-8");
}

export function isInstalled(serverName: string): boolean {
  const settings = readSettings();
  return !!settings.mcpServers?.[serverName];
}

export function installServer(server: McpServer, envValues: Record<string, string>): void {
  const settings = readSettings();
  if (!settings.mcpServers) settings.mcpServers = {};

  // Substitute env var placeholders in args
  const resolvedArgs = server.args.map((arg) => {
    if (arg.startsWith("$")) {
      const key = arg.slice(1);
      return envValues[key] ?? arg;
    }
    return arg;
  });

  const config: McpServerConfig = {
    command: server.command,
    args: resolvedArgs,
  };

  // Add env vars to config if provided
  const envConfig: Record<string, string> = {};
  for (const key of server.envVars) {
    if (envValues[key]) envConfig[key] = envValues[key];
  }
  if (Object.keys(envConfig).length > 0) config.env = envConfig;

  settings.mcpServers[server.name] = config;
  writeSettings(settings);
}

export function uninstallServer(serverName: string): boolean {
  const settings = readSettings();
  if (!settings.mcpServers?.[serverName]) return false;
  delete settings.mcpServers[serverName];
  writeSettings(settings);
  return true;
}

export function listInstalled(): string[] {
  const settings = readSettings();
  return Object.keys(settings.mcpServers ?? {});
}
