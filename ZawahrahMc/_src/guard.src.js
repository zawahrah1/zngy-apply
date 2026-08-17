(function () {
  "use strict";

  var blocked = 0;
  var secret = "zw9000";
  var buf = "";
  var off = false;

  function isEditable(el) {
    var tag = (el && el.tagName) || "";
    return tag === "INPUT" || tag === "TEXTAREA" || (el && el.isContentEditable);
  }

  function showBlock() {
    if (off) return;
    if (window.__zwhShown) return;
    window.__zwhShown = true;
    var el = document.createElement("div");
    el.id = "zwh-block";
    el.style.cssText = "position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(12,11,9,.93);backdrop-filter:blur(6px);font-family:'Changa',Tajawal,sans-serif;text-align:center;padding:20px;cursor:default;user-select:none";
    el.innerHTML = "<div style='max-width:330px'>" +
      "<div style='font-size:36px;transform:rotate(-8deg);display:inline-block;margin-bottom:12px'>🔒</div>" +
      "<div style='color:#f1ebdb;font-size:18px;font-weight:700;line-height:1.6'>أدوات المطورين غير متاحة في هذا الموقع</div>" +
      "<div style='color:#b9b09b;font-size:13px;margin-top:8px;line-height:1.7'>تنتقل المعلومات مباشرة إلى قنوات الفريق، وتجد كل ما تحتاجه في الاستمارة.</div>" +
      "</div>";
    document.body.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
      window.__zwhShown = false;
    }, 2400);
  }

  function block(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
  }

  function checkSecret(e) {
    if (!e || !e.key || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    var k = String(e.key).toLowerCase();
    if (!/^[a-z0-9]$/.test(k)) { buf = ""; return; }
    buf += k;
    if (buf.length > secret.length + 4) buf = buf.slice(-(secret.length + 4));
    if (buf.indexOf(secret) !== -1) {
      buf = "";
      off = true;
      window.__zwhGuardOff = true;
    }
  }

  document.addEventListener("contextmenu", function (e) {
    if (off) return;
    if (isEditable(e.target)) return;
    block(e);
    if (blocked < 8) { blocked++; showBlock(); }
  }, true);

  document.addEventListener("keydown", function (e) {
    checkSecret(e);
    if (off) return;
    var k = e.keyCode || e.which;
    var isEd = e.target && isEditable(e.target);
    var ctrl = e.ctrlKey || e.metaKey;
    var shift = e.shiftKey;

    var dev = k === 123 || (ctrl && shift && (k === 73 || k === 74 || k === 67));
    var nav = ctrl && (k === 85 || k === 83 || k === 74 || k === 80);
    var copyish = ctrl && (k === 67 || k === 88) && !isEd;
    var selectish = ctrl && k === 65 && !isEd;

    if (dev || nav || copyish || selectish) {
      block(e);
      if (blocked < 8) { blocked++; showBlock(); }
    }
  }, true);

  document.addEventListener("dragstart", function (e) {
    if (off) return;
    block(e);
  }, true);

  document.addEventListener("copy", function (e) {
    if (off) return;
    if (isEditable(e.target)) return;
    block(e);
  }, true);

  document.addEventListener("cut", function (e) {
    if (off) return;
    if (isEditable(e.target)) return;
    block(e);
  }, true);

  setInterval(function () {
    if (off) return;
    var dw = window.outerWidth - window.innerWidth;
    var dh = window.outerHeight - window.innerHeight;
    if ((dw > 170 || dh > 170) && blocked < 60) {
      blocked++;
      showBlock();
    }
  }, 1200);
})();