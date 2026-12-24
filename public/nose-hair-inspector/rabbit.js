'use strict';
// 腹巻きうさぎ（みのむねっとのプロフィール絵がモチーフ）の顔を描く。
// 座標は鼻毛検問官と同じ考え方：幅160、頭の中心 x=80。鼻の下 y≈111 から鼻毛が出る。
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
  const MOUTHS = ['tongue', 'tongue', 'omega', 'smile', 'o'];
  const TUFTS = ['zig3', 'zig3', 'zig2', 'curl', 'none'];
  const EXTRAS = ['none', 'none', 'none', 'none', 'glasses', 'bow', 'bandaid'];

  const NOSE_TIP = { x: 80, y: 111 };
  const NOSTRIL = { L: { x: 77.5, y: 110.5 }, R: { x: 82.5, y: 110.5 } };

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
    const y = 93, l = 63, r = 97;
    const dot = (x, rad) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${INK}"/>`;
    const arc = (x) => `<path d="M${x - 5},${y + 1.5} Q${x},${y - 5} ${x + 5},${y + 1.5}" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`;
    switch (type) {
      case 'shine':
        return dot(l, 4.6) + dot(r, 4.6) + `<circle cx="${l + 1.6}" cy="${y - 1.6}" r="1.5" fill="#fff"/><circle cx="${r + 1.6}" cy="${y - 1.6}" r="1.5" fill="#fff"/>`;
      case 'happy': return arc(l) + arc(r);
      case 'sleepy':
        return `<path d="M${l - 5},${y} Q${l},${y + 3} ${l + 5},${y}" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/><path d="M${r - 5},${y} Q${r},${y + 3} ${r + 5},${y}" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`;
      case 'wink': return dot(l, 3.6) + arc(r);
      default: return dot(l, 3.6) + dot(r, 3.6);
    }
  }

  function nose() {
    return `<path d="M74.5,104.5 Q80,102.6 85.5,104.5 Q86.6,106.3 82.4,110.2 Q80,112.2 77.6,110.2 Q73.4,106.3 74.5,104.5 Z" fill="${INK}"/>`;
  }

  function mouth(type) {
    const y = 126;
    switch (type) {
      case 'omega':
        return `<path d="M67,${y - 1} Q73,${y + 8} 80,${y + 1} Q87,${y + 8} 93,${y - 1}" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;
      case 'smile':
        return `<path d="M69,${y} Q80,${y + 10} 91,${y}" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`;
      case 'o':
        return `<ellipse cx="80" cy="${y + 3}" rx="4" ry="4.6" fill="#ff8fa6" stroke="${INK}" stroke-width="2.6"/>`;
      default: // tongue：プロフィール絵と同じ ω に舌
        return `<path d="M75.5,${y + 4} Q80,${y + 15} 84.5,${y + 4}" fill="#ff8fa6" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M67,${y - 1} Q73,${y + 8} 80,${y + 1} Q87,${y + 8} 93,${y - 1}" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
  }

  function extra(type) {
    switch (type) {
      case 'glasses':
        return `<circle cx="63" cy="93" r="10" fill="none" stroke="${INK}" stroke-width="2.4"/><circle cx="97" cy="93" r="10" fill="none" stroke="${INK}" stroke-width="2.4"/><path d="M73,92 Q80,88 87,92" fill="none" stroke="${INK}" stroke-width="2.4"/>`;
      case 'bow':
        return `<g transform="translate(116,58) rotate(18)"><path d="M0,0 L-11,-7 L-11,7 Z M0,0 L11,-7 L11,7 Z" fill="#e2574c" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><circle r="3.2" fill="#e2574c" stroke="${INK}" stroke-width="2"/></g>`;
      case 'bandaid':
        return `<g transform="translate(106,80) rotate(-25)"><rect x="-8" y="-3.5" width="16" height="7" rx="3.5" fill="#f3c9a0" stroke="${INK}" stroke-width="1.8"/><rect x="-3" y="-3.5" width="6" height="7" fill="#e9b07e"/></g>`;
      default: return '';
    }
  }

  function blush() {
    return `<ellipse cx="51" cy="110" rx="7.5" ry="4.2" fill="#ff8fa6" opacity="0.45"/><ellipse cx="109" cy="110" rx="7.5" ry="4.2" fill="#ff8fa6" opacity="0.45"/>`;
  }

  // 顔の部品だけ（体は belly で別に描く）
  function face(s) {
    return head(s) + (s.blush ? blush() : '') + eyes(s.eye) + nose() + mouth(s.mouth) + extra(s.extra);
  }

  // 鼻毛検問官の難易度に合わせた鼻毛。鼻の下から口の上までのすき間に垂れる。
  function noseHair(difficulty, rnd, boost) {
    rnd = rnd || Math.random;
    boost = boost || 1; // 小さく描くときは太く・長くする
    const r = (a, b) => a + rnd() * (b - a);
    let w, len, op, count;
    if (difficulty === 'obvious') { w = r(2.2, 2.9); len = r(10, 13); op = r(0.9, 1); count = rnd() < 0.5 ? 3 : 2; }
    else if (difficulty === 'subtle') { w = r(1.3, 1.8); len = r(6.5, 9); op = r(0.75, 0.9); count = rnd() < 0.5 ? 2 : 1; }
    else { w = r(0.8, 1.1); len = r(4, 6); op = r(0.5, 0.7); count = 1; }
    w *= boost; len = Math.min(len * Math.sqrt(boost), 14);
    const sides = count === 1 ? [rnd() < 0.5 ? 'L' : 'R'] : count === 2 ? ['L', 'R'] : ['L', 'R', rnd() < 0.5 ? 'L' : 'R'];
    return sides.map((side, i) => {
      const n = NOSTRIL[side];
      const deg = side === 'L' ? r(100, 128) : r(52, 80);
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

  global.Rabbit = { makeSpec, face, belly, noseHair, character, NOSE_TIP, NOSTRIL, INK };
})(typeof window !== 'undefined' ? window : globalThis);
