// بروكسي بسيط: بياخد طلب من اللوحة، يتأكد إن اللي باعت مسجّل دخول بـNetlify Identity،
// وبعدين يبعت الطلب لجيت هب بالتوكن اللي متخزن على السيرفر. التوكن مش بيوصل للصفحة.
const { getStore } = require("@netlify/blobs");

const SITE = process.env.URL || "https://hesham-osama.netlify.app";
const PREFIX = "/.netlify/functions/git/";

function reply(status, body, extra) {
  return {
    statusCode: status,
    headers: Object.assign({ "Content-Type": "application/json" }, extra || {}),
    body: typeof body === "string" ? body : JSON.stringify(body)
  };
}

exports.handler = async function (event) {
  const raw = event.headers.authorization || event.headers.Authorization || "";
  const jwt = raw.replace(/^Bearer\s+/i, "").trim();
  if (!jwt) return reply(401, { error: "missing identity token" });

  let userRes;
  try {
    userRes = await fetch(SITE + "/.netlify/identity/user", {
      headers: { Authorization: "Bearer " + jwt }
    });
  } catch (e) {
    return reply(502, { error: "identity check failed" });
  }
  if (!userRes.ok) return reply(401, { error: "invalid identity token" });
  const user = await userRes.json().catch(function () { return null; });
  if (!user || !user.email) return reply(401, { error: "no identity user" });

  let token = process.env.GITHUB_TOKEN || null;
  if (!token) {
    try {
      const store = getStore("site");
      token = await store.get("github_token");
    } catch (e) {
      token = null;
    }
  }
  if (!token) return reply(500, { error: "github token not configured" });

  const idx = event.path.indexOf(PREFIX);
  if (idx === -1) return reply(400, { error: "bad path" });
  let rest = event.path.slice(idx + PREFIX.length);

  // Decap's git-gateway backend checks auth with GET <gateway>/settings
  if (rest === "settings" || rest === "settings/") {
    return reply(200, { ok: true });
  }

  // Decap calls <gateway>/<provider>/repos/... — drop the provider segment
  if (rest.indexOf("github/") === 0) rest = rest.slice("github/".length);
  if (!rest) return reply(400, { error: "empty path" });

  const qs = event.rawQuery ? "?" + event.rawQuery : "";
  const target = "https://api.github.com/" + rest + qs;

  const headers = {
    Authorization: "Bearer " + token,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "hesham-site-cms"
  };
  if (event.headers["content-type"]) headers["Content-Type"] = event.headers["content-type"];

  let upstream;
  try {
    upstream = await fetch(target, {
      method: event.httpMethod,
      headers: headers,
      body: ["GET", "HEAD"].indexOf(event.httpMethod) === -1 ? event.body : undefined
    });
  } catch (e) {
    return reply(502, { error: "github request failed" });
  }

  const text = await upstream.text();
  return {
    statusCode: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("content-type") || "application/json",
      "Cache-Control": "no-store"
    },
    body: text
  };
};
