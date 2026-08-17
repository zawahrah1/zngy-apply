var WEBHOOK_URL =
  process.env.ZW_WEBHOOK ||
  "https://discord.com/api/webhooks/1539015633662910484/O5aVKM_BCpoDHXAnHhKdfPf4eqVNVm3JxQ4-MxM8E-_UjZ2sg3Jm72jhgBbMyvQuGfyI";

var RATE = {
  perIp: 4,
  windowMs: 10 * 60 * 1000
};

var hits = new Map();

function clientIp(req) {
  var h = req.headers || {};
  return String(h["x-forwarded-for"] || h["x-real-ip"] || "unknown").split(",")[0].trim();
}

function rateAllowed(ip, now) {
  var list = (hits.get(ip) || []).filter(function (ts) { return now - ts < RATE.windowMs; });
  if (list.length >= RATE.perIp) {
    hits.set(ip, list);
    return false;
  }
  list.push(now);
  hits.set(ip, list);
  return true;
}

function cleanText(v, max, keepLinks) {
  if (typeof v !== "string") return "";
  var s = v
    .replace(/<[^>]*>/g, "")
    .replace(/javascript:/gi, "")
    .replace(/data:text\/html/gi, "");
  if (!keepLinks) {
    s = s
      .replace(/https?:\/\/[^\s]+/gi, "[رابط محذوف]")
      .replace(/www\.[^\s]+/gi, "[رابط محذوف]");
  }
  return s.slice(0, max);
}

function sanitizePayload(payload) {
  if (!payload || typeof payload !== "object") return null;
  var allowLinks = payload.allowLinks === true;
  var content = typeof payload.content === "string" ? payload.content.slice(0, 500) : "";
  if (/<@&?\d{17,20}>/.test(content) === false && content !== "") content = "";
  var embeds = payload.embeds;
  if (!Array.isArray(embeds) || embeds.length === 0 || embeds.length > 12) return null;
  var out = [];
  for (var i = 0; i < embeds.length; i++) {
    var e = embeds[i];
    if (!e || typeof e !== "object") return null;
    var ne = {
      color: typeof e.color === "number" ? e.color : 0x1f9d5c,
      title: cleanText(e.title, 256),
      description: cleanText(e.description, 2000, allowLinks),
      footer: e.footer && typeof e.footer.text === "string"
        ? { text: cleanText(e.footer.text, 80) }
        : undefined,
      timestamp: typeof e.timestamp === "string" ? e.timestamp : undefined
    };
    var fields = Array.isArray(e.fields) && e.fields.length <= 25 ? e.fields : [];
    if (fields.length) {
      ne.fields = fields.map(function (f) {
        if (!f || typeof f !== "object") return null;
        var name = cleanText(f.name, 256);
        var value = cleanText(f.value, 1024, allowLinks) || "—";
        if (!name || !value) return null;
        return { name: name, value: value, inline: false };
      }).filter(Boolean);
    }
    out.push(ne);
  }
  return { content: content, embeds: out };
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({});
    return;
  }

  var body;
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
  } catch (e) {
    res.status(400).json({});
    return;
  }

  if (typeof body.hp === "string" && body.hp !== "") {
    res.status(200).json({ ok: true, silent: true });
    return;
  }

  var ip = clientIp(req);
  if (!rateAllowed(ip, Date.now())) {
    res.status(429).json({ ok: false, error: "rate" });
    return;
  }

  var payload = sanitizePayload(body.payload);
  if (!payload) {
    res.status(400).json({ ok: false, error: "shape" });
    return;
  }

  var detail = "";
  var upstream;
  try {
    upstream = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
  } catch (e) {
    detail = String((e && e.message) || "");
  }

  if (!upstream || !upstream.ok) {
    if (upstream && !upstream.ok) {
      try {
        var j = await upstream.json();
        detail = String((j && (j.message || j.error)) || "");
      } catch (e2) {}
    }
    res.status(502).json({ ok: false, error: "upstream", detail: detail });
    return;
  }

  res.status(200).json({ ok: true });
};