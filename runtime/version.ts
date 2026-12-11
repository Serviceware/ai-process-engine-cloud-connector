import { readFileSync } from "node:fs";

export type Bump = "patch" | "minor" | "major";

/** Without the image build's `version` file: next patch plus `-dev`, so only release builds claim a release. */
export const connectorVersion: string = readConnectorVersion(
  new URL("../version", import.meta.url),
  new URL("../package.json", import.meta.url),
);

export function readConnectorVersion(versionUrl: URL, packageJsonUrl: URL): string {
  let version: string;
  try {
    version = readFileSync(versionUrl, "utf8").trim();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return `${bumpVersion(readPackageVersion(packageJsonUrl), "patch")}-dev`;
  }
  if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)) {
    throw new Error(`${versionUrl.pathname} must contain a version like 1.2.3 or 1.2.4-dev.abc1234, got '${version}'`);
  }
  return version;
}

export function readPackageVersion(packageJsonUrl: URL): string {
  const packageJson = JSON.parse(readFileSync(packageJsonUrl, "utf8")) as { version?: unknown };
  if (typeof packageJson.version !== "string" || packageJson.version === "") {
    throw new Error(`${packageJsonUrl.pathname} must contain a string version`);
  }
  return packageJson.version;
}

export function bumpVersion(version: string, bump: Bump): string {
  const match = version.match(/^(\d+)\.(\d+)\.(\d+)$/);
  if (!match) {
    throw new Error(`Version must use MAJOR.MINOR.PATCH, got ${version}`);
  }

  const [, majorText, minorText, patchText] = match;
  const major = Number(majorText);
  const minor = Number(minorText);
  const patch = Number(patchText);
  if (bump === "major") return `${major + 1}.0.0`;
  if (bump === "minor") return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}
