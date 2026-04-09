(() => {
  const MOVES = ["rock", "paper", "scissor"];

  const userScoreEl = document.getElementById("userScore");
  const cpuScoreEl = document.getElementById("cpuScore");
  const userHandEl = document.getElementById("userHand");
  const cpuHandEl = document.getElementById("cpuHand");
  const messageEl = document.getElementById("message");
  const resetBtn = document.getElementById("resetBtn");

  const inputForm = document.getElementById("inputForm");
  const choiceInput = document.getElementById("choiceInput");
  const moveButtons = Array.from(document.querySelectorAll(".move-btn"));

  let userScore = 0;
  let cpuScore = 0;
  let locked = false; // lock during animations / game over

  function normalizeMove(raw) {
    if (typeof raw !== "string") return null;
    const v = raw.trim().toLowerCase();
    return MOVES.includes(v) ? v : null;
  }

  function emojiFor(move) {
    switch (move) {
      case "rock": return "✊";
      case "paper": return "🖐";
      case "scissor": return "✌";
      default: return "?";
    }
  }

  function setMessage(text, kind) {
    messageEl.textContent = text;
    messageEl.classList.remove("error", "success");
    if (kind) messageEl.classList.add(kind);
  }

  function randomCpuMove() {
    return MOVES[Math.floor(Math.random() * MOVES.length)];
  }

  function roundResult(user, cpu) {
    if (user === cpu) return "draw";
    if (
      (user === "rock" && cpu === "scissor") ||
      (user === "paper" && cpu === "rock") ||
      (user === "scissor" && cpu === "paper")
    ) return "win";
    return "lose";
  }

  function setControlsEnabled(enabled) {
    choiceInput.disabled = !enabled;
    moveButtons.forEach((b) => (b.disabled = !enabled));
  }

  function resetHands() {
    userHandEl.textContent = "?";
    cpuHandEl.textContent = "?";
  }

  function resetGame() {
    userScore = 0;
    cpuScore = 0;
    locked = false;
    userScoreEl.textContent = "0";
    cpuScoreEl.textContent = "0";
    resetHands();
    setControlsEnabled(true);
    setMessage("Choose your move to start the game.", "");
    choiceInput.value = "";
    choiceInput.focus();
  }

  function playAnimations(userMove, cpuMove, result) {
    userHandEl.textContent = emojiFor(userMove);
    cpuHandEl.textContent = emojiFor(cpuMove);

    userHandEl.classList.remove("shake", "pulse-win");
    cpuHandEl.classList.remove("shake", "pulse-win");

    // Trigger reflow so repeated animations restart
    void userHandEl.offsetWidth; // eslint-disable-line no-unused-expressions
    void cpuHandEl.offsetWidth; // eslint-disable-line no-unused-expressions

    userHandEl.classList.add("shake");
    cpuHandEl.classList.add("shake");

    // Add a subtle "winner pulse"
    window.setTimeout(() => {
      if (result === "win") userHandEl.classList.add("pulse-win");
      if (result === "lose") cpuHandEl.classList.add("pulse-win");
    }, 260);
  }

  function checkGameOver() {
    if (userScore >= 5 || cpuScore >= 5) {
      locked = true;
      setControlsEnabled(false);
      if (userScore > cpuScore) setMessage("You won the match! Press Reset to play again.", "success");
      else setMessage("Computer won the match! Press Reset to try again.", "error");
      return true;
    }
    return false;
  }

  function playRound(rawUserMove) {
    if (locked) return;

    const userMove = normalizeMove(rawUserMove);
    if (!userMove) {
      setMessage("Invalid input. Please enter exactly: rock, paper, or scissor.", "error");
      choiceInput.focus();
      return;
    }

    const cpuMove = randomCpuMove();
    const result = roundResult(userMove, cpuMove);

    setControlsEnabled(false);
    playAnimations(userMove, cpuMove, result);

    window.setTimeout(() => {
      if (result === "win") {
        userScore += 1;
        userScoreEl.textContent = String(userScore);
        setMessage(`You win this round! ${userMove} beats ${cpuMove}.`, "success");
      } else if (result === "lose") {
        cpuScore += 1;
        cpuScoreEl.textContent = String(cpuScore);
        setMessage(`You lose this round. ${cpuMove} beats ${userMove}.`, "error");
      } else {
        setMessage(`Draw! You both chose ${userMove}.`, "");
      }

      const over = checkGameOver();
      if (!over) setControlsEnabled(true);
      choiceInput.select();
    }, 520);
  }

  // Buttons
  moveButtons.forEach((btn) => {
    btn.addEventListener("click", () => playRound(btn.dataset.move));
  });

  // Text input form
  inputForm.addEventListener("submit", (e) => {
    e.preventDefault();
    playRound(choiceInput.value);
  });

  resetBtn.addEventListener("click", resetGame);

  // Helpful: allow quick play with Enter even without focusing input
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && document.activeElement !== choiceInput) {
      // Don't interfere with buttons; only if focus is on body/main
      const tag = (document.activeElement && document.activeElement.tagName) || "";
      if (tag !== "BUTTON" && tag !== "INPUT") {
        choiceInput.focus();
      }
    }
  });

  resetGame();
})();
