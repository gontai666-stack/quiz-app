const quizData = [
  {
    question: "1年で最も日が長い日を何と呼ぶ？",
    choices: ["夏至", "冬至", "春分", "秋分"],
    answerIndex: 0,
  },
  {
    question: "次のうち、卵を産む哺乳類はどれ？",
    choices: ["コウモリ", "カモノハシ", "イルカ", "アルマジロ"],
    answerIndex: 1,
  },
  {
    question: "日本の都道府県の数はいくつ？",
    choices: ["43", "45", "47", "50"],
    answerIndex: 2,
  },
  {
    question: "次のうち、体温を一定に保てない「変温動物」はどれ？",
    choices: ["カエル", "スズメ", "ネコ", "ヒト"],
    answerIndex: 0,
  },
  {
    question: "1週間は何日？",
    choices: ["5日", "6日", "7日", "8日"],
    answerIndex: 2,
  },
  {
    question: "人間の体で最も大きい臓器はどれ？",
    choices: ["肝臓", "皮膚", "肺", "心臓"],
    answerIndex: 1,
  },
  {
    question: "次のうち、日本で一番面積が大きい都道府県はどこ？",
    choices: ["岩手県", "福島県", "長野県", "北海道"],
    answerIndex: 3,
  },
  {
    question: "水の化学式はどれ？",
    choices: ["CO2", "H2O", "O2", "NaCl"],
    answerIndex: 1,
  },
  {
    question: "1年は何日？（うるう年を除く）",
    choices: ["360日", "364日", "365日", "366日"],
    answerIndex: 2,
  },
  {
    question: "次のうち、虹の色に含まれないものはどれ？",
    choices: ["紫", "緑", "黒", "橙"],
    answerIndex: 2,
  },
];

let currentIndex = 0;
let score = 0;

const progressEl = document.getElementById("progress");
const questionTextEl = document.getElementById("question-text");
const choicesEl = document.getElementById("choices");
const feedbackEl = document.getElementById("feedback");
const nextBtn = document.getElementById("next-btn");
const questionScreen = document.getElementById("question-screen");
const resultScreen = document.getElementById("result-screen");
const scoreTextEl = document.getElementById("score-text");
const retryBtn = document.getElementById("retry-btn");

function renderQuestion() {
  const current = quizData[currentIndex];
  progressEl.textContent = `問題 ${currentIndex + 1} / ${quizData.length}`;
  questionTextEl.textContent = current.question;
  feedbackEl.textContent = "";
  feedbackEl.className = "feedback";
  nextBtn.style.display = "none";
  choicesEl.innerHTML = "";

  current.choices.forEach((choice, index) => {
    const btn = document.createElement("button");
    btn.textContent = choice;
    btn.className = "choice-btn";
    btn.addEventListener("click", () => selectAnswer(index));
    choicesEl.appendChild(btn);
  });
}

function selectAnswer(selectedIndex) {
  const current = quizData[currentIndex];
  const buttons = choicesEl.querySelectorAll(".choice-btn");

  buttons.forEach((btn) => (btn.disabled = true));

  if (selectedIndex === current.answerIndex) {
    score++;
    buttons[selectedIndex].classList.add("correct");
    feedbackEl.textContent = "正解！";
    feedbackEl.classList.add("correct");
  } else {
    buttons[selectedIndex].classList.add("incorrect");
    buttons[current.answerIndex].classList.add("correct");
    feedbackEl.textContent = "不正解…";
    feedbackEl.classList.add("incorrect");
  }

  nextBtn.style.display = "block";
}

function showResult() {
  questionScreen.style.display = "none";
  resultScreen.style.display = "block";
  scoreTextEl.textContent = `${quizData.length}問中${score}問正解でした！`;
}

nextBtn.addEventListener("click", () => {
  currentIndex++;
  if (currentIndex < quizData.length) {
    renderQuestion();
  } else {
    showResult();
  }
});

retryBtn.addEventListener("click", () => {
  currentIndex = 0;
  score = 0;
  questionScreen.style.display = "block";
  resultScreen.style.display = "none";
  renderQuestion();
});

renderQuestion();
