// فحص سريع: هل التوكن متخزن؟ وهل بيقرا الريبو؟ من غير أي بيانات حساسة.
const { getStore } = require("@netlify/blobs");

exports.handler = async function () {
  const out = { token: false, repoOk: false };
  try {
    let token = process.env.GITHUB_TOKEN || null;
    if (!token) {
      const store = getStore("site");
      token = await store.get("github_token");
    }
    out.token = !!token;
    if (token) {
      const r = await fetch("https://api.github.com/repos/hesham-osama/hesham-site", {
        headers: {
          Authorization: "Bearer " + token,
          Accept: "application/vnd.github+json",
          "User-Agent": "hesham-site-cms"
        }
      });
      out.repoOk = r.ok;
      out.status = r.status;
    }
  } catch (e) {
    out.error = String(e && e.message ? e.message : e);
  }
  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    body: JSON.stringify(out)
  };
};
