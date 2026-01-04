const STORAGE_KEY = 'mentor-plan-v1';
const APRIL_TARGET = new Date('2026-04-01T00:00:00');
const START_DATE = new Date('2026-01-03T00:00:00');

const QUESTION_BANK = [
  { topic: 'Spring Security', q: 'What is the correct order for Spring Security filter chain evaluation?', options: ['Declared order in SecurityFilterChain', 'Alphabetical by filter name', 'Randomized each request', 'By bean creation order'], a: 0 },
  { topic: 'Spring Boot', q: 'Which scope is safest for thread-safe stateful beans?', options: ['Singleton', 'Request', 'Session', 'Prototype'], a: 3 },
  { topic: 'Dependency Injection', q: 'Preferred constructor injection benefit?', options: ['Allows circular deps', 'Immutable required deps', 'Less boilerplate', 'Faster startup'], a: 1 },
  { topic: 'Next.js', q: 'Best place to fetch data for SEO-friendly pages in Next.js App Router?', options: ['Client useEffect', 'Route handler', 'Server component', 'CSS module'], a: 2 },
  { topic: 'Next.js', q: 'SSR vs SSG main tradeoff?', options: ['SSR is faster', 'SSG pre-renders once, SSR per request', 'SSG cannot use data', 'SSR cannot stream'], a: 1 },
  { topic: 'DSA', q: 'Time to invert a binary tree iteratively?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], a: 2 },
  { topic: 'System Design', q: 'Why add a load balancer before app servers?', options: ['To cache writes', 'To distribute traffic and health check', 'To store sessions', 'To shard databases'], a: 1 },
  { topic: 'Caching', q: 'Best practice for cache invalidation of user profile updates?', options: ['Never expire', 'Long TTL', 'Write-through or explicit bust on update', 'Random eviction'], a: 2 },
  { topic: 'Databases', q: 'When to consider sharding?', options: ['At 1000 rows', 'When vertical scaling hits limits and single node hot partitions appear', 'Never for reads', 'Only for analytics'], a: 1 },
  { topic: 'Java', q: 'Why favor Records or Lombok @Value for DTOs?', options: ['Faster GC', 'Less boilerplate immutable data carriers', 'Better threading', 'Cheaper memory'], a: 1 }
];

const SAVAGE_LINES = {
  normal: [
    'Keep tempo. Build, test, repeat.',
    'Consistency beats intensity. Log it.',
    'Ship something tonight, even if small.'
  ],
  hard: [
    'Do the work now. Future you is watching.',
    'No heroics, just reps. Log and move.',
    'You wanted enterprise code. Prove it today.'
  ],
  savage: [
    'Are you trying to be a spectator? Move.',
    'Missed blocks again? That is how you lose offers.',
    'Stop delaying. Do the hard 90 minutes now.'
  ]
};

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return {
    hp: 100,
    streak: { current: 0, best: 0 },
    checkins: {},
    settings: { email: 'oz.dev.info@gmail.com', tz: 'Asia/Colombo', tone: 'savage' },
    lastQuiz: null,
    quizResults: {}
  };
  try { return JSON.parse(raw); } catch (e) { return { hp: 100, streak: { current: 0, best: 0 }, checkins: {}, settings: { email: '', tz: 'Asia/Colombo', tone: 'normal' }, lastQuiz: null, quizResults: {} }; }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

let state = loadState();

function todayStr() {
  const now = new Date();
  const tz = state.settings.tz || 'Asia/Colombo';
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

function daysToApril() {
  const now = new Date();
  const diff = APRIL_TARGET - now;
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

function weekIndex(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  const diff = d - START_DATE;
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24 * 7)));
}

function monthFocus(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  const m = d.getMonth();
  if (m === 0) return 'Backend Core (Java/Spring)';
  if (m === 1) return 'Full Stack (Next + API)';
  if (m === 2) return 'DSA + System Design';
  return 'Applications + Wrap-up';
}

function dayTemplate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  const dow = d.getDay();
  const month = d.getMonth();
  const isWeekend = dow === 0 || dow === 6;
  const focus = monthFocus(dateStr);
  const list = [];
  if (dow >= 1 && dow <= 3) {
    list.push({ title: '05:50-07:30 Deep Concepts', desc: month === 0 ? 'Java/Spring internals, DI, security' : month === 1 ? 'Next.js SSR/CSR patterns' : 'System design fundamentals' });
    list.push({ title: '20:30-22:00 Build', desc: month === 2 ? 'LeetCode x2' : 'Ship feature to full-stack project' });
  } else if (dow === 4 || dow === 5) {
    list.push({ title: '05:30-06:30 Revision', desc: 'Review notes, tighten understanding' });
    list.push({ title: '21:00-22:00 Maintenance', desc: 'Light build or learning, protect energy' });
  } else if (isWeekend) {
    list.push({ title: 'Lecture window', desc: 'Use downtime to grind DSA' });
    list.push({ title: '19:00-21:30 Project sprint', desc: 'Push meaningful code to repo' });
  }
  list.push({ title: 'DSA Daily', desc: month >= 2 ? '2 per weekday, 3 weekend' : '1+ per day to warm up' });
  return { focus, tasks: list };
}

function renderCountdown() {
  const days = daysToApril();
  document.getElementById('countdown').textContent = `${days} days to Apr 1`; 
}

function renderWeekLevel() {
  const idx = weekIndex(todayStr());
  document.getElementById('week-level').textContent = `Level ${idx + 1} week run`;
}

function renderFocus() {
  const { focus, tasks } = dayTemplate(todayStr());
  document.getElementById('focus-tag').textContent = focus;
  const list = document.getElementById('focus-list');
  list.innerHTML = '';
  tasks.forEach(t => {
    const li = document.createElement('li');
    li.innerHTML = `<div class="title">${t.title}</div><div class="meta">${t.desc}</div>`;
    list.appendChild(li);
  });
}

function renderLevels() {
  const levels = document.getElementById('levels');
  levels.innerHTML = '';
  const weeks = 13;
  for (let i = 0; i < weeks; i++) {
    const labelDate = new Date(START_DATE.getTime() + i * 7 * 86400000);
    const label = labelDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const focus = monthFocus(labelDate.toISOString().slice(0,10));
    const completion = levelCompletion(i);
    const div = document.createElement('div');
    div.className = 'level';
    div.innerHTML = `
      <div class="top">
        <div>
          <div class="week">Week ${i+1} • ${label}</div>
          <div>${focus}</div>
        </div>
        <div>${Math.round(completion)}%</div>
      </div>
      <div class="bar"><div class="bar-fill" style="width:${Math.min(completion,100)}%"></div></div>
    `;
    levels.appendChild(div);
  }
}

function levelCompletion(idx) {
  const entries = Object.entries(state.checkins);
  let hits = 0; let total = 0;
  entries.forEach(([date, val]) => {
    if (weekIndex(date) === idx) {
      total += 2; // morning + evening
      if (val.morning) hits++;
      if (val.evening) hits++;
    }
  });
  if (total === 0) return 0;
  return (hits / total) * 100;
}

function computeReadiness() {
  let backend = 0, fullstack = 0, dsa = 0, sys = 0;
  Object.entries(state.checkins).forEach(([date, v]) => {
    const m = new Date(date + 'T00:00:00').getMonth();
    if (m === 0) backend += (v.morning ? 0.7 : 0) + (v.evening ? 0.3 : 0);
    if (m === 1) fullstack += (v.evening ? 0.7 : 0) + (v.morning ? 0.3 : 0);
    if (m === 2) { dsa += Math.min(1, v.dsa / 2); sys += v.morning ? 0.5 : 0; }
  });
  const normalize = (score, cap) => Math.min(1, score / cap);
  const readiness = 0.4 * normalize(backend, 20) + 0.3 * normalize(fullstack, 20) + 0.2 * normalize(dsa, 25) + 0.1 * normalize(sys, 15);
  return Math.round(readiness * 100);
}

function renderStats() {
  const readiness = computeReadiness();
  document.getElementById('readiness').textContent = readiness + '%';
  const hpPct = Math.max(0, Math.min(100, state.hp));
  document.getElementById('hp-bar').style.width = hpPct + '%';
  document.getElementById('hp-text').textContent = `${Math.round(state.hp)} / 100`;
  document.getElementById('streak').textContent = `${state.streak.current} 🔥`;
  document.getElementById('streak-best').textContent = `Best: ${state.streak.best}`;
}

function mentorLine(pulse) {
  const tone = state.settings.tone || 'normal';
  const lines = SAVAGE_LINES[tone] || SAVAGE_LINES.normal;
  if (pulse === 'miss') return lines[Math.floor(Math.random() * lines.length)];
  return lines[Math.floor(Math.random() * lines.length)];
}

function renderMentor(message) {
  document.getElementById('mentor').textContent = message;
}

function renderLog() {
  const log = document.getElementById('log');
  log.innerHTML = '';
  const entries = Object.entries(state.checkins).sort((a,b) => b[0].localeCompare(a[0])).slice(0, 10);
  entries.forEach(([date, v]) => {
    const div = document.createElement('div');
    div.className = 'log-item';
    const mood = v.mood ? `Mood ${v.mood}/5` : '';
    div.innerHTML = `
      <h4>${date}</h4>
      <div class="meta">Wake ${v.wake || 'n/a'} • Morning ${v.morning ? '✓' : '✗'} • Evening ${v.evening ? '✓' : '✗'} • DSA ${v.dsa}</div>
      <div class="meta">${mood}</div>
      <p>${v.notes || ''}</p>
    `;
    log.appendChild(div);
  });
}

function updateStreak(dateStr, record) {
  const yesterday = new Date(dateStr + 'T00:00:00');
  yesterday.setDate(yesterday.getDate() - 1);
  const yStr = yesterday.toISOString().slice(0,10);
  const good = record.morning && record.evening && record.dsa >= 1;
  if (good && state.checkins[yStr]) {
    state.streak.current += 1;
  } else if (good) {
    state.streak.current = 1;
  } else {
    state.streak.current = 0;
  }
  if (state.streak.current > state.streak.best) state.streak.best = state.streak.current;
}

function recomputeHP() {
  let hp = 100;
  const entries = Object.entries(state.checkins).sort((a,b) => b[0].localeCompare(a[0])).slice(0, 10);
  entries.forEach(([_, v]) => {
    if (!v.morning) hp -= 5;
    if (!v.evening) hp -= 5;
    if ((v.dsa || 0) < 1) hp -= 3;
  });
  state.hp = Math.max(0, Math.min(100, hp));
}

function rebuildUI() {
  renderCountdown();
  renderWeekLevel();
  renderFocus();
  renderLevels();
  renderStats();
  renderLog();
  renderQuiz();
  renderMentor(mentorLine('miss'));
  document.getElementById('today-tag').textContent = todayStr();
}

function handleCheckinSubmit(evt) {
  evt.preventDefault();
  const data = new FormData(evt.target);
  const record = {
    wake: data.get('wake'),
    morning: data.get('morning') === 'on',
    evening: data.get('evening') === 'on',
    dsa: Number(data.get('dsa') || 0),
    mood: Number(data.get('mood') || 3),
    notes: data.get('notes') || ''
  };
  const date = todayStr();
  state.checkins[date] = record;
  updateStreak(date, record);
  recomputeHP();
  saveState(state);
  renderStats();
  renderLog();
  renderLevels();
  renderMentor(record.morning && record.evening ? 'Logged. Keep pushing.' : mentorLine('miss'));
}

function pickQuestions() {
  const shuffled = [...QUESTION_BANK].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 3);
}

let currentQuestions = pickQuestions();

function renderQuiz() {
  const container = document.getElementById('quiz-questions');
  container.innerHTML = '';
  currentQuestions.forEach((q, idx) => {
    const div = document.createElement('div');
    div.className = 'q';
    div.innerHTML = `<p><strong>${q.topic}</strong>: ${q.q}</p>`;
    q.options.forEach((opt, i) => {
      const id = `q${idx}-${i}`;
      const label = document.createElement('label');
      label.innerHTML = `<input type="radio" name="q${idx}" value="${i}" id="${id}"> ${opt}`;
      div.appendChild(label);
    });
    container.appendChild(div);
  });
}

function handleQuizSubmit(evt) {
  evt.preventDefault();
  let correct = 0;
  currentQuestions.forEach((q, idx) => {
    const choice = document.querySelector(`input[name="q${idx}"]:checked`);
    if (choice && Number(choice.value) === q.a) correct++;
  });
  const score = `${correct}/3`;
  const today = todayStr();
  state.quizResults[today] = score;
  state.lastQuiz = today;
  saveState(state);
  document.getElementById('quiz-result').textContent = `Result: ${score}. ${correct === 3 ? 'Clean.' : 'Review misses.'}`;
  currentQuestions = pickQuestions();
  renderQuiz();
}

function handleSettings(evt) {
  evt.preventDefault();
  const data = new FormData(evt.target);
  state.settings.email = data.get('email') || '';
  state.settings.tz = data.get('tz') || 'Asia/Colombo';
  state.settings.tone = data.get('tone') || 'normal';
  saveState(state);
  rebuildUI();
}

function handleExport() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'mentor-data.json';
  a.click();
  URL.revokeObjectURL(url);
}

function handleImport(evt) {
  const file = evt.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      state = data;
      saveState(state);
      rebuildUI();
    } catch (err) {
      alert('Invalid JSON');
    }
  };
  reader.readAsText(file);
}

function initFormValues() {
  const form = document.getElementById('settings-form');
  form.email.value = state.settings.email || '';
  form.tz.value = state.settings.tz || 'Asia/Colombo';
  form.tone.value = state.settings.tone || 'normal';
}

function init() {
  renderCountdown();
  renderWeekLevel();
  renderFocus();
  renderLevels();
  renderStats();
  renderLog();
  renderQuiz();
  renderMentor(mentorLine());
  document.getElementById('today-tag').textContent = todayStr();
  initFormValues();

  document.getElementById('checkin-form').addEventListener('submit', handleCheckinSubmit);
  document.getElementById('quiz-form').addEventListener('submit', handleQuizSubmit);
  document.getElementById('settings-form').addEventListener('submit', handleSettings);
  document.getElementById('export').addEventListener('click', handleExport);
  document.getElementById('import').addEventListener('change', handleImport);
}

init();



