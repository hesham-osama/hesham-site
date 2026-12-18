// بيتشغل مرة واحدة بس: بيحفظ توكن جيت هب اللي الصفحة بتبعته، وبعد كده بيرفض أي محاولة تانية.
const { getStore } = require("@netlify/blobs");

function reply(status, body) {
  return {
    statusCode: status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    },
    body: JSON.stringify(body)
  };
}

exports.handler = async function (event) {
  if (event.httpMethod === "OPTIONS") return reply(204, {});
  if (event.httpMethod !== "POST") return reply(405, { error: "POST only" });

  const store = getStore("site");
  let existing = null;
  try {
    existing = await store.get("github_token");
  } catch (e) {
    return reply(500, { error: "store unavailable" });
  }
  if (existing) return reply(409, { error: "already configured" });

  let token = null;
  try {
    const body = JSON.parse(event.body || "{}");
    token = (body.token || "").trim();
  } catch (e) {
    return reply(400, { error: "bad body" });
  }
  if (!token) return reply(400, { error: "no token" });

  await store.set("github_token", token);
  return reply(200, { ok: true });
};
