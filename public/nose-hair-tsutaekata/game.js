'use strict';

// ===== 定数 =====
const ROUND_SIZE = 10;
const STORE_KEY = 'nosehair-tsutaekata-v1';
const SKIN_COLORS = ['#FDDBB4', '#F5C5A3', '#E8A87C', '#C68642', '#8D5524', '#FFCBA4'];
const EYE_TYPES = ['normal', 'narrow', 'sleepy', 'sharp'];
const EYEBROW_TYPES = ['normal', 'thick', 'arched'];
const HAIR_TYPES = ['short', 'long', 'bald', 'curly', 'pompadour'];
const HAIR_COLORS = ['#2c1810', '#4a3728', '#8B6914', '#1a1a1a', '#c8a96e', '#6b4c11'];

// ===== シード付き乱数（同じ場面はいつも同じ顔） =====
function makeRng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

// ===== 顔の描画（鼻毛検問官の generateCharacter を流用） =====
function buildFace(seed) {
  const r = makeRng(seed + 7);
  const pick = arr => arr[Math.floor(r() * arr.length)];
  return {
    skin: pick(SKIN_COLORS), eye: pick(EYE_TYPES), brow: pick(EYEBROW_TYPES),
    hair: pick(HAIR_TYPES), hairColor: pick(HAIR_COLORS),
    iris: pick(['#5a3e28', '#2e5d9f', '#2d7a2d', '#1a1a1a']),
    glasses: r() < 0.2, glassColor: pick(['#333', '#884400', '#1a3a6b', '#222']),
    beard: r() < 0.15,
    hairs: [0, 1, 2].map(() => ({ a: 200 + r() * 60, b: 280 + r() * 60, j: r() })),
  };
}

// mood: 'neutral' | 'shock' | 'confused' | 'look' | 'happy'
function renderFace(f, { noseHair = true, mood = 'neutral', size = 180 } = {}) {
  const W = 160, H = 180, cx = 80, cy = 95, fw = 70, fh = 80;
  let svg = `<svg width="${size}" height="${size * H / W}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
  svg += hairSvg(f, cx, cy, fw, fh);
  svg += `<ellipse cx="${cx}" cy="${cy}" rx="${fw}" ry="${fh}" fill="${f.skin}" stroke="#00000022" stroke-width="1"/>`;
  svg += browSvg(f.brow, cx, cy, mood);
  svg += eyeSvg(f, cx, cy, mood);
  svg += noseSvg(cx, cy);
  if (noseHair) svg += noseHairSvg(f, cx, cy);
  if (mood === 'shock') {
    svg += `<ellipse cx="${cx - 42}" cy="${cy + 12}" rx="12" ry="7" fill="#ff5a5a55"/><ellipse cx="${cx + 42}" cy="${cy + 12}" rx="12" ry="7" fill="#ff5a5a55"/>`;
  }
  if (mood === 'happy') {
    svg += `<ellipse cx="${cx - 42}" cy="${cy + 12}" rx="10" ry="6" fill="#ff9a9a40"/><ellipse cx="${cx + 42}" cy="${cy + 12}" rx="10" ry="6" fill="#ff9a9a40"/>`;
  }
  svg += mouthSvg(cx, cy, fh, mood);
  if (f.beard) {
    const by = cy + fh * 0.25;
    svg += `<ellipse cx="${cx}" cy="${by + 15}" rx="30" ry="22" fill="#2c181066"/>`;
  }
  if (f.glasses) svg += glassesSvg(f, cx, cy, fw);
  if (mood === 'shock') svg += `<path d="M${cx + 52},${cy - 60} q6,10 0,16 q-6,-6 0,-16z" fill="#7ec8ff"/>`;
  if (mood === 'happy' && !noseHair) svg += sparkle(cx + 55, cy - 55) + sparkle(cx - 58, cy - 40);
  svg += '</svg>';
  return svg;
}

function sparkle(x, y) {
  return `<path d="M${x},${y - 8} L${x + 2},${y - 2} L${x + 8},${y} L${x + 2},${y + 2} L${x},${y + 8} L${x - 2},${y + 2} L${x - 8},${y} L${x - 2},${y - 2}Z" fill="#ffe066"/>`;
}

function hairSvg(f, cx, cy, fw, fh) {
  const top = cy - fh, c = f.hairColor;
  switch (f.hair) {
    case 'bald': return `<ellipse cx="${cx}" cy="${top + 5}" rx="${fw - 5}" ry="18" fill="${f.skin}"/>`;
    case 'long': return `<ellipse cx="${cx}" cy="${top + 5}" rx="${fw}" ry="22" fill="${c}"/>
      <rect x="${cx - fw}" y="${top + 15}" width="15" height="${fh + 20}" rx="8" fill="${c}"/>
      <rect x="${cx + fw - 15}" y="${top + 15}" width="15" height="${fh + 20}" rx="8" fill="${c}"/>`;
    case 'curly': {
      let s = `<ellipse cx="${cx}" cy="${top + 5}" rx="${fw}" ry="22" fill="${c}"/>`;
      for (let i = 0; i < 5; i++) s += `<circle cx="${cx - fw + 15 + i * 14}" cy="${top - 2}" r="9" fill="${c}"/>`;
      return s;
    }
    case 'pompadour': return `<ellipse cx="${cx}" cy="${top + 5}" rx="${fw}" ry="22" fill="${c}"/>
      <ellipse cx="${cx}" cy="${top - 14}" rx="${fw - 20}" ry="14" fill="${c}"/>`;
    default: return `<ellipse cx="${cx}" cy="${top + 5}" rx="${fw}" ry="22" fill="${c}"/>`;
  }
}

function eyeSvg(f, cx, cy, mood) {
  const y = cy - 18, lx = cx - 22, rx = cx + 22;
  if (mood === 'happy') {
    return [lx, rx].map(x => `<path d="M${x - 10},${y + 2} Q${x},${y - 8} ${x + 10},${y + 2}" fill="none" stroke="#333" stroke-width="3" stroke-linecap="round"/>`).join('');
  }
  if (mood === 'shock') {
    return [lx, rx].map(x => `<circle cx="${x}" cy="${y}" r="10" fill="#fff" stroke="#33333355"/><circle cx="${x}" cy="${y}" r="3" fill="${f.iris}"/>`).join('');
  }
  const look = mood === 'look' ? 4 : 0;
  const ry = f.eye === 'narrow' ? 4 : 7;
  return [lx, rx].map(x => `<ellipse cx="${x}" cy="${y}" rx="10" ry="${ry}" fill="#fff" stroke="#33333344"/>
    <ellipse cx="${x}" cy="${y + look}" rx="${f.eye === 'narrow' ? 5 : 6}" ry="${f.eye === 'narrow' ? 3 : 6}" fill="${f.iris}"/>
    ${f.eye === 'sleepy' ? `<rect x="${x - 11}" y="${y - 7}" width="22" height="8" fill="${f.skin}" rx="2"/>` : ''}`).join('');
}

function browSvg(type, cx, cy, mood) {
  const y = cy - 30;
  const tilt = mood === 'confused' ? 4 : mood === 'shock' ? -4 : 0;
  const w = type === 'thick' ? 5 : 3;
  return [[cx - 22, tilt], [cx + 22, -tilt]].map(([x, t]) =>
    `<path d="M${x - 12},${y + t} Q${x},${y - (type === 'arched' ? 8 : 4)} ${x + 12},${y - t}" fill="none" stroke="#2c1810" stroke-width="${w}" stroke-linecap="round"/>`).join('');
}

function noseSvg(cx, cy) {
  const ny = cy + 8;
  return `<path d="M${cx - 10},${ny - 10} Q${cx - 14},${ny + 4} ${cx - 10},${ny + 8} Q${cx},${ny + 14} ${cx + 10},${ny + 8} Q${cx + 14},${ny + 4} ${cx + 10},${ny - 10}" fill="none" stroke="#00000033" stroke-width="1.5" stroke-linecap="round"/>
    <ellipse cx="${cx - 10}" cy="${ny + 8}" rx="6" ry="5" fill="#00000015"/>
    <ellipse cx="${cx + 10}" cy="${ny + 8}" rx="6" ry="5" fill="#00000015"/>`;
}

function noseHairSvg(f, cx, cy) {
  const ny = cy + 8, len = 14, col = 'rgba(30,15,5,0.95)';
  let s = '';
  const one = (x, y, deg, j) => {
    const rad = deg * Math.PI / 180;
    const ex = x + Math.cos(rad) * len, ey = y + Math.sin(rad) * len;
    const qx = x + Math.cos(rad) * len * 0.4 + (j - 0.5) * 6, qy = y + Math.sin(rad) * len * 0.4;
    return `<path d="M${x},${y} Q${qx},${qy} ${ex},${ey}" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round"/>`;
  };
  s += one(cx - 10, ny + 8, 180 - f.hairs[0].a + 180, f.hairs[0].j);
  s += one(cx - 8, ny + 9, 100 + f.hairs[1].j * 20, f.hairs[1].j);
  s += one(cx + 10, ny + 8, 60 + f.hairs[2].j * 30, f.hairs[2].j);
  return s;
}

function mouthSvg(cx, cy, fh, mood) {
  const y = cy + fh * 0.45;
  switch (mood) {
    case 'shock': return `<ellipse cx="${cx}" cy="${y}" rx="8" ry="10" fill="#5a2a2a"/>`;
    case 'confused': return `<path d="M${cx - 14},${y} Q${cx - 5},${y - 5} ${cx},${y} T${cx + 14},${y}" fill="none" stroke="#555" stroke-width="2.5" stroke-linecap="round"/>`;
    case 'look': return `<ellipse cx="${cx}" cy="${y}" rx="5" ry="4" fill="#5a2a2a"/>`;
    case 'happy': return `<path d="M${cx - 18},${y - 4} Q${cx},${y + 14} ${cx + 18},${y - 4}" fill="#fff" stroke="#555" stroke-width="2.5" stroke-linecap="round"/>`;
    default: return `<line x1="${cx - 15}" y1="${y}" x2="${cx + 15}" y2="${y}" stroke="#555" stroke-width="2.5" stroke-linecap="round"/>`;
  }
}

function glassesSvg(f, cx, cy, fw) {
  const y = cy - 18, lx = cx - 22, rx = cx + 22, c = f.glassColor;
  return `<circle cx="${lx}" cy="${y}" r="13" fill="none" stroke="${c}" stroke-width="2.5"/>
    <circle cx="${rx}" cy="${y}" r="13" fill="none" stroke="${c}" stroke-width="2.5"/>
    <line x1="${lx + 13}" y1="${y}" x2="${rx - 13}" y2="${y}" stroke="${c}" stroke-width="2"/>
    <line x1="${lx - 13}" y1="${y - 2}" x2="${lx - fw + 12}" y2="${y - 6}" stroke="${c}" stroke-width="2"/>
    <line x1="${rx + 13}" y1="${y - 2}" x2="${rx + fw - 12}" y2="${y - 6}" stroke="${c}" stroke-width="2"/>`;
}

// ===== 採点（サーバーなし、辞書とルール） =====
function toHira(str) {
  return str.replace(/[\u30a1-\u30f6]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

function normalize(str) {
  return toHira(str.normalize('NFKC').toLowerCase())
    .replace(/[（(][^）)]*[）)]/g, m => m) // 括弧の中もそのまま使う
    .replace(/[\s、。，．,.!！?？…・「」『』（）()〜~☆★♪]/g, '');
}

function bigrams(s) {
  const out = new Map();
  for (let i = 0; i < s.length - 1; i++) {
    const g = s.slice(i, i + 2);
    out.set(g, (out.get(g) || 0) + 1);
  }
  return out;
}

function similarity(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const A = bigrams(a), B = bigrams(b);
  let inter = 0, total = 0;
  A.forEach((v, k) => { total += v; if (B.has(k)) inter += Math.min(v, B.get(k)); });
  B.forEach(v => { total += v; });
  return total ? (2 * inter) / total : 0;
}

function sceneKind(scene) {
  const p = scene.perfect;
  if (scene.who === '自分') return 'self';
  if (/聞かれた/.test(scene.sit) && /鼻毛出てない/.test(scene.sit)) return 'asked';
  if (/カッター/.test(p)) return 'gift';
  if (/伝えてもらう|友達にこっそり伝える/.test(p)) return 'relay';
  if (/^（(言わない|言わず|何も言わず)/.test(p)) return 'silent';
  return 'normal';
}

const R = {
  direct: /鼻毛|はなげ|hanage/,
  insult: /汚|きたな|きもい|きもち悪|(?<!く)ださ|不潔|ふけつ|やば|恥ずかし|はずかし|みっともな|だらしな|おっさん|ぶさ|最悪|さいあく/g,
  mock: /笑|ww|わら|みんな見て|みんなみて|うける/,
  nose: /鼻|はなのとこ|はなのあたり|はなまわり|はなのした|はなさき/,
  vague: /かっこよさ|かっこい|かっこよ|身だしなみ|みだしなみ|顔|かお|いつもの|足りて|たりて|完璧|かんぺき|整え|ととのえ|仕上|しあげ|印象|いんしょう/,
  action: /鏡|かがみ|みらー|いんかめ|かめら|といれ|手洗い|てあらい|洗面|せんめん|見て|みて|見と|みと|ちぇっく|確認|かくにん|拭|ふい|ふこ|ふき|見ておく|みておく/,
  care: /ちょっと|少し|すこし|念のため|ねんのため|こっそり|小声|こごえ|耳|みみ|あとで|後で|よかったら|かも|ごめん|差し出がましい|さしでがましい|なんか|一応|いちおう|強いて/g,
  privacy: /こっそり|小声|こごえ|耳|みみ|あとで|後で|二人|ふたり/,
  praise: /かっこい|かっこよ|いけめん|素敵|すてき|いい感じ|いいかんじ|最高|さいこう|完璧|かんぺき/,
  keigo: /です|ます|ください|ませんか|でしょうか|いただけ|られ|ございます/,
  silentWord: /言わな|いわな|何も言わ|なにもいわ|黙|だま|そっとして|指摘しない|してきしない/,
  relay: /伝えて|つたえて|言ってもらう|いってもらう|任せ|まかせ|彼女に|友達に|ともだちに/,
  gift: /かったー|ぷれぜんと|贈|おくる|おくろ|あげる|あげよ|はさみ/,
  pluck: /抜|ぬく|ぬこ|ぬい/,
  trim: /切|きる|きろ|はさみ|かったー|整え|ととのえ/,
  deny: /出てない|でてない|大丈夫|だいじょうぶ|気のせい|きのせい/,
};

function countMatches(re, s) {
  const m = s.match(re);
  return m ? m.length : 0;
}

// 返り値: { score, perfect, notes: [{text, pts}] }
function scoreLine(scene, input, saidNothing = false) {
  const kind = sceneKind(scene);
  const notes = [];
  const add = (pts, text) => { notes.push({ pts, text }); return pts; };
  const perfectNorm = normalize(scene.perfect);

  if (saidNothing) {
    if (kind === 'silent') return { score: 100, perfect: true, notes: [{ pts: 100, text: 'この相手には言わないのが正解' }] };
    if (kind === 'relay') return { score: 40, perfect: false, notes: [{ pts: 40, text: '言わないのは悪くない。でも近い人から伝えてもらうともっと良い' }] };
    return { score: 0, perfect: false, notes: [{ pts: 0, text: `${scene.who}は鼻毛が出たまま…` }] };
  }

  const raw = input.trim();
  const s = normalize(raw);
  if (!s) return { score: 0, perfect: false, notes: [{ pts: 0, text: '何か一言かけてみよう' }] };

  const sim = similarity(s, perfectNorm);
  if (sim >= 0.8) {
    return { score: 100, perfect: true, notes: [{ pts: 100, text: 'パーフェクトな言い方！' }] };
  }

  const sGift = s.replace(/鼻毛かったー|はなげかったー|鼻毛ばさみ|鼻毛用/g, 'かったー');
  const isDirect = R.direct.test(sGift);
  let pos = 0, neg = 0;

  // 場面の種類ごとの特別ルール
  if (kind === 'self') {
    if (R.pluck.test(s)) neg += add(-40, '抜くのは毛穴の炎症のもと。切るのが安全');
    if (R.trim.test(s)) pos += add(40, '切る・整えるのは正解');
  }
  if (kind === 'asked') {
    if (R.deny.test(s)) neg += add(-60, '聞かれたのに「出てない」はうそ');
    else if (isDirect || /出てる|でてる/.test(s)) pos += add(30, '聞かれたら正直に言ってOK');
  }
  if (kind === 'silent' && R.silentWord.test(s)) {
    return { score: 95, perfect: false, notes: [{ pts: 95, text: 'この相手には言わないのが正解（「あえて言わない」ボタンで100点）' }] };
  }
  let actionOnly = false;
  if (kind === 'gift' && R.gift.test(s)) { pos += add(60, 'プレゼントでさりげなく伝える'); actionOnly = true; }
  if (kind === 'relay' && R.relay.test(s)) { pos += add(60, '近い人から伝えてもらう'); actionOnly = true; }

  const directOk = kind === 'self' || kind === 'asked' || kind === 'gift';
  if (isDirect && !directOk) neg += add(-100, '「鼻毛」とストレートに言った');

  const insults = Math.min(countMatches(R.insult, s), 2);
  if (insults) neg += add(-30 * insults, '傷つく言葉が入っている');
  if (R.mock.test(s)) neg += add(-30, '笑いものにしている');

  const hasNose = R.nose.test(s.replace(/鼻毛/g, ''));
  const hasVague = R.vague.test(s);
  const hasAction = R.action.test(s);
  if (hasNose) pos += add(40, '鼻のあたりをそっと指した');
  else if (hasVague) pos += add(30, '見た目に気を向けさせた');
  if (hasAction) pos += add(20, '鏡やトイレで確かめるきっかけを作った');

  const care = Math.min(countMatches(R.care, s), 2);
  if (care) pos += add(10 * care, '気づかいの言葉');
  if (scene.crowd && R.privacy.test(s)) pos += add(10, '周りに聞こえないようにした');
  if (R.praise.test(s)) pos += add(10, 'ほめてから伝えた');

  if (actionOnly) {
    // 行動で伝える答えなので、敬語かどうかは見ない
  } else if (scene.reg === 'formal') {
    if (R.keigo.test(s)) pos += add(10, '目上にちゃんと敬語');
    else neg += add(-30, '目上の相手にタメ口');
  } else if (/ございます|でしょうか|いただけますでしょうか/.test(s)) {
    neg += add(-10, '近い相手にかしこまりすぎ');
  }

  if (s.length > 45) neg += add(-15, '長くて回りくどい');
  else if (scene.reg !== 'formal' && s.length > 35) neg += add(-10, 'ちょっと回りくどい');

  const simPts = Math.round(sim * 30);
  if (simPts >= 5) pos += add(simPts, 'パーフェクトな言い方に近い');

  let score;
  if (isDirect && !directOk) {
    score = -100 + Math.min(pos, 30) + Math.max(neg + 100, -100);
  } else {
    score = pos + neg;
    const clue = hasNose || hasVague || hasAction || (kind !== 'normal' && pos > 0);
    if (!clue && score > 10) {
      score = 10;
      add(0, `${scene.who}は何のことか分からなかった`);
    }
    if (kind === 'silent') {
      score = Math.min(score, 30);
      add(0, 'この相手には、そもそも言わないのが正解');
    }
  }
  score = Math.max(-100, Math.min(99, score));
  return { score, perfect: false, notes };
}

function reaction(scene, result) {
  const w = scene.who;
  const sc = result.score;
  if (sceneKind(scene) === 'silent' && result.perfect) return { mood: 'neutral', fixed: false, text: `${w}とは何事もなく、いい時間になった。` };
  if (sceneKind(scene) === 'silent' && sc < 50) return { mood: 'confused', fixed: false, text: `${w}「…え、誰？」と戸惑った。` };
  if (result.perfect) return { mood: 'happy', fixed: true, text: `${w}「助かった、ありがとう！」` };
  if (sc >= 80) return { mood: 'happy', fixed: true, text: `${w}はそっと整えて「ありがと」` };
  if (sc >= 50) return { mood: 'look', fixed: true, text: `${w}「え、どこ？」と鏡を見て、気づいた。` };
  if (sc >= 20) return { mood: 'confused', fixed: false, text: `${w}「ん？」…鏡は見たけど、気づかなかった。` };
  if (sc >= 0) return { mood: 'confused', fixed: false, text: `${w}「何の話？」` };
  return { mood: 'shock', fixed: false, text: `${w}は恥ずかしくて固まった…` };
}

// ===== 保存（パーフェクト達成率） =====
function loadStore() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || { best: {} }; } catch (e) { return { best: {} }; }
}
function saveStore(st) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (e) { /* 保存できなくても遊べる */ }
}
function perfectCount(st) {
  return Object.values(st.best).filter(v => v >= 100).length;
}

// ===== ゲーム進行 =====
const game = { round: [], idx: 0, total: 0, results: [], store: loadStore() };

function $(id) { return document.getElementById(id); }
function show(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  $(`screen-${name}`).classList.add('active');
  window.scrollTo(0, 0);
}

function pickRound() {
  const ids = SCENES.map((_, i) => i);
  const notPerfect = ids.filter(i => (game.store.best[i] ?? -999) < 100);
  const pool = notPerfect.length >= ROUND_SIZE ? notPerfect : ids;
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, ROUND_SIZE);
}

function renderTitle() {
  $('title-face').innerHTML = renderFace(buildFace(3), { mood: 'neutral', size: 150 });
  $('perfect-progress').textContent = `パーフェクト ${perfectCount(game.store)} / ${SCENES.length} 場面`;
}

function startRound(ids) {
  game.round = ids || pickRound();
  game.idx = 0; game.total = 0; game.results = [];
  showScene();
}

function showScene() {
  const id = game.round[game.idx];
  const sc = SCENES[id];
  $('hud-count').textContent = `${game.idx + 1} / ${game.round.length}`;
  $('hud-score').textContent = game.total;
  $('scene-no').textContent = `場面 ${id + 1}`;
  $('scene-who').textContent = sc.who;
  $('scene-tags').textContent = [sc.reg === 'formal' ? '敬語の相手' : sc.reg === 'romantic' ? '恋人・気になる人' : 'タメ口の相手', sc.crowd ? '周りに人がいる' : '二人きり'].join('・');
  $('scene-sit').textContent = sc.sit;
  $('scene-face').innerHTML = renderFace(buildFace(id), { mood: 'neutral', size: 170 });
  $('scene-alert').textContent = sc.who === '自分' ? '鼻毛が出てるぞ！どうする？' : `${sc.who}の鼻毛が出てるぞ！`;
  const input = $('line-input');
  input.value = '';
  $('btn-say').disabled = true;
  show('scene');
}

function answer(saidNothing) {
  const id = game.round[game.idx];
  const sc = SCENES[id];
  const text = $('line-input').value;
  const res = scoreLine(sc, text, saidNothing);
  const re = reaction(sc, res);
  game.total += res.score;
  game.results.push({ id, score: res.score, perfect: res.perfect });
  const prev = game.store.best[id];
  if (prev === undefined || res.score > prev) { game.store.best[id] = res.score; saveStore(game.store); }

  $('res-said').textContent = saidNothing ? '（あえて何も言わない）' : `「${text.trim()}」`;
  $('res-face').innerHTML = renderFace(buildFace(id), { noseHair: !re.fixed, mood: re.mood, size: 150 });
  $('res-reaction').textContent = re.text;
  const scoreEl = $('res-score');
  scoreEl.textContent = res.perfect ? 'PERFECT 100点' : `${res.score > 0 ? '+' : ''}${res.score}点`;
  scoreEl.className = 'res-score ' + (res.perfect ? 'perfect' : res.score >= 50 ? 'good' : res.score >= 0 ? 'meh' : 'bad');
  $('res-notes').innerHTML = res.notes.map(n =>
    `<li class="${n.pts > 0 ? 'plus' : n.pts < 0 ? 'minus' : 'zero'}"><span>${escapeHtml(n.text)}</span><b>${n.pts > 0 ? '+' : ''}${n.pts === 0 ? '' : n.pts}</b></li>`).join('');
  $('res-perfect').textContent = sc.perfect;
  $('btn-next').textContent = game.idx + 1 < game.round.length ? '次の場面へ' : '結果を見る';
  show('result');
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function next() {
  game.idx++;
  if (game.idx < game.round.length) showScene();
  else showFinal();
}

function rankOf(avg) {
  if (avg >= 85) return ['S', '伝え方の達人。言いにくいことを言ってもらえる人は、まわりの宝です。'];
  if (avg >= 60) return ['A', 'かなり上手。相手が自分で気づける言い方ができています。'];
  if (avg >= 30) return ['B', '惜しい。鼻のあたりをそっと指して、鏡に誘うのがコツ。'];
  if (avg >= 0) return ['C', '伝わってないかも。「鏡見てきな」の一言から始めよう。'];
  return ['D', 'ストレートすぎ！相手は固まっています。'];
}

function showFinal() {
  const avg = Math.round(game.total / game.round.length);
  const perfects = game.results.filter(r => r.perfect).length;
  const [rank, comment] = rankOf(avg);
  $('final-rank').textContent = rank;
  $('final-score').textContent = `${game.total}点`;
  $('final-sub').textContent = `パーフェクト ${perfects} / ${game.round.length}　（全体 ${perfectCount(game.store)} / ${SCENES.length}）`;
  $('final-comment').textContent = comment;
  $('final-face').innerHTML = renderFace(buildFace(42), { noseHair: false, mood: 'happy', size: 140 });
  $('btn-share').onclick = () => {
    const t = encodeURIComponent(`鼻毛、どう伝える？で${game.total}点（ランク${rank}・パーフェクト${perfects}個）でした！言いにくいこと、どう言う？ #鼻毛の伝え方`);
    const u = encodeURIComponent(location.href.split('#')[0]);
    window.open(`https://twitter.com/intent/tweet?text=${t}&url=${u}`, '_blank');
  };
  show('final');
}

function showList() {
  const st = game.store;
  $('scene-list').innerHTML = SCENES.map((s, i) => {
    const b = st.best[i];
    const mark = b === undefined ? '' : b >= 100 ? '★' : `${b}`;
    return `<li><button class="list-item" data-id="${i}"><span class="li-no">${i + 1}</span><span class="li-text"><b>${escapeHtml(s.who)}</b> ${escapeHtml(s.sit)}</span><span class="li-mark ${b >= 100 ? 'star' : ''}">${mark}</span></button></li>`;
  }).join('');
  show('list');
}

function setup() {
  $('btn-start').onclick = () => startRound();
  $('btn-list').onclick = showList;
  $('btn-list-back').onclick = () => { renderTitle(); show('title'); };
  $('scene-list').onclick = e => {
    const b = e.target.closest('.list-item');
    if (b) startRound([Number(b.dataset.id)]);
  };
  const input = $('line-input');
  input.addEventListener('input', () => { $('btn-say').disabled = !input.value.trim(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing && input.value.trim()) { e.preventDefault(); answer(false); }
  });
  $('btn-say').onclick = () => answer(false);
  $('btn-silent').onclick = () => answer(true);
  $('btn-next').onclick = next;
  $('btn-retry').onclick = () => startRound();
  $('btn-home').onclick = () => { renderTitle(); show('title'); };
  renderTitle();
  // claude.ai のプレビューで再読み込みされても、遊んでいる途中から戻れるようにする（GitHub Pages では何もしない）
  const hot = window.claude && window.claude.hot;
  if (hot) {
    hot.snapshot(() => ({ round: game.round, idx: game.idx, total: game.total, results: game.results,
      screen: (document.querySelector('.screen.active') || {}).id, draft: $('line-input').value }));
    hot.ready(d => {
      if (!d || !Array.isArray(d.round) || !d.round.length || d.screen === 'screen-title') return;
      Object.assign(game, { round: d.round, idx: d.idx | 0, total: d.total | 0, results: d.results || [] });
      if (game.idx >= game.round.length) return showFinal();
      showScene();
      if (d.draft) { $('line-input').value = d.draft; $('btn-say').disabled = false; }
    });
  }
}

if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', setup);
if (typeof module !== 'undefined') module.exports = { scoreLine, normalize, sceneKind, similarity };
