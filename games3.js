// 4 extra games: Reaction Tap, Card Match, Odd One Out, Word Scramble
function mix(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = rand(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function gameScreen(title, hint) {
  const id = openArena();
  arena.innerHTML = "<h2>" + title + "</h2><p class='muted'>" + hint + "</p><p class='stage' id='msg'></p>" +
    "<div id='play'></div><br><button class='btn ghost' onclick='closeArena()'>Quit</button>";
  return { alive: function () { return id === currentGame; },
    msg: document.getElementById("msg"), play: document.getElementById("play") };
}
function makeButton(text, onClick) {
  const b = document.createElement("button");
  b.className = "btn";
  b.textContent = text;
  b.addEventListener("click", onClick);
  return b;
}
function endRound(title, category, correct, total, replay) {
  const r = recordResult(title, category, correct, total, Math.round(correct / total * 100));
  showFinish(title, r, replay);
}

function startReaction() {
  const s = gameScreen("Reaction Tap", "Tap only when the button says TAP. Under 0.6 seconds counts.");
  let round = 0, correct = 0, shownAt = 0, timer = null;
  const pad = makeButton("", function () {
    if (!timer && !shownAt) return;
    clearTimeout(timer); timer = null;
    const ms = shownAt ? Math.round(performance.now() - shownAt) : 0;
    if (shownAt && ms <= 600) correct++;
    s.msg.textContent = shownAt ? ms + " ms" : "Too early!";
    shownAt = 0;
    pad.textContent = "...";
    setTimeout(next, 900);
  });
  pad.style.cssText = "width:220px;height:140px;font-size:30px";
  s.play.appendChild(pad);
  function next() {
    if (!s.alive()) return;
    if (round === 5) return endRound("Reaction Tap", "Focus & Speed", correct, 5, startReaction);
    round++;
    pad.textContent = "Wait";
    timer = setTimeout(function () {
      timer = null;
      if (!s.alive()) return;
      shownAt = performance.now();
      pad.textContent = "TAP!";
    }, rand(1200, 3500));
  }
  next();
}

function startCards() {
  const s = gameScreen("Card Match", "Find all 8 pairs in as few moves as you can.");
  const icons = ["🍎", "🚀", "🐱", "⚽", "🎵", "🌙", "🔑", "🌵"];
  let open = [], pairs = 0, moves = 0;
  s.play.className = "matrix";
  mix(icons.concat(icons)).forEach(function (icon) {
    const c = document.createElement("div");
    c.className = "cell";
    c.style.cssText = "font-size:34px;line-height:70px";
    c.addEventListener("click", function () {
      if (open.length === 2 || c.textContent) return;
      c.textContent = icon;
      open.push(c);
      if (open.length < 2) return;
      moves++;
      s.msg.textContent = "Moves: " + moves;
      const match = open[0].textContent === icon;
      if (match) pairs++;
      setTimeout(function () {
        if (!s.alive()) return;
        if (!match) open.forEach(function (x) { x.textContent = ""; });
        open = [];
        if (pairs === 8) endRound("Card Match", "Memory", Math.max(0, 8 - Math.floor(Math.max(0, moves - 12) / 2)), 8, startCards);
      }, 700);
    });
    s.play.appendChild(c);
  });
}

function startOdd() {
  const s = gameScreen("Odd One Out", "Find the one that is different. 6 seconds per round.");
  const sets = [["O", "Q"], ["E", "F"], ["😀", "😃"], ["8", "3"], ["M", "N"], ["🌕", "🌖"], ["b", "d"], ["6", "9"]];
  let round = 0, correct = 0, timer = null;
  function next() {
    if (!s.alive()) return;
    if (round === sets.length) return endRound("Odd One Out", "Focus & Speed", correct, sets.length, startOdd);
    const pair = sets[round++], odd = rand(0, 24);
    s.msg.textContent = "Round " + round + " of " + sets.length;
    s.play.innerHTML = "";
    s.play.style.cssText = "display:grid;grid-template-columns:repeat(5,52px);gap:4px;justify-content:center";
    let done = false;
    function answer(ok) {
      if (done || !s.alive()) return;
      done = true;
      clearTimeout(timer);
      if (ok) correct++;
      next();
    }
    for (let i = 0; i < 25; i++) {
      const b = makeButton(pair[i === odd ? 1 : 0], function () { answer(i === odd); });
      b.style.cssText = "margin:0;padding:12px 0;font-size:20px";
      s.play.appendChild(b);
    }
    timer = setTimeout(function () { answer(false); }, 6000);
  }
  next();
}

function startScramble() {
  const s = gameScreen("Word Scramble", "Unscramble the letters and press Enter.");
  const words = mix("planet garden bridge silver rocket orange window flower market castle jungle pencil".split(" ")).slice(0, 5);
  let index = 0, correct = 0;
  const q = document.createElement("div");
  q.className = "sequence";
  const input = document.createElement("input");
  input.style.cssText = "max-width:240px;text-align:center";
  s.play.append(q, input, document.createElement("br"), makeButton("Submit / Skip", check));
  input.addEventListener("keydown", function (e) { if (e.key === "Enter" && input.value.trim()) check(); });
  function sortLetters(w) { return w.split("").sort().join(""); }
  function show() {
    let t = words[index];
    while (t === words[index]) t = mix(t.split("")).join("");
    q.textContent = t.toUpperCase();
    input.value = "";
    input.focus();
  }
  function check() {
    const w = words[index], v = input.value.trim().toLowerCase();
    const ok = v === w || (sortLetters(v) === sortLetters(w) && WORD_SET.has(v));
    if (ok) correct++;
    s.msg.textContent = ok ? "Correct!" : "It was " + w.toUpperCase();
    index++;
    if (index === words.length) return endRound("Word Scramble", "Language", correct, words.length, startScramble);
    show();
  }
  show();
}
