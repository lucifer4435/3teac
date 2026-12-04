// ========== SONS (Web Audio API) ==========
let audioCtx = null;
let soundEnabled = true;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (soundEnabled && audioCtx.state === 'suspended') audioCtx.resume();
}

function playTone(freq, duration, type = 'sine', volume = 0.15) {
  if (!soundEnabled || !audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + duration);
}

function playCorrect() {
  playTone(523, 0.08, 'sine', 0.12); // C5
  setTimeout(() => playTone(659, 0.08, 'sine', 0.12), 80); // E5
  setTimeout(() => playTone(784, 0.12, 'sine', 0.15), 160); // G5
}

function playPresent() {
  playTone(440, 0.1, 'triangle', 0.1);
}

function playAbsent() {
  playTone(220, 0.12, 'sawtooth', 0.06);
}

function playWin() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, i) => setTimeout(() => playTone(n, 0.18, 'sine', 0.14), i * 100));
}

function playLose() {
  playTone(300, 0.2, 'sawtooth', 0.08);
  setTimeout(() => playTone(220, 0.3, 'sawtooth', 0.08), 180);
}

function playType() {
  playTone(600 + Math.random() * 100, 0.04, 'square', 0.04);
}

function playHint() {
  playTone(880, 0.1, 'sine', 0.1);
  setTimeout(() => playTone(1100, 0.12, 'sine', 0.1), 100);
}

// ========== PURPURINAS (à frente de tudo) ==========
const glitterCanvas = document.createElement('canvas');
glitterCanvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:999;pointer-events:none;';
document.body.appendChild(glitterCanvas);
const gctx = glitterCanvas.getContext('2d');
let glitter = [];
let glitterRunning = false;
const CORES_GLITTER = ['#fde047','#f472b6','#60a5fa','#34d399','#fb923c','#c084fc','#ffffff'];

function sizeGlitter() {
  glitterCanvas.width = window.innerWidth;
  glitterCanvas.height = window.innerHeight;
}
window.addEventListener('resize', sizeGlitter);
sizeGlitter();

function launchGlitter(qtd = 160) {
  const W = glitterCanvas.width;
  for (let i = 0; i < qtd; i++) {
    const lado = i % 3; // 0 esquerda, 1 direita, 2 topo
    glitter.push({
      x: lado === 0 ? 0 : lado === 1 ? W : Math.random() * W,
      y: lado === 2 ? -10 : glitterCanvas.height * 0.45,
      vx: lado === 0 ? 3 + Math.random() * 7 : lado === 1 ? -(3 + Math.random() * 7) : (Math.random() - 0.5) * 4,
      vy: lado === 2 ? 1 + Math.random() * 3 : -(6 + Math.random() * 9),
      size: 3 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.4,
      cor: CORES_GLITTER[Math.floor(Math.random() * CORES_GLITTER.length)],
      estrela: Math.random() < 0.35,
      vida: 0,
      max: 160 + Math.random() * 100
    });
  }
  if (!glitterRunning) { glitterRunning = true; requestAnimationFrame(animGlitter); }
}

function animGlitter() {
  gctx.clearRect(0, 0, glitterCanvas.width, glitterCanvas.height);
  glitter = glitter.filter(p => p.vida < p.max && p.y < glitterCanvas.height + 20);
  for (const p of glitter) {
    p.vida++;
    p.vy += 0.18;          // gravidade
    p.vx *= 0.99;
    p.x += p.vx; p.y += p.vy; p.rot += p.vr;
    const brilho = 0.55 + 0.45 * Math.sin(p.vida * 0.4 + p.x);   // cintilar
    gctx.save();
    gctx.translate(p.x, p.y);
    gctx.rotate(p.rot);
    gctx.globalAlpha = Math.max(0, Math.min(1, (1 - p.vida / p.max) * 1.4)) * brilho;
    gctx.fillStyle = p.cor;
    if (p.estrela) {
      gctx.beginPath();
      for (let k = 0; k < 4; k++) {
        gctx.lineTo(0, -p.size * 1.6); gctx.rotate(Math.PI / 4);
        gctx.lineTo(0, -p.size * 0.5); gctx.rotate(Math.PI / 4);
      }
      gctx.fill();
    } else {
      gctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    }
    gctx.restore();
  }
  if (glitter.length) requestAnimationFrame(animGlitter);
  else { glitterRunning = false; gctx.clearRect(0, 0, glitterCanvas.width, glitterCanvas.height); }
}

// ========== FUNDO REATIVO (partículas) ==========
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let particleMode = 'normal'; // normal | win | lose

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Particle {
  constructor(burst = false) {
    this.reset(burst);
  }
  reset(burst = false) {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.size = Math.random() * 2.5 + 0.5;
    this.speedX = (Math.random() - 0.5) * 0.4;
    this.speedY = (Math.random() - 0.5) * 0.4;
    this.opacity = Math.random() * 0.4 + 0.1;
    this.color = particleMode === 'win' ? `rgba(34,197,94,${this.opacity})` :
                 particleMode === 'lose' ? `rgba(239,68,68,${this.opacity})` :
                 `rgba(56,189,248,${this.opacity})`;
    if (burst) {
      this.x = canvas.width / 2 + (Math.random() - 0.5) * 100;
      this.y = canvas.height / 2 + (Math.random() - 0.5) * 80;
      this.speedX = (Math.random() - 0.5) * 6;
      this.speedY = (Math.random() - 0.5) * 6;
      this.size = Math.random() * 3 + 1;
      this.life = 60;
    } else {
      this.life = Infinity;
    }
  }
  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    if (this.life !== Infinity) {
      this.life--;
      this.opacity = Math.max(0, this.life / 60);
      this.color = particleMode === 'win' ? `rgba(34,197,94,${this.opacity})` :
                   `rgba(239,68,68,${this.opacity})`;
    }
    if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height || this.life <= 0) {
      if (this.life === Infinity) this.reset();
    }
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }
}

function initParticles() {
  particles = [];
  const count = Math.min(80, Math.floor(canvas.width * canvas.height / 12000));
  for (let i = 0; i < count; i++) particles.push(new Particle());
}
initParticles();

function burstParticles(count = 30) {
  for (let i = 0; i < count; i++) particles.push(new Particle(true));
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach((p, i) => {
    p.update();
    p.draw();
    if (p.life !== Infinity && p.life <= 0) particles.splice(i, 1);
  });
  requestAnimationFrame(animateParticles);
}
animateParticles();

function setParticleMode(mode) {
  particleMode = mode;
  particles.forEach(p => {
    if (p.life === Infinity) {
      p.color = mode === 'win' ? `rgba(34,197,94,${p.opacity})` :
                mode === 'lose' ? `rgba(239,68,68,${p.opacity})` :
                `rgba(56,189,248,${p.opacity})`;
    }
  });
}

// ========== JOGO ==========
let words = [];

async function carregarPalavras() {
  try {
    const res = await fetch('palavras.json');
    if (!res.ok) throw new Error('Falha ao carregar JSON');
    words = await res.json();
  } catch (e) {
    console.error('Erro ao carregar palavras.json:', e);
    words = [
      {
        word: "ATENUACAO",
        display: "ATENUAÇÃO",
        hint: "Perda de potência do sinal à medida que se propaga pelo meio.",
        def: "Atenuação: redução da amplitude/potência de um sinal durante a sua propagação no meio de transmissão. Mede-se normalmente em dB."
      }
    ];
  }
  document.querySelectorAll('.total-rondas').forEach(el => el.textContent = words.length);
  document.getElementById('roundLabel').textContent = `Ronda 1/${words.length}`;
}

carregarPalavras();

let currentRound = 0;
let currentGuess = "";
let guesses = [];
let gameOver = false;
let score = 0;
let maxAttempts = 6;

const keyboardLayout = [
  ["Q","W","E","R","T","Y","U","I","O","P"],
  ["A","S","D","F","G","H","J","K","L"],
  ["ENTER","Z","X","C","V","B","N","M","⌫"]
];

async function startGame() {
  if (!words.length) await carregarPalavras();
  initAudio();
  document.getElementById("startScreen").style.display = "none";
  document.getElementById("gameScreen").style.display = "block";
  currentRound = 0;
  score = 0;
  ganhosPartida = 0;
  setParticleMode('normal');
  document.body.classList.remove('win-flash', 'lose-flash');
  startRound();
}

function startRound() {
  gameOver = false;
  currentGuess = "";
  guesses = [];
  maxAttempts = 6;
  dicaUsada = false;
  ganhoRonda = 0;
  comprados = {};
  document.getElementById("extraClues").innerHTML = "";
  document.getElementById("message").textContent = "";
  document.getElementById("resultCard").classList.remove("show");
  document.getElementById("hintBox").classList.remove("show");
  const hb = document.getElementById("hintBtn");
  hb.disabled = false;
  hb.style.display = "";
  document.getElementById("keyboard").style.display = "flex";
  document.body.classList.remove('win-flash', 'lose-flash');
  setParticleMode('normal');

  const word = words[currentRound].word;
  document.getElementById("roundLabel").textContent = `Ronda ${currentRound + 1}/${words.length}`;
  document.getElementById("progressFill").style.width = `${((currentRound + 1) / words.length) * 100}%`;
  document.getElementById("attemptsLeft").textContent = `${maxAttempts} tentativas`;

  const board = document.getElementById("board");
  board.innerHTML = "";
  for (let r = 0; r < maxAttempts; r++) {
    const row = document.createElement("div");
    row.className = "row";
    row.id = `row-${r}`;
    for (let c = 0; c < word.length; c++) {
      const tile = document.createElement("div");
      tile.className = "tile";
      tile.id = `tile-${r}-${c}`;
      row.appendChild(tile);
    }
    board.appendChild(row);
  }

  // Ajustar tamanho das letras para palavras longas
  const tiles = document.querySelectorAll(".tile");
  if (word.length > 10) {
    tiles.forEach(t => { t.style.width = "32px"; t.style.height = "36px"; t.style.fontSize = "1rem"; });
  } else if (word.length > 8) {
    tiles.forEach(t => { t.style.width = "38px"; t.style.height = "42px"; t.style.fontSize = "1.15rem"; });
  }

  buildKeyboard();
  updateCurrentRow();
}

function buildKeyboard() {
  const kb = document.getElementById("keyboard");
  kb.innerHTML = "";
  keyboardLayout.forEach(row => {
    const r = document.createElement("div");
    r.className = "kb-row";
    row.forEach(key => {
      const btn = document.createElement("button");
      btn.className = "key" + (key === "ENTER" || key === "⌫" ? " wide" : "");
      btn.textContent = key;
      btn.dataset.key = key;
      btn.onclick = () => handleKey(key);
      r.appendChild(btn);
    });
    kb.appendChild(r);
  });
}

function handleKey(key) {
  if (gameOver || lojaAberta) return;
  if (key === "ENTER") {
    submitGuess();
  } else if (key === "⌫") {
    if (currentGuess.length > 0) {
      currentGuess = currentGuess.slice(0, -1);
      playType();
      updateCurrentRow();
    }
  } else if (currentGuess.length < words[currentRound].word.length && /^[A-Z]$/.test(key)) {
    currentGuess += key;
    playType();
    updateCurrentRow();
  }
}

function updateCurrentRow() {
  const word = words[currentRound].word;
  const rowIdx = guesses.length;
  for (let c = 0; c < word.length; c++) {
    const tile = document.getElementById(`tile-${rowIdx}-${c}`);
    if (c < currentGuess.length) {
      tile.textContent = currentGuess[c];
      tile.classList.add("filled");
    } else {
      tile.textContent = "";
      tile.classList.remove("filled");
    }
  }
}

// ---------- Validação: só tentativas que sejam palavras reais ----------
const termosLocais = new Set(["REPETIDOR","BLINDAGEM","INTERVALO","CODIFICAR","INTERFACE","COMUTADOR","SEQUENCIA","ENQUADRAR","MENSAGENS","ESPECTRAL","DEMODULAR","PORTADORA","ANALOGICO","CABECALHO","PROTOCOLO","SINCRONIA","BIT","BYTE","BITS","BYTES","HERTZ","ATENUACAO","DISTORCAO","INTERFERENCIA","SIMPLEX","DUPLEX","AMPLITUDE","FREQUENCIA","FASE","MODULACAO","RUIDO","TRAMA","MULTIPLEXAGEM","DEMODULACAO","PORTADORA","CODIFICACAO","DIAFONIA","LARGURA","DEBITO","BINARIO","ANALOGICO","DIGITAL","SERIE","PARALELO","SINCRONA","ASSINCRONA","TRANSMISSAO","COMUNICACAO","PERTURBACAO","SINAL","CANAL","BANDA","EMISSOR","RECETOR","CABECALHO","PROTOCOLO","TEMPORIZACAO","ATRASO","LATENCIA","CAPACIDADE","VELOCIDADE","TRANSFERENCIA","BIDIRECIONAL","UNIDIRECIONAL"]);
const cacheValidas = {};
let aValidar = false;

function dobrar(t) {
  return t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z]/g, "").toUpperCase();
}

// ---------- Verificação offline: a palavra tem de "parecer" português ----------
const VOG = "AEIOU";
const eV = c => VOG.includes(c);
const GRUPOS_OK = new Set(["BL","BR","CL","CR","DR","FL","FR","GL","GR","PL","PR","TR","TL","VR","CH","LH","NH","CT","PT","BS","BT","GN","PN","PS","TM","DM","DV","FT","CN","TN","XC","XT","XP","SC","SP","ST","SB","SD","SF","SG","SM","SN","SV","SQ","SL"]);
const CODA = "RSLNMZ"; // consoantes que podem fechar sílaba antes de outra consoante
const INICIO_OK = new Set(["BL","BR","CL","CR","DR","FL","FR","GL","GR","PL","PR","TR","TL","VR","CH","PS","PN","GN","PT","TM"]);
const TRIPLOS_OK = new Set(["NST","RST","NSC","NSP","NCT","MPT","NPT","LST","RSP","NSF","NGL","NGR","NSB","NSM","RCT","LCT","CTR","PTR","CTL","BTR"]);
const QUATRO_OK = new Set(["NSTR","NSCR","NSPR","NSTL","MSTR","RSTR"]);

function parecePortugues(g) {
  if (!/^[A-Z]+$/.test(g)) return false;
  const n = g.length;
  let vog = 0;
  for (const c of g) if (eV(c)) vog++;
  if (vog === 0 || vog / n < 0.25) return false;
  if (!"AEIOULRSMZXN".includes(g[n - 1])) return false;          // terminação inválida
  for (let i = 0; i < n - 1; i++) {                               // letras dobradas
    if (g[i] === g[i + 1]) {
      const d = g[i] + g[i + 1];
      if (!["RR","SS","CC","EE","OO"].includes(d)) return false;
      if (i + 2 < n && g[i + 2] === g[i]) return false;
    }
  }
  // sequências de consoantes
  let i = 0;
  while (i < n) {
    if (eV(g[i])) { i++; continue; }
    let j = i;
    while (j < n && !eV(g[j])) j++;
    const run = g.slice(i, j);
    if (i === 0 && run.length >= 2 && !INICIO_OK.has(run.slice(0, 2))) return false;
    if (i === 0 && run.length > 2) return false;
    if (run.length === 2 && !(run === "RR" || run === "SS" || run === "CC")) {
      const ok = GRUPOS_OK.has(run) || (CODA.includes(run[0]) && run[0] !== run[1] && i > 0);
      if (!ok) return false;
    }
    if (run.length === 3 && i > 0 && !TRIPLOS_OK.has(run) && !(CODA.includes(run[0]) && GRUPOS_OK.has(run.slice(1)))) return false;
    if (run.length === 4 && !QUATRO_OK.has(run)) return false;
    if (run.length > 4) return false;
    i = j;
  }
  // padrões repetidos (ex.: GESGESGES)
  if (n >= 6) {
    for (let k = 0; k + 3 <= n; k++) {
      const tri = g.slice(k, k + 3);
      if (g.indexOf(tri, k + 3) !== -1) return false;
    }
  }
  return true;
}

// devolve true/false, ou null se não conseguir consultar o dicionário online
async function consultaOnline(g) {
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 3500);
    const url = "https://pt.wiktionary.org/w/api.php?action=opensearch&limit=10&format=json&origin=*&search=" + encodeURIComponent(g.toLowerCase());
    const r = await fetch(url, { signal: ctl.signal });
    clearTimeout(t);
    if (!r.ok) return null;
    const j = await r.json();
    if (!Array.isArray(j) || !Array.isArray(j[1])) return null;
    return j[1].some(titulo => dobrar(titulo) === g);
  } catch (e) {
    return null;
  }
}

async function palavraExiste(g) {
  if (termosLocais.has(g) || g === words[currentRound].word) return true;
  if (!parecePortugues(g)) return false;           // sequências impossíveis: rejeitar sempre
  if (g in cacheValidas) return cacheValidas[g];
  const online = await consultaOnline(g);
  if (online === null) return true;                // sem dicionário online: passou na verificação offline
  cacheValidas[g] = online;
  return online;
}

async function submitGuess() {
  if (aValidar) return;
  const target = words[currentRound].word;
  if (currentGuess.length !== target.length) {
    showMessage("A palavra tem " + target.length + " letras!", "error");
    playAbsent();
    return;
  }
  aValidar = true;
  showMessage("A verificar palavra…", "");
  const existe = await palavraExiste(currentGuess);
  aValidar = false;
  if (gameOver) return;
  if (!existe) {
    showMessage("Essa palavra não existe! Tenta outra.", "error");
    playAbsent();
    return;
  }
  showMessage("", "");
  commitGuess();
}

function commitGuess() {
  const target = words[currentRound].word;

  guesses.push(currentGuess);
  const rowIdx = guesses.length - 1;
  const result = evaluateGuess(currentGuess, target);

  // Color tiles + sons
  let hasCorrect = false, hasPresent = false;
  for (let c = 0; c < target.length; c++) {
    const tile = document.getElementById(`tile-${rowIdx}-${c}`);
    tile.classList.remove("filled");
    tile.classList.add(result[c]);
    if (result[c] === "correct") hasCorrect = true;
    if (result[c] === "present") hasPresent = true;
  }

  // Sons sequenciais por letra
  result.forEach((r, i) => {
    setTimeout(() => {
      if (r === "correct") playCorrect();
      else if (r === "present") playPresent();
      else playAbsent();
    }, i * 70);
  });

  updateKeyboardColors(currentGuess, result);

  document.getElementById("attemptsLeft").textContent = `${maxAttempts - guesses.length} tentativas`;

  if (currentGuess === target) {
    score++;
    ganhoRonda = 100 + 30 * (maxAttempts - guesses.length) + (dicaUsada ? 0 : 20);
    pontos += ganhoRonda;
    ganhosPartida += ganhoRonda;
    guardarPontos();
    setTimeout(() => endRound(true), 600);
  } else if (guesses.length >= maxAttempts) {
    setTimeout(() => endRound(false), 600);
  } else {
    currentGuess = "";
    showMessage("", "");
  }
}

function evaluateGuess(guess, target) {
  const result = Array(target.length).fill("absent");
  const targetArr = target.split("");
  const guessArr = guess.split("");

  for (let i = 0; i < target.length; i++) {
    if (guessArr[i] === targetArr[i]) {
      result[i] = "correct";
      targetArr[i] = null;
      guessArr[i] = null;
    }
  }
  for (let i = 0; i < target.length; i++) {
    if (guessArr[i] === null) continue;
    const idx = targetArr.indexOf(guessArr[i]);
    if (idx !== -1) {
      result[i] = "present";
      targetArr[idx] = null;
    }
  }
  return result;
}

function updateKeyboardColors(guess, result) {
  for (let i = 0; i < guess.length; i++) {
    const letter = guess[i];
    const status = result[i];
    const keyBtn = document.querySelector(`.key[data-key="${letter}"]`);
    if (!keyBtn) continue;
    if (status === "correct") {
      keyBtn.classList.remove("present", "absent");
      keyBtn.classList.add("correct");
    } else if (status === "present" && !keyBtn.classList.contains("correct")) {
      keyBtn.classList.remove("absent");
      keyBtn.classList.add("present");
    } else if (status === "absent" && !keyBtn.classList.contains("correct") && !keyBtn.classList.contains("present")) {
      keyBtn.classList.add("absent");
    }
  }
}

function endRound(won) {
  gameOver = true;
  if (lojaAberta) fecharLoja();
  document.getElementById("hintBtn").style.display = "none";
  document.getElementById("resultPoints").textContent = won
    ? `+${ganhoRonda} pontos 🪙 (100 base + 30 por tentativa que sobrou${dicaUsada ? "" : " + 20 por não pedires dica"})`
    : "Sem pontos nesta ronda";
  document.getElementById("keyboard").style.display = "none";
  const card = document.getElementById("resultCard");
  const title = document.getElementById("resultTitle");
  const wordEl = document.getElementById("resultWord");
  const defEl = document.getElementById("resultDef");

  if (won) {
    title.innerHTML = "✅ Acertaste!";
    title.style.color = "var(--green)";
    showMessage("Muito bem!", "success");
    playWin();
    setParticleMode('win');
    document.body.classList.add('win-flash');
    burstParticles(40);
    launchGlitter(160);
  } else {
    title.innerHTML = "❌ Esgotaste as tentativas";
    title.style.color = "#f87171";
    showMessage("A palavra era...", "error");
    playLose();
    setParticleMode('lose');
    document.body.classList.add('lose-flash');
    burstParticles(25);
  }
  wordEl.textContent = words[currentRound].display;
  defEl.textContent = words[currentRound].def;
  card.classList.add("show");

  const nextBtn = document.getElementById("nextBtn");
  nextBtn.textContent = currentRound === words.length - 1 ? "Ver Resultado Final" : "Próxima Ronda";
}

function nextRound() {
  currentRound++;
  if (currentRound >= words.length) {
    showEndScreen();
  } else {
    startRound();
  }
}

function showEndScreen() {
  document.getElementById("gameScreen").style.display = "none";
  document.getElementById("endScreen").style.display = "block";
  document.getElementById("finalScore").textContent = `${score} / ${words.length}`;
  let msg = "";
  const pct = score / words.length;
  if (score === words.length) msg = "Perfeito! Dominas os conceitos de transmissão de dados.";
  else if (pct >= 0.8) msg = "Excelente desempenho! Quase perfeito.";
  else if (pct >= 0.6) msg = "Bom trabalho! Continua a estudar os conceitos.";
  else msg = "Revisa a matéria e tenta novamente. Vais conseguir!";
  document.getElementById("scoreMsg").textContent = msg;
  rankGuardado = false;
  document.getElementById("rankEntry").style.display = "";
  document.getElementById("rankBoard").innerHTML = "";
  document.getElementById("restartBtn").style.display = "none";
  document.getElementById("rankName").value = "";
  document.getElementById("rankSave").disabled = true;
  setTimeout(() => document.getElementById("rankName").focus(), 300);
  document.getElementById("endPoints").textContent = `🪙 Ganhaste ${ganhosPartida} pontos nesta partida · Total: ${pontos}`;
  if (pct >= 0.8) {
    setParticleMode('win');
    document.body.classList.add('win-flash');
    burstParticles(50);
    launchGlitter(score === words.length ? 280 : 200);
    playWin();
  }
}

// ========== RANKING TOP 10 ==========
let rankMemoria = [];
function lerRank() {
  try {
    const r = JSON.parse(localStorage.getItem('pm_rank') || '[]');
    return Array.isArray(r) ? r : [];
  } catch (e) { return rankMemoria; }
}
function escreverRank(lista) {
  rankMemoria = lista;
  try { localStorage.setItem('pm_rank', JSON.stringify(lista)); } catch (e) {}
}
function ordenarRank(l) {
  return l.sort((a, b) => b.pts - a.pts || b.acertos - a.acertos || a.t - b.t);
}

function desenharRank(container, destaqueId) {
  const lista = ordenarRank(lerRank()).slice(0, 10);
  container.innerHTML = '';
  if (!lista.length) {
    const d = document.createElement('div');
    d.className = 'rank-empty';
    d.textContent = 'Ainda ninguém no ranking. Sê o primeiro!';
    container.appendChild(d);
    return;
  }
  const tb = document.createElement('table');
  tb.className = 'rank-table';
  tb.innerHTML = '<thead><tr><th>#</th><th>Nome</th><th>Acertos</th><th>Pontos</th></tr></thead>';
  const body = document.createElement('tbody');
  const medalhas = ['🥇', '🥈', '🥉'];
  lista.forEach((e, i) => {
    const tr = document.createElement('tr');
    if (e.id === destaqueId) tr.className = 'me';
    [medalhas[i] || String(i + 1), e.nome, `${e.acertos}/${e.total || words.length}`, String(e.pts)].forEach(txt => {
      const td = document.createElement('td');
      td.textContent = txt;          // textContent: nome nunca é interpretado como HTML
      tr.appendChild(td);
    });
    body.appendChild(tr);
  });
  tb.appendChild(body);
  container.appendChild(tb);
}

function abrirRanking() {
  desenharRank(document.getElementById('rankModalBody'), null);
  document.getElementById('rankOverlay').classList.add('show');
}
function fecharRanking() {
  document.getElementById('rankOverlay').classList.remove('show');
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharRanking(); });

function nomeValido() {
  return document.getElementById('rankName').value.trim().length >= 2;
}
document.getElementById('rankName').addEventListener('input', () => {
  document.getElementById('rankSave').disabled = !nomeValido();
});
document.getElementById('rankName').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && nomeValido()) guardarRanking();
});

let rankGuardado = false;
function guardarRanking() {
  if (rankGuardado || !nomeValido()) return;
  rankGuardado = true;
  const nome = document.getElementById('rankName').value.trim().replace(/\s+/g, ' ').slice(0, 20);
  const entrada = { id: 'r' + Date.now() + Math.random().toString(36).slice(2, 6), nome, pts: ganhosPartida, acertos: score, total: words.length, t: Date.now() };
  const lista = ordenarRank(lerRank().concat(entrada)).slice(0, 100);
  escreverRank(lista);
  const pos = lista.findIndex(e => e.id === entrada.id) + 1;
  document.getElementById('rankEntry').style.display = 'none';
  const board = document.getElementById('rankBoard');
  desenharRank(board, entrada.id);
  const msg = document.createElement('p');
  msg.style.cssText = 'color:#fde047;font-weight:700;';
  msg.textContent = pos <= 10 ? `🏆 Ficaste em ${pos}.º lugar do Top 10, ${nome}!` : `Ficaste em ${pos}.º lugar, ${nome}. Falta pouco para o Top 10!`;
  board.prepend(msg);
  document.getElementById('restartBtn').style.display = '';
  if (pos <= 3) launchGlitter(220);
  playWin();
}

// ========== PONTOS E LOJA ==========
let pontos = 0;
try { pontos = parseInt(localStorage.getItem('pm_pontos') || '0', 10) || 0; } catch (e) {}
let ganhosPartida = 0, ganhoRonda = 0, dicaUsada = false, lojaAberta = false, comprados = {};

const ITENS = [
  { id: 'letra',  icon: '🔤', nome: 'Revelar uma letra',   desc: 'Mostra uma letra da palavra e a sua posição.', custo: 80 },
  { id: 'limpar', icon: '🧹', nome: 'Eliminar 5 letras',   desc: 'Marca no teclado 5 letras que NÃO existem na palavra.', custo: 60 },
  { id: 'extra',  icon: '➕', nome: 'Tentativa extra',     desc: 'Acrescenta mais uma linha ao tabuleiro nesta ronda.', custo: 120 },
  { id: 'pular',  icon: '⏭️', nome: 'Saltar ronda',        desc: 'Passa à ronda seguinte e mostra a resposta (não conta como acerto).', custo: 450 },
  { id: 'festa',  icon: '🎉', nome: 'Chuva de purpurinas', desc: 'Só para festejar. Podes comprar quantas vezes quiseres.', custo: 30, repetivel: true }
];

function atualizarCarteira() {
  document.getElementById('walletPts').textContent = `🪙 ${pontos} pontos`;
  document.getElementById('shopPts').textContent = `🪙 ${pontos}`;
}
function guardarPontos() {
  try { localStorage.setItem('pm_pontos', String(pontos)); } catch (e) {}
  atualizarCarteira();
}
atualizarCarteira();

function abrirLoja() {
  lojaAberta = true;
  document.getElementById('shopMsg').textContent = '';
  renderLoja();
  document.getElementById('shopOverlay').classList.add('show');
}
function fecharLoja() {
  lojaAberta = false;
  document.getElementById('shopOverlay').classList.remove('show');
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && lojaAberta) fecharLoja(); });

function renderLoja() {
  const box = document.getElementById('shopItems');
  box.innerHTML = '';
  ITENS.forEach(it => {
    const jaComprado = !it.repetivel && comprados[it.id];
    const div = document.createElement('div');
    div.className = 'shop-item';
    div.innerHTML = `<div class="ico">${it.icon}</div><div class="info"><b>${it.nome}</b><span>${it.desc}</span></div>`;
    const b = document.createElement('button');
    b.className = 'buy-btn';
    b.textContent = jaComprado ? 'Comprado' : `${it.custo} 🪙`;
    b.disabled = jaComprado || pontos < it.custo || gameOver;
    b.onclick = () => { b.blur(); comprar(it.id); };
    div.appendChild(b);
    box.appendChild(div);
  });
  atualizarCarteira();
}

function msgLoja(t) { document.getElementById('shopMsg').textContent = t; }

function adicionarPista(texto) {
  const d = document.createElement('div');
  d.className = 'clue';
  d.textContent = texto;
  document.getElementById('extraClues').appendChild(d);
}

function comprar(id) {
  const it = ITENS.find(x => x.id === id);
  if (!it) return;
  if (gameOver) { msgLoja('Só podes comprar durante uma ronda.'); return; }
  if (!it.repetivel && comprados[id]) return;
  if (pontos < it.custo) { msgLoja('Pontos insuficientes. Acerta mais palavras!'); return; }
  const target = words[currentRound].word;
  let ok = true;

  if (id === 'letra') {
    const livres = [];
    for (let i = 0; i < target.length; i++) {
      const jaSei = guesses.some(g => g[i] === target[i]);
      if (!jaSei && !(comprados.reveladas || []).includes(i)) livres.push(i);
    }
    if (!livres.length) { msgLoja('Já descobriste todas as letras certas!'); ok = false; }
    else {
      const i = livres[Math.floor(Math.random() * livres.length)];
      (comprados.reveladas = comprados.reveladas || []).push(i);
      adicionarPista(`🔤 A letra ${i + 1} é ${target[i]}`);
    }
  } else if (id === 'limpar') {
    const candidatas = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split('').filter(l =>
      !target.includes(l) && !document.querySelector(`.key[data-key="${l}"]`).classList.contains('absent'));
    if (!candidatas.length) { msgLoja('Já não há letras erradas para eliminar.'); ok = false; }
    else {
      candidatas.sort(() => Math.random() - 0.5).slice(0, 5).forEach(l =>
        document.querySelector(`.key[data-key="${l}"]`).classList.add('absent'));
      adicionarPista('🧹 Eliminaste letras que não existem na palavra (a cinzento no teclado)');
    }
  } else if (id === 'extra') {
    const r = maxAttempts;
    maxAttempts++;
    const ref = document.querySelector('.tile');
    const row = document.createElement('div');
    row.className = 'row';
    row.id = `row-${r}`;
    for (let c = 0; c < target.length; c++) {
      const tile = document.createElement('div');
      tile.className = 'tile';
      tile.id = `tile-${r}-${c}`;
      if (ref && ref.style.width) { tile.style.width = ref.style.width; tile.style.height = ref.style.height; tile.style.fontSize = ref.style.fontSize; }
      row.appendChild(tile);
    }
    document.getElementById('board').appendChild(row);
    document.getElementById('attemptsLeft').textContent = `${maxAttempts - guesses.length} tentativas`;
    adicionarPista('➕ Tens uma tentativa extra nesta ronda');
  } else if (id === 'pular') {
    // efeito aplicado depois de descontar os pontos
  } else if (id === 'festa') {
    launchGlitter(140);
    playWin();
  }

  if (!ok) return;
  pontos -= it.custo;
  if (!it.repetivel) comprados[id] = true;
  guardarPontos();
  if (id === 'pular') { pularRonda(); return; }
  renderLoja();
  msgLoja(`Compraste: ${it.nome}!`);
  if (id !== 'festa') setTimeout(fecharLoja, 700);
}

const CUSTO_DICA = 20;
function pularRonda() {
  gameOver = true;
  fecharLoja();
  document.getElementById("hintBtn").style.display = "none";
  document.getElementById("keyboard").style.display = "none";
  document.getElementById("resultTitle").innerHTML = "⏭️ Ronda saltada";
  document.getElementById("resultTitle").style.color = "var(--accent)";
  document.getElementById("resultPoints").textContent = "Sem pontos nesta ronda";
  document.getElementById("resultWord").textContent = words[currentRound].display;
  document.getElementById("resultDef").textContent = words[currentRound].def;
  showMessage("A palavra era...", "info");
  document.getElementById("resultCard").classList.add("show");
  document.getElementById("nextBtn").textContent = currentRound === words.length - 1 ? "Ver Resultado Final" : "Próxima Ronda";
  playHint();
}

function showHint() {
  if (gameOver) return;
  if (pontos < CUSTO_DICA) {
    showMessage(`Precisas de ${CUSTO_DICA} pontos para pedir dica. Acerta palavras para ganhar mais!`, "error");
    playAbsent();
    document.getElementById("hintBtn").blur();
    return;
  }
  pontos -= CUSTO_DICA;
  guardarPontos();
  showMessage("", "");
  document.getElementById("hintText").textContent = words[currentRound].hint;
  document.getElementById("hintBox").classList.add("show");
  dicaUsada = true;
  const hb = document.getElementById("hintBtn");
  hb.disabled = true;
  hb.blur();
  playHint();
}

function showMessage(text, type) {
  const el = document.getElementById("message");
  el.textContent = text;
  el.className = "message " + (type || "");
}

// Teclado físico
document.addEventListener("keydown", (e) => {
  if (document.getElementById("gameScreen").style.display === "none") return;
  if (gameOver) return;
  const key = e.key.toUpperCase();
  if (key === "ENTER") handleKey("ENTER");
  else if (key === "BACKSPACE") handleKey("⌫");
  else if (/^[A-Z]$/.test(key)) handleKey(key);
});
  
