<script>
  import { scale } from 'svelte/transition';
  import { elasticOut } from 'svelte/easing';
  import { createEventDispatcher } from 'svelte';
  import { playSound } from '$lib/sounds.js';

  /** @type {(string|null)[]} */
  export let board = Array(9).fill(null);
  /** @type {number[]} */
  export let winningCells = [];
  export let disabled = false;
  export let currentPlayer = 'X';

  const dispatch = createEventDispatcher();

  function handleClick(i) {
    if (board[i] || disabled) return;
    dispatch('cellclick', i);
  }

  function handleHover(i) {
    if (!board[i] && !disabled) playSound('hover');
  }
</script>

<div class="board" class:disabled>
  {#each board as cell, i}
    {@const isWinning = winningCells.includes(i)}
    <button
      class="cell"
      class:cell-x={cell === 'X'}
      class:cell-o={cell === 'O'}
      class:winning={isWinning}
      class:empty={!cell && !disabled}
      class:preview-x={!cell && !disabled && currentPlayer === 'X'}
      class:preview-o={!cell && !disabled && currentPlayer === 'O'}
      on:click={() => handleClick(i)}
      on:mouseenter={() => handleHover(i)}
      disabled={!!cell || disabled}
      aria-label={cell ? `${cell} played at position ${i + 1}` : `Play at position ${i + 1}`}
    >
      {#if cell}
        <span
          class="mark"
          in:scale={{ duration: 380, easing: elasticOut, start: 0.1, opacity: 0 }}
        >
          {cell}
        </span>
      {/if}
    </button>
  {/each}
</div>

<style>
  .board {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    padding: 16px;
    background: white;
    border-radius: 24px;
    box-shadow:
      0 4px 6px rgba(0, 0, 0, 0.07),
      0 20px 60px rgba(0, 0, 0, 0.13);
    width: fit-content;
  }

  .board.disabled {
    pointer-events: none;
  }

  .cell {
    width: 96px;
    height: 96px;
    border-radius: 16px;
    border: 2.5px solid #e8ecf0;
    background: #f7f9fb;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2.6rem;
    font-weight: 900;
    letter-spacing: -1px;
    transition:
      background 0.18s ease,
      border-color 0.18s ease,
      transform 0.15s ease,
      box-shadow 0.15s ease;
    position: relative;
    overflow: hidden;
  }

  /* hover preview tint */
  .cell.empty.preview-x:hover {
    background: #fff0f0;
    border-color: var(--x-border, #ffb3b3);
    transform: scale(1.06);
    box-shadow: 0 6px 20px rgba(255, 107, 107, 0.25);
  }

  .cell.empty.preview-o:hover {
    background: var(--o-light, #e6fffe);
    border-color: var(--o-border, #a8edea);
    transform: scale(1.06);
    box-shadow: 0 6px 20px rgba(78, 205, 196, 0.25);
  }

  /* Filled cells */
  .cell.cell-x {
    background: #fff3f3;
    border-color: #ffc5c5;
  }

  .cell.cell-o {
    background: #e8fffe;
    border-color: #b2ebe8;
  }

  /* Winning highlight */
  .cell.winning.cell-x {
    background: var(--x-color, #ff6b6b);
    border-color: #e53e3e;
    box-shadow: 0 0 0 3px rgba(255, 107, 107, 0.4), 0 8px 24px rgba(255, 107, 107, 0.35);
    animation: winBounce 0.45s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
  }

  .cell.winning.cell-o {
    background: var(--o-color, #4ecdc4);
    border-color: #2c9e96;
    box-shadow: 0 0 0 3px rgba(78, 205, 196, 0.4), 0 8px 24px rgba(78, 205, 196, 0.35);
    animation: winBounce 0.45s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
  }

  .cell.winning .mark {
    color: white;
    text-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  }

  .mark {
    display: block;
    line-height: 1;
    user-select: none;
  }

  .cell.cell-x .mark {
    color: var(--x-color, #ff6b6b);
    text-shadow: 0 2px 8px rgba(255, 107, 107, 0.3);
  }

  .cell.cell-o .mark {
    color: var(--o-color, #4ecdc4);
    text-shadow: 0 2px 8px rgba(78, 205, 196, 0.3);
  }

  @keyframes winBounce {
    0%   { transform: scale(1); }
    30%  { transform: scale(1.18); }
    60%  { transform: scale(0.95); }
    80%  { transform: scale(1.06); }
    100% { transform: scale(1); }
  }

  /* Responsive */
  @media (max-width: 480px) {
    .cell {
      width: 82px;
      height: 82px;
      font-size: 2.2rem;
      border-radius: 14px;
    }
    .board {
      gap: 8px;
      padding: 12px;
    }
  }

  @media (max-width: 340px) {
    .cell {
      width: 70px;
      height: 70px;
      font-size: 1.9rem;
    }
  }
</style>
