import * as https from "https";
import * as fs from "fs";
import * as path from "path";

export interface McpServer {
  name: string;
  description: string;
  command: string;
  args: string[];
  envVars: string[];
  tags: string[];
  homepage: string;
}

interface Registry {
  version: string;
  servers: McpServer[];
}

// Fetched from the repo's raw content when published; falls back to local file
const REGISTRY_URL =
  "https://raw.githubusercontent.com/amriteshanand/mcp-hub/main/packages/mcp-hub/registry/servers.json";

const LOCAL_REGISTRY = path.join(__dirname, "..", "registry", "servers.json");

function fetchUrl(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        if (res.statusCode === 301 || res.statusCode === 302) {
          fetchUrl(res.headers.location!).then(resolve).catch(reject);
          return;
        }
        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode}`));
          return;
        }
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => resolve(data));
      })
      .on("error", reject);
  });
}

export async function fetchRegistry(registryUrl?: string): Promise<McpServer[]> {
  const url = registryUrl ?? REGISTRY_URL;

  try {
    const raw = await fetchUrl(url);
    const data: Registry = JSON.parse(raw);
    return data.servers;
  } catch {
    // Fall back to local bundled registry
    if (fs.existsSync(LOCAL_REGISTRY)) {
      const raw = fs.readFileSync(LOCAL_REGISTRY, "utf-8");
      const data: Registry = JSON.parse(raw);
      return data.servers;
    }
    throw new Error("Could not fetch registry and no local fallback found.");
  }
}

export function searchServers(servers: McpServer[], query: string): McpServer[] {
  const q = query.toLowerCase();
  return servers.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.tags.some((t) => t.toLowerCase().includes(q))
  );
}
