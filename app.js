// === STATE ===
let state = {
  xp: 0, streak: 0, lastStudyDate: null, level: 1,
  moduleProgress: {},
  wrongAnswers: [], totalAnswered: 0, totalCorrect: 0,
  categoryProgress: {}
};

let game = { mode: '', questions: [], currentIndex: 0, correct: 0, xpEarned: 0, answered: false, currentModuleId: null, fcKnow: new Set() };

const levels = [
  {min:0, title:"Cadet"}, {min:100, title:"Crew"}, {min:300, title:"Comp Crew"},
  {min:600, title:"Skipper"}, {min:1000, title:"Day Skipper"},
  {min:1500, title:"Coastal Skipper"}, {min:2500, title:"Yachtmaster"},
  {min:4000, title:"Yachtmaster Ocean"}
];

function init() {
  loadState(); checkStreak(); updateHeader(); renderModuleList();
}

function loadState() {
  try {
    const s = localStorage.getItem('ds_v2');
    if (s) { const p = JSON.parse(s); Object.assign(state, p); }
  } catch (e) {}
}

function saveState() {
  try { localStorage.setItem('ds_v2', JSON.stringify(state)); } catch (e) {}
}

function checkStreak() {
  const today = new Date().toDateString();
  if (state.lastStudyDate === today) return;
  const yesterday = new Date(Date.now() - 864e5).toDateString();
  if (state.lastStudyDate && state.lastStudyDate !== today && state.lastStudyDate !== yesterday) state.streak = 0;
  saveState();
}

function recordStudy() {
  const today = new Date().toDateString();
  if (state.lastStudyDate !== today) {
    state.streak = (state.lastStudyDate === new Date(Date.now() - 864e5).toDateString()) ? state.streak + 1 : 1;
    state.lastStudyDate = today;
  }
  saveState(); updateHeader();
}

function getLevel() {
  let lvl = levels[0], idx = 0;
  for (let i = 0; i < levels.length; i++) {
    if (state.xp >= levels[i].min) { lvl = levels[i]; idx = i; }
  }
  const next = idx < levels.length - 1 ? levels[idx + 1].min : lvl.min + 500;
  return {...lvl, level: idx + 1, progress: Math.min((state.xp - lvl.min) / (next - lvl.min) * 100, 100)};
}

function updateHeader() {
  const tx = document.getElementById('totalXp');
  if (tx) tx.textContent = state.xp;
  const sc = document.getElementById('streakCount');
  if (sc) sc.textContent = state.streak;
  const ln = document.getElementById('levelNum');
  if (ln) ln.textContent = getLevel().level;
  const hl = document.getElementById('homeLevel');
  if (hl) hl.textContent = getLevel().level;
  const ht = document.getElementById('homeLevelTitle');
  if (ht) ht.textContent = getLevel().title;
  const sb = document.getElementById('streakBanner');
  if (state.streak > 0 && sb) {
    sb.classList.remove('hidden');
    const bs = document.getElementById('bannerStreak');
    if (bs) bs.textContent = state.streak;
  }
}

// === MODULE LIST ===
function renderModuleList() {
  const container = document.getElementById('moduleList');
  let html = '';

  MODULES_DATA.forEach(function(mod, i) {
    var prog = state.moduleProgress[mod.id] || {};
    var quizBest = prog.quizBest || 0;
    var totalQ = mod.quiz.length;
    var pct = totalQ > 0 ? Math.round(quizBest / totalQ * 100) : 0;
    var passed = prog.quizPassed || false;
    var unlocked = i === 0 || ((state.moduleProgress[MODULES_DATA[i - 1].id] || {}).quizPassed || false);

    var cls = 'module-item' + (!unlocked ? ' locked' : '') + (passed ? ' completed' : '');
    var onclick = unlocked ? "openModule(" + mod.id + ")" : "";
    var checkIcon = passed ? '⭐' : (!unlocked ? '🔒' : '▶');

    var badgeHtml = '';
    if (quizBest > 0) {
      var badgeCls = pct >= 80 ? 'perfect' : (pct >= 50 ? 'good' : 'retry');
      badgeHtml = '<div class="quiz-score-badge ' + badgeCls + '">Best: ' + quizBest + '/' + totalQ + ' (' + pct + '%)</div>';
    }

    html += '<div class="' + cls + '" onclick="' + onclick + '">';
    html += '<div class="module-icon-big" style="background:' + mod.color + '22;border:2px solid ' + mod.color + '44">' + mod.icon + '</div>';
    html += '<div class="cat-info">';
    html += '<div class="cat-name">' + (passed ? '\u2705 ' : '') + mod.title + '</div>';
    html += '<div class="cat-desc">' + mod.subtitle + ' \u00B7 ' + mod.sections.length + ' lessons \u00B7 ' + totalQ + ' quiz questions</div>';
    html += '<div class="cat-progress-bar" style="margin-top:4px"><div class="cat-progress-fill" style="width:' + pct + '%;background:' + (passed ? 'var(--success)' : mod.color) + '"></div></div>';
    html += badgeHtml;
    html += '</div>';
    html += '<span class="module-check ' + (passed ? 'done' : (!unlocked ? 'lock-icon' : '')) + '">' + checkIcon + '</span>';
    html += '</div>';
  });

  container.innerHTML = html;
}

// === OPEN MODULE ===
function openModule(moduleId) {
  var mod = null;
  for (var i = 0; i < MODULES_DATA.length; i++) {
    if (MODULES_DATA[i].id === moduleId) { mod = MODULES_DATA[i]; break; }
  }
  if (!mod) return;

  game.currentModuleId = moduleId;

  var iconEl = document.getElementById('modIconBig');
  iconEl.textContent = mod.icon;
  iconEl.style.background = mod.color + '22';
  iconEl.style.border = '2px solid ' + mod.color + '44';
  document.getElementById('modTitleBig').textContent = mod.title;
  document.getElementById('modSubtitleBig').textContent = mod.subtitle;

  var container = document.getElementById('sectionsContainer');
  var prog = state.moduleProgress[moduleId] || { sectionsRead: [] };
  var sectionsRead = prog.sectionsRead || [];

  var html = '';
  for (var j = 0; j < mod.sections.length; j++) {
    var sec = mod.sections[j];
    var isRead = sectionsRead.indexOf(j) >= 0;
    var statusCls = isRead ? 'read' : '';
    html += '<div class="section-block">';
    html += '<div class="section-header" onclick="toggleSection(this, ' + moduleId + ', ' + j + ')">';
    html += '<span class="section-status ' + statusCls + '"></span>';
    html += '<span style="flex:1">' + sec.title + '</span>';
    html += '<span class="section-arrow">\u25B6</span>';
    html += '</div>';
    html += '<div class="section-body">';
    html += '<div class="section-content">' + formatContent(sec.content) + '</div>';
    html += '</div></div>';
  }
  container.innerHTML = html;

  // Auto-open sections that are unread
  for (var k = 0; k < mod.sections.length; k++) {
    if (sectionsRead.indexOf(k) < 0) {
      (function(idx) {
        setTimeout(function() {
          var headers = container.querySelectorAll('.section-header');
          if (headers[idx]) toggleSection(headers[idx], moduleId, idx);
        }, 100);
      })(k);
      break;
    }
  }

  showScreen('moduleScreen');
}

function toggleSection(headerEl, moduleId, sectionIdx) {
  var body = headerEl.nextElementSibling;
  var arrow = headerEl.querySelector('.section-arrow');
  var dot = headerEl.querySelector('.section-status');

  body.classList.toggle('open');
  arrow.classList.toggle('open');
  if (dot) dot.classList.add('read');

  if (body.classList.contains('open')) {
    if (!state.moduleProgress[moduleId]) state.moduleProgress[moduleId] = { sectionsRead: [] };
    if (!state.moduleProgress[moduleId].sectionsRead) state.moduleProgress[moduleId].sectionsRead = [];
    if (state.moduleProgress[moduleId].sectionsRead.indexOf(sectionIdx) < 0) {
      state.moduleProgress[moduleId].sectionsRead.push(sectionIdx);
      state.xp += 5;
      saveState();
    }
  }
}

function formatContent(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');
}

// === MODULE QUIZ ===
function startModuleQuiz() {
  var mod = null;
  for (var i = 0; i < MODULES_DATA.length; i++) {
    if (MODULES_DATA[i].id === game.currentModuleId) { mod = MODULES_DATA[i]; break; }
  }
  if (!mod) return;

  game = {
    mode: 'module-quiz',
    questions: shuffle(mod.quiz.slice()),
    currentIndex: 0, correct: 0, xpEarned: 0, answered: false,
    currentModuleId: game.currentModuleId, fcKnow: new Set()
  };

  document.getElementById('quizTotal').textContent = game.questions.length;
  showScreen('quizScreen');
  renderQuestion();
}

// === QUICK PRACTICE ===
function startRandomQuiz() {
  var qs = shuffle(QUIZ_POOL.slice()).slice(0, 15);
  game = { mode: 'quiz', questions: qs, currentIndex: 0, correct: 0, xpEarned: 0, answered: false, currentModuleId: null, fcKnow: new Set() };
  document.getElementById('quizTotal').textContent = qs.length;
  showScreen('quizScreen');
  renderQuestion();
}

function startFlashcards() {
  var qs = shuffle(QUIZ_POOL.slice()).slice(0, 20);
  game = { mode: 'flashcard', questions: qs, currentIndex: 0, correct: 0, xpEarned: 0, answered: false, currentModuleId: null, fcKnow: new Set() };
  document.getElementById('fcTotal').textContent = qs.length;
  showScreen('flashcardScreen');
  renderFlashcard();
}

function startTypeChallenge() {
  var qs = shuffle(QUIZ_POOL.slice()).slice(0, 10);
  game = { mode: 'challenge', questions: qs, currentIndex: 0, correct: 0, xpEarned: 0, answered: false, currentModuleId: null, fcKnow: new Set() };
  document.getElementById('typeTotal').textContent = qs.length;
  showScreen('typeScreen');
  renderTypeQuestion();
}

function startReview() {
  if (state.wrongAnswers.length === 0) { alert("No wrong answers yet!"); return; }
  var qs = shuffle(state.wrongAnswers.slice()).slice(0, 10);
  game = { mode: 'quiz', questions: qs, currentIndex: 0, correct: 0, xpEarned: 0, answered: false, currentModuleId: null, fcKnow: new Set() };
  document.getElementById('quizTotal').textContent = qs.length;
  showScreen('quizScreen');
  renderQuestion();
}

// === QUIZ LOGIC ===
function renderQuestion() {
  var q = game.questions[game.currentIndex];
  if (!q) return showResults();
  game.answered = false;

  document.getElementById('quizCurrent').textContent = game.currentIndex + 1;
  document.getElementById('quizProgress').style.width = (game.currentIndex / game.questions.length * 100) + '%';

  var cat = q.category || 'Module Quiz';
  document.getElementById('quizBadgeIcon').textContent = cat.substring(0, 2).toUpperCase();
  document.getElementById('quizBadgeText').textContent = cat;
  document.getElementById('questionText').textContent = q.question;

  var letters = ['A', 'B', 'C', 'D'];
  var h = '';
  for (var i = 0; i < q.options.length; i++) {
    h += '<button class="answer-btn" onclick="selectAnswer(' + i + ')" id="ans' + i + '">';
    h += '<span class="letter">' + letters[i] + '</span>';
    h += '<span>' + q.options[i] + '</span></button>';
  }
  document.getElementById('answersContainer').innerHTML = h;

  document.getElementById('explanationBox').classList.remove('show');
  document.getElementById('nextBtn').classList.remove('show');
}

function selectAnswer(idx) {
  if (game.answered) return;
  game.answered = true;
  var q = game.questions[game.currentIndex];
  var ok = idx === q.correct;

  document.getElementById('ans' + idx).classList.add(ok ? 'correct' : 'wrong');
  if (!ok) document.getElementById('ans' + q.correct).classList.add('correct');

  var btns = document.querySelectorAll('.answer-btn');
  for (var i = 0; i < btns.length; i++) btns[i].style.pointerEvents = 'none';

  var exp = document.getElementById('explanationBox');
  exp.className = 'explanation show ' + (ok ? 'correct-exp' : 'wrong-exp');
  document.getElementById('explanationTitle').textContent = ok ? '\u2705 Correct!' : '\u274C Incorrect';
  document.getElementById('explanationText').textContent = q.explanation;
  document.getElementById('nextBtn').classList.add('show');

  if (ok) {
    game.correct++;
    game.xpEarned += q.difficulty === 'hard' ? 20 : (q.difficulty === 'medium' ? 15 : 10);
    // Remove from wrong answers
    state.wrongAnswers = state.wrongAnswers.filter(function(w) { return w.question !== q.question; });
  } else {
    var already = false;
    for (var j = 0; j < state.wrongAnswers.length; j++) {
      if (state.wrongAnswers[j].question === q.question) { already = true; break; }
    }
    if (!already) state.wrongAnswers.push(q);
  }
  state.totalAnswered++;
  if (ok) state.totalCorrect++;
  saveState();
}

function nextQuestion() {
  game.currentIndex++;
  if (game.currentIndex >= game.questions.length) showResults();
  else renderQuestion();
}

// === RESULTS ===
function showResults() {
  var total = game.questions.length;
  var pct = Math.round(game.correct / total * 100);

  if (game.mode === 'module-quiz') {
    if (!state.moduleProgress[game.currentModuleId]) state.moduleProgress[game.currentModuleId] = {};
    state.moduleProgress[game.currentModuleId].quizBest = Math.max(
      state.moduleProgress[game.currentModuleId].quizBest || 0, game.correct
    );
    state.moduleProgress[game.currentModuleId].quizPassed = pct >= 60;
  }

  state.xp += game.xpEarned;
  recordStudy(); saveState();

  var emoji, title, sub;
  if (pct >= 90) { emoji = '\U0001f389'; title = 'Outstanding!'; sub = "Ready for the real exam!"; }
  else if (pct >= 70) { emoji = '\U0001f44f'; title = 'Great Job!'; sub = "Almost Day Skipper level!"; }
  else if (pct >= 50) { emoji = '\U0001f4aa'; title = 'Good Effort!'; sub = "Keep practising!"; }
  else { emoji = '\U0001f4da'; title = 'Keep Studying!'; sub = "Review the material and try again!"; }

  document.getElementById('resultEmoji').textContent = emoji;
  document.getElementById('resultTitle').textContent = title;
  document.getElementById('resultSubtitle').textContent = sub;
  document.getElementById('resCorrect').textContent = game.correct;
  document.getElementById('resWrong').textContent = total - game.correct;
  document.getElementById('resPercent').textContent = pct + '%';
  document.getElementById('resXp').textContent = game.xpEarned;

  if (game.mode === 'module-quiz') {
    var passed = state.moduleProgress[game.currentModuleId].quizPassed;
    document.getElementById('resultSubtitle').textContent = passed
      ? '\u2705 Module passed! Next module unlocked!'
      : 'Need 60% to pass (\u2265' + Math.ceil(total * 0.6) + ' correct). Try again!';
    document.getElementById('retryBtn').textContent = passed
      ? 'Back to Modules \U0001f4da'
      : 'Try Again \U0001f504';
  } else {
    document.getElementById('retryBtn').textContent = 'Try Again \U0001f504';
  }

  if (pct >= 70) launchConfetti();
  showScreen('resultsScreen');
}

function retryQuiz() {
  if (game.mode === 'module-quiz' && (state.moduleProgress[game.currentModuleId] || {}).quizPassed) {
    goHome(); return;
  }
  game.questions = shuffle(game.questions.slice());
  game.currentIndex = 0; game.correct = 0; game.xpEarned = 0;
  showScreen('quizScreen'); renderQuestion();
}

// === FLASHCARD ===
function renderFlashcard() {
  var q = game.questions[game.currentIndex];
  if (!q) { state.xp += game.xpEarned; recordStudy(); saveState(); updateHeader(); return showResults(); }

  document.getElementById('fcCurrent').textContent = game.currentIndex + 1;
  document.getElementById('fcProgress').style.width = (game.currentIndex / game.questions.length * 100) + '%';
  document.getElementById('fcQuestion').textContent = q.question;
  document.getElementById('fcAnswer').textContent = q.options[q.correct];
  document.getElementById('fcExplanation').textContent = q.explanation;
  document.getElementById('flashcard').classList.remove('flipped');
}

function flipCard() {
  document.getElementById('flashcard').classList.toggle('flipped');
}

function fcNext(knew) {
  if (knew) { game.fcKnow.add(game.currentIndex); game.correct++; game.xpEarned += 5; }
  game.currentIndex++;
  if (game.currentIndex >= game.questions.length) {
    state.xp += game.xpEarned; recordStudy(); saveState(); updateHeader(); return showResults();
  }
  renderFlashcard();
}

// === TYPE CHALLENGE ===
function renderTypeQuestion() {
  var q = game.questions[game.currentIndex];
  if (!q) return showResults();
  game.answered = false;

  document.getElementById('typeCurrent').textContent = game.currentIndex + 1;
  document.getElementById('typeProgress').style.width = (game.currentIndex / game.questions.length * 100) + '%';
  document.getElementById('typeQuestion').textContent = q.question;
  document.getElementById('typeInput').value = '';
  document.getElementById('typeInput').className = 'type-input';
  document.getElementById('typeInput').disabled = false;
  document.getElementById('typeExplanation').classList.remove('show');
  document.getElementById('typeNextBtn').classList.remove('show');
  document.getElementById('checkBtn').style.display = 'block';
  document.getElementById('checkBtn').disabled = false;
  document.getElementById('typeInput').focus();
}

function checkTypedAnswer() {
  if (game.answered) return;
  game.answered = true;
  var q = game.questions[game.currentIndex];
  var input = document.getElementById('typeInput').value.trim().toLowerCase();
  var correct = q.options[q.correct].toLowerCase();
  var ok = input.length > 2 && (correct.indexOf(input) >= 0 || input.indexOf(correct.substring(0, 6)) >= 0);

  document.getElementById('typeInput').classList.add(ok ? 'correct-input' : 'wrong-input');
  document.getElementById('typeInput').disabled = true;
  document.getElementById('checkBtn').style.display = 'none';

  var exp = document.getElementById('typeExplanation');
  exp.className = 'explanation show ' + (ok ? 'correct-exp' : 'wrong-exp');
  document.getElementById('typeExpTitle').textContent = ok ? '\u2705 Correct!' : '\u274C Answer: ' + q.options[q.correct];
  document.getElementById('typeExpText').textContent = q.explanation;
  document.getElementById('typeNextBtn').classList.add('show');

  if (ok) { game.correct++; game.xpEarned += 20; }
  else {
    var already = false;
    for (var j = 0; j < state.wrongAnswers.length; j++) {
      if (state.wrongAnswers[j].question === q.question) { already = true; break; }
    }
    if (!already) state.wrongAnswers.push(q);
  }
  state.totalAnswered++;
  if (ok) state.totalCorrect++;
  saveState();
}

function nextTypeQuestion() {
  game.currentIndex++;
  if (game.currentIndex >= game.questions.length) {
    state.xp += game.xpEarned; recordStudy(); saveState(); updateHeader(); showResults();
  } else renderTypeQuestion();
}

document.addEventListener('keydown', function(e) {
  if (e.key === 'Enter' && document.getElementById('typeScreen').classList.contains('active')) {
    var cb = document.getElementById('checkBtn');
    if (cb.style.display !== 'none' && !cb.disabled) checkTypedAnswer();
    else if (document.getElementById('typeNextBtn').classList.contains('show')) nextTypeQuestion();
  }
});

// === NAVIGATION ===
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(function(s) { s.classList.remove('active'); });
  document.querySelectorAll('.module-screen').forEach(function(s) { s.classList.remove('active'); });
  var el = document.getElementById(id);
  if (el) el.classList.add('active');
}

function goHome() {
  renderModuleList(); updateHeader(); showScreen('homeScreen');
}

// === UTILS ===
function shuffle(arr) {
  for (var i = arr.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
  }
  return arr;
}

function launchConfetti() {
  var colors = ['#ff6b6b', '#ffd700', '#4fc3f7', '#66bb6a', '#ce93d8', '#ff9800'];
  for (var i = 0; i < 40; i++) {
    var c = document.createElement('div');
    c.className = 'confetti-piece';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = colors[Math.floor(Math.random() * colors.length)];
    c.style.animationDuration = (2 + Math.random() * 2) + 's';
    c.style.animationDelay = Math.random() * 0.5 + 's';
    c.style.width = (6 + Math.random() * 8) + 'px';
    c.style.height = (6 + Math.random() * 8) + 'px';
    c.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    document.body.appendChild(c);
    setTimeout(function(el) { el.remove(); }, 4000, c);
  }
}

init();
