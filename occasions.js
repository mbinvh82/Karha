// تقویم مناسبت‌ها — شمسی، قمری و میلادی
// type: campaign (فرصت فروش) | holiday (تعطیل) | mourn (سوگواری) | info
(function (root) {
  const JAL = [
    [1, 1, 'عید نوروز', 'holiday'], [1, 2, 'تعطیلات نوروز', 'holiday'], [1, 3, 'تعطیلات نوروز', 'holiday'], [1, 4, 'تعطیلات نوروز', 'holiday'],
    [1, 12, 'روز جمهوری اسلامی', 'holiday'], [1, 13, 'سیزده‌به‌در', 'holiday'],
    [2, 12, 'روز معلم', 'campaign'],
    [3, 14, 'رحلت امام خمینی', 'holiday'], [3, 15, 'قیام ۱۵ خرداد', 'holiday'],
    [4, 1, 'شروع تابستان — فصل کالکشن تابستانه', 'info'],
    [7, 1, 'بازگشایی مدارس و شروع پاییز', 'campaign'],
    [9, 30, 'شب یلدا', 'campaign'],
    [10, 1, 'شروع زمستان', 'info'],
    [11, 22, 'پیروزی انقلاب', 'holiday'],
    [11, 29, 'سپندارمذگان (روز عشق ایرانی)', 'campaign'],
    [12, 15, 'شروع فصل خرید عید', 'campaign'],
    [12, 29, 'ملی شدن صنعت نفت', 'holiday'],
  ];
  const HIJ = [
    [1, 9, 'تاسوعا', 'mourn'], [1, 10, 'عاشورا', 'mourn'],
    [2, 20, 'اربعین', 'mourn'], [2, 28, 'رحلت پیامبر و شهادت امام حسن', 'mourn'],
    [3, 8, 'شهادت امام حسن عسکری', 'mourn'], [3, 17, 'میلاد پیامبر', 'holiday'],
    [6, 3, 'شهادت حضرت فاطمه', 'mourn'], [6, 20, 'روز مادر و زن', 'campaign'],
    [7, 13, 'روز پدر', 'campaign'], [7, 27, 'عید مبعث', 'holiday'],
    [8, 15, 'نیمه شعبان', 'holiday'],
    [9, 1, 'شروع ماه رمضان', 'info'], [9, 21, 'شهادت امام علی', 'mourn'],
    [10, 1, 'عید فطر', 'campaign'], [10, 2, 'تعطیل عید فطر', 'holiday'], [10, 25, 'شهادت امام صادق', 'mourn'],
    [11, 1, 'روز دختر', 'campaign'],
    [12, 10, 'عید قربان', 'holiday'], [12, 18, 'عید غدیر', 'holiday'],
  ];
  const GRE = [
    [1, 1, 'سال نو میلادی', 'info'], [2, 14, 'ولنتاین', 'campaign'], [3, 8, 'روز جهانی زن', 'info'],
    [11, 11, 'حراج ۱۱.۱۱', 'info'], [12, 25, 'کریسمس', 'info'],
  ];
  const LEAD = { campaign: 21, 'شروع فصل خرید عید': 14 };

  const fP = new Intl.DateTimeFormat('en-US-u-ca-persian', { year: 'numeric', month: 'numeric', day: 'numeric', numberingSystem: 'latn' });
  let fH = null;
  for (const cal of ['islamic-umalqura', 'islamic-civil', 'islamic']) {
    try {
      const f = new Intl.DateTimeFormat('en-US-u-ca-' + cal, { month: 'numeric', day: 'numeric', numberingSystem: 'latn' });
      if (f.resolvedOptions().calendar === cal) { fH = f; break; }
    } catch (e) {}
  }
  const parts = (f, d) => { const o = {}; f.formatToParts(d).forEach(p => { if (p.type === 'year' || p.type === 'month' || p.type === 'day') o[p.type] = parseInt(p.value, 10); }); return o; };
  const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const pad = n => String(n).padStart(2, '0');
  const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  function jalali(d) { return parts(fP, d); }

  // returns [{key, date, name, type, lunar, custom, id}]
  function build(from, days, custom) {
    const out = [];
    let prevH = null;
    for (let i = -1; i <= days; i++) {
      const d = add(from, i); d.setHours(12, 0, 0, 0);
      const p = jalali(d), h = fH ? parts(fH, d) : null;
      const nextH = fH ? parts(fH, add(d, 1)) : null;
      if (i < 0) { prevH = h; continue; }
      const push = (name, type, extra) => out.push(Object.assign({ key: keyOf(d), date: d, name, type }, extra || {}));
      JAL.forEach(([m, dd, n, t]) => { if (p.month === m && p.day === dd) push(n, t); });
      if (h) {
        HIJ.forEach(([m, dd, n, t]) => { if (h.month === m && h.day === dd) push(n, t, { lunar: true }); });
        if (h.month === 2 && nextH.month === 3) push('شهادت امام رضا', 'mourn', { lunar: true });
      }
      GRE.forEach(([m, dd, n, t]) => { if (d.getMonth() + 1 === m && d.getDate() === dd) push(n, t); });
      if (d.getMonth() === 10 && d.getDay() === 5 && d.getDate() >= 23 && d.getDate() <= 29) push('بلک فرایدی', 'campaign');
      if (d.getDay() === 2 && p.month === 12 && jalali(add(d, 8)).month === 1) push('چهارشنبه‌سوری (سه‌شنبه شب)', 'info');
      (custom || []).forEach(c => {
        if (p.month === c.m && p.day === c.d && (c.yearly || p.year === c.y)) push(c.name, 'custom', { custom: true, id: c.id });
      });
      prevH = h;
    }
    return out;
  }
  function lead(ev) { return LEAD[ev.name] || (ev.type === 'campaign' || ev.type === 'custom' ? LEAD.campaign : 0); }
  // next occurrence (jalali year) for a jalali month/day from a date
  function nextYearFor(m, d, from) {
    const p = jalali(from);
    return (m > p.month || (m === p.month && d >= p.day)) ? p.year : p.year + 1;
  }
  root.Occasions = { build, lead, jalali, nextYearFor, hasLunar: !!fH };
})(typeof window !== 'undefined' ? window : globalThis);
