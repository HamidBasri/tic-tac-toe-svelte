/** @type {number[][]} */
const WINNING_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
  [0, 4, 8], [2, 4, 6]              // diagonals
];

/**
 * @param {(string|null)[]} board
 * @returns {string|null} 'X', 'O', 'draw', or null
 */
function evaluate(board) {
  for (const [a, b, c] of WINNING_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  if (board.every(cell => cell !== null)) return 'draw';
  return null;
}

/**
 * Minimax with alpha-beta pruning.
 * AI always plays as 'O' (maximiser), human as 'X' (minimiser).
 *
 * @param {(string|null)[]} board
 * @param {number} depth
 * @param {boolean} isMaximising
 * @param {number} alpha
 * @param {number} beta
 * @returns {number}
 */
function minimax(board, depth, isMaximising, alpha, beta) {
  const result = evaluate(board);
  if (result === 'O') return 10 - depth;
  if (result === 'X') return depth - 10;
  if (result === 'draw') return 0;

  if (isMaximising) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = 'O';
        best = Math.max(best, minimax(board, depth + 1, false, alpha, beta));
        board[i] = null;
        alpha = Math.max(alpha, best);
        if (beta <= alpha) break;
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = 'X';
        best = Math.min(best, minimax(board, depth + 1, true, alpha, beta));
        board[i] = null;
        beta = Math.min(beta, best);
        if (beta <= alpha) break;
      }
    }
    return best;
  }
}

/**
 * Returns the best move index for the AI ('O').
 * @param {(string|null)[]} board
 * @returns {number} index 0-8, or -1 if no move available
 */
export function getBestMove(board) {
  // On the very first move (empty board) just play center or corner for speed
  const empty = board.filter(c => !c).length;
  if (empty === 9) return 4; // center is optimal first move
  if (empty === 8 && !board[4]) return 4;

  let bestScore = -Infinity;
  let bestMove = -1;

  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      board[i] = 'O';
      const score = minimax(board, 0, false, -Infinity, Infinity);
      board[i] = null;
      if (score > bestScore) {
        bestScore = score;
        bestMove = i;
      }
    }
  }
  return bestMove;
}

export { WINNING_LINES, evaluate };
