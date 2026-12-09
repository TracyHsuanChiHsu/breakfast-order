// 口語點餐解析：把「兩個起司蛋餅加蛋 一杯大冰奶微糖 內用」拆成品項
(function (root) {
  const M = typeof module !== 'undefined' ? require('./menu.js') : root.BREAKFAST_MENU;

  const CN = { 零: 0, 一: 1, 二: 2, 兩: 2, 倆: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
  function cnToNum(s) {
    if (/^\d+$/.test(s)) return Number(s);
    if (s === '十') return 10;
    if (s.includes('十')) {
      const [a, b] = s.split('十');
      return (a ? CN[a] : 1) * 10 + (b ? CN[b] : 0);
    }
    return CN[s] ?? NaN;
  }
  const NUM = '(\\d+|[一二兩倆三四五六七八九十]{1,3})';
  const UNIT = '(個|份|杯|顆|片|條|塊|盒|粒|碗|套|罐)';
  const QTY_UNIT = new RegExp(NUM + UNIT, 'g');
  const QTY_END = new RegExp(NUM + UNIT + '?$');
  const QTY_START = new RegExp('^' + NUM + UNIT);

  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const byLen = (a, b) => b.length - a.length;

  // 食物別名表
  const FOOD = [];
  for (const it of M.MENU) for (const a of it.aliases) {
    const say = typeof a === 'string' ? a : a.say;
    FOOD.push({ say, item: it, mods: typeof a === 'string' ? [] : a.mods });
  }
  FOOD.sort((a, b) => b.say.length - a.say.length);

  // 飲料：全名 + 必須帶溫度的簡稱（冰奶、熱豆）
  const drinkNames = [];
  const drinkOf = {};
  for (const d of M.DRINKS) for (const n of [d.name, ...(d.also || [])]) { drinkNames.push(n); drinkOf[n] = d.name; }
  drinkNames.sort(byLen);
  const shortOf = {};
  for (const d of M.DRINKS) if (d.short) shortOf[d.short] = d.name;
  const SIZE = '(大杯|中杯|小杯|大|中|小)?';
  const DRINK_FULL = new RegExp(SIZE + '(冰的|熱的|溫的|冰|熱|溫)?(' + drinkNames.map(esc).join('|') + ')', 'g');
  const DRINK_SHORT = new RegExp(SIZE + '(冰|熱|溫)(' + Object.keys(shortOf).map(esc).join('|') + ')', 'g');

  function normalize(t) {
    return String(t)
      .replace(/土司/g, '吐司').replace(/起士/g, '起司').replace(/漢寶/g, '漢堡')
      .replace(/[\s，,。.、！!？?～~]+/g, ' ')
      .trim();
  }

  function findAll(text) {
    const c = [];
    const flat = text;
    for (const f of FOOD) {
      let i = flat.indexOf(f.say);
      while (i !== -1) { c.push({ start: i, end: i + f.say.length, kind: 'food', f }); i = flat.indexOf(f.say, i + 1); }
    }
    for (const re of [DRINK_FULL, DRINK_SHORT]) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(flat))) {
        const name = re === DRINK_FULL ? drinkOf[m[3]] : shortOf[m[3]];
        c.push({ start: m.index, end: m.index + m[0].length, kind: 'drink', name, size: m[1] || '', temp: (m[2] || '').replace('的', '') });
      }
    }
    // 最左最長、不重疊
    c.sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));
    const out = [];
    let last = -1;
    for (const x of c) if (x.start >= last) { out.push(x); last = x.end; }
    return out;
  }

  function lastQty(seg) {
    // 先找「數字+量詞」，否則只接受緊貼品項前的數字
    let q = null, m;
    QTY_UNIT.lastIndex = 0;
    while ((m = QTY_UNIT.exec(seg))) q = cnToNum(m[1]);
    if (q == null) { const e = seg.match(QTY_END); if (e) q = cnToNum(e[1]); }
    return Number.isFinite(q) && q > 0 && q < 100 ? q : null;
  }

  function parseOrder(rawText) {
    const text = normalize(rawText).replace(/ /g, '');
    const hits = findAll(text);
    const items = [];

    let consumed = 0; // 上一項用掉的後置數量，不能再算給下一項
    hits.forEach((h, i) => {
      const prevEnd = Math.max(i ? hits[i - 1].end : 0, consumed);
      const nextStart = i < hits.length - 1 ? hits[i + 1].start : text.length;
      const before = text.slice(prevEnd, h.start);
      let after = text.slice(h.end, nextStart);

      let qty = lastQty(before);
      // 「蛋餅兩份」這種數量放後面的講法
      const post = after.match(QTY_START);
      if (post) {
        const next = hits[i + 1];
        const nextAfter = next ? text.slice(next.end, i + 2 < hits.length ? hits[i + 2].start : text.length) : '';
        if (qty == null && (!next || QTY_START.test(nextAfter))) {
          qty = cnToNum(post[1]);
          after = after.slice(post[0].length);
          consumed = h.end + post[0].length;
        }
      }
      // 備註只看到下一個數量出現前
      const cut = after.search(new RegExp(NUM + UNIT));
      const modZone = cut >= 0 ? after.slice(0, cut) : after;

      if (h.kind === 'food') {
        const mods = [...h.f.mods];
        let z = modZone;
        for (const mod of M.FOOD_MODS) if (z.includes(mod)) { if (!mods.includes(mod)) mods.push(mod); z = z.split(mod).join('|'); }
        // 其他沒列到的「不要X」也保留給煎台看
        for (const m of z.matchAll(/不要([一-鿿]{1,3})/g)) mods.push('不要' + m[1]);
        items.push({ name: h.f.item.name, cat: h.f.item.cat, qty: qty || 1, mods });
      } else {
        const mods = [];
        let size = h.size.replace('杯', ''), temp = h.temp;
        // 大小/溫度也可能講在前面：「一杯大的冰的奶茶」
        if (!size) { const s = before.match(/(大|中|小)(杯|的)?$/); if (s) size = s[1]; }
        for (const mod of M.DRINK_MODS) if (modZone.includes(mod) || before.endsWith(mod)) mods.push(mod);
        if (!temp) { const t = modZone.match(/^(冰的|熱的|溫的|冰|熱|溫)/); if (t) temp = t[1].replace('的', ''); }
        if (mods.includes('去冰') || mods.includes('少冰') || mods.includes('微冰')) temp = temp || '冰';
        items.push({ name: h.name, cat: 'drink', qty: qty || 1, size, temp, mods });
      }
    });

    const dine = /內用|這邊吃|在這吃/.test(text) ? '內用' : /外帶|帶走|打包/.test(text) ? '外帶' : '';
    return { raw: String(rawText).trim(), items, dine };
  }

  function label(it) {
    if (it.cat === 'drink') return `${it.size || ''}${it.temp || ''}${it.name}`;
    return it.name;
  }

  const api = { parseOrder, label };
  if (typeof module !== 'undefined') module.exports = api; else root.BREAKFAST_PARSER = api;
})(this);
