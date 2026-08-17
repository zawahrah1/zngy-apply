var CONFIG = {
  WEBHOOK_URL: "https://discord.com/api/webhooks/1539015633662910484/O5aVKM_BCpoDHXAnHhKdfPf4eqVNVm3JxQ4-MxM8E-_UjZ2sg3Jm72jhgBbMyvQuGfyI",
  WH_FALLBACK: true,
  PING_ROLE_ID: "",
  DISCORD_INVITE: "https://discord.gg/t9c2apZn8",
  STATS: { members: 2500, online: 180, staff: 14 },
  APPLICATIONS: {
    minecraft: {
      open: false,
      note: {
        ar: "سيُفتح التقديم على إدارة ماين كرافت فور إطلاق السيرفر رسميًا.",
        en: "Applications for Minecraft staff will open once the server officially launches."
      }
    },
    discord: {
      open: true
    },
    media: {
      open: true
    }
  }
};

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
              if (gd && gd.name) { SERVER.name = gd.name; SERVER.online = gd.presence_count; }
            }
          }
        }
      }
    }
  } catch (e) {}

  if (SERVER.members != null) $("#statMembers").textContent = fmtCount(SERVER.members);
  if (SERVER.online != null) $("#statOnline").textContent = fmtCount(SERVER.online);
  if (SERVER.name) {
    $("#serverName").textContent = SERVER.name;
    document.title = SERVER.name + (lang === "ar" ? " · تقديمات الإدارة" : " · Staff applications");
    $("#serverChip").hidden = false;
  }
  if (SERVER.icon) $("#serverIcon").src = SERVER.icon;
}

var I18N = {
  ar: {
    "nav.tracks": "التقديمات", "nav.how": "طريقة التقديم", "nav.faq": "الأسئلة الشائعة", "nav.discord": "ديسكورد",
    "hero.open": "التقديمات مفتوحة الآن",
    "hero.partial": "مفتوحة لبعض المناصب",
    "hero.closed": "التقديمات مقفولة مؤقتًا",
    "hero.applyClosed": "مقفولة حاليًا",
    "hero.apply": "قدّم الآن",
    "hero.join": "انضم إلى السيرفر",
    "hero.live": "متواجدون دائمًا",
    "hero.title": "انضم لفريق <span class='mark'>ZawahrahMC</span>",
    "hero.sub": "نقرأ كل تقديم بتمعن، ونرد على الجميع عبر ديسكورد مهما كانت النتيجة. إذا كنت جادًا ومستعدًا للالتزام، اختر تخصصك وقدّم — الاحترام والانضباط أهم ما نبحث عنه.",
    "hero.sMembers": "عضو في السيرفر", "hero.sOnline": "متصل الآن", "hero.sStaff": "فريق الإدارة",
    "tracks.kicker": "اختر تخصصك", "tracks.title": "منصبان — اختر واحدًا فقط",
    "tracks.staff": "فريق السيرفر", "tracks.mod": "فريق الديسكورد",
    "tracks.mc": "إدارة ماين كرافت",
    "tracks.mcSub": "الإشراف داخل السيرفر: متابعة اللاعبين وحل المشكلات وتطبيق القوانين وتنظيم الفعاليات.",
    "tracks.mc1": "خبرة في ماين كرافت سنة على الأقل", "tracks.mc2": "حضور يومي وساعات تواجد ثابتة", "tracks.mc3": "ألا تكون مفصولًا من أي فريق إدارة سابق",
    "tracks.applyMc": "قدّم لإدارة ماين كرافت",
    "tracks.closed": "مقفول", "tracks.open": "مفتوح",
    "tracks.closedBtn": "التقديمات مقفولة",
    "tracks.dc": "إدارة ديسكورد",
    "tracks.dcSub": "إدارة سيرفر الديسكورد: التذاكر وضبط الشات وحل الخلافات والإشراف العام على الأعضاء.",
    "tracks.dc1": "خبرة في أدوات الإشراف والبوتات", "tracks.dc2": "هدوء في التعامل مع أصعب المواقف", "tracks.dc3": "حضور يومي منتظم",
    "tracks.applyDc": "قدّم لإدارة ديسكورد",
    "tracks.media": "إدارة الميديا",
    "tracks.mediaSub": "إنتاج المحتوى والتغطية: مقاطع قصيرة وبثوث ومونتاجات تعرّف بالسيرفر وتنشر مجتمعه.",
    "tracks.media1": "حساب نشط على منصة محتوى واحدة على الأقل",
    "tracks.media2": "خبرة في المونتاج أو البث أو صناعة المحتوى",
    "tracks.media3": "التزام بمحتوى متوافق مع قواعد المجتمع",
    "tracks.applyMedia": "قدّم لصناعة المحتوى",
    "how.kicker": "ثلاث خطوات فقط", "how.title": "كيفية التقديم",
    "how.s1t": "املأ الاستمارة", "how.s1p": "أجب بصدق على جميع الأسئلة — نقرأ كل تقديم بعناية.",
    "how.s2t": "يصلك الطلب إلى الفريق", "how.s2p": "يُرسل طلبك فورًا إلى روم التقديمات الخاص بالفريق.",
    "how.s3t": "المراجعة والرد", "how.s3p": "يراجع الفريق طلبك، ويصلك الرد عبر ديسكورد خلال 48 ساعة.",
    "form.kicker": "الاستمارة", "form.title": "ابدأ هنا — لا تقلق من الأخطاء",
    "form.sub": "الأسئلة حسب التخصص الذي اخترته. الحقول المحددة بـ <b>نجمة *</b> مطلوبة ولن تتمكن من تجاوزها.",
    "form.tabMc": "ماين كرافت", "form.tabDc": "ديسكورد", "form.tabMedia": "ميديا",
    "form.step1": "معلوماتك", "form.step2": "أسئلة التخصص", "form.step3": "المراجعة والإرسال",
    "form.back": "رجوع", "form.next": "التالي", "form.submit": "إرسال الطلب",
    "form.terms": "أقر بأن جميع البيانات المذكورة أعلاه صحيحة، ومستعد للالتزام بقوانين السيرفر وقرارات الإدارة.",
    "err.required": "هذا الحقل مطلوب",
    "err.min": "اكتب {n} أحرف على الأقل",
    "err.max": "لا يزيد عن {n} حرفًا",
    "err.digits": "يجب أن يتكون من أرقام فقط",
    "err.discordId": "المعرّف غير صالح — يجب أن يتكون من 17-20 رقمًا",
    "err.number": "أدخل رقمًا صحيحًا",
    "err.range": "القيمة يجب أن تكون بين {min} و {max}",
    "err.terms": "يجب الموافقة على الإقرار قبل الإرسال",
    "err.limit": "تجاوزت الحد اليومي للتقديمات — يمكنك المحاولة غدًا.",
    "err.tooFast": "تم رصد إرسال سريع جدًا — انتظر قليلًا ثم أعد المحاولة.",
    "err.spam": "تم رصد محتوى برمجي أو روابط في إجاباتك — أزلها ثم أعد المحاولة.",
    "fld.required": "مطلوب", "fld.optional": "اختياري",
    "review.title": "راجع طلبك قبل الإرسال", "review.hint": "تأكد من إجاباتك — يمكنك الرجوع لأي خطوة وتعديلها.",
    "submit.sending": "جاري الإرسال...",
    "done.title": "تم استلام طلبك!",
    "done.sub": "رقم طلبك هو {n}. سيراجع الفريق طلبك، ويصلك الرد عبر ديسكورد خلال 48 ساعة.",
    "done.discord": "تابعنا على ديسكورد", "done.again": "تقديم طلب جديد",
    "toast.sent": "تم إرسال طلبك بنجاح.",
    "toast.error": "تعذر إرسال الطلب. تأكد من اتصالك وحاول مجددًا.",
    "toast.noFunc": "خادم الإرسال غير متاح على هذه النسخة — جرّب الموقع المنشور.",
    "toast.badHook": "رابط الويبهوك غير صالح على الديسكورد — راجعه من إعدادات القناة.",
    "faq.kicker": "عندك سؤال؟", "faq.title": "الأسئلة الشائعة",
    "faq.q1": "أحصل على معرّف ديسكورد (ID) من أين؟",
    "faq.a1": "من إعدادات ديسكورد ← متقدم ← فعّل \"وضع المطوّر\"، ثم اضغط بزر الفأرة الأيمن على اسم حسابك واختر \"نسخ المعرّف\".",
    "faq.q2": "كم تستغرق مراجعة الطلب؟",
    "faq.a2": "عادةً من 24 إلى 48 ساعة، وقد تتأخر قليلًا مع ضغط الطلبات. قد يتواصل معك أحد أعضاء الفريق لإجراء مقابلة سريعة.",
    "faq.q3": "هل يمكنني التقديم لأكثر من منصب؟",
    "faq.a3": "لا — يمكنك التقديم لمنصب واحد فقط. التقديم المكرر أو المزدوج يؤدي إلى رفض الطلب.",
    "faq.q4": "تم رفض طلبي، هل يمكنني إعادة التقديم؟",
    "faq.a4": "نعم، يمكنك إعادة التقديم بعد 30 يومًا من الرفض، على أن تظهر إجاباتك تحسنًا واضحًا. الرفض ليس نهاية الطريق — واصل المشاركة وتقدّم في الجولة القادمة.",
    "foot.rights": "© 2026 ZawahrahMC — جميع الحقوق محفوظة",
    "foot.tracks": "التقديمات", "foot.faq": "الأسئلة الشائعة",
    "dev.label": "Dev by : Stripe Team Support",
    "dev.toast": "سيتم تحويلك إلى بروفايل فريق Stripe Team Support..."
  },
  en: {
    "nav.tracks": "Apply", "nav.how": "How it works", "nav.faq": "FAQ", "nav.discord": "Discord",
    "hero.open": "Applications are open now",
    "hero.partial": "Open for some positions",
    "hero.closed": "Applications closed for now",
    "hero.applyClosed": "Closed for now",
    "hero.apply": "Apply now",
    "hero.join": "Join the server",
    "hero.live": "Always around",
    "hero.title": "Join the <span class='mark'>ZawahrahMC</span> staff team",
    "hero.sub": "We read every application carefully and reply to everyone on Discord, whatever the outcome. If you're serious and ready to commit, pick your track and apply — respect and discipline are what we value most.",
    "hero.sMembers": "Server members", "hero.sOnline": "Online now", "hero.sStaff": "Staff team",
    "tracks.kicker": "Pick your track", "tracks.title": "Two positions — pick one",
    "tracks.staff": "Server team", "tracks.mod": "Discord team",
    "tracks.mc": "Minecraft Staff",
    "tracks.mcSub": "In-game moderation: watching players, solving problems, enforcing rules and hosting events.",
    "tracks.mc1": "At least a year of Minecraft experience", "tracks.mc2": "Daily presence with steady hours", "tracks.mc3": "Never kicked from a previous staff team",
    "tracks.applyMc": "Apply for Minecraft staff",
    "tracks.closed": "Closed", "tracks.open": "Open",
    "tracks.closedBtn": "Applications closed",
    "tracks.dc": "Discord Staff",
    "tracks.dcSub": "Managing the Discord server: tickets, chat moderation, solving conflicts and general moderation.",
    "tracks.dc1": "Experience with moderation tools and bots", "tracks.dc2": "Calm handling of the hardest situations", "tracks.dc3": "Regular daily presence",
    "tracks.applyDc": "Apply for Discord staff",
    "tracks.media": "Media Staff",
    "tracks.mediaSub": "Content and coverage: shorts, streams and edits that introduce the server and grow its community.",
    "tracks.media1": "An active account on at least one content platform",
    "tracks.media2": "Experience with editing, streaming or making content",
    "tracks.media3": "Commitment to content that fits community rules",
    "tracks.applyMedia": "Apply for content creation",
    "how.kicker": "Only three steps", "how.title": "How to apply",
    "how.s1t": "Fill the form", "how.s1p": "Answer every question honestly — we read each application carefully.",
    "how.s2t": "It reaches the team", "how.s2p": "Your application is sent instantly to the team's applications channel.",
    "how.s3t": "Review and reply", "how.s3p": "The staff reviews your application, and you'll get a reply on Discord within 48 hours.",
    "form.kicker": "The form", "form.title": "Start here — don't worry about mistakes",
    "form.sub": "Questions depend on the track you picked. Fields marked with a <b>star *</b> are required — you won't get past them.",
    "form.tabMc": "Minecraft", "form.tabDc": "Discord", "form.tabMedia": "Media",
    "form.step1": "Your info", "form.step2": "Track questions", "form.step3": "Review and submit",
    "form.back": "Back", "form.next": "Next", "form.submit": "Submit application",
    "form.terms": "I confirm that all the information above is correct, and that I'm ready to follow the server's rules and the staff's decisions.",
    "err.required": "This field is required",
    "err.min": "Write at least {n} characters",
    "err.max": "No more than {n} characters",
    "err.digits": "Digits only",
    "err.discordId": "Invalid ID — it must be 17-20 digits",
    "err.number": "Enter a valid number",
    "err.range": "Value must be between {min} and {max}",
    "err.terms": "You must accept the declaration before submitting",
    "err.limit": "You've hit the daily applications limit — try again tomorrow.",
    "err.tooFast": "Submission was too fast — please wait a moment and try again.",
    "err.spam": "We detected code-like content or links in your answers — remove them and try again.",
    "fld.required": "Required", "fld.optional": "Optional",
    "review.title": "Review before submitting", "review.hint": "Double-check your answers — you can go back and edit any step.",
    "submit.sending": "Sending...",
    "done.title": "Application received!",
    "done.sub": "Your application number is {n}. The staff will review it and you'll get a reply on Discord within 48 hours.",
    "done.discord": "Join us on Discord", "done.again": "Submit a new application",
    "toast.sent": "Your application was sent successfully.",
    "toast.error": "Could not submit the application. Check your connection and try again.",
    "toast.noFunc": "The submission server isn't available on this copy — try the published site.",
    "toast.badHook": "The Discord webhook URL is invalid — check the channel's integrations.",
    "faq.kicker": "Questions?", "faq.title": "Frequently asked questions",
    "faq.q1": "Where do I get my Discord ID?",
    "faq.a1": "Discord settings → Advanced → enable Developer Mode, then right-click your profile and choose Copy ID.",
    "faq.q2": "How long does the review take?",
    "faq.a2": "Usually 24 to 48 hours, sometimes longer when we're flooded. A staff member may contact you for a quick interview.",
    "faq.q3": "Can I apply for more than one position?",
    "faq.a3": "No — one position per person only. Repeated or double applications lead to rejection.",
    "faq.q4": "My application was rejected. Can I reapply?",
    "faq.a4": "Yes, you can reapply 30 days after the rejection, showing clear improvement in your answers. Rejection isn't the end — keep contributing and try again next round.",
    "foot.rights": "© 2026 ZawahrahMC — All rights reserved",
    "foot.tracks": "Applications", "foot.faq": "FAQ",
    "dev.label": "Dev by : Stripe Team Support",
    "dev.toast": "You'll be redirected to the Stripe Team Support profile..."
  }
};

var QUESTIONS = {
  common: [
    { id: "name", type: "text", required: true, min: 3, max: 60,
      label: { ar: "الاسم أو الاسم الذي تفضل أن يُناديك به", en: "Your name or what you prefer to be called" },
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
      ph: { ar: "منذ متى تلعب؟ وما المودات والإصدارات التي تجيدها؟", en: "How long have you played? Which versions/mods are you good at?" } },
    { id: "mcPrevious", type: "textarea", required: false, min: 0, max: 2000,
      label: { ar: "هل سبق أن عملت في إدارة سيرفرات؟ اذكرها وموقعك فيها", en: "Have you managed servers before? List them and your position" },
      ph: { ar: "اختياري — إن لم تكن لديك خبرة سابقة اكتب: لا توجد", en: "Optional — if none, write: None" } },
    { id: "mcKnowledge", type: "textarea", required: true, min: 20, max: 2000,
      label: { ar: "ماذا تعرف عن سيرفر ZawahrahMC؟", en: "What do you know about the ZawahrahMC server?" },
      ph: { ar: "مثال: المود، الإصدار، نوع السيرفر، مميزاته...", en: "e.g. the modpack, version, gamemode, features..." } },
    { id: "mcWhy", type: "textarea", required: true, min: 30, max: 2000,
      label: { ar: "لماذا تريد الانضمام إلى فريق الإدارة؟", en: "Why do you want to join the staff team?" },
      ph: { ar: "اشرح دوافعك بصدق...", en: "Explain your motives honestly..." } },
    { id: "mcBan", type: "textarea", required: true, min: 10, max: 2000,
      label: { ar: "هل سبق أن فُصلت من فريق إدارة أو حُظرت من سيرفر؟ اشرح", en: "Have you ever been kicked from a staff team or banned from a server? Explain" },
      ph: { ar: "إن لم يحدث، اكتب: لم يحدث أبدًا", en: "If never, write: Never happened" } },
    { id: "mcScenario", type: "textarea", required: true, min: 40, max: 2000,
      label: { ar: "لاعب يتجاوز في الشات ويحرج لاعبًا آخر داخل السيرفر — ماذا تفعل خطوة بخطوة؟", en: "A player breaks chat rules and harasses another player in the server. What do you do, step by step?" },
      ph: { ar: "اذكر الخطوات التي ستتخذها بالترتيب...", en: "List the exact steps you would take..." } },
    { id: "mcIdea", type: "textarea", required: false, min: 0, max: 2000,
      label: { ar: "فكرة واحدة لتحسين السيرفر تطبقها إذا انضممت", en: "One idea to improve the server you would like to implement" },
      ph: { ar: "اختياري", en: "Optional" } }
  ],
  discord: [
    { id: "dcExperience", type: "textarea", required: true, min: 30, max: 2000,
      label: { ar: "خبرتك في إدارة سيرفرات ديسكورد", en: "Your experience managing Discord servers" },
      ph: { ar: "اذكر السيرفرات والأدوار التي شغلتها...", en: "Mention servers and roles you have held..." } },
    { id: "dcTools", type: "textarea", required: true, min: 20, max: 2000,
      label: { ar: "ما الأدوات والبوتات التي تعرف استخدامها في الإدارة؟", en: "Which moderation tools and bots do you know how to use?" },
      ph: { ar: "مثال: Ticket Tool, ModMail, Dyno, Carl-bot...", en: "e.g. Ticket Tool, ModMail, Dyno, Carl-bot..." } },
    { id: "dcPrevious", type: "textarea", required: false, min: 0, max: 2000,
      label: { ar: "أين كنت مشرفًا أو آدمن من قبل؟", en: "Where have you been a moderator/admin before?" },
      ph: { ar: "اختياري — إن لم تكن لديك خبرة سابقة اكتب: لا توجد", en: "Optional — if none, write: None" } },
    { id: "dcScenario", type: "textarea", required: true, min: 40, max: 2000,
      label: { ar: "عضو غاضب يهدد ويخالف القوانين بعد تحذيره — كيف تتعامل معه؟", en: "An angry member threatens and breaks rules after a warning. How do you handle them?" },
      ph: { ar: "اذكر الخطوات بالترتيب...", en: "List the exact steps..." } },
    { id: "dcWhy", type: "textarea", required: true, min: 30, max: 2000,
      label: { ar: "لماذا تريد الانضمام إلى فريق إدارة الديسكورد؟", en: "Why do you want to join the Discord staff team?" },
      ph: { ar: "اشرح دوافعك بصدق...", en: "Explain your motives honestly..." } },
    { id: "dcRules", type: "textarea", required: true, min: 30, max: 2000,
      label: { ar: "كيف توازن بين الحزم واللين عند تطبيق القوانين؟", en: "How do you balance firmness and kindness while enforcing rules?" },
      ph: { ar: "مثال: أبدأ بتحذير أولًا...", en: "e.g. I give a first warning..." } },
    { id: "dcAvailability", type: "textarea", required: true, min: 15, max: 2000,
      label: { ar: "أوقات تواجدك والتزامك اليومي", en: "Your availability and daily commitment" },
      ph: { ar: "مثال: يوميًا من 4 عصرًا حتى 12 منتصف الليل", en: "e.g. Online daily from 4 PM to midnight" } }
  ],
  media: [
    { id: "mediaPlatforms", type: "text", required: true, min: 3, max: 200,
      label: { ar: "ما المنصات التي تنشر محتواك عليها؟", en: "Which platforms do you post content on?" },
      ph: { ar: "مثال: يوتيوب، تيك توك، تويچ، إنستجرام", en: "e.g. YouTube, TikTok, Twitch, Instagram" } },
    { id: "mediaFollowers", type: "text", required: true, min: 2, max: 120,
      label: { ar: "كم عدد متابعيك حاليًا على هذه المنصات؟", en: "How many followers do you currently have?" },
      ph: { ar: "مثال: 1500 يوتيوب + 800 تيك توك", en: "e.g. 1500 YouTube + 800 TikTok" } },
    { id: "mediaHandles", type: "textarea", required: true, min: 5, max: 500,
      label: { ar: "أسماء حساباتك (المعرّفات) على كل منصة", en: "Your usernames on each platform" },
      ph: { ar: "اكتب المنصة ثم اسم المستخدم", en: "List the platform then your username" } },
    { id: "mediaLinks", type: "textarea", required: true, min: 10, max: 1000,
      label: { ar: "روابط قناتك وحساباتك وأبرز مقاطعك", en: "Links to your channel, accounts and best clips" },
      ph: { ar: "الصق الروابط هنا — ستصل الفريق كاملة كما هي", en: "Paste the links here — they reach the team as-is" } },
    { id: "mediaExperience", type: "textarea", required: true, min: 20, max: 2000,
      label: { ar: "خبرتك في صناعة المحتوى: المونتاج والتصميم والبثوث", en: "Your content experience: editing, design and streaming" },
      ph: { ar: "اذكر البرامج والأدوات التي تستخدمها...", en: "Mention the tools and software you use..." } },
    { id: "mediaContacts", type: "text", required: false, min: 3, max: 120,
      label: { ar: "وسيلة تواصل إضافية إن احتجناها (اختياري)", en: "Extra contact method if needed (optional)" },
      ph: { ar: "مثال: إيميل أو حساب آخر", en: "e.g. email or another account" } },
    { id: "mediaWhy", type: "textarea", required: true, min: 20, max: 2000,
      label: { ar: "ماذا ستقدم لـ ZawahrahMC كمحتوى أو تغطية؟", en: "What content or coverage would you bring to ZawahrahMC?" },
      ph: { ar: "اشرح فكرتك: مقاطع قصيرة، بثوث، مونتاجات...", en: "Explain your idea: shorts, streams, edits..." } }
  ]
};

var TRACKS = {
  minecraft: { label: { ar: "إدارة ماين كرافت", en: "Minecraft Staff" }, icon: "i-pick", color: "#1f9d5c" },
  discord: { label: { ar: "إدارة ديسكورد", en: "Discord Staff" }, icon: "i-shield", color: "#4f63d8" },
  media: { label: { ar: "إدارة الميديا", en: "Media Staff" }, icon: "i-video", color: "#d9a13b" }
};

var TRACK_IDS = { minecraft: "mc", discord: "dc", media: "md" };
var APPLY_KEYS = { minecraft: "tracks.applyMc", discord: "tracks.applyDc", media: "tracks.applyMedia" };

var lang = localStorage.getItem("zw_lang") || "ar";
var state = { track: openTrack(), step: 1, submitting: false };
var lastNumber = 0;
var tick0 = Date.now();

var $ = function (sel) { return document.querySelector(sel); };
var $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

function t(key, params) {
  var text = (I18N[lang] || I18N.ar)[key] || key;
  if (!params) return text;
  return String(text).replace(/\{(\w+)\}/g, function (m, n) {
    return params[n] !== undefined ? params[n] : m;
  });
}

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function toast(msg, type) {
  var box = $("#toasts");
  var el = document.createElement("div");
  el.className = "toast " + (type || "info");
  var icon = type === "ok" ? "i-check" : type === "err" ? "i-lock" : "i-q";
  el.innerHTML = "<svg class='ic'><use href='#" + icon + "'/></svg><span>" + esc(msg) + "</span>";
  box.appendChild(el);
  setTimeout(function () {
    el.classList.add("out");
    setTimeout(function () { el.remove(); }, 260);
  }, 3800);
}

function trackSetting(track) { return CONFIG.APPLICATIONS[track] || {}; }
function isOpen(track) { return trackSetting(track).open !== false; }
function anyOpen() { return isOpen("minecraft") || isOpen("discord"); }
function closedNote(track) {
  var note = trackSetting(track).note;
  return note ? (note[lang] || note.ar || "") : "";
}

function applyStatus() {
  ["minecraft", "discord", "media"].forEach(function (track) {
    var open = isOpen(track);
    var pre = TRACK_IDS[track];

    var card = $('.track-card[data-track="' + track + '"]');
    if (card) card.classList.toggle("closed", !open);

    var badge = $("#" + pre + "Closed");
    if (badge) badge.hidden = open;

    var openBadge = $("#" + pre + "Open");
    if (openBadge) openBadge.hidden = !open;

    var note = $("#" + pre + "Note");
    if (note) { note.textContent = closedNote(track); note.hidden = open; }

    var label = $("#" + pre + "ApplyLabel");
    if (label) label.textContent = t(open ? APPLY_KEYS[track] : "tracks.closedBtn");

    var tab = $('.track-tab[data-track="' + track + '"]');
    if (tab) tab.classList.toggle("closed", !open);

    var lock = $("#" + pre + "TabLock");
    if (lock) lock.hidden = open;
  });

  var pill = $("#stampGreen");
  if (pill) {
    if (!anyOpen()) {
      pill.classList.add("closed");
      pill.classList.remove("partial");
      $("#pillText").textContent = t("hero.closed");
    } else if (!isOpen("minecraft") || !isOpen("discord")) {
      pill.classList.remove("closed");
      pill.classList.add("partial");
      $("#pillText").textContent = t("hero.partial");
    } else {
      pill.classList.remove("closed", "partial");
      $("#pillText").textContent = t("hero.open");
    }
  }

  var heroApply = $("#heroApply");
  if (heroApply) {
    var span = heroApply.querySelector("span");
    heroApply.classList.toggle("disabled", !anyOpen());
    if (span) span.textContent = t(anyOpen() ? "hero.apply" : "hero.applyClosed");
  }
}

function fieldHTML(q) {
  var L = q.label[lang];
  var required = q.required ? "<span class='req'>*</span>" : "";
  var hint = q.hint ? "<p class='fld-hint'><svg class='ic'><use href='#i-q'/></svg>" + esc(q.hint[lang]) + "</p>" : "";
  var opt = q.required ? "" : "<span class='t-xs t-faint'> · " + esc(t("fld.optional")) + "</span>";
  var common = "class='inp' id='f-" + q.id + "' data-id='" + q.id + "' " + (q.max ? "maxlength='" + q.max + "' " : "") + "placeholder='" + esc(q.ph[lang]) + "'";

  var input = "";
  if (q.type === "textarea") {
    input = "<textarea " + common + " rows='4'></textarea>";
  } else if (q.type === "number") {
    input = "<input type='number' " + common + " min='" + (q.min || 0) + "' max='" + (q.max || 999) + "'>";
  } else {
    input = "<input type='text' " + common + " autocomplete='off'>";
  }

  return "<div class='fld' data-fid='" + q.id + "'>" +
    "<label class='fld-label' for='f-" + q.id + "'>" + esc(L) + required + opt + "</label>" +
    input + hint +
    (q.max ? "<p class='fld-count' id='c-" + q.id + "'></p>" : "") +
    "<p class='fld-err' id='e-" + q.id + "'><svg class='ic'><use href='#i-lock'/></svg><span></span></p>" +
    "</div>";
}

function currentQuestions() {
  return QUESTIONS.common.concat(QUESTIONS[state.track] || []);
}

function renderStep1() {
  $("#pane-1").innerHTML = "<div class='grid-2'>" + QUESTIONS.common.map(fieldHTML).join("") + "</div>";
}

function renderStep2() {
  $("#pane-2").innerHTML = "<div class='grid-2'>" + QUESTIONS[state.track].map(fieldHTML).join("") + "</div>";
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
  var s = err.querySelector("span");
  if (s) s.textContent = msg;
  return !msg;
}

function validateStep(step) {
  var list = step === 1 ? QUESTIONS.common : QUESTIONS[state.track];
  var ok = true;
  list.forEach(function (q) { if (!validateQuestion(q)) ok = false; });
  return ok;
}

function validateQuestionById(id) {
  var q = currentQuestions().filter(function (x) { return x.id === id; })[0];
  if (q) validateQuestion(q);
}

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
}

function renderReview() {
  var list = currentQuestions();
  var html = list.map(function (q, i) {
    var inp = $("#f-" + q.id);
    var val = inp ? inp.value.trim() : "";
    return "<div class='review-item'>" +
      "<span class='review-n'>" + (i + 1) + "</span>" +
      "<div class='review-body'><div class='review-q'>" + esc(q.label[lang]) + "</div>" +
      "<div class='review-a'>" + esc(val || "—") + "</div></div></div>";
  }).join("");
  $("#reviewList").innerHTML =
    "<div class='review-head'><h3>" + esc(t("review.title")) + "</h3><p>" + esc(t("review.hint")) + "</p></div>" + html;
}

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
  return { content: content, embeds: embeds, allowLinks: state.track === "media" };
}

function suspicious(s) {
  return /(https?:\/\/|www\.|<script|javascript:)/i.test(String(s || ""));
}

function deviceLimitOK() {
  var d = new Date();
  var key = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  try {
    var rec = JSON.parse(localStorage.getItem("zw_limit") || "{}");
    if (rec.d !== key) rec = { d: key, n: 0 };
    if (rec.n >= 2) return false;
    rec.n += 1;
    localStorage.setItem("zw_limit", JSON.stringify(rec));
    return true;
  } catch (e) { return true; }
}

async function sendToFunction(payload) {
  var res;
  try {
    res = await fetch("/api/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
  } catch (e) {
    throw { code: "NO_FUNC" };
  }
  var data = {};
  try { data = await res.json(); } catch (e) {}
  if (res.status === 404) throw { code: "NO_FUNC" };
  if (!res.ok) throw { code: "ERR", detail: data && data.detail ? data.detail : "" };
  return data && data.ok === true;
}

async function sendDirect(payload) {
  var url = CONFIG.WEBHOOK_URL;
  var res;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
  } catch (e) {
    throw { code: "ERR", detail: "cors" };
  }
  var data = {};
  try { data = await res.json(); } catch (e) {}
  if (!res.ok) throw { code: "ERR", detail: data && data.message ? data.message : "" };
  return true;
}

async function submit() {
  if (state.submitting) return;

  if ($("#hpField") && $("#hpField").value !== "") {
    toast(t("toast.sent"), "ok");
    return;
  }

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
  if (Date.now() - tick0 < 4000) {
    toast(t("err.tooFast"), "err");
    return;
  }
  if (state.track !== "media" && currentQuestions().some(function (q) {
    var el = $("#f-" + q.id);
    return el && suspicious(el.value);
  })) {
    toast(t("err.spam"), "err");
    return;
  }
  if (!deviceLimitOK()) {
    toast(t("err.limit"), "err");
    return;
  }

  state.submitting = true;
  var btn = $("#btnSubmit");
  btn.disabled = true;

  try {
    var payload = buildWebhookPayload();
    var sent = false;
    try {
      sent = await sendToFunction({ hp: $("#hpField").value, payload: payload });
    } catch (e) {
      if (e && e.code === "NO_FUNC" && CONFIG.WH_FALLBACK) {
        sent = await sendDirect(payload);
      } else {
        throw e;
      }
    }
    if (!sent) throw { code: "ERR" };

    var n = (parseInt(localStorage.getItem("zw_count") || "0", 10) || 0) + 1;
    localStorage.setItem("zw_count", String(n));
    lastNumber = n;

    $("#formShell").hidden = true;
    $("#successShell").hidden = false;
    renderDone();
    toast(t("toast.sent"), "ok");
    window.scrollTo({ top: $("#successShell").offsetTop - 90, behavior: "smooth" });
  } catch (e) {
    var msg = t("toast.error");
    if (e && e.code === "NO_FUNC") {
      msg = t("toast.noFunc");
    } else if (e && e.detail && /(unknown webhook|invalid webhook|10015|401|403)/i.test(String(e.detail))) {
      msg = t("toast.badHook");
    }
    toast(msg, "err");
  } finally {
    state.submitting = false;
    btn.disabled = false;
  }
}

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

function renderDone() {
  $("#doneSub").innerHTML = t("done.sub", {
    n: "<b class='t-mono'>#" + lastNumber + "</b>"
  });
}

function init() {
  tick0 = Date.now();

  $("#statMembers").textContent = fmtCount(CONFIG.STATS.members);
  $("#statOnline").textContent = fmtCount(CONFIG.STATS.online);
  $("#statStaff").textContent = fmtCount(CONFIG.STATS.staff);

  loadServer();

  [["navDiscord", ""], ["heroDiscord", ""], ["doneDiscord", ""], ["footDiscord", ""]].forEach(function (pair) {
    $("#" + pair[0]).href = CONFIG.DISCORD_INVITE;
  });

  initLang();
  renderStep1();
  applyStatus();
  selectTrack(state.track);

  var devBtn = $("#devBtn");
  if (devBtn) {
    devBtn.addEventListener("click", function () {
      toast(t("dev.toast"), "info");
      setTimeout(function () {
        window.open("https://1stripe-team.netlify.app", "_blank", "noopener")
      }, 900);
    });
  }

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

function openTrack() {
  var keys = Object.keys(TRACKS);
  for (var i = 0; i < keys.length; i++) {
    if (isOpen(keys[i])) return keys[i];
  }
  return keys[0];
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