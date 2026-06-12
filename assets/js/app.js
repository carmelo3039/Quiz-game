// ─── Data ─────────────────────────────────────────────────
const QUESTIONS = [
  { category: "Science",   question: "What is the chemical symbol for gold?",                options: ["Go", "Gd", "Au", "Ag"],                                              answer: 2 },
  { category: "Geography", question: "Which country has the largest land area in the world?", options: ["Canada", "China", "USA", "Russia"],                                  answer: 3 },
  { category: "History",   question: "In which year did the Berlin Wall fall?",               options: ["1987", "1989", "1991", "1993"],                                      answer: 1 },
  { category: "Science",   question: "How many bones are in the adult human body?",           options: ["196", "206", "216", "226"],                                          answer: 1 },
  { category: "Culture",   question: "Who painted the Mona Lisa?",                           options: ["Michelangelo", "Raphael", "Caravaggio", "Leonardo da Vinci"],        answer: 3 },
  { category: "Geography", question: "What is the capital city of Australia?",               options: ["Sydney", "Melbourne", "Canberra", "Brisbane"],                       answer: 2 },
  { category: "Science",   question: "What planet is known as the Red Planet?",              options: ["Jupiter", "Venus", "Saturn", "Mars"],                               answer: 3 },
  { category: "History",   question: "Which ancient wonder was located in Alexandria?",      options: ["Colossus of Rhodes", "Lighthouse of Alexandria", "Hanging Gardens", "Statue of Zeus"], answer: 1 },
  { category: "Culture",   question: "How many strings does a standard guitar have?",        options: ["4", "5", "6", "7"],                                                  answer: 2 },
  { category: "Science",   question: "What is the speed of light (approximately)?",          options: ["200,000 km/s", "300,000 km/s", "400,000 km/s", "500,000 km/s"],      answer: 1 },
];

const TIMER_DURATION = 15;
const LETTERS = ['A', 'B', 'C', 'D'];

const RESULTS_MAP = [
  { min: 100, icon: '🏆', title: 'Perfect!',    subtitle: 'A flawless run. You know your stuff!' },
  { min: 70,  icon: '🌟', title: 'Excellent!',  subtitle: 'Really impressive knowledge.' },
  { min: 50,  icon: '👍', title: 'Not bad!',    subtitle: 'Solid effort — keep learning!' },
  { min: 0,   icon: '💪', title: 'Keep going!', subtitle: 'Practice makes perfect. Try again!' },
];

// ─── State ────────────────────────────────────────────────
const state = {
  currentIndex: 0,
  score:        0,
  correctCount: 0,
  wrongCount:   0,
  timerInterval: null,
  timeLeft:     TIMER_DURATION,
  answered:     false,
};

const resetState = () => Object.assign(state, {
  currentIndex: 0,
  score:        0,
  correctCount: 0,
  wrongCount:   0,
  timerInterval: null,
  timeLeft:     TIMER_DURATION,
  answered:     false,
});

// ─── DOM refs ─────────────────────────────────────────────
const screens = {
  start:   document.getElementById('screen-start'),
  quiz:    document.getElementById('screen-quiz'),
  results: document.getElementById('screen-results'),
};

const el = {
  startBtn:        document.getElementById('start-btn'),
  restartBtn:      document.getElementById('restart-btn'),
  currentQuestion: document.getElementById('current-question'),
  totalQuestions:  document.getElementById('total-questions'),
  scoreDisplay:    document.getElementById('score'),
  timerBar:        document.getElementById('timer-bar'),
  categoryLabel:   document.getElementById('category-label'),
  questionText:    document.getElementById('question-text'),
  optionsGrid:     document.getElementById('options-grid'),
  feedbackBar:     document.getElementById('feedback-bar'),
  feedbackIcon:    document.getElementById('feedback-icon'),
  feedbackText:    document.getElementById('feedback-text'),
  finalScore:      document.getElementById('final-score'),
  resultsTitle:    document.getElementById('results-title'),
  resultsSubtitle: document.getElementById('results-subtitle'),
  resultsIcon:     document.getElementById('results-icon'),
  correctCount:    document.getElementById('correct-count'),
  wrongCount:      document.getElementById('wrong-count'),
  accuracy:        document.getElementById('accuracy'),
};

// ─── Screen ───────────────────────────────────────────────
const showScreen = (name) => {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
};

// ─── Timer ────────────────────────────────────────────────
const getTimerClass = (t) => {
  if (t <= 5) return 'danger';
  if (t <= 8) return 'warn';
  return null;
};

const updateTimerBar = (t) => {
  el.timerBar.style.width = `${(t / TIMER_DURATION) * 100}%`;
  el.timerBar.classList.remove('warn', 'danger');
  const cls = getTimerClass(t);
  if (cls) el.timerBar.classList.add(cls);
};

const startTimer = () => {
  clearInterval(state.timerInterval);
  state.timeLeft = TIMER_DURATION;
  updateTimerBar(state.timeLeft);

  state.timerInterval = setInterval(() => {
    state.timeLeft--;
    updateTimerBar(state.timeLeft);
    if (state.timeLeft <= 0) {
      clearInterval(state.timerInterval);
      onTimeExpired();
    }
  }, 1000);
};

// ─── Rendering ────────────────────────────────────────────
const createOptionButton = (text, index) => {
  const btn = document.createElement('button');
  btn.className = 'option-btn';
  btn.innerHTML = `<span class="option-letter">${LETTERS[index]}</span>${text}`;
  btn.addEventListener('click', () => onAnswerSelected(index));
  return btn;
};

const renderOptions = (options) => {
  el.optionsGrid.innerHTML = '';
  options.forEach((opt, i) => el.optionsGrid.appendChild(createOptionButton(opt, i)));
};

const renderQuestion = () => {
  const q = QUESTIONS[state.currentIndex];
  el.currentQuestion.textContent = state.currentIndex + 1;
  el.scoreDisplay.textContent    = state.score;
  el.categoryLabel.textContent   = q.category;
  el.questionText.textContent    = q.question;
  el.feedbackBar.classList.remove('visible', 'wrong-feedback');
  renderOptions(q.options);
};

const revealAnswer = (selectedIndex) => {
  const correct = QUESTIONS[state.currentIndex].answer;
  el.optionsGrid.querySelectorAll('.option-btn').forEach((btn, i) => {
    btn.disabled = true;
    if (i === correct)        btn.classList.add('correct');
    else if (i === selectedIndex) btn.classList.add('wrong');
  });
};

const showFeedback = (isCorrect, message) => {
  el.feedbackIcon.textContent = isCorrect ? '✓' : '✕';
  el.feedbackText.textContent = message;
  el.feedbackBar.classList.toggle('wrong-feedback', !isCorrect);
  el.feedbackBar.classList.add('visible');
};

// ─── Results ──────────────────────────────────────────────
const getResultTier = (pct) =>
  RESULTS_MAP.find(tier => pct >= tier.min);

const renderResults = () => {
  const pct  = Math.round((state.correctCount / QUESTIONS.length) * 100);
  const tier = getResultTier(pct);

  el.finalScore.textContent      = state.score;
  el.correctCount.textContent    = state.correctCount;
  el.wrongCount.textContent      = state.wrongCount;
  el.accuracy.textContent        = `${pct}%`;
  el.resultsIcon.textContent     = tier.icon;
  el.resultsTitle.textContent    = tier.title;
  el.resultsSubtitle.textContent = tier.subtitle;
};

// ─── Game flow ────────────────────────────────────────────
const scheduleNext = () =>
  setTimeout(() => {
    state.currentIndex++;
    state.currentIndex < QUESTIONS.length ? loadQuestion() : showResults();
  }, 1600);

const loadQuestion = () => {
  state.answered = false;
  renderQuestion();
  startTimer();
};

const onTimeExpired = () => {
  if (state.answered) return;
  state.answered = true;
  state.wrongCount++;
  revealAnswer(-1);
  showFeedback(false, "Time's up!");
  scheduleNext();
};

const onAnswerSelected = (index) => {
  if (state.answered) return;
  state.answered = true;
  clearInterval(state.timerInterval);

  const correct    = QUESTIONS[state.currentIndex].answer;
  const isCorrect  = index === correct;
  const feedbackMsg = isCorrect
    ? 'Correct!'
    : `Wrong — it was ${QUESTIONS[state.currentIndex].options[correct]}`;

  isCorrect ? (state.score++, state.correctCount++) : state.wrongCount++;

  revealAnswer(index);
  showFeedback(isCorrect, feedbackMsg);
  scheduleNext();
};

const showResults = () => {
  renderResults();
  showScreen('results');
};

const startQuiz = () => {
  resetState();
  el.totalQuestions.textContent = QUESTIONS.length;
  showScreen('quiz');
  loadQuestion();
};

// ─── Init ─────────────────────────────────────────────────
el.startBtn.addEventListener('click', startQuiz);
el.restartBtn.addEventListener('click', startQuiz);
