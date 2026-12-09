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

  function zhChoices(target, n) {
    const scored = new Map(); // word → score
    const add = (w, s) => { if (w && w !== target && (!scored.has(w) || scored.get(w) < s)) scored.set(w, s); };
    const chars = [...target];
    // 1. 題庫裡的真詞：同位置用了同字或易混字（例：大樹 ↔ 讀書）
    for (const w of D.ZH_WORDS) {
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
    for (const w of shuffle(D.ZH_WORDS)) if (w.length === target.length) add(w, 1);
    const pool = [...new Set(D.ZH_WORDS.join(''))];
    for (let k = 0; scored.size < n * 3 && k < 50; k++) {
      const v = chars.slice(); v[Math.floor(Math.random() * v.length)] = pool[Math.floor(Math.random() * pool.length)]; add(v.join(''), 0);
    }
    return pick(target, scored, n);
  }

  function edit(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }

  function enChoices(target, n) {
    const scored = new Map();
    const add = (w, s) => { if (w && w !== target && (!scored.has(w) || scored.get(w) < s)) scored.set(w, s); };
    for (const w of D.EN_WORDS) {
      const e = edit(w, target);
      if (e === 1) add(w, 3); else if (e === 2 && Math.abs(w.length - target.length) <= 1) add(w, 2);
    }
    // 換一個母音或第一個字母（cat → cot、hat）
    const V = 'aeiou', C = 'bcdfhlmnprst';
    [...target].forEach((ch, i) => {
      const set = V.includes(ch) ? V : i === 0 ? C : '';
      for (const o of set) if (o !== ch) add(target.slice(0, i) + o + target.slice(i + 1), 1);
    });
    for (const w of shuffle(D.EN_WORDS)) add(w, 0);
    return pick(target, scored, n);
  }

  // 依分數高低取，同分隨機
  function pick(target, scored, n) {
    const tiers = {};
    for (const [w, s] of scored) (tiers[s] = tiers[s] || []).push(w);
    const out = [];
    for (const s of Object.keys(tiers).map(Number).sort((a, b) => b - a)) {
      for (const w of shuffle(tiers[s])) { if (out.length >= n - 1) break; out.push(w); }
    }
    return shuffle([target, ...out]);
  }

  function makeChoices(target, lang, n = 4) { return lang === 'en' ? enChoices(target, n) : zhChoices(target, n); }

  const api = { makeChoices, cleanZh, cleanEn };
  if (typeof module !== 'undefined') module.exports = api; else root.WORD_GAME = api;
})(this);
