// 產生選項：正確答案 + 容易搞混的干擾選項
(function (root) {
  const D = typeof module !== 'undefined' ? require('./words.js') : root.WORD_GAME_DATA;

  // 字 → 易混字
  const CONF = {};
  for (const g of D.ZH_CONFUSE) {
    const cs = [...g];
    for (const c of cs) { CONF[c] = CONF[c] || new Set(); for (const o of cs) if (o !== c) CONF[c].add(o); }
  }
  const conf = c => CONF[c] ? [...CONF[c]] : [];

  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function cleanZh(t) { return String(t).replace(/[^一-鿿]/g, ''); }
  function cleanEn(t) {
    const w = String(t).toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(x => x && !['a', 'an', 'the'].includes(x));
    return w.join(' ');
  }

  function zhChoices(target, n, bank) {
    const scored = new Map(); // word → score
    const add = (w, s) => { if (w && w !== target && (!scored.has(w) || scored.get(w) < s)) scored.set(w, s); };
    const chars = [...target];
    // 1. 題庫裡的真詞：同位置用了同字或易混字（例：大樹 ↔ 讀書）
    for (const w of bank) {
      if (w.length !== target.length || w === target) continue;
      let hit = 0;
      [...w].forEach((c, i) => { if (c === chars[i]) hit += 1; else if (conf(chars[i]).includes(c)) hit += 2; });
      if (hit >= 2) add(w, 3); else if (hit === 1) add(w, 2);
    }
    // 2. 把其中一個字換成易混字（例：大樹 → 太樹、大書）
    chars.forEach((c, i) => {
      for (const o of conf(c)) { const v = chars.slice(); v[i] = o; add(v.join(''), 3); }
    });
    // 3. 還不夠：同長度的隨機詞，再不夠就換成隨機常用字
    for (const w of shuffle(bank)) if (w.length === target.length) add(w, 1);
    const pool = [...new Set(bank.join(''))];
    for (let k = 0; scored.size < n * 3 && k < 50; k++) {
      const v = chars.slice(); v[Math.floor(Math.random() * v.length)] = pool[Math.floor(Math.random() * pool.length)]; add(v.join(''), 0);
    }
    return pick(target, scored, n, custom);
  }

  function edit(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }

  function enChoices(target, n, bank) {
    const scored = new Map();
    const add = (w, s) => { if (w && w !== target && (!scored.has(w) || scored.get(w) < s)) scored.set(w, s); };
    for (const w of bank) {
      const e = edit(w, target);
      if (e === 1) add(w, 3); else if (e === 2 && Math.abs(w.length - target.length) <= 1) add(w, 2);
    }
    // 換一個母音或第一個字母（cat → cot、hat）
    const V = 'aeiou', C = 'bcdfhlmnprst';
    [...target].forEach((ch, i) => {
      const set = V.includes(ch) ? V : i === 0 ? C : '';
      for (const o of set) if (o !== ch) add(target.slice(0, i) + o + target.slice(i + 1), 1);
    });
    for (const w of shuffle(bank)) add(w, 0);
    return pick(target, scored, n, custom);
  }

  // 依分數高低取，同分隨機
  function pick(target, scored, n, custom = []) {
    for (const w of suggest) if (w && w !== target && !(scored.get(w) > 3)) scored.set(w, 3); // 試算表的建議干擾詞：跟真詞同級，混著出
    for (const w of custom) if (w && w !== target) scored.set(w, 10); // 試算表自訂的干擾選項優先
    const tiers = {};
    for (const [w, s] of scored) (tiers[s] = tiers[s] || []).push(w);
    const out = [];
    for (const s of Object.keys(tiers).map(Number).sort((a, b) => b - a)) {
      for (const w of shuffle(tiers[s])) { if (out.length >= n - 1) break; out.push(w); }
    }
    return shuffle([target, ...out]);
  }

  // opts.bank：可用來當干擾選項的詞（預設內建題庫）；opts.custom：自訂干擾選項
  function makeChoices(target, lang, n = 4, opts = {}) {
    const en = lang === 'en';
    const bank = [...new Set([...(opts.bank || []), ...(en ? D.EN_WORDS : D.ZH_WORDS)])];
    const clean = a => (a || []).map(w => en ? cleanEn(w) : cleanZh(w)).filter(Boolean);
    custom = clean(opts.custom); suggest = clean(opts.suggest);
    return en ? enChoices(target, n, bank) : zhChoices(target, n, bank);
  }
  let custom = [], suggest = [];

  const api = { makeChoices, cleanZh, cleanEn };
  if (typeof module !== 'undefined') module.exports = api; else root.WORD_GAME = api;
})(this);
