'use strict';

// ===== 定数 =====
const TOTAL_PERSONS = 10;
const TIME_LIMIT = 3.0;  // 秒
const FEEDBACK_DURATION = 600;  // ミリ秒

const SKIN_COLORS = ['#FDDBB4', '#F5C5A3', '#E8A87C', '#C68642', '#8D5524', '#FFCBA4'];

const EYE_TYPES = ['normal', 'narrow', 'sleepy', 'sharp'];
const EYEBROW_TYPES = ['normal', 'thick', 'arched'];
const HAIR_TYPES = ['short', 'long', 'bald', 'curly', 'pompadour'];
const MOUTH_TYPES = ['smile', 'neutral', 'frown'];

// ===== ゲーム状態 =====
let gameState = {
  screen: 'title',
  score: 0,
  personIndex: 0,
  persons: [],
  timerInterval: null,
  timeLeft: TIME_LIMIT,
  answered: false,
  breakdown: { correct: 0, wrong: 0, timeout: 0 },
  playerHasNoseHair: false,
};

// ===== ユーティリティ =====
function rand(min, max) {
  return Math.random() * (max - min) + min;
}

function randInt(min, max) {
  return Math.floor(rand(min, max + 1));
}

function pick(arr) {
  return arr[randInt(0, arr.length - 1)];
}

// ===== SVG キャラクター生成 =====
function generateCharacter(hasNoseHair, noseHairDifficulty) {
  const skinColor = pick(SKIN_COLORS);
  const eyeType = pick(EYE_TYPES);
  const eyebrowType = pick(EYEBROW_TYPES);
  const hairType = pick(HAIR_TYPES);
  const mouthType = pick(MOUTH_TYPES);
  const hasGlasses = Math.random() < 0.2;
  const hasBeard = Math.random() < 0.2;

  const W = 160, H = 180;
  const cx = 80, cy = 95;
  const faceW = 70, faceH = 80;

  let svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;

  // 髪型（顔の後ろ）
  svg += renderHair(hairType, cx, cy, faceW, faceH, skinColor);

  // 顔（楕円）
  svg += `<ellipse cx="${cx}" cy="${cy}" rx="${faceW}" ry="${faceH}" fill="${skinColor}" stroke="#00000022" stroke-width="1"/>`;

  // 眉
  svg += renderEyebrows(eyebrowType, cx, cy, faceW);

  // 目
  svg += renderEyes(eyeType, cx, cy, faceW, skinColor);

  // 鼻
  svg += renderNose(cx, cy);

  // 鼻毛
  if (hasNoseHair) {
    svg += renderNoseHair(cx, cy, noseHairDifficulty);
  }

  // 口
  svg += renderMouth(mouthType, cx, cy, faceH);

  // ヒゲ
  if (hasBeard) {
    svg += renderBeard(cx, cy, faceH);
  }

  // メガネ
  if (hasGlasses) {
    svg += renderGlasses(cx, cy, faceW);
  }

  svg += '</svg>';
  return svg;
}

function renderHair(type, cx, cy, fw, fh, skin) {
  const top = cy - fh;
  const hairColor = pick(['#2c1810', '#4a3728', '#8B6914', '#1a1a1a', '#c8a96e', '#6b4c11']);
  switch (type) {
    case 'bald':
      return `<ellipse cx="${cx}" cy="${top + 5}" rx="${fw - 5}" ry="18" fill="${skin}"/>`;
    case 'short':
      return `<ellipse cx="${cx}" cy="${top + 5}" rx="${fw}" ry="22" fill="${hairColor}"/>`;
    case 'long':
      return `<ellipse cx="${cx}" cy="${top + 5}" rx="${fw}" ry="22" fill="${hairColor}"/>
              <rect x="${cx - fw}" y="${top + 15}" width="15" height="${fh + 20}" rx="8" fill="${hairColor}"/>
              <rect x="${cx + fw - 15}" y="${top + 15}" width="15" height="${fh + 20}" rx="8" fill="${hairColor}"/>`;
    case 'curly': {
      let curls = `<ellipse cx="${cx}" cy="${top + 5}" rx="${fw}" ry="22" fill="${hairColor}"/>`;
      for (let i = 0; i < 5; i++) {
        const bx = cx - fw + 15 + i * 14;
        curls += `<circle cx="${bx}" cy="${top - 2}" r="9" fill="${hairColor}"/>`;
      }
      return curls;
    }
    case 'pompadour':
      return `<ellipse cx="${cx}" cy="${top + 5}" rx="${fw}" ry="22" fill="${hairColor}"/>
              <ellipse cx="${cx}" cy="${top - 14}" rx="${fw - 20}" ry="14" fill="${hairColor}"/>`;
    default:
      return `<ellipse cx="${cx}" cy="${top + 5}" rx="${fw}" ry="22" fill="${hairColor}"/>`;
  }
}

function renderEyes(type, cx, cy, fw, skinColor) {
  const eyeY = cy - 18;
  const lx = cx - 22, rx = cx + 22;
  const white = '#FFFFFF', iris = pick(['#5a3e28', '#2e5d9f', '#2d7a2d', '#1a1a1a']);
  switch (type) {
    case 'narrow':
      return `<ellipse cx="${lx}" cy="${eyeY}" rx="10" ry="4" fill="${white}" stroke="#33333344" stroke-width="1"/>
              <ellipse cx="${lx}" cy="${eyeY}" rx="5" ry="3" fill="${iris}"/>
              <ellipse cx="${rx}" cy="${eyeY}" rx="10" ry="4" fill="${white}" stroke="#33333344" stroke-width="1"/>
              <ellipse cx="${rx}" cy="${eyeY}" rx="5" ry="3" fill="${iris}"/>`;
    case 'sleepy':
      return `<ellipse cx="${lx}" cy="${eyeY}" rx="10" ry="7" fill="${white}" stroke="#33333344" stroke-width="1"/>
              <ellipse cx="${lx}" cy="${eyeY + 1}" rx="7" ry="5" fill="${iris}"/>
              <rect x="${lx - 11}" y="${eyeY - 7}" width="22" height="10" fill="${skinColor}" rx="2"/>
              <ellipse cx="${rx}" cy="${eyeY}" rx="10" ry="7" fill="${white}" stroke="#33333344" stroke-width="1"/>
              <ellipse cx="${rx}" cy="${eyeY + 1}" rx="7" ry="5" fill="${iris}"/>
              <rect x="${rx - 11}" y="${eyeY - 7}" width="22" height="10" fill="${skinColor}" rx="2"/>`;
    case 'sharp':
      return `<ellipse cx="${lx}" cy="${eyeY}" rx="10" ry="7" fill="${white}" stroke="#33333344" stroke-width="1"/>
              <ellipse cx="${lx}" cy="${eyeY}" rx="6" ry="6" fill="${iris}"/>
              <line x1="${lx - 12}" y1="${eyeY - 5}" x2="${lx + 12}" y2="${eyeY - 3}" stroke="#333" stroke-width="1.5"/>
              <ellipse cx="${rx}" cy="${eyeY}" rx="10" ry="7" fill="${white}" stroke="#33333344" stroke-width="1"/>
              <ellipse cx="${rx}" cy="${eyeY}" rx="6" ry="6" fill="${iris}"/>
              <line x1="${rx - 12}" y1="${eyeY - 3}" x2="${rx + 12}" y2="${eyeY - 5}" stroke="#333" stroke-width="1.5"/>`;
    default: // normal
      return `<ellipse cx="${lx}" cy="${eyeY}" rx="10" ry="7" fill="${white}" stroke="#33333344" stroke-width="1"/>
              <ellipse cx="${lx}" cy="${eyeY}" rx="6" ry="6" fill="${iris}"/>
              <circle cx="${lx + 2}" cy="${eyeY - 2}" r="2" fill="white"/>
              <ellipse cx="${rx}" cy="${eyeY}" rx="10" ry="7" fill="${white}" stroke="#33333344" stroke-width="1"/>
              <ellipse cx="${rx}" cy="${eyeY}" rx="6" ry="6" fill="${iris}"/>
              <circle cx="${rx + 2}" cy="${eyeY - 2}" r="2" fill="white"/>`;
  }
}

function renderEyebrows(type, cx, cy, fw) {
  const browY = cy - 30;
  const lx = cx - 22, rx = cx + 22;
  switch (type) {
    case 'thick':
      return `<rect x="${lx - 12}" y="${browY - 3}" width="24" height="6" rx="3" fill="#2c1810"/>
              <rect x="${rx - 12}" y="${browY - 3}" width="24" height="6" rx="3" fill="#2c1810"/>`;
    case 'arched':
      return `<path d="M${lx - 12},${browY + 2} Q${lx},${browY - 8} ${lx + 12},${browY + 2}" fill="none" stroke="#2c1810" stroke-width="3.5" stroke-linecap="round"/>
              <path d="M${rx - 12},${browY + 2} Q${rx},${browY - 8} ${rx + 12},${browY + 2}" fill="none" stroke="#2c1810" stroke-width="3.5" stroke-linecap="round"/>`;
    default: // normal
      return `<path d="M${lx - 12},${browY} Q${lx},${browY - 4} ${lx + 12},${browY}" fill="none" stroke="#2c1810" stroke-width="3" stroke-linecap="round"/>
              <path d="M${rx - 12},${browY} Q${rx},${browY - 4} ${rx + 12},${browY}" fill="none" stroke="#2c1810" stroke-width="3" stroke-linecap="round"/>`;
  }
}

function renderNose(cx, cy) {
  const ny = cy + 8;
  return `<path d="M${cx - 10},${ny - 10} Q${cx - 14},${ny + 4} ${cx - 10},${ny + 8} Q${cx},${ny + 14} ${cx + 10},${ny + 8} Q${cx + 14},${ny + 4} ${cx + 10},${ny - 10}" fill="none" stroke="#00000033" stroke-width="1.5" stroke-linecap="round"/>
          <ellipse cx="${cx - 10}" cy="${ny + 8}" rx="6" ry="5" fill="#00000015"/>
          <ellipse cx="${cx + 10}" cy="${ny + 8}" rx="6" ry="5" fill="#00000015"/>`;
}

function renderNoseHair(cx, cy, difficulty) {
  const ny = cy + 8;
  const lNostril = { x: cx - 10, y: ny + 8 };
  const rNostril = { x: cx + 10, y: ny + 8 };

  let strokeWidth, length, opacity;

  switch (difficulty) {
    case 'obvious':
      strokeWidth = rand(1.8, 2.5);
      length = rand(12, 18);
      opacity = rand(0.85, 1.0);
      break;
    case 'subtle':
      strokeWidth = rand(1.0, 1.6);
      length = rand(7, 12);
      opacity = rand(0.6, 0.85);
      break;
    case 'verySubtle':
      strokeWidth = rand(0.6, 1.0);
      length = rand(4, 8);
      opacity = rand(0.35, 0.6);
      break;
    default:
      strokeWidth = 1.5;
      length = 10;
      opacity = 0.8;
  }

  const hairColor = `rgba(30,15,5,${opacity})`;
  const count = difficulty === 'obvious' ? randInt(2, 3) : randInt(1, 2);
  let result = '';

  // 左鼻孔の鼻毛
  for (let i = 0; i < (count >= 2 ? 2 : 1); i++) {
    const angle = rand(200, 260);
    const rad = angle * Math.PI / 180;
    const ctrl1x = lNostril.x + Math.cos(rad) * length * 0.4 + rand(-3, 3);
    const ctrl1y = lNostril.y + Math.sin(rad) * length * 0.4 + rand(-2, 2);
    const endX = lNostril.x + Math.cos(rad) * length + rand(-2, 2);
    const endY = lNostril.y + Math.sin(rad) * length + rand(-1, 1);
    result += `<path d="M${lNostril.x},${lNostril.y} Q${ctrl1x},${ctrl1y} ${endX},${endY}" fill="none" stroke="${hairColor}" stroke-width="${strokeWidth.toFixed(1)}" stroke-linecap="round"/>`;
  }

  // 右鼻孔（1本追加の可能性）
  if (count >= 2 || Math.random() < 0.5) {
    const angle = rand(280, 340);
    const rad = angle * Math.PI / 180;
    const ctrl1x = rNostril.x + Math.cos(rad) * length * 0.4 + rand(-3, 3);
    const ctrl1y = rNostril.y + Math.sin(rad) * length * 0.4 + rand(-2, 2);
    const endX = rNostril.x + Math.cos(rad) * length + rand(-2, 2);
    const endY = rNostril.y + Math.sin(rad) * length + rand(-1, 1);
    result += `<path d="M${rNostril.x},${rNostril.y} Q${ctrl1x},${ctrl1y} ${endX},${endY}" fill="none" stroke="${hairColor}" stroke-width="${strokeWidth.toFixed(1)}" stroke-linecap="round"/>`;
  }

  return result;
}

function renderMouth(type, cx, cy, fh) {
  const my = cy + fh * 0.45;
  switch (type) {
    case 'frown':
      return `<path d="M${cx - 18},${my - 4} Q${cx},${my + 6} ${cx + 18},${my - 4}" fill="none" stroke="#555" stroke-width="2.5" stroke-linecap="round"/>`;
    case 'neutral':
      return `<line x1="${cx - 15}" y1="${my}" x2="${cx + 15}" y2="${my}" stroke="#555" stroke-width="2.5" stroke-linecap="round"/>`;
    default: // smile
      return `<path d="M${cx - 18},${my - 4} Q${cx},${my + 12} ${cx + 18},${my - 4}" fill="none" stroke="#555" stroke-width="2.5" stroke-linecap="round"/>`;
  }
}

function renderBeard(cx, cy, fh) {
  const by = cy + fh * 0.25;
  return `<ellipse cx="${cx}" cy="${by + 15}" rx="30" ry="22" fill="#2c181088"/>
          <rect x="${cx - 12}" y="${by - 8}" width="24" height="12" rx="4" fill="#2c181088"/>`;
}

function renderGlasses(cx, cy, fw) {
  const gy = cy - 18;
  const lx = cx - 22, rx = cx + 22;
  const color = pick(['#333', '#884400', '#1a3a6b', '#222']);
  return `<circle cx="${lx}" cy="${gy}" r="13" fill="none" stroke="${color}" stroke-width="2.5"/>
          <circle cx="${rx}" cy="${gy}" r="13" fill="none" stroke="${color}" stroke-width="2.5"/>
          <line x1="${lx + 13}" y1="${gy}" x2="${rx - 13}" y2="${gy}" stroke="${color}" stroke-width="2"/>
          <line x1="${lx - 13}" y1="${gy - 2}" x2="${lx - fw + 12}" y2="${gy - 6}" stroke="${color}" stroke-width="2"/>
          <line x1="${rx + 13}" y1="${gy - 2}" x2="${rx + fw - 12}" y2="${gy - 6}" stroke="${color}" stroke-width="2"/>`;
}

// ===== ゲームデータ生成 =====
function generatePersons() {
  const persons = [];
  for (let i = 0; i < TOTAL_PERSONS; i++) {
    const hasNoseHair = Math.random() < 0.5;
    let difficulty = 'obvious';
    if (hasNoseHair) {
      const r = Math.random();
      if (r < 0.5) difficulty = 'obvious';
      else if (r < 0.8) difficulty = 'subtle';
      else difficulty = 'verySubtle';
    }
    persons.push({ hasNoseHair, difficulty });
  }
  return persons;
}

// ===== 画面切り替え =====
function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(`screen-${name}`);
  if (target) target.classList.add('active');
}

// ===== タイマー =====
function startTimer() {
  gameState.timeLeft = TIME_LIMIT;
  gameState.answered = false;
  updateTimerUI();

  const startTime = Date.now();
  gameState.timerInterval = setInterval(() => {
    const elapsed = (Date.now() - startTime) / 1000;
    gameState.timeLeft = Math.max(0, TIME_LIMIT - elapsed);
    updateTimerUI();

    if (gameState.timeLeft <= 0) {
      clearInterval(gameState.timerInterval);
      if (!gameState.answered) {
        handleTimeout();
      }
    }
  }, 50);
}

function stopTimer() {
  if (gameState.timerInterval) {
    clearInterval(gameState.timerInterval);
    gameState.timerInterval = null;
  }
}

function updateTimerUI() {
  const ratio = gameState.timeLeft / TIME_LIMIT;
  const bar = document.getElementById('timer-bar');
  const timeDisplay = document.getElementById('time-display');

  bar.style.width = `${ratio * 100}%`;
  timeDisplay.textContent = gameState.timeLeft.toFixed(1);

  // 残り1秒以下で警告
  if (gameState.timeLeft <= 1.0) {
    bar.classList.add('warning');
    timeDisplay.style.color = '#e74c3c';
  } else {
    bar.classList.remove('warning');
    timeDisplay.style.color = '';
  }
}

// ===== ゲームロジック =====
function startGame() {
  gameState.score = 0;
  gameState.personIndex = 0;
  gameState.persons = generatePersons();
  gameState.breakdown = { correct: 0, wrong: 0, timeout: 0 };
  showNextPerson();
}

function showNextPerson() {
  if (gameState.personIndex >= TOTAL_PERSONS) {
    showTwist();
    return;
  }

  const person = gameState.persons[gameState.personIndex];
  const svgHTML = generateCharacter(person.hasNoseHair, person.difficulty);
  document.getElementById('character-display').innerHTML = svgHTML;
  document.getElementById('person-display').textContent = `${gameState.personIndex + 1}/${TOTAL_PERSONS}`;
  document.getElementById('score-display').textContent = gameState.score;

  // ボタンを有効化
  document.getElementById('btn-pass').disabled = false;
  document.getElementById('btn-reject').disabled = false;

  showScreen('playing');
  startTimer();
}

function handleAnswer(playerAction) {
  if (gameState.answered) return;
  gameState.answered = true;
  stopTimer();

  // ボタン無効化
  document.getElementById('btn-pass').disabled = true;
  document.getElementById('btn-reject').disabled = true;

  const person = gameState.persons[gameState.personIndex];
  const hasNoseHair = person.hasNoseHair;

  let points = 0;
  let feedbackType = 'correct';
  let icon = '';
  let message = '';

  if (playerAction === 'pass' && !hasNoseHair) {
    // 鼻毛なし → 通過 ✅
    points = +10;
    feedbackType = 'correct';
    icon = '✅';
    message = '清潔！通過！';
    gameState.breakdown.correct++;
  } else if (playerAction === 'reject' && hasNoseHair) {
    // 鼻毛あり → 拒否 ✅
    points = +10;
    feedbackType = 'correct';
    icon = '❌';
    message = '鼻毛発見！拒否！';
    gameState.breakdown.correct++;
  } else if (playerAction === 'pass' && hasNoseHair) {
    // 鼻毛あり → 通過 ❌ 清潔感違反
    points = -10;
    feedbackType = 'wrong';
    icon = '😱';
    message = '鼻毛を見逃した！';
    gameState.breakdown.wrong++;
  } else if (playerAction === 'reject' && !hasNoseHair) {
    // 鼻毛なし → 拒否 ❌ 誤検問
    points = -5;
    feedbackType = 'wrong';
    icon = '😅';
    message = '誤検問！';
    gameState.breakdown.wrong++;
  }

  gameState.score += points;
  gameState.personIndex++;

  showFeedback(feedbackType, icon, message, points);
}

function handleTimeout() {
  gameState.answered = true;
  stopTimer();

  document.getElementById('btn-pass').disabled = true;
  document.getElementById('btn-reject').disabled = true;

  const points = -5;
  gameState.score += points;
  gameState.personIndex++;
  gameState.breakdown.timeout++;

  showFeedback('timeout', '⏰', '時間切れ！', points);
}

function showFeedback(type, icon, message, points) {
  const screen = document.getElementById('screen-feedback');
  screen.className = 'screen active ' + type;

  document.getElementById('feedback-icon').textContent = icon;
  document.getElementById('feedback-message').textContent = message;

  const pointsEl = document.getElementById('feedback-points');
  pointsEl.textContent = points > 0 ? `+${points}点` : `${points}点`;
  pointsEl.className = 'feedback-points ' + (points > 0 ? 'positive' : 'negative');

  setTimeout(() => {
    screen.className = 'screen';
    document.getElementById('score-display').textContent = gameState.score;
    showNextPerson();
  }, FEEDBACK_DURATION);
}

// ===== オチ演出 =====
function showTwist() {
  showScreen('twist');

  const playerHasNoseHair = Math.random() < 0.5;
  gameState.playerHasNoseHair = playerHasNoseHair;

  // テキストを順番に表示
  const t1 = document.getElementById('twist-text-1');
  const t2 = document.getElementById('twist-text-2');
  const t3 = document.getElementById('twist-text-3');
  const faceEl = document.getElementById('player-face-display');
  const resultEl = document.getElementById('twist-result');
  const btnNext = document.getElementById('btn-twist-next');

  t1.classList.remove('visible');
  t2.classList.remove('visible');
  t3.classList.remove('visible');
  faceEl.innerHTML = '';
  resultEl.classList.add('hidden');
  btnNext.classList.add('hidden');

  setTimeout(() => t1.classList.add('visible'), 300);
  setTimeout(() => t2.classList.add('visible'), 1000);
  setTimeout(() => t3.classList.add('visible'), 1800);

  // プレイヤーの顔を表示
  setTimeout(() => {
    const svgHTML = generateCharacter(playerHasNoseHair, 'obvious');
    faceEl.innerHTML = svgHTML;
  }, 2600);

  // 結果表示
  setTimeout(() => {
    resultEl.classList.remove('hidden');
    if (playerHasNoseHair) {
      resultEl.className = 'twist-result has-nose-hair';
      resultEl.textContent = '🚨 鼻毛あり！あなたも要ケア！';
      gameState.score -= 5; // ペナルティ
    } else {
      resultEl.className = 'twist-result no-nose-hair';
      resultEl.textContent = '✨ 清潔！さすが検問官！';
      gameState.score += 5; // ボーナス
    }
    btnNext.classList.remove('hidden');
  }, 3600);
}

// ===== スコア画面 =====
function showScore() {
  showScreen('score');

  const maxScore = (TOTAL_PERSONS + 1) * 10; // 10人 + オチ1人
  const rawScore = gameState.score;
  const normalizedScore = Math.max(0, Math.min(100, Math.round((rawScore / maxScore) * 100)));

  // ランク
  let rank, rankClass, comment;
  if (normalizedScore >= 90) {
    rank = 'S'; rankClass = 'rank-S';
    comment = '清潔感マスター！あなたこそが真の検問官！';
  } else if (normalizedScore >= 70) {
    rank = 'A'; rankClass = 'rank-A';
    comment = '優秀な検問官！鼻毛には厳しく！';
  } else if (normalizedScore >= 50) {
    rank = 'B'; rankClass = 'rank-B';
    comment = 'まあまあ。もう少し注意深く観察を！';
  } else if (normalizedScore >= 30) {
    rank = 'C'; rankClass = 'rank-C';
    comment = '要トレーニング。鼻毛を見逃すな！';
  } else {
    rank = 'D'; rankClass = 'rank-D';
    comment = '要ケア…あなた自身の鼻毛も確認して！';
  }

  const rankEl = document.getElementById('rank-display');
  rankEl.textContent = rank;
  rankEl.className = `rank-display ${rankClass}`;

  document.getElementById('final-score-display').textContent = `${rawScore}点 (${normalizedScore}/100)`;
  document.getElementById('score-comment').textContent = comment;

  // 内訳
  const bd = gameState.breakdown;
  document.getElementById('score-breakdown').innerHTML = `
    <div>✅ 正解: ${bd.correct}回 (+${bd.correct * 10}点)</div>
    <div>❌ 不正解: ${bd.wrong}回 (${bd.wrong > 0 ? '-' : ''}${bd.wrong > 0 ? (bd.wrong * 7.5).toFixed(0) : 0}点 ※平均)</div>
    <div>⏰ 時間切れ: ${bd.timeout}回 (${bd.timeout > 0 ? '-' : ''}${bd.timeout * 5}点)</div>
    <div>🎭 あなた自身: ${gameState.playerHasNoseHair ? '-5点' : '+5点'}</div>
  `;

  // Twitterシェアボタン
  const tweetText = encodeURIComponent(`鼻毛検問官で${rawScore}点(ランク${rank})でした！あなたも鼻毛をチェックせよ！ #鼻毛検問官`);
  document.getElementById('btn-tweet').onclick = () => {
    window.open(`https://twitter.com/intent/tweet?text=${tweetText}`, '_blank');
  };
}

// ===== イベント設定 =====
function setupEvents() {
  document.getElementById('btn-start').addEventListener('click', () => {
    startGame();
  });

  document.getElementById('btn-pass').addEventListener('click', () => {
    handleAnswer('pass');
  });

  document.getElementById('btn-reject').addEventListener('click', () => {
    handleAnswer('reject');
  });

  document.getElementById('btn-twist-next').addEventListener('click', () => {
    showScore();
  });

  document.getElementById('btn-retry').addEventListener('click', () => {
    startGame();
  });
}

// ===== 初期化 =====
function init() {
  setupEvents();

  // タイトル画面のデモキャラクター
  const demoEl = document.getElementById('title-face');
  if (demoEl) {
    demoEl.innerHTML = generateCharacter(true, 'obvious');
  }

  showScreen('title');
}

// DOM読み込み後に実行
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
