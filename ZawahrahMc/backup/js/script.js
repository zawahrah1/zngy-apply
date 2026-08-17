/* ============================================================
   ZawahrahMC · Application site
   ------------------------------------------------------------
   ⚙️  الإعدادات:
   ------------------------------------------------------------
   👉 WEBHOOK_URL  : رابط الويبهوك — الحاجة الوحيدة المطلوبة منك.
      كيف تحصل عليه؟ في الديسكورد: انقر يمينًا على روم التقديمات
      ← إعدادات الروم ← التكاملات ← ويبهوكس ← ويبهوك جديد
      ← انسخ عنوان الويب هوك والصقه هنا.

   🔧 PING_ROLE_ID : اختياري — معرف رول لمنشنه عند وصول كل طلب
      (افتح الإعدادات ← متقدم ← وضع المطور، ثم يمين على الرول ←
      نسخ المعرّف). اتركه "" إذا لا تريد المنشن.

🔗 DISCORD_INVITE : رابط دعوة سيرفرك ← **تلقائيًا بيجيب للموقع**:
      اسم السيرفر وصورته وعدد أعضائه والمتصلين الآن (عبر API ديسكورد).
      ولو كان فارغًا، بيجرب ياخد البيانات من الويبهوك نفسه.
      وده كمان بيظبط زر "ديسكورد" في الموقع.

   📊 STATS : أرقام احتياطية تظهر لو ما وصلت بيانات حية (أو اتركها).

   🚦 APPLICATIONS : التحكم في فتح وقفل التقديمات لكل فريق على حدة:
      خلي open: true يعني التقديم مفتوح، وحط open: false يقفل فورًا
      وبيظهر للمستخدم شارة "مقفول" + رسالة عن السبب.
      وعدّل note لو عايز تغير نص رسالة القفل (الافتراضي: العدد اكتمل).
   ============================================================ */

var CONFIG = {
  WEBHOOK_URL: "https://discord.com/api/webhooks/1536738894354055188/FX51hIp1gEDRpEzFPEaQy6-f-_KV_ybOxv6U1SnNJUxnph9kithA685BY473KYIMQ1eA",
  PING_ROLE_ID: "",
  DISCORD_INVITE: "https://discord.gg/t9c2apZn8",
  STATS: { members: 2500, online: 180, staff: 14 },
  APPLICATIONS: {
    minecraft: {
      open: true,
      note: {
        ar: "أكملنا العدد المطلوب — التقديمات مقفولة مؤقتًا لحد ما نخلص مراجعة الطلبات الجاية. تابعنا وترقب فتحها.",
        en: "We've reached our quota — applications are temporarily closed until we finish reviewing. Follow us and stay tuned."
      }
    },
    discord: {
      open: true,
      note: {
        ar: "أكملنا العدد المطلوب — التقديمات مقفولة مؤقتًا لحد ما نخلص مراجعة الطلبات الجاية. تابعنا وترقب فتحها.",
        en: "We've reached our quota — applications are temporarily closed until we finish reviewing. Follow us and stay tuned."
      }
    }
  }
};

/* ============================================================
   بيانات السيرفر الحية من ديسكورد
   ------------------------------------------------------------
   يُجلب اسم السيرفر + صورته + عدد الأعضاء + المتصلين الآن
   تلقائيًا من رابط الدعوة، أو من الويبهوك لو ما في رابط دعوة.
   لو ما وصل حاجة، تظل أرقام STATS الاحتياطية ظاهرة — الموقع
   ما بيتوقف أبدًا بسبب هذا.
   ============================================================ */
var SERVER = { name: "", icon: "", members: null, online: null };

function parseInviteCode(url) {
  var m = String(url || "").match(/(?:discord(?:app)?\.com\/invite|discord\.gg)\/([A-Za-z0-9_-]+)/i);
  return m ? m[1] : null;
}

function parseWebhook(url) {
  var m = String(url || "").match(/webhooks\/(\d{17,20})\/([A-Za-z0-9_-]+)/);
  return m ? { id: m[1], token: m[2] } : null;
}

function fmtCount(n) {
  return Number(n || 0).toLocaleString(lang === "ar" ? "ar-EG" : "en-US");
}

async function loadServer() {
  try {
    var code = parseInviteCode(CONFIG.DISCORD_INVITE);
    if (code) {
      var r = await fetch("https://discord.com/api/v10/invites/" + code + "?with_counts=true&with_expiration=true");
      if (r.ok) {
        var d = await r.json();
        if (d && d.guild) {
          SERVER.members = d.approximate_member_count;
          SERVER.online = d.approximate_presence_count;
          SERVER.name = d.guild.name;
          if (d.guild.icon) {
            SERVER.icon = "https://cdn.discordapp.com/icons/" + d.guild.id + "/" + d.guild.icon + ".png?size=128";
          }
        }
      }
    }

    /* مش عايز "رابط دعوة"؟ جرّب ياخد البيانات من معرّف السيرفر في الويبهوك */
    if (!SERVER.name) {
      var wh = parseWebhook(CONFIG.WEBHOOK_URL);
      if (wh) {
        var wr = await fetch("https://discord.com/api/v10/webhooks/" + wh.id + "/" + wh.token);
        if (wr.ok) {
          var wd = await wr.json();
          if (wd && wd.guild_id) {
            var gr = await fetch("https://discord.com/api/v10/guilds/" + wd.guild_id + "/widget.json");
            if (gr.ok) {
              var gd = await gr.json();
              if (gd && gd.name) {
                SERVER.name = gd.name;
                SERVER.online = gd.presence_count;
              }
            }
          }
        }
      }
    }
  } catch (e) {
    /* خلاص، الأرقام الاحتياطية موجودة — خلينا كده */
  }

  if (SERVER.members != null) $("#statMembers").textContent = fmtCount(SERVER.members);
  if (SERVER.online != null) $("#statOnline").textContent = fmtCount(SERVER.online);
  if (SERVER.name) {
    $("#serverName").textContent = SERVER.name;
    document.title = SERVER.name + (lang === "ar" ? " · تقديمات الإدارة" : " · Staff applications");
    $("#serverChip").hidden = false;
  }
  if (SERVER.icon) $("#serverIcon").src = SERVER.icon;
}

/* ============================================================
   الترجمة (عربي / إنجليزي)
   ============================================================ */
var I18N = {
  ar: {
    "nav.tracks": "التقديمات", "nav.how": "طريقة التقديم", "nav.faq": "الأسئلة الشائعة", "nav.discord": "ديسكورد",
    "hero.open": "التقديمات مفتوحة الآن",
    "hero.partial": "التقديمات مفتوحة لبعض المناصب",
    "hero.closed": "التقديمات مقفولة حاليًا",
    "hero.applyClosed": "التقديمات مقفولة",
    "hero.live": "متواجدين دائمًا",
    "hero.title": "انضم لفريق إدارة <span class='grad'>ZawahrahMC</span>",
    "hero.sub": "كل طلب بينقرا كاملًا على حدة، وردنا يوصلك على الديسكورد مهما كانت النتيجة. اختر تخصصك بالأسفل وابدأ — الاحترام والانضباط أساس كل حاجة عندنا.",
    "hero.apply": "قدّم الآن", "hero.join": "انضم لسيرفرنا",
    "hero.sMembers": "عضو", "hero.sOnline": "متصل الآن", "hero.sStaff": "فريق الإدارة",
    "tracks.kicker": "اختر تخصصك", "tracks.title": "المناصب المتاحة",
    "tracks.sub": "شروط كل فريق مختلفة، فاقراها قبل ما تقرر. ويا حبذا ما تقدم لأكثر من فريق — التقديم المكرر يعتبر مرفوض.",
    "tracks.staff": "فريق السيرفر", "tracks.mod": "فريق الديسكورد",
    "tracks.mc": "إدارة ماين كرافت",
    "tracks.mcSub": "الإشراف داخل السيرفر: متابعة اللاعبين، حل المشكلات، تطبيق القوانين وتنظيم الفعاليات.",
    "tracks.mc1": "خبرة في ماين كرافت سنة على الأقل", "tracks.mc2": "التزام وساعات تواجد يومية", "tracks.mc3": "ألا تكون مطرودًا من أي فريق إدارة سابق",
    "tracks.applyMc": "قدّم لإدارة ماين كرافت",
    "tracks.closed": "مقفول",
    "tracks.closedBtn": "التقديمات مقفولة",
    "tracks.dc": "إدارة ديسكورد",
    "tracks.dcSub": "إدارة سيرفر الديسكورد: التذاكر، ضبط الشات، حل الخلافات والإشراف العام على الأعضاء.",
    "tracks.dc1": "خبرة في أدوات الإشراف والبوتات", "tracks.dc2": "هدوء في التعامل مع المواقف الصعبة", "tracks.dc3": "حضور يومي منتظم",
    "tracks.applyDc": "قدّم لإدارة ديسكورد",
    "how.kicker": "ثلاث خطوات فقط", "how.title": "كيفية التقديم",
    "how.s1t": "املأ الاستمارة", "how.s1p": "أجب بصدق على جميع الأسئلة. نقرأ كل طلب بعناية.",
    "how.s2t": "يصلك الطلب لفريقنا", "how.s2p": "يُرسل طلبك فورًا إلى روم التقديمات الخاص بالفريق.",
    "how.s3t": "المراجعة والرد", "how.s3p": "المراجعة بالترتيب، وردك يوصلك على الديسكورد خلال 48 ساعة كحد أقصى.",
    "form.kicker": "استمارة التقديم", "form.title": "قدّم طلبك",
    "form.sub": "عبّي كل الحقول المطلوبة (المحددة بـ <b>*</b>) — الطلبات الناقصة ما بتقبل.",
    "form.tabMc": "ماين كرافت", "form.tabDc": "ديسكورد",
    "form.step1": "معلومات أساسية", "form.step2": "أسئلة التخصص", "form.step3": "مراجعة وتأكيد",
    "form.back": "رجوع", "form.next": "التالي", "form.submit": "إرسال الطلب",
    "form.terms": "أقرّ بأن جميع البيانات المذكورة صحيحة، وأنني على استعداد للالتزام بقوانين السيرفر وقرارات الإدارة.",
    "err.required": "هذا الحقل مطلوب",
    "err.min": "اكتب {n} أحرف على الأقل",
    "err.max": "لا يزيد عن {n} حرفًا",
    "err.digits": "يجب أن يتكون من أرقام فقط",
    "err.discordId": "المعرّف غير صالح — يجب أن يكون 17-20 رقمًا",
    "err.number": "أدخل رقمًا صحيحًا",
    "err.range": "القيمة يجب أن تكون بين {min} و {max}",
    "err.terms": "يجب الموافقة على الإقرار قبل الإرسال",
    "fld.required": "مطلوب", "fld.optional": "اختياري",
    "review.title": "مراجعة طلبك", "review.hint": "تحقق من إجاباتك قبل الإرسال. يمكنك العودة وتعديل أي خطوة.",
    "submit.sending": "جاري الإرسال...",
    "done.title": "تم استلام طلبك بنجاح!",
    "done.sub": "رقم طلبك هو {n}. سيراجع فريق الإدارة طلبك وسيتم الرد عليك عبر ديسكورد في أقرب وقت.",
    "done.discord": "تابعنا على ديسكورد", "done.again": "تقديم طلب جديد",
    "toast.error": "تعذر إرسال الطلب، تأكد من اتصالك ثم حاول مجددًا",
    "toast.sent": "تم إرسال طلبك بنجاح!",
    "faq.kicker": "عندك سؤال؟", "faq.title": "الأسئلة الشائعة",
    "faq.q1": "كيف أحصل على معرّف ديسكورد (ID) الخاص بي؟",
    "faq.a1": "افتح إعدادات ديسكورد ← متقدم ← فعّل \"وضع المطوّر\"، ثم اضغط بزر الفأرة الأيمن على اسم حسابك واختر \"نسخ المعرّف\".",
    "faq.q2": "كم تستغرق مراجعة الطلب؟",
    "faq.a2": "عادة من 24 إلى 48 ساعة، وفي ضغط الطلبات ممكن تتأخر شوية. وأحيانًا يكلمك أحد أعضاء الفريق لمقابلة سريعة.",
    "faq.q3": "هل يمكنني التقديم لأكثر من منصب؟",
    "faq.a3": "لا، يمكنك التقديم لمنصب واحد فقط. التقديم المكرر أو المزدوج قد يؤدي لرفض طلبك.",
    "faq.q4": "تم رفض طلبي، هل يمكنني إعادة التقديم؟",
    "faq.a4": "نعم، يمكنك إعادة التقديم بعد 30 يومًا من الرفض، على أن تظهر تحسنًا واضحًا في إجاباتك.",
    "foot.rights": "جميع الحقوق محفوظة", "foot.tracks": "التقديمات", "foot.faq": "الأسئلة الشائعة"
  },
  en: {
    "nav.tracks": "Apply", "nav.how": "How it works", "nav.faq": "FAQ", "nav.discord": "Discord",
    "hero.open": "Applications are now open",
    "hero.partial": "Applications open for some positions",
    "hero.closed": "Applications are currently closed",
    "hero.applyClosed": "Applications closed",
    "hero.live": "Always around",
    "hero.title": "Join the <span class='grad'>ZawahrahMC</span> staff team",
    "hero.sub": "We read every application in full, and you'll get a reply on Discord either way. Pick your track below and start — respect and discipline are the foundation here.",
    "hero.apply": "Apply now", "hero.join": "Join our Discord",
    "hero.sMembers": "Members", "hero.sOnline": "Online now", "hero.sStaff": "Staff team",
    "tracks.kicker": "Pick your track", "tracks.title": "Open positions",
    "tracks.sub": "Each team has its own requirements, so read them before deciding. And please apply to one team only — duplicate applications are rejected.",
    "tracks.staff": "Server team", "tracks.mod": "Discord team",
    "tracks.mc": "Minecraft Staff",
    "tracks.mcSub": "In-game moderation: watching players, solving problems, enforcing rules and hosting events.",
    "tracks.mc1": "At least 1 year of Minecraft experience", "tracks.mc2": "Daily commitment and presence", "tracks.mc3": "Never kicked from a previous staff team",
    "tracks.applyMc": "Apply for Minecraft staff",
    "tracks.closed": "Closed",
    "tracks.closedBtn": "Applications closed",
    "tracks.dc": "Discord Staff",
    "tracks.dcSub": "Managing the Discord server: tickets, chat moderation, solving conflicts and general moderation.",
    "tracks.dc1": "Experience with moderation tools & bots", "tracks.dc2": "Calm handling of difficult situations", "tracks.dc3": "Regular daily presence",
    "tracks.applyDc": "Apply for Discord staff",
    "how.kicker": "Only three steps", "how.title": "How to apply",
    "how.s1t": "Fill the form", "how.s1p": "Answer all questions honestly. We read every application carefully.",
    "how.s2t": "It reaches our team", "how.s2p": "Your application is instantly sent to the team's applications channel.",
    "how.s3t": "Review & reply", "how.s3p": "Applications are reviewed in order, and you'll get a reply within 48 hours at most.",
    "form.kicker": "Application form", "form.title": "Apply now",
    "form.sub": "Fill every required field (marked with <b>*</b>) — incomplete applications aren't accepted.",
    "form.tabMc": "Minecraft", "form.tabDc": "Discord",
    "form.step1": "Basic info", "form.step2": "Track questions", "form.step3": "Review & submit",
    "form.back": "Back", "form.next": "Next", "form.submit": "Submit application",
    "form.terms": "I confirm that all information above is correct, and that I am ready to follow the server's rules and the staff's decisions.",
    "err.required": "This field is required",
    "err.min": "Write at least {n} characters",
    "err.max": "No more than {n} characters",
    "err.digits": "Must contain digits only",
    "err.discordId": "Invalid ID — must be 17-20 digits",
    "err.number": "Enter a valid number",
    "err.range": "Value must be between {min} and {max}",
    "err.terms": "You must accept the declaration before submitting",
    "fld.required": "Required", "fld.optional": "Optional",
    "review.title": "Review your application", "review.hint": "Double-check your answers before submitting. You can go back and edit any step.",
    "submit.sending": "Sending...",
    "done.title": "Application received!",
    "done.sub": "Your application number is {n}. The staff team will review it and reply via Discord as soon as possible.",
    "done.discord": "Join our Discord", "done.again": "Submit a new application",
    "toast.error": "Could not submit your application. Check your connection and try again.",
    "toast.sent": "Your application was sent successfully!",
    "faq.kicker": "Questions?", "faq.title": "Frequently asked questions",
    "faq.q1": "How do I get my Discord ID?",
    "faq.a1": "Open Discord settings → Advanced → enable Developer Mode, then right-click your profile and choose Copy ID.",
    "faq.q2": "How long does the review take?",
    "faq.a2": "Usually 24 to 48 hours, sometimes longer when we're flooded. A staff member may DM you for a quick interview.",
    "faq.q3": "Can I apply for more than one position?",
    "faq.a3": "No, only one position per person. Repeated or double applications may get rejected.",
    "faq.q4": "My application was rejected. Can I reapply?",
    "faq.a4": "Yes, you can reapply 30 days after the rejection, showing clear improvement in your answers.",
    "foot.rights": "All rights reserved", "foot.tracks": "Applications", "foot.faq": "FAQ"
  }
};

/* ============================================================
   أسئلة النماذج
   ============================================================ */
var QUESTIONS = {
  common: [
    { id: "name", type: "text", required: true, min: 3, max: 60,
      label: { ar: "الاسم أو ما تفضل أن يُناديك به", en: "Your name or what you prefer to be called" },
      ph: { ar: "مثال: أحمد", en: "e.g. Ahmed" } },
    { id: "discordUser", type: "text", required: true, min: 2, max: 40,
      label: { ar: "اسم المستخدم في ديسكورد", en: "Discord username" },
      ph: { ar: "مثال: zawahrah_pro", en: "e.g. zawahrah_pro" } },
    { id: "discordId", type: "text", required: true, min: 17, max: 20, digits: true,
      label: { ar: "معرّف ديسكورد (ID)", en: "Discord ID" },
      ph: { ar: "مثال: 987654321012345678", en: "e.g. 987654321012345678" },
      hint: { ar: "إعدادات ديسكورد ← متقدم ← وضع المطوّر، ثم اضغط يمينًا على حسابك ← نسخ المعرّف", en: "Discord settings → Advanced → Developer Mode, then right-click your profile → Copy ID" } },
    { id: "age", type: "number", required: true, min: 13, max: 99,
      label: { ar: "العمر", en: "Age" },
      ph: { ar: "مثال: 18", en: "e.g. 18" } },
    { id: "country", type: "text", required: true, min: 2, max: 60,
      label: { ar: "الدولة / المنطقة الزمنية", en: "Country / timezone" },
      ph: { ar: "مثال: مصر (GMT+2)", en: "e.g. Egypt (GMT+2)" } },
    { id: "hours", type: "number", required: true, min: 1, max: 24,
      label: { ar: "عدد ساعات تواجدك اليومية على السيرفر", en: "Daily hours you can be online" },
      ph: { ar: "مثال: 6", en: "e.g. 6" } }
  ],
  minecraft: [
    { id: "mcUser", type: "text", required: true, min: 3, max: 20,
      label: { ar: "اسمك داخل ماين كرافت (Nickname)", en: "Your Minecraft username" },
      ph: { ar: "مثال: Zawahrah_Pro", en: "e.g. Zawahrah_Pro" } },
    { id: "mcExperience", type: "textarea", required: true, min: 30, max: 2000,
      label: { ar: "خبرتك في ماين كرافت وإدارتها", en: "Your experience with Minecraft and running it" },
      ph: { ar: "منذ متى تلعب؟ ما المودات والإصدارات التي تجيدها؟", en: "How long have you played? Which versions/mods are you good at?" } },
    { id: "mcPrevious", type: "textarea", required: false, min: 0, max: 2000,
      label: { ar: "هل سبق أن عملت في إدارة سيرفرات؟ اذكرها وموقعك فيها", en: "Have you managed servers before? List them and your position" },
      ph: { ar: "اختياري — إذا لم تكن لديك خبرة سابقة اكتب: لا توجد", en: "Optional — if none, write: None" } },
    { id: "mcKnowledge", type: "textarea", required: true, min: 20, max: 2000,
      label: { ar: "ماذا تعرف عن سيرفر ZawahrahMC؟", en: "What do you know about the ZawahrahMC server?" },
      ph: { ar: "مثال: المود، الإصدار، نوع السيرفر، مميزاته...", en: "e.g. the modpack, version, gamemode, features..." } },
    { id: "mcWhy", type: "textarea", required: true, min: 30, max: 2000,
      label: { ar: "لماذا تريد الانضمام لفريق الإدارة؟", en: "Why do you want to join the staff team?" },
      ph: { ar: "اشرح دوافعك بصدق...", en: "Explain your motives honestly..." } },
    { id: "mcBan", type: "textarea", required: true, min: 10, max: 2000,
      label: { ar: "هل سبق أن طُردت من فريق إدارة أو حُظرت من سيرفر؟ اشرح", en: "Have you ever been kicked from a staff team or banned from a server? Explain" },
      ph: { ar: "إذا لم يحدث، اكتب: لم يحدث أبدًا", en: "If never, write: Never happened" } },
    { id: "mcScenario", type: "textarea", required: true, min: 40, max: 2000,
      label: { ar: "لاعب يتجاوز الشات ويُحرج لاعبًا آخر داخل السيرفر، ماذا تفعل خطوة بخطوة؟", en: "A player breaks chat rules and harasses another player in the server. What do you do, step by step?" },
      ph: { ar: "اذكر الخطوات التي ستتخذها بالترتيب...", en: "List the exact steps you would take..." } },
    { id: "mcIdea", type: "textarea", required: false, min: 0, max: 2000,
      label: { ar: "فكرة واحدة لتحسين السيرفر تود تنفيذها لو انضممت", en: "One idea to improve the server you would like to implement" },
      ph: { ar: "اختياري", en: "Optional" } }
  ],
  discord: [
    { id: "dcExperience", type: "textarea", required: true, min: 30, max: 2000,
      label: { ar: "خبرتك في إدارة سيرفرات ديسكورد", en: "Your experience managing Discord servers" },
      ph: { ar: "اذكر السيرفرات والأدوار التي شغلتها...", en: "Mention servers and roles you have held..." } },
    { id: "dcTools", type: "textarea", required: true, min: 20, max: 2000,
      label: { ar: "ما الأدوات والبوتات التي تعرف استخدامها في الإدارة؟", en: "Which moderation tools and bots do you know how to use?" },
      ph: { ar: "مثال: Ticket Tool, ModMail, Dyno, Carl-bot, audit logs...", en: "e.g. Ticket Tool, ModMail, Dyno, Carl-bot, audit logs..." } },
    { id: "dcPrevious", type: "textarea", required: false, min: 0, max: 2000,
      label: { ar: "أين كنت مشرف/آدمن من قبل؟", en: "Where have you been a moderator/admin before?" },
      ph: { ar: "اختياري — إذا لم تكن لديك خبرة سابقة اكتب: لا توجد", en: "Optional — if none, write: None" } },
    { id: "dcScenario", type: "textarea", required: true, min: 40, max: 2000,
      label: { ar: "عضو غاضب يهدد ويخالف القوانين بعد تحذيره، كيف تتعامل معه؟", en: "An angry member threatens and breaks rules after a warning. How do you handle them?" },
      ph: { ar: "اذكر الخطوات بالترتيب...", en: "List the exact steps..." } },
    { id: "dcWhy", type: "textarea", required: true, min: 30, max: 2000,
      label: { ar: "لماذا تريد الانضمام لفريق إدارة الديسكورد؟", en: "Why do you want to join the Discord staff team?" },
      ph: { ar: "اشرح دوافعك بصدق...", en: "Explain your motives honestly..." } },
    { id: "dcRules", type: "textarea", required: true, min: 30, max: 2000,
      label: { ar: "كيف توازن بين الصرامة واللطف أثناء تطبيق القوانين؟", en: "How do you balance firmness and kindness while enforcing rules?" },
      ph: { ar: "مثال: أعطي تحذيرًا أولًا...", en: "e.g. I give a first warning..." } },
    { id: "dcAvailability", type: "textarea", required: true, min: 15, max: 2000,
      label: { ar: "أوقات تواجدك ومدى التزامك اليومي", en: "Your availability and daily commitment" },
      ph: { ar: "مثال: متواجد يوميًا من 4 عصرًا حتى 12 منتصف الليل", en: "e.g. Online daily from 4 PM to midnight" } }
  ]
};

var TRACKS = {
  minecraft: {
    label: { ar: "إدارة ماين كرافت", en: "Minecraft Staff" },
    icon: "fa-cubes", emoji: "⛏️",
    color: "#3ddc84", colorName: "green"
  },
  discord: {
    label: { ar: "إدارة ديسكورد", en: "Discord Staff" },
    icon: "fa-discord", emoji: "🛡️",
    color: "#5865f2", colorName: "blurple"
  }
};

/* ============================================================
   فتح / قفل التقديمات
   ============================================================ */
var TRACK_IDS = { minecraft: "mc", discord: "dc" };
var APPLY_KEYS = { minecraft: "tracks.applyMc", discord: "tracks.applyDc" };

function trackSetting(track) {
  return CONFIG.APPLICATIONS[track] || {};
}

function isOpen(track) {
  return trackSetting(track).open !== false;
}

function anyOpen() {
  return isOpen("minecraft") || isOpen("discord");
}

function closedNote(track) {
  var note = trackSetting(track).note;
  return note ? (note[lang] || note.ar || "") : "";
}

/* تحديث واجهة الموقع كلها حسب حالة كل تقديم */
function applyStatus() {
  ["minecraft", "discord"].forEach(function (track) {
    var open = isOpen(track);
    var pre = TRACK_IDS[track];

    var card = $('.track-card[data-track="' + track + '"]');
    if (card) card.classList.toggle("closed", !open);

    var badge = $("#" + pre + "Closed");
    if (badge) badge.hidden = open;

    var note = $("#" + pre + "Note");
    if (note) { note.textContent = closedNote(track); note.hidden = open; }

    var label = $("#" + pre + "ApplyLabel");
    if (label) label.textContent = t(open ? APPLY_KEYS[track] : "tracks.closedBtn");

    var tab = $('.track-tab[data-track="' + track + '"]');
    if (tab) tab.classList.toggle("closed", !open);

    var lock = $("#" + pre + "TabLock");
    if (lock) lock.hidden = open;
  });

  var pill = $("#statusPill");
  var pillText = $("#pillText");
  if (pill && pillText) {
    if (!anyOpen()) {
      pill.classList.add("closed");
      pill.classList.remove("partial");
      pillText.textContent = t("hero.closed");
    } else if (!isOpen("minecraft") || !isOpen("discord")) {
      pill.classList.remove("closed");
      pill.classList.add("partial");
      pillText.textContent = t("hero.partial");
    } else {
      pill.classList.remove("closed", "partial");
      pillText.textContent = t("hero.open");
    }
  }

  var heroApply = $("#heroApply");
  if (heroApply) {
    var span = heroApply.querySelector("span");
    heroApply.classList.toggle("disabled", !anyOpen());
    if (span) span.textContent = t(anyOpen() ? "hero.apply" : "hero.applyClosed");
  }
}

/* ============================================================
   حالة الموقع
   ============================================================ */
var lang = localStorage.getItem("zw_lang") || "ar";
var state = { track: "minecraft", step: 1, submitting: false };

function t(key, params) {
  var text = (I18N[lang] || I18N.ar)[key] || key;
  if (!params) return text;
  return String(text).replace(/\{(\w+)\}/g, function (m, n) {
    return params[n] !== undefined ? params[n] : m;
  });
}

var $ = function (sel) { return document.querySelector(sel); };
var $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

/* ============================================================
   توست (إشعارات)
   ============================================================ */
function toast(msg, type) {
  var box = $("#toasts");
  var el = document.createElement("div");
  el.className = "toast " + (type || "info");
  var icon = type === "ok" ? "fa-circle-check" : type === "err" ? "fa-circle-exclamation" : "fa-circle-info";
  el.innerHTML = "<i class='fas " + icon + "'></i><span>" + msg + "</span>";
  box.appendChild(el);
  setTimeout(function () {
    el.classList.add("out");
    setTimeout(function () { el.remove(); }, 260);
  }, 3500);
}

/* ============================================================
   بناء الحقول
   ============================================================ */
function fieldHTML(q) {
  var L = q.label[lang];
  var required = q.required ? "<span class='req'>*</span>" : "";
  var hint = q.hint ? "<p class='fld-hint'><i class='fas fa-circle-info'></i>" + q.hint[lang] + "</p>" : "";
  var opt = q.required ? "" : "<span class='t-xs t-faint'> · " + t("fld.optional") + "</span>";
  var input = "";
  var common = "class='inp' id='f-" + q.id + "' data-id='" + q.id + "' " + (q.max ? "maxlength='" + q.max + "' " : "") + "placeholder='" + q.ph[lang] + "'";

  if (q.type === "textarea") {
    input = "<textarea " + common + " rows='4'></textarea>";
  } else if (q.type === "number") {
    input = "<input type='number' " + common + " min='" + (q.min || 0) + "' max='" + (q.max || 999) + "'>";
  } else {
    input = "<input type='text' " + common + " autocomplete='off'>";
  }

  return "<div class='fld' data-fid='" + q.id + "'>" +
    "<label class='fld-label' for='f-" + q.id + "'>" + L + required + opt + "</label>" +
    input + hint +
    (q.max ? "<p class='fld-count' id='c-" + q.id + "'></p>" : "") +
    "<p class='fld-err' id='e-" + q.id + "'><i class='fas fa-circle-exclamation'></i><span></span></p>" +
    "</div>";
}

function currentQuestions() {
  return QUESTIONS.common.concat(QUESTIONS[state.track] || []);
}

function renderStep1() {
  $("#pane-1").innerHTML = "<div class='grid-2'>" +
    QUESTIONS.common.map(fieldHTML).join("") + "</div>";
}

function renderStep2() {
  $("#pane-2").innerHTML = "<div class='grid-2'>" +
    QUESTIONS[state.track].map(fieldHTML).join("") + "</div>";
}

function bindInps() {
  $$(".inp").forEach(function (inp) {
    inp.addEventListener("input", function () {
      var c = $("#c-" + inp.dataset.id);
      if (c) {
        var left = +inp.getAttribute("maxlength") - inp.value.length;
        c.textContent = left + " " + (lang === "ar" ? "متبقي" : "left");
        c.classList.toggle("bad", left < 20);
      }
      var err = $("#e-" + inp.dataset.id);
      if (err && err.classList.contains("show")) validateQuestionById(inp.dataset.id);
      var terms = $("#termsBox");
      if (terms && terms.classList.contains("bad")) terms.classList.remove("bad");
    });
    inp.dispatchEvent(new Event("input"));
  });
}

/* ============================================================
   التحقق من الحقول
   ============================================================ */
function validateQuestion(q) {
  var inp = $("#f-" + q.id);
  var err = $("#e-" + q.id);
  var val = inp.value.trim();
  var msg = "";

  if (q.required && !val) {
    msg = t("err.required");
  } else if (val) {
    if (q.type === "number") {
      var n = Number(val);
      if (!/^\d+$/.test(val) || isNaN(n)) msg = t("err.number");
      else if (q.min !== undefined && n < q.min) msg = t("err.range", { min: q.min, max: q.max });
      else if (q.max !== undefined && n > q.max) msg = t("err.range", { min: q.min, max: q.max });
    } else {
      if (q.digits && !/^\d+$/.test(val)) msg = q.id === "discordId" ? t("err.discordId") : t("err.digits");
      else if (q.min && val.length < q.min) msg = t("err.min", { n: q.min });
      else if (q.max && val.length > q.max) msg = t("err.max", { n: q.max });
    }
  }

  inp.classList.toggle("bad", !!msg);
  err.classList.toggle("show", !!msg);
  err.querySelector("span").textContent = msg;
  return !msg;
}

function validateStep(step) {
  var list = step === 1 ? QUESTIONS.common : QUESTIONS[state.track];
  var ok = true;
  list.forEach(function (q) { if (!validateQuestion(q)) ok = false; });
  return ok;
}

/* ============================================================
   التنقل بين الخطوات
   ============================================================ */
function setStep(n) {
  state.step = n;
  $$(".step").forEach(function (s) {
    var i = +s.dataset.step;
    s.classList.toggle("on", i === n);
    s.classList.toggle("done", i < n);
  });
  $("#stepBar").style.width = n > 1 ? "100%" : "0%";
  $("#stepBar2").style.width = n > 2 ? "100%" : "0%";
  $("#pane-1").hidden = n !== 1;
  $("#pane-2").hidden = n !== 2;
  $("#pane-3").hidden = n !== 3;
  $("#btnPrev").hidden = n === 1;
  $("#btnNext").hidden = n === 3;
  $("#btnSubmit").hidden = n !== 3;
  if (n === 3) renderReview();
  window.scrollTo({ top: $("#formShell").offsetTop - 90, behavior: "smooth" });
}

function renderReview() {
  var list = currentQuestions();
  var html = list.map(function (q, i) {
    var inp = $("#f-" + q.id);
    var val = inp ? inp.value.trim() : "";
    return "<div class='review-item'>" +
      "<span class='review-n'>" + (i + 1) + "</span>" +
      "<div class='review-body'><div class='review-q'>" + q.label[lang] + "</div>" +
      "<div class='review-a'>" + (val || "—") + "</div></div></div>";
  }).join("");
  $("#reviewList").innerHTML =
    "<div class='review-head'><h3 style='font-size:16px;font-weight:800;color:var(--txt);margin-bottom:4px'>" +
    t("review.title") + "</h3><p class='t-xs t-faint'>" + t("review.hint") + "</p></div>" + html;
}

/* ============================================================
   الإرسال
   ============================================================ */
function collectAnswers() {
  return currentQuestions().map(function (q) {
    var inp = $("#f-" + q.id);
    return { q: q.label[lang], a: (inp ? inp.value : "").trim() };
  });
}

function getField(id) {
  var el = $("#f-" + id);
  return el ? el.value.trim() : "";
}

/* بناء رسالة إيمبد جاهزة لإرسالها لويبهوك الديسكورد مباشرة */
function buildWebhookPayload() {
  var track = TRACKS[state.track];
  var color = parseInt(track.color.replace("#", ""), 16);
  var content = CONFIG.PING_ROLE_ID ? "<@&" + CONFIG.PING_ROLE_ID + "> " + (lang === "ar" ? "طلب جديد!" : "New application!") : "";

  var header = {
    color: color,
    title: "📥 " + track.label[lang],
    description: [
      "**" + (lang === "ar" ? "الاسم" : "Name") + ":** " + getField("name"),
      "**Discord:** " + getField("discordUser") + " (`" + getField("discordId") + "`)",
      "**" + (lang === "ar" ? "العمر" : "Age") + ":** " + getField("age") + " · **" + (lang === "ar" ? "الدولة" : "Country") + ":** " + getField("country"),
      "**" + (lang === "ar" ? "ساعات التواجد" : "Hours online") + ":** " + getField("hours")
    ].join("\n"),
    footer: { text: "ZawahrahMC · " + (lang === "ar" ? "تطبيق" : "Application") },
    timestamp: new Date().toISOString()
  };

  var answers = collectAnswers();
  var embeds = [header];
  var CHUNK = 20;
  for (var i = 0; i < answers.length; i += CHUNK) {
    embeds.push({
      color: color,
      title: i === 0 ? "📋 " + (lang === "ar" ? "الأسئلة والأجوبة" : "Questions & Answers") : "📋 ...",
      fields: answers.slice(i, i + CHUNK).map(function (a) {
        return { name: String(a.q || "?").slice(0, 256), value: String(a.a || "—").slice(0, 1024) || "—" };
      }),
      timestamp: new Date().toISOString()
    });
  }
  return { content: content, embeds: embeds };
}

async function submit() {
  if (state.submitting) return;
  if (!isOpen(state.track)) {
    toast(closedNote(state.track) || t("tracks.closedBtn"), "err");
    return;
  }
  if (!validateStep(1)) { setStep(1); toast(t("err.required"), "err"); return; }
  if (!validateStep(2)) { setStep(2); toast(t("err.required"), "err"); return; }
  if (!$("#termsBox").checked) {
    $("#termsBox").classList.add("bad");
    toast(t("err.terms"), "err");
    return;
  }

  state.submitting = true;
  var btn = $("#btnSubmit");
  btn.disabled = true;
  btn.querySelector("span").textContent = t("submit.sending");

  try {
    if (!CONFIG.WEBHOOK_URL || CONFIG.WEBHOOK_URL.indexOf("PASTE-YOUR") !== -1) {
      throw new Error("webhook not configured");
    }
    var res = await fetch(CONFIG.WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildWebhookPayload())
    });
    if (!res.ok) throw new Error("webhook error " + res.status);
    var n = (parseInt(localStorage.getItem("zw_count") || "0", 10) || 0) + 1;
    localStorage.setItem("zw_count", String(n));
    lastNumber = n;

    $("#formShell").hidden = true;
    $("#successShell").hidden = false;
    renderDone();
    toast(t("toast.sent"), "ok");
    window.scrollTo({ top: $("#successShell").offsetTop - 90, behavior: "smooth" });
  } catch (e) {
    console.error(e);
    toast(t("toast.error"), "err");
  } finally {
    state.submitting = false;
    btn.disabled = false;
    btn.querySelector("span").textContent = t("form.submit");
  }
}

/* ============================================================
   اللغة
   ============================================================ */
function setLang(l) {
  lang = l;
  localStorage.setItem("zw_lang", l);
  document.documentElement.lang = l === "ar" ? "ar" : "en";
  document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
  $("#langToggle").textContent = l === "ar" ? "EN" : "عربي";
  $$("[data-i18n]").forEach(function (el) {
    el.innerHTML = t(el.getAttribute("data-i18n"));
  });
  renderDone();
  bindInps();
  applyStatus();
  if (state.step === 3) renderReview();
}

function initLang() {
  document.documentElement.lang = lang === "ar" ? "ar" : "en";
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  $("#langToggle").textContent = lang === "ar" ? "EN" : "عربي";
  $$("[data-i18n]").forEach(function (el) {
    el.innerHTML = t(el.getAttribute("data-i18n"));
  });
  renderDone();
}

var lastNumber = 0;

function renderDone() {
  $("#doneSub").innerHTML = t("done.sub", {
    n: "<b class='t-mono'>#" + lastNumber + "</b>"
  });
}

/* ============================================================
   تشغيل
   ============================================================ */
function init() {
  $("#statMembers").textContent = fmtCount(CONFIG.STATS.members);
  $("#statOnline").textContent = fmtCount(CONFIG.STATS.online);
  $("#statStaff").textContent = fmtCount(CONFIG.STATS.staff);

  loadServer();

  [["navDiscord", ""], ["heroDiscord", ""], ["doneDiscord", ""], ["footDiscord", ""]].forEach(function (pair) {
    $("#" + pair[0]).href = CONFIG.DISCORD_INVITE;
  });

  initLang();
  renderStep1();
  renderStep2();
  bindInps();
  applyStatus();

  /* اختيار التخصص من بطاقات المناصب */
  $$(".track-card").forEach(function (card) {
    card.addEventListener("click", function () {
      var track = card.dataset.track;
      if (!isOpen(track)) {
        toast(closedNote(track) || t("tracks.closedBtn"), "err");
        return;
      }
      selectTrack(track);
      document.getElementById("apply").scrollIntoView({ behavior: "smooth" });
    });
  });

  /* تبويبات التقديم */
  $$(".track-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      var track = tab.dataset.track;
      if (!isOpen(track)) {
        toast(closedNote(track) || t("tracks.closedBtn"), "err");
        return;
      }
      selectTrack(track);
    });
  });

  $("#langToggle").addEventListener("click", function () {
    setLang(lang === "ar" ? "en" : "ar");
  });

  $("#btnNext").addEventListener("click", function () {
    if (validateStep(state.step)) setStep(state.step + 1);
  });

  $("#btnPrev").addEventListener("click", function () {
    setStep(state.step - 1);
  });

  $("#btnSubmit").addEventListener("click", submit);

  $("#doneAgain").addEventListener("click", function () {
    $("#applyForm").reset();
    $$(".inp").forEach(function (i) { i.classList.remove("bad"); });
    $$(".fld-err").forEach(function (e) { e.classList.remove("show"); });
    $("#termsBox").checked = false;
    $("#successShell").hidden = true;
    $("#formShell").hidden = false;
    setStep(1);
  });

  /* التمرير للأسفل عند الضغط على روابط الأنكور */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (id.length > 1) {
        var el = document.querySelector(id);
        if (el) { e.preventDefault(); el.scrollIntoView({ behavior: "smooth" }); }
      }
    });
  });

  if (window.scrollY < 1) window.scrollTo(0, 0);
}

function validateQuestionById(id) {
  var q = currentQuestions().find(function (x) { return x.id === id; });
  if (q) validateQuestion(q);
}

function selectTrack(track) {
  if (!TRACKS[track]) return;
  if (!isOpen(track)) {
    toast(closedNote(track) || t("tracks.closedBtn"), "err");
    return;
  }
  state.track = track;
  $$(".track-tab").forEach(function (tab) {
    var on = tab.dataset.track === track;
    tab.classList.toggle("on", on);
    tab.classList.toggle("t-dc", track === "discord");
  });
  var keep = {};
  $$(".inp").forEach(function (inp) { keep[inp.dataset.id] = inp.value; });
  renderStep2();
  bindInps();
  $$(".inp").forEach(function (inp) { if (keep[inp.dataset.id]) inp.value = keep[inp.dataset.id]; });
  setStep(1);
}

document.addEventListener("DOMContentLoaded", init);
