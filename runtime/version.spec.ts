import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, beforeEach, expect, test } from "vitest";
import { bumpVersion, connectorVersion, readConnectorVersion, readPackageVersion } from "./version.ts";

let directory: string;
let versionUrl: URL;
let packageJsonUrl: URL;

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), "cloud-connector-version-"));
  versionUrl = pathToFileURL(join(directory, "version"));
  packageJsonUrl = pathToFileURL(join(directory, "package.json"));
  await writeFile(packageJsonUrl, JSON.stringify({ version: "1.1.1" }));
});

afterEach(async () => {
  await rm(directory, { recursive: true, force: true });
});

test("connectorVersion is the next patch of package.json as development build outside the image", async () => {
  const { default: packageJson } = await import("../package.json", { with: { type: "json" } });

  expect(connectorVersion).toStrictEqual(`${bumpVersion(packageJson.version, "patch")}-dev`);
});

test("readConnectorVersion falls back to the next patch of package.json with -dev", () => {
  expect(readConnectorVersion(versionUrl, packageJsonUrl)).toStrictEqual("1.1.2-dev");
});

test("readConnectorVersion reads the version written by the image build", async () => {
  await writeFile(versionUrl, "1.1.2-dev.1f4a153\n");
  expect(readConnectorVersion(versionUrl, packageJsonUrl)).toStrictEqual("1.1.2-dev.1f4a153");

  await writeFile(versionUrl, "1.1.1\n");
  expect(readConnectorVersion(versionUrl, packageJsonUrl)).toStrictEqual("1.1.1");
});

test("readConnectorVersion rejects a version file that is not a version", async () => {
  for (const content of ["", "-dev", "v1.1.1", "1.1.1\r\nX-Injected: 1"]) {
    await writeFile(versionUrl, content);

    expect(() => readConnectorVersion(versionUrl, packageJsonUrl)).toThrow("must contain a version like 1.2.3");
  }
});

test("readPackageVersion rejects a package.json without a version", async () => {
  await writeFile(packageJsonUrl, JSON.stringify({ name: "no-version" }));

  expect(() => readPackageVersion(packageJsonUrl)).toThrow("must contain a string version");
});

test("bumps semantic versions", () => {
  expect(bumpVersion("1.0.0", "patch")).toStrictEqual("1.0.1");
  expect(bumpVersion("1.2.3", "minor")).toStrictEqual("1.3.0");
  expect(bumpVersion("0.8.7", "major")).toStrictEqual("1.0.0");
  expect(() => bumpVersion("v1.0.0", "patch")).toThrow("Version must use MAJOR.MINOR.PATCH");
});

test("rejects versions that are not MAJOR.MINOR.PATCH", () => {
  expect(() => bumpVersion("1.2", "minor")).toThrow("Version must use MAJOR.MINOR.PATCH, got 1.2");
  expect(() => bumpVersion("1.2.3-rc.1", "patch")).toThrow("Version must use MAJOR.MINOR.PATCH, got 1.2.3-rc.1");
});
