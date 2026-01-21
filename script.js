const startScreen = document.getElementById("start-screen");
const gameScreen = document.getElementById("game-screen");
const endScreen = document.getElementById("end-screen");
const startButton = document.getElementById("start-button");
const restartButton = document.getElementById("restart-button");
const board = document.getElementById("board");
const statusText = document.getElementById("status");
const score1 = document.getElementById("score-1");
const score2 = document.getElementById("score-2");
const player1Box = document.getElementById("player-1");
const player2Box = document.getElementById("player-2");
const resultTitle = document.getElementById("result-title");
const resultDetail = document.getElementById("result-detail");

const TOTAL_PAIRS = 26;
const LAST_PAIRS_BONUS = 5;

let deck = [];
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let currentPlayer = 1;
let scores = [0, 0];
let matchedPairs = 0;

const suits = [
  { key: "S", symbol: "♠" },
  { key: "H", symbol: "♥" },
  { key: "D", symbol: "♦" },
  { key: "C", symbol: "♣" },
];
const ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

startButton.addEventListener("click", () => {
  startScreen.classList.add("hidden");
  endScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  setupGame();
});

restartButton.addEventListener("click", () => {
  endScreen.classList.add("hidden");
  startScreen.classList.remove("hidden");
});

function setupGame() {
  deck = buildDeck();
  shuffle(deck);
  board.innerHTML = "";
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  currentPlayer = 1;
  scores = [0, 0];
  matchedPairs = 0;
  updateScoreboard();

  deck.forEach((cardData, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "card";
    card.dataset.value = cardData.value;
    card.dataset.index = String(index);
    const faceClass = cardData.isFace ? "face-card" : "";
    card.innerHTML = `
      <div class="card-inner">
        <div class="card-face card-front ${cardData.color} ${faceClass}">${cardData.label}</div>
        <div class="card-face card-back">CARD</div>
      </div>
    `;
    card.addEventListener("click", () => handleCardClick(card));
    board.appendChild(card);
  });
}

function buildDeck() {
  const cards = [];
  suits.forEach((suit) => {
    ranks.forEach((rank) => {
      const value = `${rank}-${suit.key}`;
      const isFace = ["J", "Q", "K"].includes(rank);
      const color = suit.key === "H" || suit.key === "D" ? "red" : "black";
      cards.push({ value, label: `${rank}${suit.symbol}`, color, isFace });
    });
  });
  return cards;
}

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
}

function handleCardClick(card) {
  if (lockBoard || card.classList.contains("matched") || card === firstCard) {
    return;
  }

  card.classList.add("flipped");
  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  lockBoard = true;

  if (firstCard.dataset.value === secondCard.dataset.value) {
    handleMatch();
  } else {
    setTimeout(() => {
      firstCard.classList.remove("flipped");
      secondCard.classList.remove("flipped");
      resetTurn(false);
    }, 700);
  }
}

function handleMatch() {
  firstCard.classList.add("matched");
  secondCard.classList.add("matched");

  matchedPairs += 1;
  const remainingPairs = TOTAL_PAIRS - matchedPairs;
  const points = remainingPairs <= LAST_PAIRS_BONUS ? 2 : 1;
  scores[currentPlayer - 1] += points;
  updateScoreboard();

  if (matchedPairs === TOTAL_PAIRS) {
    endGame();
    return;
  }

  resetTurn(true);
}

function resetTurn(keepTurn) {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  if (!keepTurn) {
    currentPlayer = currentPlayer === 1 ? 2 : 1;
  }
  updateScoreboard();
}

function updateScoreboard() {
  score1.textContent = String(scores[0]);
  score2.textContent = String(scores[1]);
  statusText.textContent = `Player ${currentPlayer}の番`;
  player1Box.classList.toggle("active", currentPlayer === 1);
  player2Box.classList.toggle("active", currentPlayer === 2);
}

function endGame() {
  gameScreen.classList.add("hidden");
  endScreen.classList.remove("hidden");
  const [p1, p2] = scores;
  if (p1 === p2) {
    resultTitle.textContent = "引き分け！";
    resultDetail.textContent = `Player 1: ${p1} / Player 2: ${p2}`;
    return;
  }
  const winner = p1 > p2 ? 1 : 2;
  resultTitle.textContent = `Player ${winner}の勝ち！`;
  resultDetail.textContent = `Player 1: ${p1} / Player 2: ${p2}`;
}
