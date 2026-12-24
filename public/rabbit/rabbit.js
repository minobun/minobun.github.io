'use strict';
// 腹巻きうさぎ（みのむねっとのプロフィール絵がモチーフ）の顔を描く。
// 座標は鼻毛検問官と同じ考え方：幅160、頭の中心 x=80。鼻の下 y≈111 から鼻毛が出る。口は鼻にくっついた ω。
(function (global) {
  const INK = '#1d1d1f';
  const FURS = ['#ffffff', '#ffffff', '#ffffff', '#fff6e6', '#f2f2f5', '#fff0f4', '#f5e6d3'];
  const BELLY = [
    { base: '#ffffff', stripe: INK, style: 'v' },
    { base: '#ffffff', stripe: INK, style: 'v' },
    { base: '#e2574c', stripe: '#a8322a', style: 'v' },
    { base: '#2f4f7f', stripe: '#1c3256', style: 'v' },
    { base: '#f0b93a', stripe: '#c48d14', style: 'h' },
    { base: '#62a87c', stripe: '#3f7d57', style: 'h' },
    { base: '#f4a6bd', stripe: '#e07595', style: 'v' },
    { base: '#9aa0a8', stripe: '#6c727a', style: 'plain' },
  ];
  const EYES = ['dot', 'dot', 'dot', 'shine', 'happy', 'sleepy', 'wink'];
  const MOUTHS = ['tongue', 'tongue', 'tongue', 'omega', 'small', 'o'];
  const TUFTS = ['zig3', 'zig3', 'zig2', 'curl', 'none'];
  const EXTRAS = ['none', 'none', 'none', 'none', 'glasses', 'bow', 'bandaid'];

  const NOSE_TIP = { x: 80, y: 111.5 };
  const NOSTRIL = { L: { x: 78, y: 111 }, R: { x: 82, y: 111 } };

  function makeSpec(rnd) {
    rnd = rnd || Math.random;
    const pick = (a) => a[Math.floor(rnd() * a.length)];
    return {
      fur: pick(FURS),
      belly: pick(BELLY),
      eye: pick(EYES),
      mouth: pick(MOUTHS),
      tuft: pick(TUFTS),
      extra: pick(EXTRAS),
      blush: rnd() < 0.45,
      earL: 27 + rnd() * 7,
      earR: 27 + rnd() * 7,
    };
  }

  function tuft(type) {
    switch (type) {
      case 'zig3': return 'L73.5,58 L76,69 L80.5,58.5 L83,68.5 L86,57.5 L92,69.5';
      case 'zig2': return 'L75,60 L79,69 L84,60 L92,69.5';
      case 'curl': return 'Q76,58 81,62 Q85,66 80,66 Q78,60 92,69.5';
      default: return 'Q80,66 92,69.5';
    }
  }

  function head(s) {
    // 耳 → 髪の毛のぴょこ → 耳 → ほっぺのふくらみ → 手 → 腹巻きの上 → 手 → ほっぺ
    const d = `M33,73 C30,54 33,${s.earL} 43,${s.earL} C51,${s.earL} 58,47 68,69.5 ${tuft(s.tuft)}
      C102,47 109,${s.earR} 117,${s.earR} C127,${s.earR} 130,54 127,73
      C147,96 146,123 127,146 C141,140 156,134 151,145 C148,152 141,159 135,164
      L25,164 C19,159 12,152 9,145 C4,134 19,140 33,146 C14,123 13,96 33,73 Z`;
    return `<path d="${d}" fill="${s.fur}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>`;
  }

  function belly(s, bottom) {
    const b = s.belly, top = 162, x0 = 26, x1 = 134;
    let out = `<path d="M${x0},${top} L${x1},${top} L${x1 + 1},${bottom} L${x0 - 1},${bottom} Z" fill="${b.base}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`;
    if (b.style === 'v') {
      for (let x = x0 + 9; x < x1 - 3; x += 9) out += `<line x1="${x}" y1="${top + 3}" x2="${x}" y2="${bottom - 2}" stroke="${b.stripe}" stroke-width="2.6" stroke-linecap="round"/>`;
    } else if (b.style === 'h') {
      for (let y = top + 9; y < bottom - 3; y += 10) out += `<line x1="${x0 + 2}" y1="${y}" x2="${x1 - 2}" y2="${y}" stroke="${b.stripe}" stroke-width="4"/>`;
    } else {
      out += `<line x1="${x0 + 2}" y1="${top + 6}" x2="${x1 - 2}" y2="${top + 6}" stroke="${b.stripe}" stroke-width="2"/>`;
    }
    return out;
  }

  function eyes(type) {
    const y = 97, l = 63, r = 97;
    const dot = (x, rad) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${INK}"/>`;
    const arc = (x) => `<path d="M${x - 5},${y + 1.5} Q${x},${y - 5} ${x + 5},${y + 1.5}" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`;
    switch (type) {
      case 'shine':
        return dot(l, 4.6) + dot(r, 4.6) + `<circle cx="${l + 1.6}" cy="${y - 1.6}" r="1.5" fill="#fff"/><circle cx="${r + 1.6}" cy="${y - 1.6}" r="1.5" fill="#fff"/>`;
      case 'happy': return arc(l) + arc(r);
      case 'sleepy':
        return `<path d="M${l - 5},${y} Q${l},${y + 3} ${l + 5},${y}" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/><path d="M${r - 5},${y} Q${r},${y + 3} ${r + 5},${y}" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`;
      case 'wink': return dot(l, 3.6) + arc(r);
      case 'shock':
        return [l, r].map(x => `<circle cx="${x}" cy="${y}" r="6.5" fill="#fff" stroke="${INK}" stroke-width="2.4"/><circle cx="${x}" cy="${y}" r="2" fill="${INK}"/>`).join('');
      case 'look': return `<circle cx="${l}" cy="${y + 2.5}" r="3.6" fill="${INK}"/><circle cx="${r}" cy="${y + 2.5}" r="3.6" fill="${INK}"/>`;
      default: return dot(l, 3.6) + dot(r, 3.6);
    }
  }

  function nose() {
    return `<ellipse cx="80" cy="108.2" rx="4.4" ry="3.7" fill="${INK}"/>`;
  }

  function mouth(type) {
    const w = `fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"`;
    const omega = `<path d="M64,111.5 Q66.5,120.5 72,120 Q77.5,119.5 80,110 Q82.5,119.5 88,120 Q93.5,120.5 96,111.5" ${w}/>`;
    switch (type) {
      case 'omega': return omega;
      case 'small':
        return `<path d="M70,113 Q72.5,119 76,118.5 Q79,118 80,110 Q81,118 84,118.5 Q87.5,119 90,113" ${w}/>`;
      case 'wavy':
        return `<path d="M80,110.5 L80,114" ${w}/><path d="M68,118 Q71,114.5 74,118 T80,118 T86,118 T92,118" ${w}/>`;
      case 'o':
        return `<path d="M80,111 L80,114" ${w}/><ellipse cx="80" cy="118.5" rx="3.8" ry="4.3" fill="#ff8fa6" stroke="${INK}" stroke-width="2.5"/>`;
      default: // tongue：プロフィール絵と同じ ω に舌
        return `<path d="M75,118.2 Q76.5,129.5 81,129.5 Q85.5,129.5 86.8,118" fill="#ff8fa6" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` + omega;
    }
  }

  function extra(type) {
    switch (type) {
      case 'glasses':
        return `<circle cx="63" cy="97" r="10" fill="none" stroke="${INK}" stroke-width="2.4"/><circle cx="97" cy="97" r="10" fill="none" stroke="${INK}" stroke-width="2.4"/><path d="M73,96 Q80,92 87,96" fill="none" stroke="${INK}" stroke-width="2.4"/>`;
      case 'bow':
        return `<g transform="translate(116,58) rotate(18)"><path d="M0,0 L-11,-7 L-11,7 Z M0,0 L11,-7 L11,7 Z" fill="#e2574c" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><circle r="3.2" fill="#e2574c" stroke="${INK}" stroke-width="2"/></g>`;
      case 'bandaid':
        return `<g transform="translate(106,80) rotate(-25)"><rect x="-8" y="-3.5" width="16" height="7" rx="3.5" fill="#f3c9a0" stroke="${INK}" stroke-width="1.8"/><rect x="-3" y="-3.5" width="6" height="7" fill="#e9b07e"/></g>`;
      default: return '';
    }
  }

  function blush(color, op) {
    const c = color || '#ff8fa6', o = op || 0.45;
    return `<ellipse cx="50" cy="111" rx="7.5" ry="4.2" fill="${c}" opacity="${o}"/><ellipse cx="110" cy="111" rx="7.5" ry="4.2" fill="${c}" opacity="${o}"/>`;
  }

  // 顔の部品だけ（体は belly で別に描く）
  // s.blush は true か色（'#e74c3c' など）
  function face(s) {
    const b = s.blush ? blush(typeof s.blush === 'string' ? s.blush : null, typeof s.blush === 'string' ? 0.5 : null) : '';
    return head(s) + b + eyes(s.eye) + nose() + mouth(s.mouth) + extra(s.extra);
  }

  function sparkle(x, y, r, color) {
    r = r || 7;
    return `<path d="M${x},${y - r} L${x + r * 0.25},${y - r * 0.25} L${x + r},${y} L${x + r * 0.25},${y + r * 0.25} L${x},${y + r} L${x - r * 0.25},${y + r * 0.25} L${x - r},${y} L${x - r * 0.25},${y - r * 0.25} Z" fill="${color || '#ffe066'}"/>`;
  }

  function sweat(x, y) {
    return `<path d="M${x},${y} q6,10 0,15 q-6,-5 0,-15 Z" fill="#7ec8ff" stroke="${INK}" stroke-width="1.6"/>`;
  }

  // 鼻毛検問官の難易度に合わせた鼻毛。鼻から口の上に垂れる。
  function noseHair(difficulty, rnd, boost) {
    rnd = rnd || Math.random;
    boost = boost || 1; // 小さく描くときは太く・長くする
    const r = (a, b) => a + rnd() * (b - a);
    let w, len, op, count;
    if (difficulty === 'obvious') { w = r(2.6, 3.2); len = r(17, 20); op = r(0.92, 1); count = rnd() < 0.5 ? 3 : 2; }
    else if (difficulty === 'subtle') { w = r(1.5, 1.9); len = r(14, 16); op = r(0.85, 0.95); count = rnd() < 0.5 ? 2 : 1; }
    else { w = r(1.0, 1.25); len = r(12.5, 14); op = r(0.65, 0.8); count = 1; }
    w *= boost; len = Math.min(len * Math.sqrt(boost), 20);
    const sides = count === 1 ? [rnd() < 0.5 ? 'L' : 'R'] : count === 2 ? ['L', 'R'] : ['L', 'R', rnd() < 0.5 ? 'L' : 'R'];
    return sides.map((side, i) => {
      const n = NOSTRIL[side];
      const deg = side === 'L' ? r(110, 122) : r(58, 70);
      const rad = deg * Math.PI / 180;
      const sx = n.x + (i === 2 ? (side === 'L' ? -1.2 : 1.2) : 0), sy = n.y;
      const ex = sx + Math.cos(rad) * len, ey = sy + Math.sin(rad) * len;
      const cxp = sx + Math.cos(rad) * len * 0.5 + r(-1.5, 1.5), cyp = sy + Math.sin(rad) * len * 0.5;
      return `<path d="M${sx.toFixed(1)},${sy.toFixed(1)} Q${cxp.toFixed(1)},${cyp.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}" fill="none" stroke="rgba(29,29,31,${op.toFixed(2)})" stroke-width="${w.toFixed(2)}" stroke-linecap="round"/>`;
    }).join('');
  }

  // 鼻毛検問官用：顔＋腹巻きの1枚絵
  function character(spec, hairSvg, size) {
    const h = size || 200;
    return `<svg width="${Math.round(h * 0.8)}" height="${h}" viewBox="0 0 160 200" xmlns="http://www.w3.org/2000/svg">`
      + belly(spec, 196) + face(spec) + (hairSvg || '') + '</svg>';
  }

  global.Rabbit = { makeSpec, face, belly, noseHair, character, sparkle, sweat, NOSE_TIP, NOSTRIL, INK, FURS, BELLY };
})(typeof window !== 'undefined' ? window : globalThis);
