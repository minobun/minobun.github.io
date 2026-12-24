'use strict';

// ===== 定数 =====
const TOTAL_PERSONS = 10;
const TIME_LIMIT = 3.0;  // 秒
const FEEDBACK_DURATION = 600;  // ミリ秒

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
// 顔は腹巻きうさぎ（rabbit.js）。毛色・腹巻き・目・口・小物が毎回変わる。
function generateCharacter(hasNoseHair, noseHairDifficulty) {
  const spec = Rabbit.makeSpec();
  const hair = hasNoseHair ? Rabbit.noseHair(noseHairDifficulty) : '';
  return Rabbit.character(spec, hair, 200);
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
