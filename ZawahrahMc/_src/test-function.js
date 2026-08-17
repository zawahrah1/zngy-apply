/* اختبار محلي للدالة الخلفية (Vercel) بدون ديسكورد حقيقي */
const path = require("path");
let discordCalls = 0;
let lastSent = null;

global.fetch = async function (url, opts) {
  if (String(url).includes("discord.com/api/webhooks")) {
    discordCalls++;
    lastSent = JSON.parse(opts.body);
    return { ok: true, status: 200, json: async () => ({}) };
  }
  return { ok: true, status: 200, json: async () => ({}) };
};

const fn = require(path.join(__dirname, "..", "api", "apply.js"));
let pass = 0, fail = 0;

function check(name, cond) {
  if (cond) { pass++; console.log("✓", name); }
  else { fail++; console.log("✗", name); }
}

function call(body, method) {
  return new Promise(function (resolve) {
    const res = {
      status: function (code) { return { json: function (obj) { resolve({ statusCode: code, body: obj }); } }; },
      json: function (obj) { resolve({ statusCode: 200, body: obj }); }
    };
    var req = { method: method || "POST", headers: { "x-forwarded-for": "1.2.3.4" }, body: typeof body === "string" ? body : JSON.stringify(body) };
    fn(req, res);
  });
}

(async function () {
  const good = {
    hp: "",
    payload: {
      content: "",
      embeds: [
        { color: 0x1f9d5c, title: "📥 إدارة ماين كرافت", description: "**الاسم:** أحمد", fields: [{ name: "خبرتك", value: "سنين طويلة" }] }
      ]
    }
  };

  let r = await call(good);
  check("إرسال سليم يمر ويوصل للديسكورد", r.statusCode === 200 && r.body.ok === true && discordCalls === 1);

  r = await call({ hp: "spam", payload: {} });
  check("فخ البوتات: يرد نجاح وهمي من غير إرسال", r.statusCode === 200 && r.body.silent === true && discordCalls === 1);

  r = await call({});
  check("جسم فارغ يرفض", r.statusCode === 400);

  r = await call({ hp: "", payload: { embeds: [] } });
  check("إيمبد فارغ يرفض", r.statusCode === 400);

  const dirty = JSON.parse(JSON.stringify(good));
  dirty.payload.embeds[0].fields[0].value = "هذا <script>alert(1)</script> ورابط https://evil.com/x";
  r = await call(dirty);
  check("تنظيف الكود والروابط من الإجابات", r.statusCode === 200 && !JSON.stringify(lastSent).includes("<script") && !JSON.stringify(lastSent).includes("evil.com"));

  const withLinks = JSON.parse(JSON.stringify(good));
  withLinks.payload.allowLinks = true;
  withLinks.payload.embeds[0].fields[0].value = "قناتي https://youtube.com/@zawahrah";
  r = await new Promise(function (resolve) {
    const res = {
      status: function (code) { return { json: function (obj) { resolve({ statusCode: code, body: obj }); } }; },
      json: function (obj) { resolve({ statusCode: 200, body: obj }); }
    };
    fn({ method: "POST", headers: { "x-forwarded-for": "5.5.5.5" }, body: JSON.stringify(withLinks) }, res);
  });
  check("تقديم الميديا يمرر الروابط كما هي", r.statusCode === 200 && JSON.stringify(lastSent).includes("youtube.com/@zawahrah"));

  let limited = false;
  for (let i = 0; i < 5; i++) {
    r = await call(good);
    if (r.statusCode === 429) limited = true;
  }
  check("حد الإرسال لكل IP (429 بعد 4 طلبات)", limited);

  r = await call({}, "GET");
  check("طريقة غير POST تُرفض", r.statusCode === 405);

  console.log("\n" + pass + " نجح / " + fail + " فشل");
  process.exit(fail ? 1 : 0);
})();