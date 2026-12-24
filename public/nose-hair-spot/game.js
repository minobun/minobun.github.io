'use strict';

// ===== 定数 =====
const VB_W = 360, VB_H = 240;          // 1枚の絵の大きさ
const DIFFS_PER_STAGE = 5;
const STAGE_TIME = 30;                  // 秒
const MIRROR_TIME = 10;                 // 秒
const MISS_PENALTY = 2;                 // 秒
const POINTS_PER_FIND = 10;
const MIN_HIT_PX = 34;                 // 当たり判定の最小半径（画面上のpx）

const SKIN_COLORS = ['#FDDBB4', '#F5C5A3', '#E8A87C', '#C68642', '#8D5524', '#FFCBA4'];
const HAIR_COLORS = ['#2c1810', '#4a3728', '#8B6914', '#1a1a1a', '#c8a96e', '#6b4c11'];
const IRIS_COLORS = ['#5a3e28', '#2e5d9f', '#2d7a2d', '#1a1a1a'];
const EYE_TYPES = ['normal', 'narrow', 'sleepy', 'sharp'];
const EYEBROW_TYPES = ['normal', 'thick', 'arched'];
const HAIR_TYPES = ['short', 'long', 'bald', 'curly', 'pompadour'];
const MOUTH_TYPES = ['smile', 'neutral', 'frown'];
const SUIT_COLORS = ['#22314f', '#2b2b2b', '#4b4f58', '#3b2a20', '#1f3b3a'];
const CASUAL_COLORS = ['#c0392b', '#2980b9', '#27ae60', '#8e44ad', '#f39c12', '#7f8c8d', '#16a085', '#d35400'];
const TIE_COLORS = ['#c0392b', '#2471a3', '#7d3c98', '#d4ac0d', '#196f3d'];

// 顔の中の位置（鼻毛検問官と同じ顔の座標系: 160x180）
const FACE = { cx: 80, cy: 95, fw: 70, fh: 80 };
const NOSTRIL = { L: { x: 70, y: 111 }, R: { x: 90, y: 111 } };

// 見つけたときの一言
const HIT_WORDS_FIRST = ['…鼻毛！？'];
const HIT_WORDS = ['鼻毛！', 'ここにも鼻毛！', 'また鼻毛！', 'やっぱり鼻毛！', '鼻毛だ！', '鼻毛発見！'];

// ===== 乱数（シードで同じ問題を再現できる） =====
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rng = Math.random;
const rand = (min, max) => rng() * (max - min) + min;
const randInt = (min, max) => Math.floor(rand(min, max + 1));
const pick = arr => arr[randInt(0, arr.length - 1)];
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ===== 場面 =====
// 段ごとに2つずつ。人の並び（x, y は顔の箱の左上、s は大きさ）も段ごと。
const SCENES = {
  kaigi:    { name: '会議室', outfit: 'suit' },
  mensetsu: { name: '面接',   outfit: 'suit' },
  kekkon:   { name: '結婚式', outfit: 'formal' },
  izakaya:  { name: '居酒屋', outfit: 'mixed' },
  eki:      { name: '駅のホーム', outfit: 'mixed' },
  hanabi:   { name: '花火大会', outfit: 'casual' },
};

const TIERS = [
  {
    scenes: ['kaigi', 'mensetsu'],
    decoys: 0,
    hair: { w: [0.9, 1.3], len: [7, 10], count: [3, 4] },
    layout: () => [0, 1, 2, 3].map(i => ({ x: 8 + i * 88 + rand(-3, 3), y: 64 + rand(-4, 4), s: 0.5 })),
  },
  {
    scenes: ['kekkon', 'izakaya'],
    decoys: 1,
    hair: { w: [0.8, 1.1], len: [5, 7], count: [2, 3] },
    layout: () => [
      ...[0, 1, 2].map(i => ({ x: 52 + i * 92 + rand(-6, 6), y: 30 + rand(-3, 3), s: 0.4 })),
      ...[0, 1, 2].map(i => ({ x: 12 + i * 128 + rand(-6, 6), y: 108 + rand(-3, 3), s: 0.46 })),
    ],
  },
  {
    scenes: ['eki', 'hanabi'],
    decoys: 2,
    hair: { w: [0.75, 1.0], len: [3.5, 5], count: [1, 2] },
    layout: () => [
      ...[0, 1, 2, 3].map(i => ({ x: 26 + i * 84 + rand(-8, 8), y: 40 + rand(-3, 3), s: 0.22 })),
      ...[0, 1, 2, 3].map(i => ({ x: 6 + i * 88 + rand(-8, 8), y: 86 + rand(-3, 3), s: 0.25 })),
      ...[0, 1, 2].map(i => ({ x: 48 + i * 108 + rand(-8, 8), y: 134 + rand(-3, 3), s: 0.28 })),
    ],
  },
];

// ===== 顔と体の部品（鼻毛検問官の generateCharacter をもとに、
//        2枚の絵で同じ顔を描けるよう「設計図」と「描画」に分けた） =====
function makePersonSpec(outfit) {
  let clothes;
  if (outfit === 'suit') clothes = 'suit';
  else if (outfit === 'formal') clothes = 'formal';
  else if (outfit === 'casual') clothes = 'casual';
  else clothes = rng() < 0.5 ? 'suit' : 'casual';
  return {
    skin: pick(SKIN_COLORS),
    eye: pick(EYE_TYPES),
    iris: pick(IRIS_COLORS),
    brow: pick(EYEBROW_TYPES),
    hair: pick(HAIR_TYPES),
    hairColor: pick(HAIR_COLORS),
    mouth: pick(MOUTH_TYPES),
    glasses: rng() < 0.2 ? pick(['#333', '#884400', '#1a3a6b', '#222']) : null,
    beard: rng() < 0.15,
    clothes,
    clothesColor: clothes === 'casual' ? pick(CASUAL_COLORS) : pick(SUIT_COLORS),
    tie: clothes === 'formal' ? '#f2f2f2' : pick(TIE_COLORS),
  };
}

// 1つの鼻の穴から出る鼻毛の束。s は絵の中での大きさ。
function makeStrands(side, hair, s) {
  const n = NOSTRIL[side];
  const count = randInt(hair.count[0], hair.count[1]);
  const strands = [];
  for (let i = 0; i < count; i++) {
    const len = Math.min(rand(hair.len[0], hair.len[1]) / s, 18);
    const w = rand(hair.w[0], hair.w[1]) / s;
    const deg = side === 'L' ? rand(95, 135) : rand(45, 85);
    const rad = deg * Math.PI / 180;
    const sx = n.x + rand(-3.5, 3.5), sy = n.y - 1;
    const c1x = sx + Math.cos(rad) * len * 0.5 + rand(-2, 2);
    const c1y = sy + Math.sin(rad) * len * 0.5;
    const ex = sx + Math.cos(rad) * len + rand(-1.5, 1.5);
    const ey = sy + Math.sin(rad) * len;
    strands.push({ sx, sy, c1x, c1y, ex, ey, w, op: rand(0.85, 1) });
  }
  return strands;
}

function strandsSVG(strands) {
  return strands.map(t =>
    `<path d="M${t.sx.toFixed(1)},${t.sy.toFixed(1)} Q${t.c1x.toFixed(1)},${t.c1y.toFixed(1)} ${t.ex.toFixed(1)},${t.ey.toFixed(1)}" fill="none" stroke="rgba(30,15,5,${t.op.toFixed(2)})" stroke-width="${t.w.toFixed(2)}" stroke-linecap="round"/>`
  ).join('');
}

function renderHair(p) {
  const { cx, cy, fw, fh } = FACE;
  const top = cy - fh;
  const c = p.hairColor;
  switch (p.hair) {
    case 'bald':
      return `<ellipse cx="${cx}" cy="${top + 5}" rx="${fw - 5}" ry="18" fill="${p.skin}"/>`;
    case 'long':
      return `<ellipse cx="${cx}" cy="${top + 5}" rx="${fw}" ry="22" fill="${c}"/>
        <rect x="${cx - fw}" y="${top + 15}" width="15" height="${fh + 20}" rx="8" fill="${c}"/>
        <rect x="${cx + fw - 15}" y="${top + 15}" width="15" height="${fh + 20}" rx="8" fill="${c}"/>`;
    case 'curly': {
      let s = `<ellipse cx="${cx}" cy="${top + 5}" rx="${fw}" ry="22" fill="${c}"/>`;
      for (let i = 0; i < 5; i++) s += `<circle cx="${cx - fw + 15 + i * 28}" cy="${top - 2}" r="11" fill="${c}"/>`;
      return s;
    }
    case 'pompadour':
      return `<ellipse cx="${cx}" cy="${top + 5}" rx="${fw}" ry="22" fill="${c}"/>
        <ellipse cx="${cx}" cy="${top - 14}" rx="${fw - 20}" ry="14" fill="${c}"/>`;
    default:
      return `<ellipse cx="${cx}" cy="${top + 5}" rx="${fw}" ry="22" fill="${c}"/>`;
  }
}

function renderEyes(p) {
  const { cx, cy } = FACE;
  const y = cy - 18, l = cx - 22, r = cx + 22;
  const eye = (x) => {
    switch (p.eye) {
      case 'narrow':
        return `<ellipse cx="${x}" cy="${y}" rx="10" ry="4" fill="#fff" stroke="#33333344"/><ellipse cx="${x}" cy="${y}" rx="5" ry="3" fill="${p.iris}"/>`;
      case 'sleepy':
        return `<ellipse cx="${x}" cy="${y}" rx="10" ry="7" fill="#fff" stroke="#33333344"/><ellipse cx="${x}" cy="${y + 1}" rx="7" ry="5" fill="${p.iris}"/><rect x="${x - 11}" y="${y - 7}" width="22" height="10" fill="${p.skin}" rx="2"/>`;
      case 'sharp':
        return `<ellipse cx="${x}" cy="${y}" rx="10" ry="7" fill="#fff" stroke="#33333344"/><ellipse cx="${x}" cy="${y}" rx="6" ry="6" fill="${p.iris}"/><line x1="${x - 12}" y1="${y - 5}" x2="${x + 12}" y2="${y - 4}" stroke="#333" stroke-width="1.5"/>`;
      default:
        return `<ellipse cx="${x}" cy="${y}" rx="10" ry="7" fill="#fff" stroke="#33333344"/><ellipse cx="${x}" cy="${y}" rx="6" ry="6" fill="${p.iris}"/><circle cx="${x + 2}" cy="${y - 2}" r="2" fill="#fff"/>`;
    }
  };
  return eye(l) + eye(r);
}

function renderBrows(p) {
  const { cx, cy } = FACE;
  const y = cy - 30, l = cx - 22, r = cx + 22;
  const brow = (x) => {
    switch (p.brow) {
      case 'thick':
        return `<rect x="${x - 12}" y="${y - 3}" width="24" height="6" rx="3" fill="#2c1810"/>`;
      case 'arched':
        return `<path d="M${x - 12},${y + 2} Q${x},${y - 8} ${x + 12},${y + 2}" fill="none" stroke="#2c1810" stroke-width="3.5" stroke-linecap="round"/>`;
      default:
        return `<path d="M${x - 12},${y} Q${x},${y - 4} ${x + 12},${y}" fill="none" stroke="#2c1810" stroke-width="3" stroke-linecap="round"/>`;
    }
  };
  return brow(l) + brow(r);
}

function renderNose() {
  const { cx, cy } = FACE;
  const ny = cy + 8;
  return `<path d="M${cx - 10},${ny - 10} Q${cx - 14},${ny + 4} ${cx - 10},${ny + 8} Q${cx},${ny + 14} ${cx + 10},${ny + 8} Q${cx + 14},${ny + 4} ${cx + 10},${ny - 10}" fill="none" stroke="#00000033" stroke-width="1.5" stroke-linecap="round"/>
    <ellipse cx="${cx - 10}" cy="${ny + 8}" rx="6" ry="5" fill="#0000001c"/>
    <ellipse cx="${cx + 10}" cy="${ny + 8}" rx="6" ry="5" fill="#0000001c"/>`;
}

function renderMouth(type) {
  const { cx, cy, fh } = FACE;
  const y = cy + fh * 0.45;
  if (type === 'frown') return `<path d="M${cx - 18},${y - 4} Q${cx},${y + 6} ${cx + 18},${y - 4}" fill="none" stroke="#555" stroke-width="2.5" stroke-linecap="round"/>`;
  if (type === 'neutral') return `<line x1="${cx - 15}" y1="${y}" x2="${cx + 15}" y2="${y}" stroke="#555" stroke-width="2.5" stroke-linecap="round"/>`;
  return `<path d="M${cx - 18},${y - 4} Q${cx},${y + 12} ${cx + 18},${y - 4}" fill="none" stroke="#555" stroke-width="2.5" stroke-linecap="round"/>`;
}

function renderBeard() {
  const { cx, cy, fh } = FACE;
  const by = cy + fh * 0.25;
  return `<ellipse cx="${cx}" cy="${by + 17}" rx="30" ry="20" fill="#2c181066"/>`;
}

function renderGlasses(color) {
  const { cx, cy, fw } = FACE;
  const y = cy - 18, l = cx - 22, r = cx + 22;
  return `<circle cx="${l}" cy="${y}" r="13" fill="none" stroke="${color}" stroke-width="2.5"/>
    <circle cx="${r}" cy="${y}" r="13" fill="none" stroke="${color}" stroke-width="2.5"/>
    <line x1="${l + 13}" y1="${y}" x2="${r - 13}" y2="${y}" stroke="${color}" stroke-width="2"/>
    <line x1="${l - 13}" y1="${y - 2}" x2="${l - fw + 12}" y2="${y - 6}" stroke="${color}" stroke-width="2"/>
    <line x1="${r + 13}" y1="${y - 2}" x2="${r + fw - 12}" y2="${y - 6}" stroke="${color}" stroke-width="2"/>`;
}

function renderBody(p) {
  const c = p.clothesColor;
  let s = `<rect x="64" y="160" width="32" height="30" fill="${p.skin}"/>`;
  s += `<path d="M6,280 Q8,196 48,184 L112,184 Q152,196 154,280 Z" fill="${c}"/>`;
  if (p.clothes === 'casual') {
    s += `<path d="M62,184 Q80,200 98,184" fill="${p.skin}" stroke="#00000022"/>`;
  } else {
    s += `<polygon points="62,184 98,184 80,222" fill="#fff"/>`;
    s += `<polygon points="76,188 84,188 87,226 80,234 73,226" fill="${p.tie}"/>`;
    s += `<path d="M62,184 L80,222 L70,250 M98,184 L80,222 L90,250" fill="none" stroke="#00000033" stroke-width="2"/>`;
  }
  return s;
}

// 1人分（体＋顔）。hairParts は [{ id, strands, cls }]
function renderPerson(p, hairParts, opts = {}) {
  let s = renderBody(p);
  s += renderHair(p);
  s += `<ellipse cx="${FACE.cx}" cy="${FACE.cy}" rx="${FACE.fw}" ry="${FACE.fh}" fill="${p.skin}" stroke="#00000022"/>`;
  s += renderBrows(p);
  s += renderEyes(p);
  s += renderNose();
  s += renderMouth(opts.mouth || p.mouth);
  if (p.beard) s += renderBeard();
  for (const h of hairParts) {
    s += `<g class="nosehair${h.cls ? ' ' + h.cls : ''}"${h.id ? ` data-diff="${h.id}"` : ''}>${strandsSVG(h.strands)}</g>`;
  }
  if (p.glasses) s += renderGlasses(p.glasses);
  return s;
}

// ===== 背景 =====
function renderBackground(key) {
  switch (key) {
    case 'kaigi':
      return `<rect width="360" height="240" fill="#dfe6ee"/>
        <rect x="18" y="12" width="140" height="70" rx="3" fill="#fff" stroke="#9aa5b1" stroke-width="3"/>
        <path d="M32,32 h70 M32,46 h96 M32,60 h50" stroke="#5d8fd1" stroke-width="3" stroke-linecap="round"/>
        <rect x="236" y="10" width="108" height="74" fill="#a8d4f5" stroke="#8795a3" stroke-width="4"/>
        <path d="M290,10 v74 M236,47 h108" stroke="#8795a3" stroke-width="3"/>
        <rect x="0" y="150" width="360" height="90" fill="#c9d2dc"/>`;
    case 'mensetsu':
      return `<rect width="360" height="240" fill="#efe9dc"/>
        <rect x="140" y="10" width="80" height="54" fill="#c49a5b"/>
        <rect x="147" y="17" width="66" height="40" fill="#6fa7c8"/>
        <path d="M147,57 L170,36 L188,50 L200,40 L213,57 Z" fill="#4f8a4f"/>
        <rect x="0" y="150" width="360" height="90" fill="#d8cfbd"/>`;
    case 'kekkon':
      return `<rect width="360" height="240" fill="#fbe4ec"/>
        <path d="M60,240 V110 A120,100 0 0 1 300,110 V240" fill="none" stroke="#fff" stroke-width="16"/>
        ${[...Array(13)].map((_, i) => {
          const a = Math.PI - (i / 12) * Math.PI;
          const x = 180 + Math.cos(a) * 120, y = 110 - Math.sin(a) * 100;
          return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="${i % 2 ? '#f48fb1' : '#ffffff'}" stroke="#f06292" stroke-width="1.5"/>`;
        }).join('')}
        <path d="M0,20 Q90,45 180,20 T360,20" fill="none" stroke="#f8bbd0" stroke-width="4"/>`;
    case 'izakaya':
      return `<rect width="360" height="240" fill="#7a4a2a"/>
        ${[...Array(9)].map((_, i) => `<path d="M${i * 45},0 V240" stroke="#5e3820" stroke-width="2"/>`).join('')}
        ${[50, 180, 310].map(x => `<ellipse cx="${x}" cy="26" rx="18" ry="22" fill="#e53935"/><rect x="${x - 12}" y="2" width="24" height="5" fill="#222"/><rect x="${x - 12}" y="45" width="24" height="5" fill="#222"/>`).join('')}
        ${[95, 115, 235, 255].map(x => `<rect x="${x}" y="8" width="14" height="44" fill="#fff8e1"/><path d="M${x + 7},14 V46" stroke="#333" stroke-width="2" stroke-dasharray="4 3"/>`).join('')}`;
    case 'eki':
      return `<rect width="360" height="240" fill="#bfe3ff"/>
        <rect x="0" y="0" width="360" height="16" fill="#5f6b75"/>
        <rect x="0" y="26" width="360" height="118" fill="#d5dbe0"/>
        <rect x="0" y="92" width="360" height="10" fill="#2e9e5b"/>
        ${[10, 100, 190, 280].map(x => `<rect x="${x}" y="40" width="64" height="40" rx="4" fill="#3c5a7a"/>`).join('')}
        <rect x="0" y="144" width="360" height="96" fill="#a0a6ad"/>
        <rect x="0" y="214" width="360" height="9" fill="#f5c400"/>`;
    case 'hanabi':
      return `<rect width="360" height="240" fill="#1b2350"/>
        ${[[70, 40, '#ff7043'], [200, 28, '#ffd54f'], [300, 52, '#4fc3f7']].map(([x, y, c]) =>
          [...Array(12)].map((_, i) => {
            const a = i / 12 * Math.PI * 2;
            return `<path d="M${(x + Math.cos(a) * 8).toFixed(1)},${(y + Math.sin(a) * 8).toFixed(1)} L${(x + Math.cos(a) * 26).toFixed(1)},${(y + Math.sin(a) * 26).toFixed(1)}" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>`;
          }).join('')).join('')}
        <path d="M0,74 Q90,92 180,74 T360,74" fill="none" stroke="#333" stroke-width="1.5"/>
        ${[...Array(9)].map((_, i) => `<ellipse cx="${20 + i * 40}" cy="${80 + (i % 2) * 4}" rx="6" ry="8" fill="#ffab40"/>`).join('')}
        <rect x="0" y="200" width="360" height="40" fill="#11162f"/>`;
    default:
      return `<rect width="360" height="240" fill="#ddd"/>`;
  }
}

function renderForeground(key) {
  switch (key) {
    case 'kaigi':
      return `<rect x="0" y="190" width="360" height="50" fill="#8b5a2b"/>
        <rect x="0" y="184" width="360" height="10" fill="#a8703a"/>
        <rect x="40" y="186" width="34" height="5" fill="#fff"/><rect x="200" y="186" width="34" height="5" fill="#fff"/>
        <rect x="140" y="172" width="12" height="16" rx="2" fill="#fff" stroke="#999"/>`;
    case 'mensetsu':
      return `<rect x="0" y="186" width="360" height="54" fill="#f7f7f7"/>
        <rect x="0" y="182" width="360" height="8" fill="#e0e0e0"/>
        ${[30, 118, 206, 294].map(x => `<rect x="${x}" y="170" width="36" height="14" fill="#fff" stroke="#888"/>`).join('')}`;
    case 'izakaya':
      return `<rect x="0" y="204" width="360" height="36" fill="#4a2a14"/>
        <rect x="0" y="198" width="360" height="8" fill="#6b3d1f"/>
        ${[40, 150, 260, 320].map(x => `<rect x="${x}" y="176" width="16" height="22" rx="2" fill="#f9a825" opacity="0.92"/><rect x="${x - 1}" y="172" width="18" height="7" rx="3" fill="#fff"/>`).join('')}`;
    case 'kekkon':
      return `${[20, 330].map(x => `<circle cx="${x}" cy="226" r="16" fill="#f48fb1"/><circle cx="${x + 12}" cy="232" r="12" fill="#fff"/><circle cx="${x - 12}" cy="232" r="12" fill="#f06292"/>`).join('')}`;
    default:
      return '';
  }
}

// ===== 問題づくり =====
function buildStage(tierIndex) {
  const tier = TIERS[tierIndex];
  const sceneKey = pick(tier.scenes);
  const scene = SCENES[sceneKey];
  const people = tier.layout().map(pos => ({ ...pos, spec: makePersonSpec(scene.outfit) }));

  // 鼻の穴ごとの枠: [人, 左右]
  let slots = [];
  people.forEach((_, i) => { slots.push([i, 'L']); slots.push([i, 'R']); });
  slots = shuffle(slots);

  const decoys = slots.splice(0, tier.decoys).map(([pi, side]) => ({
    person: pi, side, strands: makeStrands(side, tier.hair, people[pi].s),
  }));
  const diffs = slots.slice(0, DIFFS_PER_STAGE).map(([pi, side], i) => {
    const per = people[pi];
    const strands = makeStrands(side, tier.hair, per.s);
    const tipY = Math.max(...strands.map(t => t.ey));
    const n = NOSTRIL[side];
    return {
      id: `d${i}`,
      person: pi,
      side,
      strands,
      inImage: rng() < 0.5 ? 'a' : 'b',
      hx: per.x + n.x * per.s,
      hy: per.y + ((n.y + tipY) / 2) * per.s,
      r: Math.max(per.s * 44, 24),
      mr: Math.max(per.s * 20, 10),
      found: false,
    };
  });

  return { kind: 'scene', tierIndex, sceneKey, sceneName: scene.name, people, decoys, diffs, time: STAGE_TIME };
}

function buildMirrorStage() {
  const spec = makePersonSpec('casual');
  spec.mouth = 'neutral';
  const per = { x: 100, y: 22, s: 1, spec };
  const side = rng() < 0.5 ? 'L' : 'R';
  const strands = makeStrands(side, { w: [1.2, 1.5], len: [10, 13], count: [3, 3] }, 1);
  const tipY = Math.max(...strands.map(t => t.ey));
  const n = NOSTRIL[side];
  return {
    kind: 'mirror',
    sceneName: 'あなたと鏡',
    people: [per],
    decoys: [],
    diffs: [{
      id: 'd0', person: 0, side, strands, inImage: 'b',
      hx: per.x + n.x, hy: per.y + (n.y + tipY) / 2, r: 44, mr: 22, found: false,
    }],
    time: MIRROR_TIME,
  };
}

// ===== 描画 =====
function renderBoard(stage, which) {
  let inner;
  if (stage.kind === 'mirror') {
    const per = stage.people[0];
    const parts = stage.diffs.filter(d => d.inImage === which).map(d => ({ id: d.id, strands: d.strands }));
    const person = `<g transform="translate(${per.x},${per.y}) scale(${per.s})">${renderPerson(per.spec, parts)}</g>`;
    if (which === 'a') {
      inner = `<rect width="360" height="240" fill="#e9eef2"/>
        <rect x="0" y="0" width="360" height="240" fill="url(#tile)"/>
        ${person}
        <text x="12" y="228" font-size="15" font-weight="bold" fill="#556">あなた</text>`;
    } else {
      // 鏡の中は左右反転
      inner = `<rect width="360" height="240" fill="#c7d3db"/>
        <rect x="70" y="8" width="220" height="226" rx="16" fill="#dff1f8" stroke="#9e8b6e" stroke-width="8"/>
        <g transform="translate(360,0) scale(-1,1)">${person}</g>
        <path d="M100,30 L130,8 M110,50 L160,10" stroke="#ffffff99" stroke-width="5"/>
        <text x="12" y="228" font-size="15" font-weight="bold" fill="#445">鏡のあなた</text>`;
    }
  } else {
    let people = '';
    stage.people.forEach((per, i) => {
      const parts = [];
      stage.decoys.filter(d => d.person === i).forEach(d => parts.push({ strands: d.strands }));
      stage.diffs.filter(d => d.person === i && d.inImage === which).forEach(d => parts.push({ id: d.id, strands: d.strands }));
      people += `<g transform="translate(${per.x.toFixed(1)},${per.y.toFixed(1)}) scale(${per.s})">${renderPerson(per.spec, parts)}</g>`;
    });
    inner = renderBackground(stage.sceneKey) + people + renderForeground(stage.sceneKey);
  }
  return `<svg viewBox="0 0 ${VB_W} ${VB_H}" xmlns="http://www.w3.org/2000/svg" data-board="${which}">
    <defs><pattern id="tile" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30,0 V30 H0" fill="none" stroke="#d3dbe1" stroke-width="1"/></pattern></defs>
    <g class="scene">${inner}</g><g class="marks"></g></svg>`;
}

// 盤面上の位置（鏡は左右反転）
function boardPoint(stage, which, x, y) {
  if (stage.kind === 'mirror' && which === 'b') return { x: VB_W - x, y };
  return { x, y };
}

// ===== ゲーム状態 =====
const state = {
  seed: 0,
  stages: [],
  stageIndex: 0,
  stage: null,
  timeLeft: 0,
  timer: null,
  lastTick: 0,
  locked: false,
  runId: 0,
  totalFound: 0,
  firstHitShown: false,
  score: 0,
  results: [],
};

function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(`screen-${name}`).classList.add('active');
}

function readSeed() {
  const m = /[?&]seed=(\d+)/.exec(location.search || '');
  return m ? Number(m[1]) : Math.floor(Math.random() * 1e9);
}

function startGame(seed) {
  state.seed = seed;
  state.runId++;
  rng = mulberry32(seed);
  state.stages = [buildStage(0), buildStage(1), buildStage(2), buildMirrorStage()];
  state.stageIndex = 0;
  state.totalFound = 0;
  state.score = 0;
  state.results = [];
  state.firstHitShown = false;
  rng = Math.random;
  playStage();
}

function playStage() {
  const stage = state.stages[state.stageIndex];
  state.stage = stage;
  state.locked = false;
  const isMirror = stage.kind === 'mirror';
  document.getElementById('stage-display').textContent = isMirror ? 'おまけ' : `${state.stageIndex + 1}/3`;
  document.getElementById('scene-name').textContent = stage.sceneName;
  document.getElementById('board-a').innerHTML = renderBoard(stage, 'a');
  document.getElementById('board-b').innerHTML = renderBoard(stage, 'b');
  document.getElementById('pop').className = 'pop';
  updateDots();
  showScreen('playing');
  state.timeLeft = stage.time;
  updateTimer();
  startTimer();
}

function updateDots() {
  const el = document.getElementById('found-dots');
  el.innerHTML = state.stage.diffs.map(d => `<span class="dot${d.found ? ' on' : ''}"></span>`).join('');
}

function startTimer() {
  stopTimer();
  state.lastTick = performance.now();
  state.timer = setInterval(() => {
    const now = performance.now();
    state.timeLeft -= (now - state.lastTick) / 1000;
    state.lastTick = now;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      updateTimer();
      stopTimer();
      timeUp();
      return;
    }
    updateTimer();
  }, 100);
}

function stopTimer() {
  if (state.timer) clearInterval(state.timer);
  state.timer = null;
}

function updateTimer() {
  const total = state.stage.time;
  const bar = document.getElementById('timer-bar');
  bar.style.width = `${Math.max(0, state.timeLeft / total) * 100}%`;
  bar.classList.toggle('warning', state.timeLeft <= 5);
  const t = document.getElementById('time-display');
  t.textContent = Math.ceil(state.timeLeft);
  t.style.color = state.timeLeft <= 5 ? '#e74c3c' : '';
}

function svgPoint(svg, evt) {
  const pt = svg.createSVGPoint();
  pt.x = evt.clientX; pt.y = evt.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}

function addMark(which, cls, x, y, r) {
  const svg = document.querySelector(`#board-${which} svg`);
  if (!svg) return null;
  const g = svg.querySelector('.marks');
  const ns = 'http://www.w3.org/2000/svg';
  let el;
  if (cls === 'mark-miss') {
    el = document.createElementNS(ns, 'path');
    const k = 7;
    el.setAttribute('d', `M${x - k},${y - k} L${x + k},${y + k} M${x + k},${y - k} L${x - k},${y + k}`);
  } else {
    el = document.createElementNS(ns, 'circle');
    el.setAttribute('cx', x); el.setAttribute('cy', y); el.setAttribute('r', r);
  }
  el.setAttribute('class', cls);
  g.appendChild(el);
  return el;
}

function addSparkle(which, x, y, size) {
  const svg = document.querySelector(`#board-${which} svg`);
  const g = svg.querySelector('.marks');
  const ns = 'http://www.w3.org/2000/svg';
  const t = document.createElementNS(ns, 'text');
  t.setAttribute('x', x + size * 0.8);
  t.setAttribute('y', y - size * 0.6);
  t.setAttribute('font-size', Math.max(12, size * 1.2));
  t.setAttribute('class', 'sparkle');
  t.style.transformOrigin = `${x + size}px ${y - size}px`;
  t.textContent = '✨';
  g.appendChild(t);
  setTimeout(() => t.remove(), 1000);
}

function showPop(text, miss) {
  const pop = document.getElementById('pop');
  pop.textContent = text;
  pop.className = 'pop' + (miss ? ' miss' : '');
  void pop.offsetWidth;
  pop.classList.add('show');
  pop.onanimationend = () => pop.classList.remove('show');
}

function onTap(evt) {
  if (state.locked) return;
  const svg = evt.currentTarget;
  const which = svg.dataset.board;
  const stage = state.stage;
  const raw = svgPoint(svg, evt);
  const p = boardPoint(stage, which, raw.x, raw.y);

  // スマホでも指で当てやすいよう、画面上で半径34px以上は必ず当たりにする
  const pxPerUnit = svg.getScreenCTM().a || 1;
  const minR = MIN_HIT_PX / pxPerUnit;
  let best = null, bestDist = Infinity;
  for (const d of stage.diffs) {
    if (d.found) continue;
    const dist = Math.hypot(d.hx - p.x, d.hy - p.y);
    if (dist <= Math.max(d.r, minR) && dist < bestDist) { best = d; bestDist = dist; }
  }

  if (best) {
    best.found = true;
    state.totalFound++;
    const markR = best.mr;
    for (const w of ['a', 'b']) {
      const q = boardPoint(stage, w, best.hx, best.hy);
      addMark(w, 'mark-hit', q.x, q.y, markR);
    }
    // 生えている方の絵で、少しあとにスッと整える
    const holder = best.inImage;
    setTimeout(() => {
      const g = document.querySelector(`#board-${holder} [data-diff="${best.id}"]`);
      if (g) g.classList.add('trimmed');
      const q = boardPoint(stage, holder, best.hx, best.hy);
      addSparkle(holder, q.x, q.y, markR);
    }, 450);
    const word = state.firstHitShown ? pick(HIT_WORDS) : HIT_WORDS_FIRST[0];
    state.firstHitShown = true;
    showPop(word, false);
    updateDots();
    if (stage.diffs.every(d => d.found)) {
      stopTimer();
      state.locked = true;
      const run = state.runId;
      setTimeout(() => { if (run === state.runId) finishStage(true); }, 900);
    }
  } else {
    // はずれ
    const q = { x: raw.x, y: raw.y };
    addMark(which, 'mark-miss', q.x, q.y);
    state.timeLeft = Math.max(0, state.timeLeft - MISS_PENALTY);
    updateTimer();
    showPop(`-${MISS_PENALTY}秒`, true);
    const boards = document.querySelector('.boards');
    boards.classList.remove('shake'); void boards.offsetWidth; boards.classList.add('shake');
    setTimeout(() => {
      const marks = document.querySelectorAll(`#board-${which} .mark-miss`);
      if (marks.length) marks[0].remove();
    }, 750);
  }
}

function timeUp() {
  if (state.locked) return;
  state.locked = true;
  const stage = state.stage;
  for (const d of stage.diffs) {
    if (d.found) continue;
    for (const w of ['a', 'b']) {
      const q = boardPoint(stage, w, d.hx, d.hy);
      addMark(w, 'mark-missed', q.x, q.y, d.mr);
    }
  }
  showPop('時間切れ！', true);
  const run = state.runId;
  setTimeout(() => { if (run === state.runId) finishStage(false); }, 1800);
}

function groomedFaceSVG(spec, width) {
  return `<svg viewBox="0 0 160 200" width="${width}" xmlns="http://www.w3.org/2000/svg">${renderPerson(spec, [], { mouth: 'smile' })}<text x="122" y="40" font-size="28">✨</text></svg>`;
}

function finishStage(cleared) {
  const stage = state.stage;
  const found = stage.diffs.filter(d => d.found).length;
  const bonus = cleared ? Math.floor(state.timeLeft) : 0;
  const points = found * POINTS_PER_FIND + bonus;
  state.score += points;
  state.results.push({ name: stage.sceneName, found, total: stage.diffs.length, bonus, mirror: stage.kind === 'mirror' });

  if (stage.kind === 'mirror') {
    const per = stage.people[0];
    document.getElementById('mirror-result-text').textContent = found ? '🚨 あなたにも鼻毛！' : '🚨 見落とし…あなたにも鼻毛！';
    document.getElementById('mirror-face').innerHTML = groomedFaceSVG(per.spec, 180);
    showScreen('mirror-result');
    return;
  }

  // 見つけた人を、整えた姿で並べる（同じ人は1回）
  const people = [...new Set(stage.diffs.filter(d => d.found).map(d => d.person))];
  document.getElementById('stage-title').textContent = cleared ? 'ステージクリア！' : '時間切れ';
  document.getElementById('stage-sub').textContent = `${stage.sceneName}の鼻毛、${found}/${stage.diffs.length}本みつけた`;
  document.getElementById('lineup').innerHTML = people.length
    ? people.map(i => groomedFaceSVG(stage.people[i].spec, 70)).join('')
    : '<p class="stage-sub">見つけた人がいなかった…</p>';
  document.getElementById('lineup-caption').classList.toggle('hidden', !people.length);
  document.getElementById('stage-points').innerHTML =
    `+${found * POINTS_PER_FIND}点${cleared ? `　残り時間ボーナス +${bonus}点` : ''}<br>合計 ${state.score}点`;
  document.getElementById('btn-next').textContent = state.stageIndex >= 2 ? '最後に…' : '次のステージへ';
  showScreen('stage');
}

function nextFromStage() {
  state.stageIndex++;
  if (state.stageIndex === 3) {
    showTwist();
  } else {
    playStage();
  }
}

function backToTitle() {
  stopTimer();
  state.locked = true;
  state.runId++;
  showScreen('title');
}

function showTwist() {
  showScreen('twist');
  const ids = ['twist-1', 'twist-2', 'twist-3'];
  ids.forEach(id => document.getElementById(id).classList.remove('visible'));
  const btn = document.getElementById('btn-mirror');
  btn.classList.add('hidden');
  setTimeout(() => document.getElementById('twist-1').classList.add('visible'), 300);
  setTimeout(() => document.getElementById('twist-2').classList.add('visible'), 1000);
  setTimeout(() => document.getElementById('twist-3').classList.add('visible'), 1800);
  setTimeout(() => btn.classList.remove('hidden'), 2600);
}

function showScore() {
  const totalDiffs = state.results.reduce((a, r) => a + r.total, 0);
  const found = state.results.reduce((a, r) => a + r.found, 0);
  let rank, comment;
  if (found >= totalDiffs) { rank = 'S'; comment = '全部見つけた！ 鼻毛を見逃さない目、本物です。'; }
  else if (found >= 13) { rank = 'A'; comment = 'かなりの鼻毛ハンター。人の鼻毛って、意外と目に入りますね。'; }
  else if (found >= 9) { rank = 'B'; comment = 'まずまず。小さい人ほど見つけにくい。でも、近くで見ると目立ちます。'; }
  else if (found >= 5) { rank = 'C'; comment = '見逃しが多め。見逃した鼻毛も、まわりの人には見えているかも。'; }
  else { rank = 'D'; comment = 'もう一回！ 鼻毛は、思ったより見られています。'; }

  const rankEl = document.getElementById('rank-display');
  rankEl.textContent = rank;
  rankEl.className = `rank-display rank-${rank}`;
  document.getElementById('final-found').textContent = `見つけた鼻毛 ${found}/${totalDiffs}本`;
  document.getElementById('final-score').textContent = `${state.score}点`;
  document.getElementById('score-comment').textContent = comment;
  document.getElementById('score-breakdown').innerHTML = state.results
    .map(r => `<div>${r.mirror ? '🪞' : '・'} ${r.name}: ${r.found}/${r.total}本${r.bonus ? `（ボーナス +${r.bonus}）` : ''}</div>`)
    .join('');

  const url = `https://minobun.github.io/nose-hair-spot/?seed=${state.seed}`;
  const text = `まちがい探しをやったら、ちがいが全部鼻毛だった。${found}/${totalDiffs}本見つけてランク${rank}！ 同じ問題で勝負👇 #鼻毛まちがい探し`;
  document.getElementById('btn-share').href =
    `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  showScreen('score');
}

// ===== イベント =====
function setup() {
  document.getElementById('btn-start').addEventListener('click', () => startGame(readSeed()));
  document.getElementById('btn-next').addEventListener('click', nextFromStage);
  document.getElementById('btn-mirror').addEventListener('click', playStage);
  document.getElementById('btn-result').addEventListener('click', showScore);
  document.getElementById('btn-retry').addEventListener('click', () => startGame(Math.floor(Math.random() * 1e9)));
  document.getElementById('btn-title').addEventListener('click', backToTitle);
  document.getElementById('btn-quit').addEventListener('click', backToTitle);
  for (const id of ['board-a', 'board-b']) {
    document.getElementById(id).addEventListener('pointerdown', (e) => {
      const svg = e.target.closest('svg');
      if (!svg) return;
      e.preventDefault();
      onTap({ currentTarget: svg, clientX: e.clientX, clientY: e.clientY });
    });
  }
  showScreen('title');
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup);
else setup();
