/* ==========================================================================
   MERIDIAN / خط الزوال — app.js
   Plain deferred script. IIFE. No modules, no build step, file:// safe.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;

  root.classList.add('js');

  var mql = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduceMotion = !!(mql && mql.matches);

  function each(list, fn) {
    for (var i = 0; i < list.length; i++) { fn(list[i], i); }
  }
  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return (ctx || doc).querySelectorAll(sel); }
  function clamp(n, lo, hi) { return n < lo ? lo : (n > hi ? hi : n); }
  function setText(node, value) { if (node) { node.textContent = value; } }
  function setAttr(node, name, value) { if (node) { node.setAttribute(name, value); } }
  function mk(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) { n.className = cls; }
    if (text !== undefined && text !== null) { n.textContent = text; }
    return n;
  }

  /* ── number formatting ─────────────────────────────────────────────────── */

  var nf;
  try { nf = new Intl.NumberFormat('en-US'); } catch (e) { nf = null; }

  function fmt(n) {
    if (typeof n !== 'number' || !isFinite(n)) { n = 0; }
    n = Math.round(n);
    if (nf) { return nf.format(n); }
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  /* ── copy ──────────────────────────────────────────────────────────────── */

  var T = {
    en: {
      docTitle: 'MERIDIAN · Web and automation studio, Riyadh',
      docDesc: 'MERIDIAN is a four-person web and automation studio in Al Malqa, Riyadh. Arabic-first websites, six-week builds, SAR 18,000 to 95,000.',
      base: 'Base build',
      extraPages: 'additional pages',
      typeName: { landing: 'landing page', corporate: 'corporate site', ecommerce: 'e-commerce store', custom: 'custom app' },
      addon: { rtl: 'Arabic RTL build', booking: 'Booking system', crm: 'Automation and CRM', seo: 'Search groundwork' },
      rush: 'Rush delivery, +35%',
      total: 'Estimated total',
      band: 'Above our standard SAR 95,000 band. We would scope this on a call before quoting.',
      timelineStd: 'on a standard timeline',
      timelineRush: 'on a rush timeline, two thirds of the time',
      none: 'none',
      standard: 'standard',
      rushWord: 'rush',
      problem: 'The problem',
      approach: 'What we built',
      duration: 'Duration',
      stack: 'Stack',
      team: 'Team',
      cta: 'Ask about a similar build',
      close: 'Close case study',
      waTitle: 'MERIDIAN scope request',
      waType: 'Project type',
      waPages: 'Pages',
      waAddons: 'Add-ons',
      waTimeline: 'Timeline',
      waEstimate: 'Estimate',
      waValue: 'Expected return',
      waWeeks: 'weeks'
    },
    ar: {
      docTitle: 'مريدين · استوديو تصميم وأتمتة، الرياض',
      docDesc: 'خط الزوال استوديو تصميم وأتمتة، أربعة أشخاص في الملقا بالرياض. مواقع عربية أولاً، تنفيذ في ستة أسابيع، من 18,000 إلى 95,000 ريال.',
      base: 'البناء الأساسي',
      extraPages: 'صفحات إضافية',
      typeName: { landing: 'صفحة هبوط', corporate: 'موقع مؤسسي', ecommerce: 'متجر إلكتروني', custom: 'تطبيق مخصص' },
      addon: { rtl: 'بناء عربي RTL', booking: 'نظام حجوزات', crm: 'أتمتة وإدارة عملاء', seo: 'تأسيس محركات البحث' },
      rush: 'تسليم مستعجل، +35%',
      total: 'الإجمالي التقديري',
      band: 'أعلى من نطاقنا المعتاد (95,000 ريال). نحدد سعر هذا في مكالمة قبل التسعير.',
      timelineStd: 'بجدول عادي',
      timelineRush: 'بجدول مستعجل، ثلثا المدة',
      none: 'لا شيء',
      standard: 'عادي',
      rushWord: 'مستعجل',
      problem: 'المشكلة',
      approach: 'ما بنيناه',
      duration: 'المدة',
      stack: 'التقنيات',
      team: 'الفريق',
      cta: 'اسأل عن مشروع مشابه',
      close: 'إغلاق دراسة الحالة',
      waTitle: 'اطلب عرض سعر من مريدين',
      waType: 'نوع المشروع',
      waPages: 'الصفحات',
      waAddons: 'الإضافات',
      waTimeline: 'الجدول',
      waEstimate: 'التقدير',
      waValue: 'العائد المتوقع',
      waWeeks: 'أسابيع'
    }
  };

  /* ── pricing model ─────────────────────────────────────────────────────── */

  var TYPES = {
    landing:   { base: 18000, incl: 4, rate: 1300, weeks: 3,   aov: 450,  enq: 5,  enqPage: 0.5 },
    corporate: { base: 34000, incl: 6, rate: 1500, weeks: 5,   aov: 2800, enq: 9,  enqPage: 0.6 },
    ecommerce: { base: 55000, incl: 8, rate: 1800, weeks: 7.5, aov: 320,  enq: 18, enqPage: 0.9 },
    custom:    { base: 72000, incl: 6, rate: 2400, weeks: 10,  aov: 1900, enq: 11, enqPage: 0.5 }
  };

  var ADDONS = {
    rtl:     { price: 9500,  weeks: 1, enq: 4 },
    booking: { price: 13000, weeks: 2, enq: 7 },
    crm:     { price: 17000, weeks: 2, enq: 5 },
    seo:     { price: 7000,  weeks: 1, enq: 9 }
  };

  var CLOSE_RATE = 0.2;
  var BAND_MAX = 95000;

  function snapDown(v, step) { return Math.floor(v / step) * step; }
  function snapUp(v, step) { return Math.ceil(v / step) * step; }

  /* ── element refs ──────────────────────────────────────────────────────── */

  var el = {
    langToggle: $('#langToggle'),
    langLabel: $('#langLabel'),
    burger: $('#burger'),
    menu: $('#mobileMenu'),
    progressBar: $('#progressBar'),
    pages: $('#pages'),
    pagesOut: $('#pagesOut'),
    aov: $('#aov'),
    aovOut: $('#aovOut'),
    form: $('#calcForm'),
    priceRange: $('#priceRange'),
    weeksOut: $('#weeksOut'),
    timelineNote: $('#timelineNote'),
    breakdown: $('#breakdown'),
    bandNote: $('#bandNote'),
    enqOut: $('#enqOut'),
    liftOut: $('#liftOut'),
    paybackOut: $('#paybackOut'),
    paybackMeter: $('#paybackMeter'),
    waBtn: $('#waBtn'),
    reset: $('#calcReset'),
    drawer: $('#drawer'),
    drawerPanel: $('#drawerPanel'),
    drawerClose: $('#drawerClose'),
    drawerSector: $('#drawerSector'),
    drawerTitle: $('#drawerTitle'),
    drawerMetrics: $('#drawerMetrics'),
    drawerChallengeH: $('#drawerChallengeH'),
    drawerChallenge: $('#drawerChallenge'),
    drawerApproachH: $('#drawerApproachH'),
    drawerApproach: $('#drawerApproach'),
    drawerMeta: $('#drawerMeta'),
    drawerCta: $('#drawerCta'),
    drawerCtaLabel: $('#drawerCtaLabel')
  };

  var state = {
    lang: 'en',
    type: 'corporate',
    pages: 8,
    addons: [],
    rush: false,
    aovTouched: false
  };

  /* ── case studies ──────────────────────────────────────────────────────── */

  var CASES = {
    nakhla: {
      sector: { en: 'Specialty coffee · 4 branches · Riyadh', ar: 'قهوة مختصة · أربعة فروع · الرياض' },
      title: { en: 'A roastery that sells beans at 2am', ar: 'محمصة تبيع حبوبها الساعة الثانية صباحاً' },
      metrics: [
        { v: '+41%', l: { en: 'reservations', ar: 'في الحجوزات' } },
        { v: '1.2s', l: { en: 'LCP on 4G', ar: 'زمن LCP على 4G' } },
        { v: '3.1×', l: { en: 'direct orders', ar: 'في الطلبات المباشرة' } }
      ],
      problem: {
        en: 'Every evening order arrived as an Instagram DM, and two staff answered them by hand until one in the morning. A table booking lived in a separate conversation with no record, so the kitchen never knew what the evening looked like until it was over.',
        ar: 'كل طلب في المساء كان يوصل كرسالة إنستغرام، ويجاوب عليه موظفان يدوياً إلى الواحدة صباحاً. وحجز الطاولة كان محادثة منفصلة بدون سجل، فما يعرف المطبخ شكل الأمسية إلا بعد ما تخلص.'
      },
      approach: {
        en: 'We modelled 46 products with Arabic and English names and per-branch stock, then put the reservation into the same cart as the beans, so a table and a bag are one checkout. The menu is generated from the roast sheet the kitchen already fills in, which removed a weekly copy-paste job.',
        ar: 'بنينا 46 منتجاً بأسماء عربية وإنجليزية ومخزون لكل فرع، ثم وضعنا الحجز في السلة نفسها مع البن، فصار حجز الطاولة وكيس القهوة عملية شراء واحدة. وقائمة الطعام تُبنى من ورقة التحميص التي يملؤها المطبخ أصلاً، فاختفى النسخ الأسبوعي.'
      },
      meta: [
        { k: { en: 'Duration', ar: 'المدة' }, v: { en: '7 weeks, January to February 2025', ar: '7 أسابيع، يناير إلى فبراير 2025' } },
        { k: { en: 'Stack', ar: 'التقنيات' }, v: { en: 'Hand-written HTML and CSS · Sanity CMS · Node booking service · Arabic RTL type pass', ar: 'HTML وCSS مكتوبة يدوياً · Sanity · خدمة حجوزات بـ Node · ضبط الخطوط العربية' } },
        { k: { en: 'Team', ar: 'الفريق' }, v: { en: 'Two of us, design and build', ar: 'شخصان: التصميم والبناء' } }
      ]
    },
    ruwad: {
      sector: { en: 'B2B freight · Riyadh and Dammam', ar: 'شحن تجاري · الرياض والدمام' },
      title: { en: 'Nine days to send a quote', ar: 'تسعة أيام لإرسال عرض سعر' },
      metrics: [
        { v: '9d → 36h', l: { en: 'quote to contract', ar: 'من العرض إلى العقد' } },
        { v: '240', l: { en: 'quotes a month', ar: 'عرضاً شهرياً' } },
        { v: '0', l: { en: 'manual re-entry', ar: 'إدخال يدوي مكرر' } }
      ],
      problem: {
        en: 'A quote needed a salesperson, a rate sheet and a manager approval, and the average turnaround was nine days. The same shipment was typed three times before a contract existed, and half of the rate sheet lived in one person head.',
        ar: 'كان عرض السعر يحتاج مندوباً وجدول أسعار وموافقة مدير، وكان متوسط الإنجاز تسعة أيام. وتُكتب الشحنة نفسها ثلاث مرات قبل وجود العقد، ونصف جدول الأسعار كان في راس شخص واحد.'
      },
      approach: {
        en: 'A public rate calculator with a soft gate, then an internal approval screen that emits a signed PDF and a CRM deal in one action. Arabic and English quotes come from a single template, priced per lane, so the team stopped rebuilding the same document.',
        ar: 'حاسبة أسعار عامة ببوابة خفيفة، ثم شاشة موافقة داخلية تُصدر ملف PDF موقّعاً وصفقة في نظام إدارة العملاء بخطوة واحدة. عروض الأسعار العربية والإنجليزية تخرج من قالب واحد مسعّر لكل بند، فتوقف الفريق عن إعادة بناء المستند نفسه.'
      },
      meta: [
        { k: { en: 'Duration', ar: 'المدة' }, v: { en: '9 weeks, September to November 2024', ar: '9 أسابيع، سبتمبر إلى نوفمبر 2024' } },
        { k: { en: 'Stack', ar: 'التقنيات' }, v: { en: 'Vanilla front end · Supabase · HubSpot API · PDF service on Node', ar: 'واجهة بلا إطار عمل · Supabase · HubSpot API · خدمة PDF بـ Node' } },
        { k: { en: 'Team', ar: 'الفريق' }, v: { en: 'Three of us', ar: 'ثلاثة أشخاص' } }
      ]
    },
    qamar: {
      sector: { en: 'Interiors and joinery · Al Malqa showroom', ar: 'تصميم داخلي ونجارة · معرض الملقا' },
      title: { en: 'A showroom that can be visited before it is visited', ar: 'معرض يمكن زيارته قبل الزيارة' },
      metrics: [
        { v: '4.2×', l: { en: 'qualified showroom visits', ar: 'في زيارات المعرض المؤهلة' } },
        { v: '68%', l: { en: 'of enquiries in Arabic', ar: 'من الاستفسارات بالعربية' } },
        { v: '2.4×', l: { en: 'time on page', ar: 'في متوسط مدة البقاء بالصفحة' } }
      ],
      problem: {
        en: 'Sixty finished projects lived on three phones and one hard drive, and the only Arabic page was a translated About section. Arabic visitors left at 71%, and the showroom team could not tell which projects were worth the trip.',
        ar: 'ستون مشروعاً منجزاً كانت موزعة على ثلاثة هواتف وقرص صلب واحد، والصفحة العربية الوحيدة كانت ترجمة لقسم «من نحن». وكان 71% من الزوار العرب يغادرون، وفريق المعرض ما كان يعرف أي مشروع يستحق الزيارة.'
      },
      approach: {
        en: 'A project index with room and material filters, 214 photographs compressed to AVIF with locked aspect ratios, and every caption written in Arabic first, then English. Each project page ends with a showroom visit request, not a contact form.',
        ar: 'فهرس مشاريع بفلاتر للغرف والمواد، و214 صورة مضغوطة بصيغة AVIF بنسب أبعاد ثابتة، وكل تعليق مكتوب بالعربية أولاً ثم بالإنجليزية. وتنتهي صفحة كل مشروع بطلب زيارة للمعرض، لا بنموذج تواصل.'
      },
      meta: [
        { k: { en: 'Duration', ar: 'المدة' }, v: { en: '6 weeks, March to April 2026', ar: '6 أسابيع، مارس إلى أبريل 2026' } },
        { k: { en: 'Stack', ar: 'التقنيات' }, v: { en: 'Hand-written front end · Sanity CMS · AVIF pipeline · IBM Plex Sans Arabic + Instrument Serif', ar: 'واجهة مكتوبة يدوياً · Sanity · مسار AVIF · IBM Plex Sans Arabic مع Instrument Serif' } },
        { k: { en: 'Team', ar: 'الفريق' }, v: { en: 'Two of us', ar: 'شخصان' } }
      ]
    }
  };

  /* ── language ──────────────────────────────────────────────────────────── */

  function readLang() {
    try {
      var saved = localStorage.getItem('meridian.lang');
      if (saved === 'ar' || saved === 'en') { return saved; }
    } catch (e) {}
    return root.getAttribute('data-lang') === 'ar' ? 'ar' : 'en';
  }

  function saveLang(lang) {
    try { localStorage.setItem('meridian.lang', lang); } catch (e) {}
  }

  function applyLang(lang) {
    lang = lang === 'ar' ? 'ar' : 'en';
    state.lang = lang;
    var t = T[lang];

    root.setAttribute('lang', lang);
    root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    root.setAttribute('data-lang', lang);

    each($$('[data-en]'), function (node) {
      var value = node.getAttribute('data-' + lang);
      if (value !== null) { node.textContent = value; }
    });

    each($$('[data-en-aria]'), function (node) {
      var value = node.getAttribute('data-' + lang + '-aria');
      if (value !== null) { node.setAttribute('aria-label', value); }
    });

    if (el.langLabel) {
      el.langLabel.textContent = lang === 'ar' ? 'English' : 'العربية';
      el.langLabel.setAttribute('lang', lang === 'ar' ? 'en' : 'ar');
      el.langLabel.setAttribute('dir', lang === 'ar' ? 'ltr' : 'rtl');
    }
    setAttr(el.langToggle, 'aria-label', lang === 'ar' ? 'Switch to English' : 'Switch to Arabic');
    setAttr(el.drawerClose, 'aria-label', t.close);
    setAttr(el.burger, 'aria-label', lang === 'ar' ? 'القائمة' : 'Menu');

    doc.title = t.docTitle;
    var desc = $('meta[name="description"]');
    setAttr(desc, 'content', t.docDesc);

    saveLang(lang);
    render();
    if (openCase) { renderCase(openCase); }
  }

  /* ── calculator ────────────────────────────────────────────────────────── */

  function readState() {
    var checkedType = el.form ? $('input[name="ptype"]:checked', el.form) : null;
    var checkedTime = el.form ? $('input[name="timeline"]:checked', el.form) : null;

    state.type = checkedType && TYPES[checkedType.value] ? checkedType.value : 'corporate';
    state.pages = el.pages ? clamp(parseInt(el.pages.value, 10) || 8, 1, 30) : 8;
    state.rush = !!(checkedTime && checkedTime.value === 'rush');

    state.addons = [];
    if (el.form) {
      each($$('input[name="addon"]:checked', el.form), function (input) {
        if (ADDONS[input.value]) { state.addons.push(input.value); }
      });
    }
  }

  function compute() {
    var t = TYPES[state.type];
    var lang = state.lang;
    var text = T[lang];

    var extra = Math.max(0, state.pages - t.incl);
    var pagesCost = extra * t.rate;

    var addonCost = 0;
    var addonWeeks = 0;
    var addonEnq = 0;
    each(state.addons, function (id) {
      var a = ADDONS[id];
      if (!a) { return; }
      addonCost += a.price;
      addonWeeks += a.weeks;
      addonEnq += a.enq;
    });

    var base = Math.max(0, t.base);
    var sub = Math.max(0, base + pagesCost + addonCost);
    var rushCost = state.rush ? Math.round(sub * 0.35) : 0;
    var total = Math.max(0, sub + rushCost);

    var low = Math.max(0, snapDown(total, 500));
    var high = Math.max(0, snapUp(total * 1.18, 500));
    if (!(high > low)) { high = low + 1000; }

    var rawWeeks = t.weeks + extra * 0.15 + addonWeeks;
    if (state.rush) { rawWeeks = rawWeeks * 0.7; }
    var weeks = Math.max(2, Math.ceil(rawWeeks * 2) / 2);

    var aovValue = el.aov ? clamp(parseInt(el.aov.value, 10) || t.aov, 150, 6000) : t.aov;
    var enq = Math.max(1, Math.round(t.enq + state.pages * t.enqPage + addonEnq));
    var monthly = Math.max(0, enq * aovValue * CLOSE_RATE);
    var mid = (low + high) / 2;
    var payback = monthly > 0 ? mid / monthly : 0;
    if (!isFinite(payback) || payback < 0) { payback = 0; }

    return {
      t: t, text: text, extra: extra, pagesCost: pagesCost, addonCost: addonCost,
      base: base, sub: sub, rushCost: rushCost, total: total,
      low: low, high: high, weeks: weeks, enq: enq, aov: aovValue,
      monthly: monthly, payback: payback
    };
  }

  function currency(v) { return 'SAR ' + fmt(v); }

  function buildBreakdown(r) {
    if (!el.breakdown) { return; }
    var text = r.text;
    el.breakdown.textContent = '';

    function row(label, value, cls) {
      var div = mk('div', cls ? 'bd-row ' + cls : 'bd-row');
      div.appendChild(mk('dt', null, label));
      div.appendChild(mk('dd', null, value));
      el.breakdown.appendChild(div);
    }

    row(text.base + ' · ' + text.typeName[state.type], currency(r.base));

    if (r.extra > 0) {
      row(r.extra + ' ' + text.extraPages + ' · ' + currency(r.t.rate), currency(r.pagesCost));
    }

    each(state.addons, function (id) {
      var a = ADDONS[id];
      if (a) { row(text.addon[id], currency(a.price)); }
    });

    if (r.rushCost > 0) { row(text.rush, currency(r.rushCost)); }

    row(text.total, currency(r.low) + ' – ' + currency(r.high), 'bd-row--total');
  }

  function render() {
    if (!el.form) { return; }
    var r = compute();
    var text = r.text;

    setText(el.priceRange, fmt(r.low) + ' – ' + fmt(r.high));
    setText(el.weeksOut, String(r.weeks));
    setText(el.timelineNote, state.rush ? text.timelineRush : text.timelineStd);
    setText(el.enqOut, fmt(r.enq));
    setText(el.liftOut, currency(r.monthly));
    setText(el.paybackOut, r.payback > 36 ? '36+' : r.payback.toFixed(1));

    if (el.paybackMeter) {
      var pct = r.payback > 0 ? clamp((r.payback / 12) * 100, 0, 100) : 100;
      el.paybackMeter.style.width = pct.toFixed(1) + '%';
    }

    if (el.aovOut && el.aov) {
      setText(el.aovOut, currency(r.aov));
      el.aov.style.setProperty('--fill', fillPct(el.aov) + '%');
    }
    if (el.pages && el.pagesOut) {
      el.pages.style.setProperty('--fill', fillPct(el.pages) + '%');
      setText(el.pagesOut, String(state.pages));
    }

    buildBreakdown(r);

    if (el.bandNote) {
      if (r.high > BAND_MAX) {
        el.bandNote.hidden = false;
        el.bandNote.textContent = text.band;
      } else {
        el.bandNote.hidden = true;
        el.bandNote.textContent = '';
      }
    }

    if (el.waBtn) { el.waBtn.href = waLink(r); }
  }

  function fillPct(input) {
    var min = parseFloat(input.min) || 0;
    var max = parseFloat(input.max) || 100;
    var val = parseFloat(input.value) || min;
    if (max <= min) { return 0; }
    return clamp(((val - min) / (max - min)) * 100, 0, 100);
  }

  function waLink(r) {
    var text = r.text;
    var addonNames = [];
    each(state.addons, function (id) {
      if (text.addon[id]) { addonNames.push(text.addon[id]); }
    });

    var lines = [
      text.waTitle,
      text.waType + ': ' + text.typeName[state.type],
      text.waPages + ': ' + state.pages,
      text.waAddons + ': ' + (addonNames.length ? addonNames.join(state.lang === 'ar' ? '، ' : ', ') : text.none),
      text.waTimeline + ': ' + (state.rush ? text.rushWord : text.standard) + ' · ' + r.weeks + ' ' + text.waWeeks,
      text.waEstimate + ': SAR ' + fmt(r.low) + ' – ' + fmt(r.high),
      text.waValue + ': +' + fmt(r.enq) + ' / ' + (state.lang === 'ar' ? 'شهر' : 'month') + ' · ' + (r.payback > 36 ? '36+' : r.payback.toFixed(1)) + ' ' + (state.lang === 'ar' ? 'شهراً' : 'months')
    ];

    return 'https://wa.me/966500000000?text=' + encodeURIComponent(lines.join('\n'));
  }

  /* ── case drawer ───────────────────────────────────────────────────────── */

  var openCase = null;
  var lastFocus = null;
  var isOpen = false;
  var lockY = 0;

  function lockScroll() {
    lockY = window.pageYOffset || doc.documentElement.scrollTop || 0;
    doc.body.style.position = 'fixed';
    doc.body.style.top = (-lockY) + 'px';
    doc.body.style.width = '100%';
    doc.body.style.overflow = 'hidden';
    doc.body.classList.add('is-locked');
  }

  function unlockScroll() {
    doc.body.style.position = '';
    doc.body.style.top = '';
    doc.body.style.width = '';
    doc.body.style.overflow = '';
    doc.body.classList.remove('is-locked');
    window.scrollTo(0, lockY);
  }

  function renderCase(key) {
    var data = CASES[key];
    if (!data) { return; }
    var lang = state.lang;
    var text = T[lang];

    setText(el.drawerSector, data.sector[lang]);
    setText(el.drawerTitle, data.title[lang]);

    if (el.drawerMetrics) {
      el.drawerMetrics.textContent = '';
      each(data.metrics, function (m) {
        var d = mk('div', 'dm');
        var b = mk('b', null, m.v);
        b.setAttribute('dir', 'ltr');
        d.appendChild(b);
        d.appendChild(mk('span', null, m.l[lang]));
        el.drawerMetrics.appendChild(d);
      });
    }

    setText(el.drawerChallengeH, text.problem);
    setText(el.drawerChallenge, data.problem[lang]);
    setText(el.drawerApproachH, text.approach);
    setText(el.drawerApproach, data.approach[lang]);

    if (el.drawerMeta) {
      el.drawerMeta.textContent = '';
      each(data.meta, function (row) {
        var d = mk('div', 'dmeta-row');
        d.appendChild(mk('dt', null, row.k[lang]));
        d.appendChild(mk('dd', null, row.v[lang]));
        el.drawerMeta.appendChild(d);
      });
    }

    setText(el.drawerCtaLabel, text.cta);
    if (el.drawerCta) {
      var msg = lang === 'ar'
        ? 'السلام عليكم، أريد مشروعاً مشابهاً لحالة ' + data.title.ar
        : 'Hello MERIDIAN, I would like a build like the ' + data.title.en + ' case.';
      el.drawerCta.href = 'https://wa.me/966500000000?text=' + encodeURIComponent(msg);
    }
  }

  function trapFocus(event) {
    if (event.key !== 'Tab' || !el.drawerPanel) { return; }
    var focusables = el.drawerPanel.querySelectorAll(
      'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])'
    );
    if (!focusables.length) { return; }
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    var active = doc.activeElement;

    if (event.shiftKey) {
      if (active === first || active === el.drawerPanel) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function openDrawer(key, trigger) {
    if (!el.drawer || !CASES[key]) { return; }
    openCase = key;
    lastFocus = trigger || doc.activeElement;
    renderCase(key);

    el.drawer.hidden = false;
    isOpen = true;
    lockScroll();

    void el.drawer.offsetHeight;
    el.drawer.classList.add('is-open');

    if (el.drawerPanel) { el.drawerPanel.focus(); }
    doc.addEventListener('keydown', onDrawerKey, true);
  }

  function closeDrawer() {
    if (!el.drawer || !isOpen) { return; }
    isOpen = false;
    el.drawer.classList.remove('is-open');
    doc.removeEventListener('keydown', onDrawerKey, true);
    unlockScroll();

    var panel = el.drawer;
    window.setTimeout(function () {
      if (!isOpen) { panel.hidden = true; }
    }, 220);

    openCase = null;
    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus();
    }
    lastFocus = null;
  }

  function onDrawerKey(event) {
    if (event.key === 'Escape' || event.key === 'Esc') {
      event.preventDefault();
      closeDrawer();
      return;
    }
    trapFocus(event);
  }

  if (el.drawerClose) {
    el.drawerClose.addEventListener('click', closeDrawer);
  }
  if (el.drawer) {
    el.drawer.addEventListener('click', function (event) {
      var target = event.target;
      if (target && target.getAttribute && target.getAttribute('data-close')) {
        closeDrawer();
      }
    });
  }
  each($$('[data-case]'), function (button) {
    button.addEventListener('click', function () {
      openDrawer(button.getAttribute('data-case'), button);
    });
  });

  /* ── calculator wiring ─────────────────────────────────────────────────── */

  if (el.form) {
    el.form.addEventListener('input', function () {
      readState();
      render();
    });
    el.form.addEventListener('change', function (event) {
      var target = event.target;
      if (target && target.name === 'ptype' && !state.aovTouched && el.aov) {
        var preset = TYPES[target.value];
        if (preset) {
          el.aov.value = String(preset.aov);
          el.aov.style.setProperty('--fill', fillPct(el.aov) + '%');
        }
      }
      readState();
      render();
    });
    el.form.addEventListener('submit', function (event) {
      event.preventDefault();
    });
  }

  if (el.aov) {
    el.aov.addEventListener('input', function () {
      state.aovTouched = true;
      render();
    });
  }

  if (el.reset) {
    el.reset.addEventListener('click', function () {
      if (el.form) { el.form.reset(); }
      state.aovTouched = false;
      if (el.aov) { el.aov.value = '2800'; }
      readState();
      render();
      if (el.pages) { el.pages.focus(); }
    });
  }

  /* ── mobile menu ───────────────────────────────────────────────────────── */

  function setMenu(open) {
    if (!el.burger || !el.menu) { return; }
    el.burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    el.menu.hidden = !open;
  }

  if (el.burger && el.menu) {
    el.burger.addEventListener('click', function () {
      setMenu(el.burger.getAttribute('aria-expanded') !== 'true');
    });
    el.menu.addEventListener('click', function (event) {
      var target = event.target;
      if (target && target.closest && target.closest('a')) { setMenu(false); }
    });
    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && el.burger.getAttribute('aria-expanded') === 'true' && !isOpen) {
        setMenu(false);
        el.burger.focus();
      }
    });
  }

  /* ── language toggle ───────────────────────────────────────────────────── */

  if (el.langToggle) {
    el.langToggle.addEventListener('click', function () {
      applyLang(state.lang === 'ar' ? 'en' : 'ar');
      var y = window.pageYOffset;
      window.requestAnimationFrame(function () { window.scrollTo(0, y); });
    });
  }

  /* ── scroll progress ───────────────────────────────────────────────────── */

  if (el.progressBar) {
    var ticking = false;
    var updateProgress = function () {
      var max = doc.documentElement.scrollHeight - window.innerHeight;
      var y = window.pageYOffset || doc.documentElement.scrollTop || 0;
      var p = max > 0 ? clamp(y / max, 0, 1) : 0;
      el.progressBar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    };
    window.addEventListener('scroll', function () {
      if (ticking) { return; }
      ticking = true;
      window.requestAnimationFrame(function () {
        updateProgress();
        ticking = false;
      });
    }, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
  }

  /* ── scroll reveals (6 on the page) ────────────────────────────────────── */

  var revealNodes = $$('[data-reveal]');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    each(revealNodes, function (node) { node.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      each(entries, function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });

    each(revealNodes, function (node) { io.observe(node); });
  }

  /* ── boot ──────────────────────────────────────────────────────────────── */

  readState();
  applyLang(readLang());

  if (el.pages) { el.pages.style.setProperty('--fill', fillPct(el.pages) + '%'); }
  if (el.aov) { el.aov.style.setProperty('--fill', fillPct(el.aov) + '%'); }

  if (mql) {
    var onMotionChange = function (event) {
      if (event.matches) {
        each($$('[data-reveal]'), function (node) { node.classList.add('is-in'); });
      }
    };
    if (mql.addEventListener) { mql.addEventListener('change', onMotionChange); }
    else if (mql.addListener) { mql.addListener(onMotionChange); }
  }
})();
