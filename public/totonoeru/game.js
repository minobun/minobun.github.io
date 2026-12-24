'use strict';
{
// ===== 設定 =====
const DAYS = 7;
const DAY_TIME = 10;          // 1日の制限時間（秒）
const TRIM_POWER = 2;         // 切ると +2
const PULL_POWER = 4;         // 抜くと +4
const PULL_COLD = 25;         // 抜くと風邪ゲージ +25
const LEFT_PENALTY = 3;       // 残した鼻毛1本につき -3
const NEAT_BONUS = 3;         // 全部切った日のボーナス
const COLD_PENALTY = 15;      // 風邪をひくと -15
const COLD_AFTER = 40;        // 風邪のあとのゲージ
const COLD_DECAY = 10;        // 1晩でゲージ -10
const INFLAME_CHANCE = 0.25;  // 抜いた毛穴が翌日はれる確率
const INFLAME_PENALTY = 4;
const LEVEL_STEP = 11;        // 力11ごとに1レベル
const MAX_LEVEL = 10;
const SHARE_BASE = 'https://minobun.github.io/totonoeru/';

const LEVEL_NAMES = ['ぼんやり', 'ちょっと清潔', 'さっぱり', '好青年', 'できる人', '頼れる大人', '街のうわさ', 'モテ期到来', 'オーラが出てる', 'カリスマ', '鼻毛マスター'];

const STYLES = {
  fresh: { name: 'さわやか', jacket: '#2b5a9e' },
  wild: { name: 'ワイルド', jacket: '#6b4423' },
  smart: { name: '知的', jacket: '#3a4150' },
};

// 7日間の出来事。hair は鼻毛を残したまま出かけた日、low/mid/high はレベル別の反応
const EVENTS = [
  { name: 'いつもの通勤', intro: '出かける前に、鏡で鼻をチェック。',
    hair: '（電車で前に立った人が、そっと目をそらした）',
    low: '（いつも通り、誰にも気づかれない朝）',
    mid: '（駅の窓に映った自分が、ちょっといい感じ）',
    high: '駅員さん「いってらっしゃい！」' },
  { name: '大事な会議', intro: '今日は部長の前で説明する日。',
    hair: '部長「話は分かった。で、その…鼻が…いや、いい」',
    low: '部長「資料は悪くないんだけどね」',
    mid: '部長「今日の説明、分かりやすかったよ」',
    high: '部長「次の案件、きみに任せたい」' },
  { name: '同僚とランチ', intro: '向かい合って座ると、顔はよく見える。',
    hair: '同僚「（言うべきか…言わないべきか…）」',
    low: '同僚「午後もがんばろ」',
    mid: '同僚「最近ちょっと垢抜けた？」',
    high: '同僚「どこの美容院行ってるの？」' },
  { name: 'デートの前日', intro: '友達と、明日の服を買いに行く。',
    hair: '店員さん「お似合い…です（目線が鼻に）」',
    low: '友達「明日、本当に大丈夫か？」',
    mid: '友達「お、明日いけそうじゃん」',
    high: '友達「これは明日、勝ったな」' },
  { name: 'デート当日', intro: '顔の距離が、いちばん近い日。',
    hair: '相手「（楽しいけど…鼻が気になる）」',
    low: '相手「今日はありがとう。またね」',
    mid: '相手「また誘ってね」',
    high: '相手「次はいつ会える？」' },
  { name: '同窓会', intro: '久しぶりに、昔の仲間に会う。',
    hair: '同級生「おまえ、変わらないな（鼻も）」',
    low: '同級生「元気そうでよかった」',
    mid: '同級生「なんか大人っぽくなったな」',
    high: '同級生「え、あの頃と別人じゃん！」' },
  { name: '結婚式の二次会', intro: '写真をたくさん撮られる日。',
    hair: '（集合写真を拡大した友達が、無言でこちらを見た）',
    low: '（乾杯の音頭は、別の人だった）',
    mid: '（ビンゴで当たって、ちょっと注目された）',
    high: '（気づけば、輪の真ん中でみんなと笑っていた）' },
];

const CROWD = {
  hair: ['（すれ違った人の視線が、鼻で止まった）', '「…あ、いや、なんでもない」'],
  low: ['（すれ違った人は、スマホを見ていた）', '「なんか今日、眠そうだね」'],
  mid: ['「あれ、髪切った？」', '（コンビニの店員さんが、ちょっと笑顔だった）'],
  high: ['「え、なんか雰囲気変わった？」', '（すれ違った人が振り返った）', '「今日かっこいいね」'],
};

const ICONS = {
  scissors: '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="#2ecc9a" stroke-width="2.6" stroke-linecap="round"><circle cx="9" cy="24" r="5"/><circle cx="23" cy="24" r="5"/><line x1="12" y1="20" x2="25" y2="3"/><line x1="20" y1="20" x2="7" y2="3"/></g></svg>',
  tweezers: '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="#e67e22" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3 L9 18 L14.5 29"/><path d="M16 3 L23 18 L17.5 29"/></g></svg>',
  left: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 6 Q16 14 10 26" fill="none" stroke="#c9b9a6" stroke-width="2.6" stroke-linecap="round"/><g stroke="#e74c3c" stroke-width="3" stroke-linecap="round"><line x1="17" y1="12" x2="27" y2="22"/><line x1="27" y1="12" x2="17" y2="22"/></g></svg>',
};

// ===== 乱数（シード付き。同じシードなら同じ顔・同じ鼻毛） =====
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const rr = (rng, min, max) => rng() * (max - min) + min;
const ri = (rng, min, max) => Math.floor(rr(rng, min, max + 1));
const rp = (rng, arr) => arr[ri(rng, 0, arr.length - 1)];

// ===== 顔の部品（鼻毛検問官の描き方を、シード付きにして流用） =====
const SKIN_COLORS = ['#FDDBB4', '#F5C5A3', '#E8A87C', '#C68642', '#8D5524', '#FFCBA4'];
const HAIR_COLORS = ['#2c1810', '#4a3728', '#8B6914', '#1a1a1a', '#c8a96e', '#6b4c11'];
const IRIS_COLORS = ['#5a3e28', '#2e5d9f', '#2d7a2d', '#1a1a1a'];
const CX = 100, CY = 100, FW = 62, FH = 72;
const NY = CY + 8;                 // 鼻の位置
const NOSTRILS = { L: { x: CX - 10, y: NY + 8 }, R: { x: CX + 10, y: NY + 8 } };

function makeLook(seed) {
  const rng = mulberry32(seed);
  return {
    skin: rp(rng, SKIN_COLORS),
    hairType: rp(rng, ['short', 'long', 'curly', 'pompadour', 'short']),
    hairColor: rp(rng, HAIR_COLORS),
    eye: rp(rng, ['normal', 'narrow', 'sharp']),
    brow: rp(rng, ['normal', 'thick', 'arched']),
    iris: rp(rng, IRIS_COLORS),
  };
}

function renderHair(look, gloss) {
  const top = CY - FH, c = look.hairColor;
  let s;
  switch (look.hairType) {
    case 'long':
      s = `<ellipse cx="${CX}" cy="${top + 5}" rx="${FW}" ry="22" fill="${c}"/>
           <rect x="${CX - FW}" y="${top + 15}" width="15" height="${FH + 10}" rx="8" fill="${c}"/>
           <rect x="${CX + FW - 15}" y="${top + 15}" width="15" height="${FH + 10}" rx="8" fill="${c}"/>`;
      break;
    case 'curly':
      s = `<ellipse cx="${CX}" cy="${top + 5}" rx="${FW}" ry="22" fill="${c}"/>`;
      for (let i = 0; i < 5; i++) s += `<circle cx="${CX - FW + 15 + i * 13}" cy="${top - 2}" r="9" fill="${c}"/>`;
      break;
    case 'pompadour':
      s = `<ellipse cx="${CX}" cy="${top + 5}" rx="${FW}" ry="22" fill="${c}"/>
           <ellipse cx="${CX}" cy="${top - 14}" rx="${FW - 20}" ry="14" fill="${c}"/>`;
      break;
    default:
      s = `<ellipse cx="${CX}" cy="${top + 5}" rx="${FW}" ry="22" fill="${c}"/>`;
  }
  if (gloss) s += `<path d="M${CX - 30},${top - 2} Q${CX - 10},${top - 12} ${CX + 12},${top - 6}" fill="none" stroke="#fff" stroke-opacity="0.4" stroke-width="3" stroke-linecap="round"/>`;
  return s;
}

function renderEyes(type, iris, skin) {
  const y = CY - 18, lx = CX - 22, rx = CX + 22, w = '#FFFFFF';
  const one = (x, flip) => {
    switch (type) {
      case 'narrow':
        return `<ellipse cx="${x}" cy="${y}" rx="10" ry="4" fill="${w}" stroke="#333" stroke-opacity="0.27"/><ellipse cx="${x}" cy="${y}" rx="5" ry="3" fill="${iris}"/>`;
      case 'sleepy':
        return `<ellipse cx="${x}" cy="${y}" rx="10" ry="7" fill="${w}" stroke="#333" stroke-opacity="0.27"/><ellipse cx="${x}" cy="${y + 1}" rx="7" ry="5" fill="${iris}"/><rect x="${x - 11}" y="${y - 8}" width="22" height="10" fill="${skin}" rx="2"/>`;
      case 'sharp':
        return `<ellipse cx="${x}" cy="${y}" rx="10" ry="7" fill="${w}" stroke="#333" stroke-opacity="0.27"/><ellipse cx="${x}" cy="${y}" rx="6" ry="6" fill="${iris}"/><line x1="${x - 12}" y1="${y - (flip ? 3 : 5)}" x2="${x + 12}" y2="${y - (flip ? 5 : 3)}" stroke="#333" stroke-width="1.5"/>`;
      default:
        return `<ellipse cx="${x}" cy="${y}" rx="10" ry="7" fill="${w}" stroke="#333" stroke-opacity="0.27"/><ellipse cx="${x}" cy="${y}" rx="6" ry="6" fill="${iris}"/><circle cx="${x + 2}" cy="${y - 2}" r="2" fill="white"/>`;
    }
  };
  return one(lx, false) + one(rx, true);
}

function renderBrows(type) {
  const y = CY - 30, lx = CX - 22, rx = CX + 22, c = '#2c1810';
  switch (type) {
    case 'messy': // 整える前のボサボサ眉
      return `<path d="M${lx - 13},${y + 1} L${lx - 7},${y - 4} L${lx - 2},${y} L${lx + 4},${y - 5} L${lx + 12},${y + 1}" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>
              <path d="M${rx - 12},${y + 1} L${rx - 5},${y - 5} L${rx + 1},${y} L${rx + 7},${y - 4} L${rx + 13},${y + 2}" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`;
    case 'thick':
      return `<rect x="${lx - 12}" y="${y - 3}" width="24" height="6" rx="3" fill="${c}"/><rect x="${rx - 12}" y="${y - 3}" width="24" height="6" rx="3" fill="${c}"/>`;
    case 'arched':
      return `<path d="M${lx - 12},${y + 2} Q${lx},${y - 8} ${lx + 12},${y + 2}" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/>
              <path d="M${rx - 12},${y + 2} Q${rx},${y - 8} ${rx + 12},${y + 2}" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/>`;
    default:
      return `<path d="M${lx - 12},${y} Q${lx},${y - 4} ${lx + 12},${y}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
              <path d="M${rx - 12},${y} Q${rx},${y - 4} ${rx + 12},${y}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
  }
}

function renderNose(red) {
  let s = `<path d="M${CX - 10},${NY - 10} Q${CX - 14},${NY + 4} ${CX - 10},${NY + 8} Q${CX},${NY + 14} ${CX + 10},${NY + 8} Q${CX + 14},${NY + 4} ${CX + 10},${NY - 10}" fill="#000" fill-opacity="0.07" stroke="#000" stroke-opacity="0.25" stroke-width="1.5" stroke-linecap="round"/>`;
  if (red) s += `<ellipse cx="${CX}" cy="${NY + 4}" rx="14" ry="10" fill="#e74c3c" opacity="0.45"/>`;
  s += `<ellipse cx="${CX - 10}" cy="${NY + 8}" rx="6" ry="5" fill="#000" fill-opacity="0.28"/><ellipse cx="${CX + 10}" cy="${NY + 8}" rx="6" ry="5" fill="#000" fill-opacity="0.28"/>`;
  return s;
}

function renderMouth(type) {
  const y = CY + FH * 0.45;
  switch (type) {
    case 'frown': return `<path d="M${CX - 16},${y + 2} Q${CX},${y - 6} ${CX + 16},${y + 2}" fill="none" stroke="#555" stroke-width="2.5" stroke-linecap="round"/>`;
    case 'neutral': return `<line x1="${CX - 14}" y1="${y}" x2="${CX + 14}" y2="${y}" stroke="#555" stroke-width="2.5" stroke-linecap="round"/>`;
    case 'grin': return `<path d="M${CX - 20},${y - 4} Q${CX},${y + 14} ${CX + 20},${y - 4} Z" fill="#fff" stroke="#555" stroke-width="2.2" stroke-linejoin="round"/>`;
    default: return `<path d="M${CX - 18},${y - 4} Q${CX},${y + 12} ${CX + 18},${y - 4}" fill="none" stroke="#555" stroke-width="2.5" stroke-linecap="round"/>`;
  }
}

function renderGlasses() {
  const y = CY - 18, lx = CX - 22, rx = CX + 22, c = '#1a2a44';
  return `<g fill="none" stroke="${c}" stroke-width="2.5"><rect x="${lx - 13}" y="${y - 10}" width="26" height="20" rx="5"/><rect x="${rx - 13}" y="${y - 10}" width="26" height="20" rx="5"/><line x1="${lx + 13}" y1="${y}" x2="${rx - 13}" y2="${y}"/></g>`;
}

function renderStubble() {
  let s = '';
  const y = CY + FH * 0.62;
  for (let i = 0; i < 18; i++) {
    const a = (i / 17) * Math.PI;
    s += `<circle cx="${(CX - Math.cos(a) * 30).toFixed(1)}" cy="${(y + Math.sin(a) * 8 - 6).toFixed(1)}" r="1" fill="#2c1810" fill-opacity="0.6"/>`;
  }
  return s;
}

function star(x, y, r, color) {
  return `<path d="M${x},${y - r} L${x + r * 0.25},${y - r * 0.25} L${x + r},${y} L${x + r * 0.25},${y + r * 0.25} L${x},${y + r} L${x - r * 0.25},${y + r * 0.25} L${x - r},${y} L${x - r * 0.25},${y - r * 0.25} Z" fill="${color}"/>`;
}

// 静止画用の鼻毛（タイトルやビフォーの顔）
function staticHairs(n) {
  let s = '';
  const angles = { L: [125, 105, 140, 115, 132], R: [55, 75, 40, 65, 48] };
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 'R' : 'L';
    const a = angles[side][Math.floor(i / 2) % 5] * Math.PI / 180;
    const p = NOSTRILS[side], len = 11 + (i % 3) * 2;
    s += `<path d="M${p.x},${p.y} Q${(p.x + Math.cos(a) * len * 0.5 + 2).toFixed(1)},${(p.y + Math.sin(a) * len * 0.5).toFixed(1)} ${(p.x + Math.cos(a) * len).toFixed(1)},${(p.y + Math.sin(a) * len).toFixed(1)}" fill="none" stroke="#21140a" stroke-width="1.6" stroke-linecap="round"/>`;
  }
  return s;
}

const BG_COLORS = ['#3b3f4a', '#3c4556', '#3d4c62', '#3c556f', '#3a5f7d', '#386a8b', '#3a7596', '#43809e', '#5089a3', '#6394a3', '#9a7d3a'];

// 顔のレイヤー（背景・体・顔）。level で見た目が育つ
function avatarLayer(look, level, style, opt = {}) {
  const { cold = 0, inflamed = false, hairsOut = 0, face = true } = opt;
  const st = STYLES[style] || STYLES.fresh;
  let s = `<rect x="0" y="0" width="200" height="240" rx="18" fill="${BG_COLORS[level]}"/>`;

  if (level >= 8) {
    s += `<ellipse cx="${CX}" cy="${CY + 10}" rx="96" ry="108" fill="#fff6c8" opacity="0.18"/>
          <ellipse cx="${CX}" cy="${CY + 6}" rx="80" ry="92" fill="#fff6c8" opacity="0.22"/>`;
  }
  if (level >= 6) {
    s += star(26, 40, 8, '#fff7cf') + star(174, 58, 10, '#fff7cf') + star(164, 160, 6, '#fff7cf') + star(34, 150, 5, '#fff7cf');
  }

  // 体
  const shirt = level >= 3 ? '#f4f4f4' : '#5b6270';
  s += `<rect x="84" y="158" width="32" height="34" fill="${look.skin}"/>`;
  s += `<path d="M22,240 L36,206 Q48,188 84,184 L116,184 Q152,188 164,206 L178,240 Z" fill="${shirt}"/>`;
  if (level < 3) s += `<path d="M84,184 Q100,198 116,184" fill="none" stroke="#454b57" stroke-width="3"/>`;
  if (level >= 3) s += `<path d="M84,183 L100,200 L92,206 L78,188 Z M116,183 L100,200 L108,206 L122,188 Z" fill="#ffffff" stroke="#c9c9c9" stroke-width="1"/>`;
  if (level >= 5) {
    s += `<path d="M22,240 L36,206 Q48,188 80,184 L100,240 Z" fill="${st.jacket}"/>
          <path d="M178,240 L164,206 Q152,188 120,184 L100,240 Z" fill="${st.jacket}"/>`;
  }
  if (level >= 9) s += `<path d="M96,200 L104,200 L106,232 L100,238 L94,232 Z" fill="#b8323a"/>`;

  if (!face) return s;

  // 頭（レベルが低いうちは少しうつむく）
  const tilt = level <= 1 ? `transform="rotate(-5 ${CX} 170)"` : '';
  s += `<g ${tilt}>`;
  s += renderHair(look, level >= 4);
  s += `<ellipse cx="${CX}" cy="${CY}" rx="${FW}" ry="${FH}" fill="${look.skin}" stroke="#000" stroke-opacity="0.13"/>`;
  s += renderBrows(level >= 1 ? look.brow : 'messy');
  s += renderEyes(level >= 2 ? look.eye : 'sleepy', look.iris, look.skin);
  if (cold >= 60) {
    s += `<ellipse cx="${CX - 36}" cy="${CY + 12}" rx="10" ry="6" fill="#e74c3c" opacity="0.35"/><ellipse cx="${CX + 36}" cy="${CY + 12}" rx="10" ry="6" fill="#e74c3c" opacity="0.35"/>`;
  }
  s += renderNose(inflamed);
  s += staticHairs(hairsOut);
  const mouth = level === 0 ? 'frown' : level === 1 ? 'neutral' : (level >= 7 && style === 'fresh') ? 'grin' : 'smile';
  s += renderMouth(mouth);
  if (level >= 7 && style === 'wild') s += renderStubble();
  if (level >= 7 && style === 'smart') s += renderGlasses();
  if (level >= 7 && style === 'fresh') s += star(CX + 24, CY + FH * 0.42, 5, '#ffffff');
  if (cold >= 60) s += `<path d="M${CX + 50},${CY - 30} q5,8 0,12 q-5,-4 0,-12 Z" fill="#7fc8f8"/>`;
  s += '</g>';
  if (level >= MAX_LEVEL) s += `<rect x="3" y="3" width="194" height="234" rx="16" fill="none" stroke="#ffd86b" stroke-width="5"/>`;
  return s;
}

function avatarSVG(look, level, style, opt) {
  return `<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${LEVEL_NAMES[level]}の顔">${avatarLayer(look, level, style, opt)}</svg>`;
}

// ===== その日の鼻毛を作る =====
function makeHairs(seed, day) {
  const rng = mulberry32(seed * 31 + day * 977);
  const n = 3 + day;
  const hairs = [];
  const nL = Math.ceil(n / 2), nR = n - nL;
  const place = (side, k, m) => {
    const t = m === 1 ? 0.5 : k / (m - 1);
    const deg = side === 'L' ? 98 + t * 62 : 82 - t * 62;
    const a = (deg + rr(rng, -6, 6)) * Math.PI / 180;
    const p = NOSTRILS[side];
    const off = (t - 0.5) * 7;
    const sx = p.x + (side === 'L' ? -off : off) + rr(rng, -1, 1), sy = p.y + rr(rng, -0.5, 1.5);
    const len = rr(rng, 11, 17) + day * 0.3;
    const dx = Math.cos(a), dy = Math.sin(a);
    const bend = rr(rng, -3.5, 3.5);
    const ex = sx + dx * len, ey = sy + dy * len;
    const qx = sx + dx * len * 0.5 - dy * bend, qy = sy + dy * len * 0.5 + dx * bend;
    hairs.push({
      side, sx, sy, dx, dy, ex, ey,
      d: `M${sx.toFixed(1)},${sy.toFixed(1)} Q${qx.toFixed(1)},${qy.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`,
      width: rr(rng, 1.1, 1.8),
      state: 'out',
    });
  };
  for (let k = 0; k < nL; k++) place('L', k, nL);
  for (let k = 0; k < nR; k++) place('R', k, nR);
  return hairs;
}

// ===== 状態 =====
const $ = id => document.getElementById(id);
const levelOf = p => Math.max(0, Math.min(MAX_LEVEL, Math.floor(Math.max(0, p) / LEVEL_STEP)));
const hot = window.claude && window.claude.hot;

const S = {
  seed: 1, look: null, style: 'fresh',
  day: 1, power: 0, cold: 0,
  inflameNext: false, inflamedToday: false,
  stats: { trim: 0, pull: 0, left: 0, colds: 0, inflamed: 0 },
  hairs: [], tool: 'trim', phase: 'title', timeLeft: DAY_TIME, timer: null,
  today: null, shownLevel: 0, saved: null,
};

function newSeed() { return Math.floor(Math.random() * 1e9) + 1; }

function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const el = $('screen-' + name);
  el.classList.add('active');
  el.scrollTop = 0;
}

function save() {
  S.saved = {
    inGame: true, seed: S.seed, style: S.style, day: S.day, power: S.power, cold: S.cold,
    inflamedToday: S.inflamedToday, stats: Object.assign({}, S.stats),
  };
}

// ===== タイトル =====
function drawTitle() {
  const look = makeLook(S.seed);
  $('title-before').innerHTML = avatarSVG(look, 0, S.style, { hairsOut: 4 });
  $('title-after').innerHTML = avatarSVG(look, MAX_LEVEL, S.style);
}

function showTitle() {
  S.phase = 'title';
  S.saved = null;
  drawTitle();
  showScreen('title');
}

// ===== ゲーム開始 =====
function startGame(seed) {
  S.seed = seed || newSeed();
  S.look = makeLook(S.seed);
  S.day = 1; S.power = 0; S.cold = 0;
  S.inflameNext = false; S.inflamedToday = false;
  S.stats = { trim: 0, pull: 0, left: 0, colds: 0, inflamed: 0 };
  showIntro();
}

function showIntro() {
  S.phase = 'intro';
  S.shownLevel = levelOf(S.power);
  save();
  const ev = EVENTS[S.day - 1];
  $('intro-day').textContent = `${S.day}日目`;
  $('intro-event').textContent = ev.name;
  $('intro-face').innerHTML = avatarSVG(S.look, levelOf(S.power), S.style, { cold: S.cold, inflamed: S.inflamedToday });
  const note = $('intro-note');
  note.textContent = '';
  if (S.inflamedToday) {
    const b = document.createElement('span');
    b.className = 'bad';
    b.textContent = `きのう抜いた毛穴が赤くはれている…　力 −${INFLAME_PENALTY}`;
    note.appendChild(b);
  } else if (S.cold >= 50) {
    note.textContent = 'なんだか鼻がムズムズする…';
  } else {
    note.textContent = ev.intro;
  }
  showScreen('intro');
}

// ===== 鏡の前 =====
function drawFaceLayer() {
  $('face-layer').innerHTML = avatarLayer(S.look, levelOf(S.power), S.style, { cold: S.cold, inflamed: S.inflamedToday });
}

function drawHairLayer() {
  $('hair-layer').innerHTML = S.hairs.map((h, i) =>
    `<g class="hair" data-h="${i}"><path class="strand" d="${h.d}" stroke="#21140a" stroke-width="${h.width.toFixed(2)}"/><path class="hit" d="${h.d}"/></g>`
  ).join('');
}

function startDay() {
  S.hairs = makeHairs(S.seed, S.day);
  S.today = { trim: 0, pull: 0, left: 0, sick: false, bonus: 0, penalty: 0, inflame: S.inflamedToday ? INFLAME_PENALTY : 0, startPower: S.power };
  S.phase = 'play';
  drawFaceLayer();
  drawHairLayer();
  $('float-layer').innerHTML = '';
  $('hint').textContent = 'はみ出た鼻毛をタップ';
  setTool('trim');
  updateHUD();
  showScreen('play');
  startTimer();
}

function setTool(tool) {
  S.tool = tool;
  document.querySelectorAll('.tool-btn').forEach(b => b.classList.toggle('active', b.dataset.tool === tool));
}

function updateHUD() {
  $('hud-day').textContent = `${S.day}/${DAYS}`;
  $('hud-power').textContent = S.power;
  const lv = levelOf(S.power);
  $('hud-level').textContent = `Lv.${lv} ${LEVEL_NAMES[lv]}`;
  const into = lv >= MAX_LEVEL ? 100 : ((Math.max(0, S.power) % LEVEL_STEP) / LEVEL_STEP) * 100;
  $('bar-level').style.width = into + '%';
  const c = Math.min(100, S.cold);
  $('bar-cold').style.width = c + '%';
  $('hud-cold-text').textContent = c + '%';
}

function startTimer() {
  stopTimer();
  const start = Date.now();
  S.timeLeft = DAY_TIME;
  const tick = () => {
    S.timeLeft = Math.max(0, DAY_TIME - (Date.now() - start) / 1000);
    const t = $('hud-time');
    t.textContent = S.timeLeft.toFixed(1);
    t.classList.toggle('warn', S.timeLeft <= 3);
    if (S.timeLeft <= 0) endDay();
  };
  tick();
  S.timer = setInterval(tick, 50);
}

function stopTimer() {
  if (S.timer) { clearInterval(S.timer); S.timer = null; }
}

function floatText(text, cls, x, y) {
  const el = document.createElement('div');
  el.className = 'float ' + cls;
  el.textContent = text;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  $('float-layer').appendChild(el);
  setTimeout(() => el.remove(), 950);
}

function tapPoint(e, h) {
  const box = $('mirror').getBoundingClientRect();
  if (e && typeof e.clientX === 'number' && e.clientX) return [e.clientX - box.left, e.clientY - box.top];
  // 位置が取れないときは鼻毛の先あたり
  const vb = { x: 50, y: 76, w: 100, h: 82 };
  return [(h.ex - vb.x) / vb.w * box.width, (h.ey - vb.y) / vb.h * box.height];
}

function act(i, e) {
  if (S.phase !== 'play') return;
  const h = S.hairs[i];
  if (!h || h.state !== 'out') return;
  const g = $('hair-layer').querySelector(`[data-h="${i}"]`);
  const [x, y] = tapPoint(e, h);

  if (S.tool === 'trim') {
    h.state = 'trimmed';
    S.power += TRIM_POWER;
    S.today.trim++; S.stats.trim++;
    if (g) {
      g.classList.add('done');
      const stub = `M${h.sx.toFixed(1)},${h.sy.toFixed(1)} L${(h.sx + h.dx * 1.6).toFixed(1)},${(h.sy + h.dy * 1.6).toFixed(1)}`;
      g.querySelector('.strand').setAttribute('d', stub);
    }
    floatText(`+${TRIM_POWER}`, 'trim', x, y);
  } else {
    h.state = 'pulled';
    S.power += PULL_POWER;
    S.cold += PULL_COLD;
    S.today.pull++; S.stats.pull++;
    if (Math.random() < INFLAME_CHANCE) S.inflameNext = true;
    if (g) {
      g.classList.add('done', 'pulled');
      g.style.transform = `translate(${(h.dx * 14).toFixed(1)}px, ${(h.dy * 14).toFixed(1)}px)`;
    }
    floatText(`+${PULL_POWER} イタッ`, 'pull', x, y);
    const m = $('mirror');
    m.classList.remove('shake');
    void m.offsetWidth;
    m.classList.add('shake');
    if (S.cold >= 70 && S.cold < 100) $('hint').textContent = '鼻がムズムズする…';
  }

  updateHUD();
  const lv = levelOf(S.power);
  if (lv > S.shownLevel) {
    S.shownLevel = lv;
    const b = $('levelup');
    b.textContent = `レベルアップ！ ${LEVEL_NAMES[lv]}`;
    b.classList.remove('show');
    void b.offsetWidth;
    b.classList.add('show');
    drawFaceLayer();
  }

  if (S.cold >= 100) { catchCold(); return; }
  if (S.hairs.every(hh => hh.state !== 'out')) {
    S.phase = 'wait';
    stopTimer();
    setTimeout(endDay, 500);
  }
}

function catchCold() {
  stopTimer();
  S.phase = 'after';
  S.today.sick = true;
  S.power -= COLD_PENALTY;
  S.cold = COLD_AFTER;
  S.stats.colds++;
  const box = $('mirror').getBoundingClientRect();
  floatText('ハックション！', 'bad', box.width / 2, box.height / 2);
  updateHUD();
  setTimeout(showTown, 1000);
}

function endDay() {
  if (S.phase !== 'play' && S.phase !== 'wait') return;
  stopTimer();
  S.phase = 'after';
  const left = S.hairs.filter(h => h.state === 'out').length;
  S.today.left = left;
  S.stats.left += left;
  S.today.penalty = left * LEFT_PENALTY;
  S.power -= S.today.penalty;
  if (left === 0 && S.today.pull === 0) {
    S.today.bonus = NEAT_BONUS;
    S.power += NEAT_BONUS;
  }
  if (left > 0) $('hint').textContent = `${left}本残したまま出かける…`;
  updateHUD();
  setTimeout(showTown, 700);
}

// ===== 街を歩く =====
function tierOf(level) { return level >= 7 ? 'high' : level >= 4 ? 'mid' : 'low'; }

function bubble(text, cls) {
  const el = document.createElement('div');
  el.className = 'bubble' + (cls ? ' ' + cls : '');
  el.textContent = text;
  return el;
}

function row(label, value, cls) {
  const el = document.createElement('div');
  el.className = 'row';
  const a = document.createElement('span');
  a.textContent = label;
  const b = document.createElement('span');
  b.textContent = value;
  if (cls) b.className = cls;
  el.append(a, b);
  return el;
}

function showTown() {
  S.phase = 'town';
  const t = S.today, ev = EVENTS[S.day - 1];
  const lv = levelOf(S.power);
  $('town-day').textContent = `${S.day}日目　${ev.name}`;
  $('town-title').textContent = t.sick ? '風邪で寝込んだ…' : `今日の自分：${LEVEL_NAMES[lv]}`;
  $('town-face').innerHTML = avatarSVG(S.look, lv, S.style, { cold: t.sick ? 80 : S.cold, inflamed: S.inflamedToday, hairsOut: t.sick ? 0 : Math.min(t.left, 6) });

  const bubbles = $('town-bubbles');
  bubbles.innerHTML = '';
  const rng = mulberry32(S.seed + S.day * 13 + S.stats.trim);
  if (t.sick) {
    bubbles.append(bubble('ハックション！　抜きすぎて、鼻の守りが手薄になったみたい。', 'sick'));
    bubbles.append(bubble(`（今日の「${ev.name}」は、行けなかった）`, 'sick'));
  } else if (t.left > 0) {
    bubbles.append(bubble(ev.hair));
    bubbles.append(bubble(rp(rng, CROWD.hair)));
  } else {
    const tier = tierOf(lv);
    bubbles.append(bubble(ev[tier]));
    bubbles.append(bubble(rp(rng, CROWD[tier])));
  }

  const sum = $('town-summary');
  sum.innerHTML = '';
  if (t.inflame) sum.append(row('毛穴のはれ', `−${t.inflame}`, 'minus'));
  if (t.trim) sum.append(row(`切った ${t.trim}本`, `+${t.trim * TRIM_POWER}`, 'plus'));
  if (t.pull) sum.append(row(`抜いた ${t.pull}本`, `+${t.pull * PULL_POWER}`, 'plus'));
  if (t.sick) sum.append(row('風邪', `−${COLD_PENALTY}`, 'minus'));
  else if (t.left) sum.append(row(`残した ${t.left}本`, `−${t.penalty}`, 'minus'));
  if (t.bonus) sum.append(row('ていねいボーナス', `+${t.bonus}`, 'plus'));
  sum.append(row('今の力', `${S.power}（Lv.${lv}）`));

  $('btn-next').textContent = S.day >= DAYS ? '7日間の結果を見る' : '次の日へ';
  showScreen('town');
}

function nextDay() {
  if (S.phase !== 'town') return;
  if (S.day >= DAYS) { showFinal(); return; }
  S.day++;
  S.cold = Math.max(0, S.cold - COLD_DECAY);
  S.inflamedToday = S.inflameNext;
  S.inflameNext = false;
  if (S.inflamedToday) {
    S.power -= INFLAME_PENALTY;
    S.stats.inflamed++;
  }
  showIntro();
}

// ===== 最終結果 =====
function showFinal() {
  S.phase = 'final';
  S.saved = null;
  const lv = levelOf(S.power);
  const st = S.stats;
  $('final-before').innerHTML = avatarSVG(S.look, 0, S.style, { hairsOut: 4 });
  $('final-after').innerHTML = avatarSVG(S.look, lv, S.style);
  $('final-rank').textContent = `Lv.${lv} ${LEVEL_NAMES[lv]}`;
  $('final-power').textContent = `${STYLES[S.style].name}路線・力 ${S.power}`;

  const sum = $('final-summary');
  sum.innerHTML = '';
  sum.append(row('切った鼻毛', `${st.trim}本`));
  sum.append(row('抜いた鼻毛', `${st.pull}本`));
  sum.append(row('残した鼻毛', `${st.left}本`));
  sum.append(row('風邪', `${st.colds}回`));
  sum.append(row('毛穴のはれ', `${st.inflamed}回`));

  let msg;
  if (st.pull === 0 && st.left === 0) {
    msg = '一度も抜かずに、ここまで来た。鼻毛は、出ている分だけはさみで切るのが、いちばん鼻にやさしい。';
  } else if (st.pull === 0) {
    msg = '抜かずに切ったのは正解。あとは毎朝、鏡で出ている分を残さず切れば完璧。';
  } else if (st.colds > 0 || st.inflamed > 0) {
    msg = '抜くと一気に強くなるけど、風邪や毛穴のはれで遠回り。鼻毛は抜くより、出ている分だけ切るのが正解。';
  } else {
    msg = '抜くと強いけど、毛穴がはれることもある。鼻毛は抜くより、出ている分だけはさみで切るのが安全。';
  }
  $('final-message').textContent = msg;

  const text = `「整えるほど強くなる」で7日間鼻毛を整えて「${LEVEL_NAMES[lv]}」になった！（力${S.power}） #鼻毛ゲーム`;
  const url = `${SHARE_BASE}?seed=${S.seed}`;
  $('btn-share').href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  showScreen('final');
}

// ===== イベント =====
function setup() {
  document.querySelectorAll('.tool-icon[data-icon]').forEach(el => { el.innerHTML = ICONS[el.dataset.icon] || ''; });

  $('style-pick').addEventListener('click', e => {
    const b = e.target.closest('.style-btn');
    if (!b) return;
    S.style = b.dataset.style;
    document.querySelectorAll('.style-btn').forEach(x => x.classList.toggle('active', x === b));
    drawTitle();
  });
  $('btn-start').addEventListener('click', () => startGame(S.seed));
  $('btn-mirror').addEventListener('click', startDay);
  $('btn-next').addEventListener('click', nextDay);
  $('btn-retry').addEventListener('click', () => { S.seed = newSeed(); showTitle(); });
  $('btn-retry-same').addEventListener('click', () => startGame(S.seed));

  document.querySelectorAll('.tool-btn').forEach(b => b.addEventListener('click', () => setTool(b.dataset.tool)));

  $('hair-layer').addEventListener('pointerdown', e => {
    const g = e.target.closest('.hair');
    if (!g) return;
    e.preventDefault();
    act(Number(g.dataset.h), e);
  });

  document.addEventListener('keydown', e => {
    if (S.phase !== 'play') return;
    if (e.key === '1') setTool('trim');
    if (e.key === '2') setTool('pull');
  });

  if (hot) hot.snapshot(() => S.saved || {});
}

function boot(data) {
  setup();
  const q = Number(new URLSearchParams(location.search).get('seed'));
  S.seed = Number.isInteger(q) && q > 0 ? q : newSeed();
  if (data && data.inGame && data.seed) {
    // 再読み込みされたら、その日の朝からやり直す
    S.seed = data.seed;
    S.look = makeLook(S.seed);
    S.style = STYLES[data.style] ? data.style : 'fresh';
    S.day = Math.min(DAYS, Math.max(1, data.day | 0));
    S.power = data.power | 0;
    S.cold = data.cold | 0;
    S.inflamedToday = !!data.inflamedToday;
    S.stats = Object.assign({ trim: 0, pull: 0, left: 0, colds: 0, inflamed: 0 }, data.stats);
    document.querySelectorAll('.style-btn').forEach(x => x.classList.toggle('active', x.dataset.style === S.style));
    showIntro();
    return;
  }
  showTitle();
}

function start(data) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => boot(data));
  else boot(data);
}

if (hot && hot.ready) hot.ready(start);
else start({});

// テスト用
window.__totonoeru = { S, act, endDay, levelOf, makeHairs, makeLook, avatarSVG };
}
