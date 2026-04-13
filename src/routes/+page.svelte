<script>
  import '../app.css';
  import { fly, scale, fade } from 'svelte/transition';
  import { elasticOut, cubicOut } from 'svelte/easing';
  import Board from '$lib/Board.svelte';
  import { playSound } from '$lib/sounds.js';
  import { getBestMove, WINNING_LINES, evaluate } from '$lib/ai.js';

  // ─── Game state ───────────────────────────────────────────────
  /** @type {'two-player'|'vs-ai'|null} */
  let mode = null;

  /** @type {(string|null)[]} */
  let board = Array(9).fill(null);

  /** @type {'X'|'O'} */
  let currentPlayer = 'X';

  /** @type {string|null} */
  let winner = null; // 'X', 'O', or 'draw'

  /** @type {number[]} */
  let winningCells = [];

  let scores = { X: 0, O: 0, draws: 0 };
  let aiThinking = false;

  /** @type {{ piece: number; x: number; color: string; rot: number; delay: number }[]} */
  let confettiPieces = [];
  let showConfetti = false;

  // ─── Helpers ──────────────────────────────────────────────────
  function checkResult(b) {
    for (const [a, c, d] of WINNING_LINES) {
      if (b[a] && b[a] === b[c] && b[a] === b[d]) {
        return { winner: b[a], cells: [a, c, d] };
      }
    }
    if (b.every(cell => cell !== null)) return { winner: 'draw', cells: [] };
    return null;
  }

  function playerLabel(p) {
    if (mode === 'vs-ai' && p === 'O') return 'AI';
    return `Player ${p}`;
  }

  function spawnConfetti() {
    const colors = ['#ff6b6b','#4ecdc4','#ffe66d','#a29bfe','#fd79a8','#55efc4','#fdcb6e'];
    confettiPieces = Array.from({ length: 28 }, (_, i) => ({
      piece: i,
      x: Math.random() * 100,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * 360,
      delay: Math.random() * 0.6
    }));
    showConfetti = true;
    setTimeout(() => { showConfetti = false; }, 2800);
  }

  // ─── Core game logic ──────────────────────────────────────────
  function applyMove(index) {
    if (board[index] || winner) return false;

    const next = [...board];
    next[index] = currentPlayer;
    board = next;
    playSound('place');

    const result = checkResult(board);
    if (result) {
      winner = result.winner;
      winningCells = result.cells;
      if (winner === 'draw') {
        scores = { ...scores, draws: scores.draws + 1 };
        playSound('draw');
      } else {
        scores = { ...scores, [winner]: scores[winner] + 1 };
        playSound('win');
        spawnConfetti();
      }
      return true;
    }

    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    return true;
  }

  async function handleCellClick(event) {
    const index = event.detail;
    if (aiThinking || winner) return;

    const moved = applyMove(index);
    if (!moved) return;

    // AI responds if vs-ai mode and O's turn and game ongoing
    if (mode === 'vs-ai' && !winner && currentPlayer === 'O') {
      aiThinking = true;
      await new Promise(r => setTimeout(r, 550));
      const move = getBestMove([...board]);
      if (move !== -1) applyMove(move);
      aiThinking = false;
    }
  }

  function resetGame() {
    board = Array(9).fill(null);
    currentPlayer = 'X';
    winner = null;
    winningCells = [];
    aiThinking = false;
    showConfetti = false;
  }

  function selectMode(m) {
    mode = m;
    scores = { X: 0, O: 0, draws: 0 };
    playSound('select');
    resetGame();
  }

  // ─── Reactive derived ─────────────────────────────────────────
  $: statusText = winner
    ? winner === 'draw'
      ? "It's a Draw! 🤝"
      : `${playerLabel(winner)} Wins! 🎉`
    : aiThinking
    ? 'AI is thinking… 🤔'
    : `${playerLabel(currentPlayer)}'s Turn`;

  $: statusClass = winner
    ? winner === 'draw' ? 'status-draw' : `status-win status-${winner.toLowerCase()}`
    : 'status-playing';
</script>

<svelte:head>
  <title>Tic Tac Toe</title>
  <meta name="description" content="A beautiful, playful Tic Tac Toe game built with SvelteKit" />
</svelte:head>

<!-- ─── Confetti ─────────────────────────────────────── -->
{#if showConfetti}
  <div class="confetti-stage" aria-hidden="true">
    {#each confettiPieces as p (p.piece)}
      <div
        class="confetti-piece"
        style="
          left: {p.x}vw;
          background: {p.color};
          animation-delay: {p.delay}s;
          --rot: {p.rot}deg;
        "
        in:fade={{ duration: 100 }}
      />
    {/each}
  </div>
{/if}

<!-- ─── Main layout ──────────────────────────────────── -->
<main>
  <div class="page">

    <!-- Title -->
    <header in:fly={{ y: -36, duration: 550, easing: cubicOut }}>
      <h1 class="title">
        <span class="tx">X</span>
        Tic Tac Toe
        <span class="to">O</span>
      </h1>
    </header>

    <!-- ─── Mode selector ─── -->
    {#if !mode}
      <section class="card mode-card" in:scale={{ duration: 450, easing: elasticOut, start: 0.8 }}>
        <p class="subtitle">Choose your game mode</p>
        <div class="mode-grid">
          <button class="mode-btn" on:click={() => selectMode('two-player')}>
            <span class="mode-icon">👥</span>
            <span class="mode-name">2 Players</span>
            <span class="mode-desc">Take turns with a friend</span>
          </button>
          <button class="mode-btn" on:click={() => selectMode('vs-ai')}>
            <span class="mode-icon">🤖</span>
            <span class="mode-name">vs AI</span>
            <span class="mode-desc">Challenge the computer</span>
          </button>
        </div>
      </section>

    <!-- ─── Game screen ─── -->
    {:else}
      <section class="game" in:fly={{ y: 40, duration: 420, easing: cubicOut }}>

        <!-- Score board -->
        <div class="scoreboard">
          <div class="score-col score-x" class:active-turn={currentPlayer === 'X' && !winner && !aiThinking}>
            <span class="score-who">{playerLabel('X')}</span>
            {#key scores.X}
              <span class="score-num" in:scale={{ duration: 250, easing: elasticOut, start: 0.5 }}>{scores.X}</span>
            {/key}
          </div>
          <div class="score-col score-draws">
            <span class="score-who">Draws</span>
            {#key scores.draws}
              <span class="score-num" in:scale={{ duration: 250, easing: elasticOut, start: 0.5 }}>{scores.draws}</span>
            {/key}
          </div>
          <div class="score-col score-o" class:active-turn={currentPlayer === 'O' && !winner && !aiThinking}>
            <span class="score-who">{playerLabel('O')}</span>
            {#key scores.O}
              <span class="score-num" in:scale={{ duration: 250, easing: elasticOut, start: 0.5 }}>{scores.O}</span>
            {/key}
          </div>
        </div>

        <!-- Status pill -->
        <div class="status-wrap">
          {#key statusText}
            <div
              class="status-pill {statusClass}"
              in:fly={{ y: 12, duration: 260, easing: cubicOut }}
            >
              {statusText}
            </div>
          {/key}
        </div>

        <!-- Board -->
        <Board
          {board}
          {winningCells}
          disabled={!!winner || aiThinking}
          {currentPlayer}
          on:cellclick={handleCellClick}
        />

        <!-- Action buttons -->
        <div class="actions">
          <button class="btn btn-primary" on:click={resetGame}>
            {winner ? '🎮 Play Again' : '🔄 New Game'}
          </button>
          <button class="btn btn-ghost" on:click={() => { mode = null; resetGame(); }}>
            ← Change Mode
          </button>
        </div>

      </section>
    {/if}

  </div>
</main>

<style>
  /* ─── Layout ─────────────────────────────────────────────── */
  main {
    min-height: 100vh;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px 16px;
  }

  .page {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 28px;
    width: 100%;
    max-width: 440px;
  }

  /* ─── Title ──────────────────────────────────────────────── */
  header {
    text-align: center;
  }

  .title {
    font-size: clamp(1.8rem, 6vw, 2.5rem);
    font-weight: 900;
    color: white;
    letter-spacing: -0.5px;
    text-shadow: 0 3px 16px rgba(0, 0, 0, 0.2);
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .tx {
    color: #ff6b6b;
    background: white;
    border-radius: 10px;
    padding: 2px 10px;
    text-shadow: none;
    box-shadow: 0 4px 12px rgba(255, 107, 107, 0.4);
  }

  .to {
    color: #4ecdc4;
    background: white;
    border-radius: 10px;
    padding: 2px 10px;
    text-shadow: none;
    box-shadow: 0 4px 12px rgba(78, 205, 196, 0.4);
  }

  /* ─── Card shell ─────────────────────────────────────────── */
  .card {
    background: rgba(255, 255, 255, 0.97);
    border-radius: 24px;
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.18);
    padding: 32px 28px;
    width: 100%;
  }

  /* ─── Mode selector ──────────────────────────────────────── */
  .mode-card {
    text-align: center;
  }

  .subtitle {
    font-size: 1.05rem;
    color: #6b7a8d;
    margin-bottom: 24px;
    font-weight: 500;
  }

  .mode-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
  }

  .mode-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 24px 12px;
    background: #f4f6fb;
    border: 2.5px solid #e4e8f0;
    border-radius: 18px;
    transition: all 0.2s ease;
    text-align: center;
  }

  .mode-btn:hover {
    background: linear-gradient(135deg, #f0f4ff, #f8f0ff);
    border-color: #a29bfe;
    transform: translateY(-3px);
    box-shadow: 0 10px 28px rgba(102, 126, 234, 0.22);
  }

  .mode-btn:active {
    transform: translateY(0);
  }

  .mode-icon {
    font-size: 2.2rem;
    line-height: 1;
    margin-bottom: 2px;
  }

  .mode-name {
    font-size: 1.05rem;
    font-weight: 800;
    color: #2d3748;
  }

  .mode-desc {
    font-size: 0.78rem;
    color: #8a96a8;
    font-weight: 500;
  }

  /* ─── Game section ───────────────────────────────────────── */
  .game {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
    width: 100%;
  }

  /* ─── Scoreboard ─────────────────────────────────────────── */
  .scoreboard {
    background: rgba(255, 255, 255, 0.97);
    border-radius: 20px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    width: 100%;
    overflow: hidden;
  }

  .score-col {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 14px 8px;
    gap: 4px;
    position: relative;
    transition: background 0.25s ease;
  }

  .score-col::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 12%;
    right: 12%;
    height: 3px;
    border-radius: 2px;
    opacity: 0;
    transition: opacity 0.25s ease;
  }

  .score-x::after  { background: #ff6b6b; }
  .score-o::after  { background: #4ecdc4; }

  .score-col.active-turn {
    background: #fafbff;
  }
  .score-col.active-turn::after {
    opacity: 1;
  }

  .score-draws {
    border-left: 1px solid #edf0f5;
    border-right: 1px solid #edf0f5;
  }

  .score-who {
    font-size: 0.72rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #9aa5b4;
  }

  .score-num {
    font-size: 2rem;
    font-weight: 900;
    line-height: 1;
    display: block;
  }

  .score-x .score-num  { color: #ff6b6b; }
  .score-o .score-num  { color: #4ecdc4; }
  .score-draws .score-num { color: #b0bec5; }

  /* ─── Status pill ────────────────────────────────────────── */
  .status-wrap {
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .status-pill {
    padding: 8px 20px;
    border-radius: 999px;
    font-size: 0.9rem;
    font-weight: 700;
    letter-spacing: 0.01em;
    white-space: nowrap;
  }

  .status-playing {
    background: rgba(255, 255, 255, 0.22);
    color: white;
  }

  .status-win.status-x {
    background: #ff6b6b;
    color: white;
    box-shadow: 0 4px 16px rgba(255, 107, 107, 0.5);
  }

  .status-win.status-o {
    background: #4ecdc4;
    color: white;
    box-shadow: 0 4px 16px rgba(78, 205, 196, 0.5);
  }

  .status-draw {
    background: rgba(255, 255, 255, 0.9);
    color: #5a6272;
  }

  /* ─── Action buttons ─────────────────────────────────────── */
  .actions {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
    justify-content: center;
  }

  .btn {
    padding: 12px 24px;
    border-radius: 14px;
    font-size: 0.92rem;
    font-weight: 700;
    transition: all 0.18s ease;
    letter-spacing: 0.01em;
  }

  .btn:hover {
    transform: translateY(-2px);
  }

  .btn:active {
    transform: translateY(0);
  }

  .btn-primary {
    background: white;
    color: #5a4bbd;
    box-shadow: 0 4px 16px rgba(255, 255, 255, 0.3);
  }

  .btn-primary:hover {
    box-shadow: 0 8px 24px rgba(255, 255, 255, 0.4);
  }

  .btn-ghost {
    background: rgba(255, 255, 255, 0.15);
    color: rgba(255, 255, 255, 0.9);
    border: 1.5px solid rgba(255, 255, 255, 0.3);
  }

  .btn-ghost:hover {
    background: rgba(255, 255, 255, 0.25);
  }

  /* ─── Confetti ───────────────────────────────────────────── */
  .confetti-stage {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 9999;
    overflow: hidden;
  }

  .confetti-piece {
    position: absolute;
    top: -16px;
    width: 10px;
    height: 10px;
    border-radius: 2px;
    animation: confettiFall 2s ease-in forwards;
    transform-origin: center;
  }

  @keyframes confettiFall {
    0%   { top: -16px;   transform: rotate(0deg)   translateX(0); opacity: 1; }
    70%  { opacity: 1; }
    100% { top: 105vh;   transform: rotate(var(--rot, 540deg)) translateX(40px); opacity: 0; }
  }

  /* ─── Responsive ─────────────────────────────────────────── */
  @media (max-width: 480px) {
    .page { gap: 20px; }
    .card { padding: 24px 16px; }
    .mode-grid { gap: 10px; }
    .mode-btn { padding: 18px 8px; }
    .score-num { font-size: 1.7rem; }
  }
</style>
