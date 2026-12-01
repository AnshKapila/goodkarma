// Deploys the storefront to Hostinger's Node.js hosting through the Hostinger API:
// upload the source zip, start a build from it, wait for the build, then check
// that the live site serves this commit. The same thing as "Upload website files"
// + redeploy in hPanel, without a person or a machine of ours involved.
//
// Usage: HOSTINGER_API_TOKEN=… SITE_DOMAIN=begoodweargood.com \
//        node hostinger-deploy.mjs <archive.zip> <commit-sha> [message]
//
// Based on Hostinger's own CI script (github.com/hostinger/hostinger-templates,
// .github/scripts/deploy-demos.mjs). API docs: https://developers.hostinger.com

import { readFileSync, appendFileSync } from "node:fs";
import { basename } from "node:path";

const TOKEN = process.env.HOSTINGER_API_TOKEN;
const DOMAIN = process.env.SITE_DOMAIN;
const API = (process.env.HOSTINGER_API_BASE_URL ?? "https://developers.hostinger.com") + "/api/hosting/v1";
const NODE_VERSION = 22;
const CHUNK = 10 * 1024 * 1024;
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const BUILD_TIMEOUT = 20 * MINUTE;
const LIVE_TIMEOUT = 10 * MINUTE;

const [archivePath, sha, message = ""] = process.argv.slice(2);
if (!TOKEN || !DOMAIN || !archivePath || !sha) {
  fail("Usage: HOSTINGER_API_TOKEN=… SITE_DOMAIN=… hostinger-deploy.mjs <archive.zip> <commit-sha> [message]");
}
const archiveName = basename(archivePath);

let username;
try {
  username = await resolveUsername();
  console.log(`Hosting account found for ${DOMAIN}`);

  await retry("upload", 3, 15 * SECOND, () => upload());
  const build = await buildFromArchive();
  await waitForLive();
  summary(`✅ ${DOMAIN} is live on \`${sha.slice(0, 7)}\` (build ${build.uuid}).`);
} catch (err) {
  const hint = / 401: /.test(err.message)
    ? " The HOSTINGER_API_TOKEN secret is wrong, expired or deleted: create a new token and update the secret."
    : "";
  fail(`Deploy failed: ${err.message}.${hint}`);
}

/* ---------- steps ---------- */

async function resolveUsername() {
  const { data } = await api("GET", `websites?domain=${encodeURIComponent(DOMAIN)}&per_page=100`);
  const site = (data ?? []).find((w) => w.domain === DOMAIN && w.vhost_type !== "subdomain");
  if (!site?.username) fail(`The API token can't see the ${DOMAIN} website. Was it created on the account that owns it?`);
  return site.username;
}

async function upload() {
  const creds = await api("POST", "files/upload-urls", { username, domain: DOMAIN });
  const target = `${creds.url.replace(/\/$/, "")}/${archiveName}?override=true`;
  const auth = { "X-Auth": creds.auth_key, "X-Auth-Rest": creds.rest_auth_key };
  const data = readFileSync(archivePath);

  const create = await fetch(target, {
    method: "POST",
    headers: { ...auth, "Tus-Resumable": "1.0.0", "Upload-Length": String(data.length), "Upload-Offset": "0" },
  });
  if (create.status !== 201) throw new Error(`upload create returned ${create.status}: ${(await create.text()).slice(0, 300)}`);

  let offset = 0;
  while (offset < data.length) {
    const chunk = data.subarray(offset, offset + CHUNK);
    const res = await fetch(target, {
      method: "PATCH",
      headers: {
        ...auth,
        "Tus-Resumable": "1.0.0",
        "Upload-Offset": String(offset),
        "Content-Type": "application/offset+octet-stream",
      },
      body: chunk,
    });
    if (res.status !== 204) throw new Error(`upload chunk at ${offset} returned ${res.status}: ${(await res.text()).slice(0, 300)}`);
    offset = Number(res.headers.get("upload-offset") ?? offset + chunk.length);
  }
  console.log(`Uploaded ${archiveName} (${(data.length / 1e6).toFixed(1)} MB)`);
}

async function buildFromArchive() {
  const base = `accounts/${username}/websites/${DOMAIN}/nodejs/builds`;
  // Let Hostinger read package.json in the archive (Next.js, npm, build/start scripts).
  const { available_scripts: _ignored, ...detected } = await api(
    "GET",
    `${base}/settings/from-archive?archive_path=${encodeURIComponent(archiveName)}`,
  );
  const settings = { ...detected, node_version: NODE_VERSION };
  console.log(`Build settings: ${JSON.stringify(settings)}`);

  const build = await api("POST", base, {
    ...settings,
    source_type: "archive",
    source_options: { archive_path: archiveName, message: `${sha.slice(0, 7)} ${message}`.slice(0, 200).trim() },
  });
  console.log(`Build ${build.uuid} started; waiting (usually 2–5 minutes)…`);

  const done = await waitFor("the Hostinger build", BUILD_TIMEOUT, 15 * SECOND, async () => {
    const b = await api("GET", `${base}/${build.uuid}`);
    return ["completed", "failed"].includes(b.state) ? b : null;
  });

  if (done.state !== "completed") {
    const { logs } = await api("GET", `${base}/${build.uuid}/logs?from_line=0`).catch(() => ({}));
    console.log("---- last lines of the Hostinger build log ----");
    console.log((logs ?? "(no log)").split("\n").slice(-80).join("\n"));
    const analysis = await api("GET", `${base}/${build.uuid}/analysis`).catch(() => null);
    if (analysis?.analysis) console.log(`\nHostinger's analysis: ${analysis.analysis}\nSuggested fix: ${analysis.solution ?? "-"}`);
    fail(`Hostinger build ${build.uuid} ${done.state}. The live site still runs the previous version.`);
  }
  console.log(`Build ${build.uuid} completed`);
  return build;
}

/** The workflow writes the commit into public/version.txt, so we know the new build is the one serving. */
async function waitForLive() {
  const url = `https://${DOMAIN}/version.txt?v=${sha}`;
  await waitFor(`${DOMAIN} to serve ${sha.slice(0, 7)}`, LIVE_TIMEOUT, 10 * SECOND, async () => {
    const res = await fetch(url, { headers: { "Cache-Control": "no-cache" } }).catch(() => null);
    const body = res?.ok ? (await res.text()).trim() : "";
    return body === sha;
  });
  const home = await fetch(`https://${DOMAIN}/`, { headers: { "Cache-Control": "no-cache" } });
  if (!home.ok) fail(`New build is live but the home page returned HTTP ${home.status}`);
  console.log(`${DOMAIN} serves ${sha.slice(0, 7)} and the home page loads`);
}

/* ---------- helpers ---------- */

async function api(method, path, body) {
  const res = await fetch(`${API}/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      Accept: "application/json",
      ...(body && { "Content-Type": "application/json" }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (res.status === 429) {
    const wait = Number(res.headers.get("retry-after") ?? 30);
    console.log(`Rate limited; waiting ${wait}s`);
    await sleep(wait * SECOND);
    return api(method, path, body);
  }
  if (!res.ok) throw new Error(`${method} ${path.split("?")[0]} returned ${res.status}: ${text.slice(0, 500)}`);
  return text ? JSON.parse(text) : {};
}

async function waitFor(label, timeout, interval, check) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    const result = await check();
    if (result) return result;
    await sleep(interval);
  }
  fail(`Timed out after ${timeout / MINUTE} min waiting for ${label}`);
}

async function retry(label, attempts, delay, action) {
  for (let i = 1; ; i++) {
    try {
      return await action();
    } catch (err) {
      if (i >= attempts) throw err;
      console.log(`${label} failed (attempt ${i}/${attempts}): ${err.message}`);
      await sleep(delay);
    }
  }
}

function summary(line) {
  console.log(line);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, line + "\n");
}

function fail(msg) {
  console.log(`::error::${msg}`);
  summary(`❌ ${msg}`);
  process.exit(1);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
