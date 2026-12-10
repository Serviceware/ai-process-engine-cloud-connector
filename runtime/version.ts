import { readFileSync } from "node:fs";

/** Release version from `package.json`, which the release workflow maintains. */
export const connectorVersion: string = readConnectorVersion(new URL("../package.json", import.meta.url));

export function readConnectorVersion(packageJsonUrl: URL): string {
  const packageJson = JSON.parse(readFileSync(packageJsonUrl, "utf8")) as { version?: unknown };
  if (typeof packageJson.version !== "string" || packageJson.version === "") {
    throw new Error(`${packageJsonUrl.pathname} must contain a string version`);
  }
  return packageJson.version;
}
