/* ============================================================
   RYA DAY SKIPPER ACADEMY — Web App Logic
   Firebase Auth + Firestore for progress tracking
   ============================================================ */

// ── FIREBASE CONFIG ──
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

let app, auth, db;
let currentUser = null;

function initFirebase() {
  if (firebase.apps.length === 0) {
    app = firebase.initializeApp(firebaseConfig);
  }
  auth = firebase.auth();
  db = firebase.firestore();

  auth.onAuthStateChanged(user => {
    currentUser = user;
    updateNav();
    if (user) loadUserProgress(user.uid);
  });
}

function updateNav() {
  const authDiv = document.getElementById('navAuth');
  const userDiv = document.getElementById('navUser');
  if (currentUser) {
    authDiv.style.display = 'none';
    userDiv.style.display = 'flex';
    document.getElementById('navEmail').textContent = currentUser.email;
  } else {
    authDiv.style.display = 'flex';
    userDiv.style.display = 'none';
  }
}

function showModal(mode) {
  const m = document.getElementById('authModal');
  m.classList.add('show');
  if (mode === 'login') {
    document.getElementById('authTitle').textContent = 'Sign In';
    document.getElementById('authSub').textContent = 'Welcome back! Access your progress.';
    document.getElementById('authBtn').textContent = 'Sign In';
    document.getElementById('authToggle').innerHTML = 'Don\'t have an account? <a onclick="showModal(\'register\')">Sign Up</a>';
    window._authMode = 'login';
  } else {
    document.getElementById('authTitle').textContent = 'Sign Up Free';
    document.getElementById('authSub').textContent = 'Create an account to track your learning.';
    document.getElementById('authBtn').textContent = 'Sign Up';
    document.getElementById('authToggle').innerHTML = 'Already have an account? <a onclick="showModal(\'login\')">Sign In</a>';
    window._authMode = 'register';
  }
}

document.addEventListener('click', e => {
  if (e.target.id === 'authModal') { e.target.classList.remove('show'); }
});

async function doAuth() {
  const email = document.getElementById('authEmail').value.trim();
  const pass = document.getElementById('authPass').value;
  if (!email || !pass) return alert('Please fill in all fields.');

  document.getElementById('authBtn').textContent = 'Loading...';
  document.getElementById('authBtn').disabled = true;

  try {
    if (window._authMode === 'register') {
      await auth.createUserWithEmailAndPassword(email, pass);
    } else {
      await auth.signInWithEmailAndPassword(email, pass);
    }
    document.getElementById('authModal').classList.remove('show');
  } catch (err) {
    alert(err.message);
  }
  document.getElementById('authBtn').textContent = window._authMode === 'login' ? 'Sign In' : 'Sign Up';
  document.getElementById('authBtn').disabled = false;
}

function doLogout() { auth.signOut(); }

// ── LOCAL PROGRESS ──
let state = {
  moduleProgress: {},  // {moduleId: {sectionsRead:[], quizBest:0, quizPassed:false, quizAttempts:0}}
  wrongAnswers: [],
  totalAnswered: 0, totalCorrect: 0,
  quizHistory: []  // [{date, module, score, total, xp}]
};

function loadLocalState() {
  try {
    const s = localStorage.getItem('dsa_state');
    if (s) state = { ...state, ...JSON.parse(s) };
  } catch (e) {}
}

function saveLocalState() {
  try { localStorage.setItem('dsa_state', JSON.stringify(state)); } catch (e) {}
}

// ── FIRESTORE INTEGRATION ──
async function loadUserProgress(uid) {
  try {
    const doc = await db.collection('users').doc(uid).get();
    if (doc.exists) {
      const data = doc.data();
      state = { ...state, ...data };
      renderProgress();
    } else {
      await db.collection('users').doc(uid).set({
        ...state,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        email: currentUser.email
      });
    }
  } catch (e) {
    console.warn('Firestore load failed, using local:', e.message);
  }
}

async function syncProgress() {
  if (!currentUser) return;
  try {
    await db.collection('users').doc(currentUser.uid).set({
      ...state,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      email: currentUser.email
    }, { merge: true });
  } catch (e) { console.warn('Firestore sync failed:', e.message); }
}

async function recordQuizResult(moduleId, score, total, xp) {
  if (!currentUser) {
    state.quizHistory.push({ date: new Date().toISOString(), module: moduleId, score, total, xp });
    saveLocalState();
    return;
  }
  try {
    const batch = db.batch();
    const userRef = db.collection('users').doc(currentUser.uid);
    batch.update(userRef, {
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      quizHistory: firebase.firestore.FieldValue.arrayUnion({
        date: new Date().toISOString(), module: moduleId, score, total, xp
      })
    });
    // Also record analytics per question
    await batch.commit();
  } catch (e) { console.warn('Firestore analytics failed:', e.message); }
  state.quizHistory.push({ date: new Date().toISOString(), module: moduleId, score, total, xp });
  saveLocalState();
}

async function recordWrongAnswer(moduleId, questionText, category, difficulty) {
  if (!currentUser) { saveLocalState(); return; }
  try {
    await db.collection('analytics').add({
      uid: currentUser.uid,
      moduleId, category, difficulty,
      question: questionText,
      correct: false,
      timestamp: firebase.firestore.FieldValue.serverTimestamp()
    });
  } catch (e) { console.warn('Analytics failed:', e.message); }
}

async function recordCorrectAnswer(moduleId, category, difficulty) {
  if (!currentUser) return;
  try {
    await db.collection('analytics').add({
      uid: currentUser.uid, moduleId, category, difficulty,
      correct: true,
      timestamp: firebase.firestore.FieldValue.serverTimestamp()
    });
  } catch (e) {}
}

// ── NAVIGATION ──
function showSection(id) {
  document.querySelectorAll('section').forEach(s => s.classList.remove('active'));
  const sec = document.getElementById('sec-' + id);
  if (sec) sec.classList.add('active');
  
  // Update nav active
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
  
  if (id === 'progress') renderProgress();
  if (id === 'podcasts') renderPodcasts();
  if (id === 'modules') renderModuleList();
  if (id === 'quizzes') {
    document.getElementById('quizMain').style.display = 'block';
    document.getElementById('quizArea').style.display = 'none';
    document.getElementById('quizResults').style.display = 'none';
  }
}

// ── MODULES RENDERING ──
function renderModuleList() {
  const c = document.getElementById('moduleList');
  let html = '';
  MODULES_DATA.forEach((mod, i) => {
    const prog = state.moduleProgress[mod.id] || {};
    const best = prog.quizBest || 0;
    const totalQ = mod.quiz.length;
    const pct = totalQ > 0 ? Math.round(best / totalQ * 100) : 0;
    const passed = prog.quizPassed || false;
    const unlocked = i === 0 || ((state.moduleProgress[MODULES_DATA[i - 1].id] || {}).quizPassed || false);

    let badge = '';
    if (passed) badge = '<span class="module-badge" style="background:rgba(76,175,80,.15);color:var(--success)">✅ Passed</span>';
    else if (best > 0) badge = `<span class="module-badge" style="background:rgba(255,152,0,.15);color:var(--warning)">${best}/${totalQ} (${pct}%)</span>`;
    else if (!unlocked) badge = '<span class="module-badge" style="background:var(--surface3);color:var(--text-dim)">🔒 Locked</span>';

    html += `<div class="card" style="cursor:${unlocked ? 'pointer' : 'default'};opacity:${unlocked ? 1 : 0.5}" onclick="${unlocked ? `showModuleDetail(${mod.id})` : ''}">
      <div style="display:flex;align-items:center;gap:14px">
        <div class="module-num" style="background:${mod.color}22;color:${mod.color};border:1px solid ${mod.color}44">${mod.icon}</div>
        <div style="flex:1">
          <h4>${mod.title}</h4>
          <span>${mod.subtitle} · ${mod.sections.length} lessons · ${totalQ} quiz questions</span>
          <div class="progress-bar"><div class="progress-fill${passed ? ' green' : ' cyan'}" style="width:${pct}%"></div></div>
        </div>
        ${badge}
      </div>
    </div>`;
  });
  c.innerHTML = html;
}

function showModuleDetail(moduleId) {
  const mod = MODULES_DATA.find(m => m.id === moduleId);
  if (!mod) return;
  window._currentModuleId = moduleId;

  document.getElementById('mdTitle').innerHTML = `<h2>${mod.title}</h2><p style="color:var(--text-dim)">${mod.subtitle}</p>`;

  const prog = state.moduleProgress[moduleId] || { sectionsRead: [] };
  const sr = prog.sectionsRead || [];

  let html = '';
  mod.sections.forEach((sec, i) => {
    const isRead = sr.indexOf(i) >= 0;
    html += `<div class="card mb-16">
      <div style="display:flex;align-items:center;gap:8px;cursor:pointer" onclick="toggleSection(this, ${moduleId}, ${i})">
        <span style="width:10px;height:10px;border-radius:50%;background:${isRead ? 'var(--primary)' : 'var(--surface3)'}"></span>
        <h3 style="flex:1;margin:0">${sec.title}</h3>
        <span style="font-size:16px;color:var(--text-dim)">▸</span>
      </div>
      <div style="display:none;margin-top:12px;font-size:14px;line-height:1.7;color:var(--text)" class="sec-body">
        ${sec.content.replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong style="color:var(--primary)">$1</strong>').replace(/\*(.*?)\*/g, '<em style="color:var(--purple);font-style:normal">$1</em>')}
      </div>
    </div>`;
  });
  document.getElementById('mdContent').innerHTML = html;

  // Auto-open first unread
  setTimeout(() => {
    const headers = document.querySelectorAll('#mdContent .sec-body');
    for (let k = 0; k < headers.length; k++) {
      if (sr.indexOf(k) < 0) {
        headers[k].style.display = 'block';
        headers[k].previousElementSibling.querySelector('span:last-child').textContent = '▾';
        break;
      }
    }
  }, 100);

  showSection('module-detail');
}

function toggleSection(header, moduleId, sectionIdx) {
  const body = header.nextElementSibling;
  const arrow = header.querySelector('span:last-child');
  body.style.display = body.style.display === 'none' ? 'block' : 'none';
  arrow.textContent = body.style.display === 'block' ? '▾' : '▸';

  if (body.style.display === 'block') {
    if (!state.moduleProgress[moduleId]) state.moduleProgress[moduleId] = { sectionsRead: [] };
    if (state.moduleProgress[moduleId].sectionsRead.indexOf(sectionIdx) < 0) {
      state.moduleProgress[moduleId].sectionsRead.push(sectionIdx);
      saveLocalState();
      syncProgress();
    }
  }
}

// ── MODULE QUIZ ──
let quiz = { mode: 'module', questions: [], idx: 0, correct: 0, xp: 0, answered: false, moduleId: null };

function startModuleQuiz() {
  const mod = MODULES_DATA.find(m => m.id === window._currentModuleId);
  if (!mod) return;
  quiz = { mode: 'module', questions: shuffleList(mod.quiz.slice()), idx: 0, correct: 0, xp: 0, answered: false, moduleId: mod.id };
  showQuizArea();
  renderQuizQuestion();
}

function startModuleQuizFromResults() {
  if (!window._currentModuleId) return;
  startModuleQuiz();
}

function showQuizArea() {
  document.getElementById('quizMain').style.display = 'none';
  document.getElementById('quizArea').style.display = 'block';
  document.getElementById('quizResults').style.display = 'none';
}

function renderQuizQuestion() {
  if (quiz.idx >= quiz.questions.length) return showQuizResults();
  quiz.answered = false;

  const q = quiz.questions[quiz.idx];
  document.getElementById('quizCount').textContent = (quiz.idx + 1) + '/' + quiz.questions.length;
  document.getElementById('quizProgFill').style.width = (quiz.idx / quiz.questions.length * 100) + '%';
  document.getElementById('quizBadgeText').textContent = q.category || 'Quiz';
  document.getElementById('quizQ').textContent = q.question;

  const letters = ['A', 'B', 'C', 'D'];
  document.getElementById('quizAns').innerHTML = q.options.map((o, i) =>
    `<div class="quiz-ans" onclick="pickAnswer(${i})"><span class="letter">${letters[i]}</span><span>${o}</span></div>`
  ).join('');

  const exp = document.getElementById('quizExp');
  exp.classList.remove('show', 'correct-exp', 'wrong-exp');
  document.getElementById('quizNext').classList.remove('show');
}

function pickAnswer(idx) {
  if (quiz.answered) return;
  quiz.answered = true;
  const q = quiz.questions[quiz.idx];
  const ok = idx === q.correct;

  document.querySelectorAll('.quiz-ans').forEach((el, i) => {
    el.style.pointerEvents = 'none';
    if (i === q.correct) el.classList.add('correct');
    if (i === idx && !ok) el.classList.add('wrong');
  });

  const exp = document.getElementById('quizExp');
  exp.classList.add('show', ok ? 'correct-exp' : 'wrong-exp');
  exp.classList.remove(ok ? 'wrong-exp' : 'correct-exp');
  document.getElementById('quizExpTitle').textContent = ok ? '✅ Correct!' : '❌ Incorrect';
  document.getElementById('quizExpText').textContent = q.explanation;
  document.getElementById('quizNext').classList.add('show');

  if (ok) {
    quiz.correct++;
    quiz.xp += q.difficulty === 'hard' ? 20 : q.difficulty === 'medium' ? 15 : 10;
    state.wrongAnswers = state.wrongAnswers.filter(w => w.question !== q.question);
    recordCorrectAnswer(quiz.moduleId, q.category, q.difficulty);
  } else {
    if (!state.wrongAnswers.some(w => w.question === q.question)) {
      state.wrongAnswers.push(q);
    }
    recordWrongAnswer(quiz.moduleId, q.question, q.category, q.difficulty);
  }
  state.totalAnswered++;
  if (ok) state.totalCorrect++;
  saveLocalState();
  syncProgress();
}

function quizNext() {
  quiz.idx++;
  if (quiz.idx >= quiz.questions.length) {
    showQuizResults();
  } else {
    renderQuizQuestion();
  }
}

function showQuizResults() {
  const total = quiz.questions.length;
  const pct = Math.round(quiz.correct / total * 100);

  if (quiz.mode === 'module' && quiz.moduleId) {
    if (!state.moduleProgress[quiz.moduleId]) state.moduleProgress[quiz.moduleId] = { quizAttempts: 0 };
    state.moduleProgress[quiz.moduleId].quizBest = Math.max(state.moduleProgress[quiz.moduleId].quizBest || 0, quiz.correct);
    state.moduleProgress[quiz.moduleId].quizAttempts = (state.moduleProgress[quiz.moduleId].quizAttempts || 0) + 1;
    state.moduleProgress[quiz.moduleId].quizPassed = pct >= 60;
  }

  state.xp = (state.xp || 0) + quiz.xp;
  saveLocalState();
  syncProgress();
  recordQuizResult(quiz.moduleId || 'mixed', quiz.correct, total, quiz.xp);

  let emoji, title;
  if (pct >= 90) { emoji = '🎉'; title = 'Outstanding!'; }
  else if (pct >= 70) { emoji = '👏'; title = 'Great Job!'; }
  else if (pct >= 50) { emoji = '💪'; title = 'Good Effort!'; }
  else { emoji = '📚'; title = 'Keep Studying!'; }

  document.getElementById('resEmoji').textContent = emoji;
  document.getElementById('resTitle').textContent = title;
  document.getElementById('resSub').textContent = quiz.mode === 'module' && state.moduleProgress[quiz.moduleId].quizPassed
    ? '✅ Module passed! Next module unlocked!' : `Need 60% to pass (${Math.ceil(total * 0.6)} correct). Try again!`;
  document.getElementById('resCorrect').textContent = quiz.correct;
  document.getElementById('resWrong').textContent = total - quiz.correct;
  document.getElementById('resPct').textContent = pct + '%';
  document.getElementById('xpEarned').textContent = '+' + quiz.xp + ' XP ⭐';

  document.getElementById('quizArea').style.display = 'none';
  document.getElementById('quizResults').style.display = 'block';
}

function retryModuleQuiz() {
  if (quiz.mode === 'module' && state.moduleProgress[quiz.moduleId].quizPassed) {
    showSection('modules');
    return;
  }
  quiz.questions = shuffleList(quiz.questions.slice());
  quiz.idx = 0; quiz.correct = 0; quiz.xp = 0;
  showQuizArea();
  renderQuizQuestion();
}

// ── PRACTICE QUIZZES ──
function launchQuiz(type) {
  let qs;
  if (type === 'all') qs = shuffleList(QUIZ_POOL.slice()).slice(0, 15);
  else if (type === 'wrong') {
    if (state.wrongAnswers.length === 0) return alert('No wrong answers yet!');
    qs = shuffleList(state.wrongAnswers.slice()).slice(0, Math.min(10, state.wrongAnswers.length));
  } else if (type === 'hard') qs = QUIZ_POOL.filter(q => q.difficulty === 'hard').slice(0, 10);
  else if (type === 'colregs') qs = QUIZ_POOL.filter(q => q.category && q.category.includes('COLREG')).slice(0, 10);
  else qs = QUIZ_POOL.slice(0, 10);

  quiz = { mode: 'practice', questions: qs, idx: 0, correct: 0, xp: 0, answered: false, moduleId: type };
  showQuizArea();
  renderQuizQuestion();
}

function backToQuizzes() {
  document.getElementById('quizMain').style.display = 'block';
  document.getElementById('quizArea').style.display = 'none';
  document.getElementById('quizResults').style.display = 'none';
}

// ── PODCASTS ──
let currentPodcast = null;

function renderPodcasts() {
  const c = document.getElementById('podcastList');
  c.innerHTML = PODCAST_EPISODES.map(ep => {
    const hasAudio = ep.audio && ep.audio !== '';
    return `<div class="card podcast-item">
      <button class="podcast-play" ${hasAudio ? `onclick="togglePodcast('${ep.audio}', this)"` : 'disabled style="opacity:.3;cursor:default"'}>
        ${hasAudio ? '▶' : '🔜'}
      </button>
      <div class="podcast-info">
        <h4>Module ${ep.id}: ${ep.title}</h4>
        <p>${ep.desc}</p>
      </div>
      <span class="module-badge" style="background:${hasAudio ? 'rgba(76,175,80,.15)' : 'var(--surface3)'};color:${hasAudio ? 'var(--success)' : 'var(--text-dim)'};font-size:12px;padding:4px 12px;border-radius:8px">
        ${hasAudio ? ep.duration : 'Coming Soon'}
      </span>
    </div>`;
  }).join('');
}

function togglePodcast(src, btn) {
  const audio = document.getElementById('podcastAudio');

  if (currentPodcast === src) {
    if (!audio.paused) { audio.pause(); btn.classList.remove('playing'); btn.textContent = '▶'; }
    else { audio.play(); btn.classList.add('playing'); btn.textContent = '⏸'; }
    return;
  }

  // Reset previous
  document.querySelectorAll('.podcast-play').forEach(b => { b.classList.remove('playing'); b.textContent = '▶'; });

  audio.src = src;
  audio.play();
  currentPodcast = src;
  btn.classList.add('playing');
  btn.textContent = '⏸';

  audio.onended = () => { btn.classList.remove('playing'); btn.textContent = '▶'; currentPodcast = null; };
}

// ── DASHBOARD ──
function renderProgress() {
  const sub = document.getElementById('progSub');
  if (currentUser) {
    sub.textContent = `Logged in as ${currentUser.email}`;
  } else {
    sub.textContent = 'Sign in to sync your progress across devices.';
  }

  // Stats
  const totalQ = state.quizHistory.length || 0;
  const totalXP = state.xp || 0;
  const scores = state.quizHistory.map(h => Math.round(h.score / h.total * 100));
  const avgScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const bestScore = scores.length > 0 ? Math.max(...scores) : 0;

  document.getElementById('pTotalQ').textContent = totalQ;
  document.getElementById('pTotalXP').textContent = totalXP + ' XP';
  document.getElementById('pAvg').textContent = avgScore + '%';
  document.getElementById('pBest').textContent = bestScore + '%';

  // Heat map by topic
  const byTopic = {};
  state.quizHistory.forEach(h => {
    const topic = 'Module ' + h.module;
    if (!byTopic[topic]) byTopic[topic] = { total: 0, correct: 0 };
    byTopic[topic].total++;
    byTopic[topic].correct += h.score;
  });

  // Also calculate from wrongAnswers
  if (state.totalAnswered > 0) {
    byTopic['Overall'] = { total: state.totalAnswered, correct: state.totalCorrect };
  }

  const hm = document.getElementById('heatMap');
  if (Object.keys(byTopic).length === 0) {
    hm.innerHTML = '<p style="color:var(--text-dim)">No quiz data yet. Take a quiz to see analytics!</p>';
    return;
  }

  hm.innerHTML = Object.entries(byTopic).map(([topic, data]) => {
    const pct = Math.round(data.correct / data.total * 100);
    const color = pct >= 80 ? 'var(--success)' : pct >= 50 ? 'var(--warning)' : 'var(--error)';
    return `<div class="heat-row">
      <span class="heat-label">${topic}</span>
      <div class="heat-bar"><div class="heat-fill" style="width:${pct}%;background:${color}"></div></div>
      <span class="heat-pct" style="color:${color}">${pct}%</span>
    </div>`;
  }).join('');
}

// ── UTILITIES ──
function shuffleList(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  loadLocalState();
  initFirebase();
  renderModuleList();
  renderPodcasts();
});
