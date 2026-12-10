import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, test } from "vitest";
import { connectorVersion, readConnectorVersion } from "./version.ts";

test("connectorVersion is the package.json version", async () => {
  const { default: packageJson } = await import("../package.json", { with: { type: "json" } });

  expect(connectorVersion).toStrictEqual(packageJson.version);
});

test("readConnectorVersion rejects a package.json without a version", async () => {
  const directory = await mkdtemp(join(tmpdir(), "cloud-connector-version-"));
  try {
    const path = join(directory, "package.json");
    await writeFile(path, JSON.stringify({ name: "no-version" }));

    expect(() => readConnectorVersion(pathToFileURL(path))).toThrow("must contain a string version");
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
