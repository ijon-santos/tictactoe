import { applyMove, getLegalMoves } from "./game.mjs";

function position(board, side) {
  return { board, side, phase: "playing", winner: null };
}

export function EasyStrategy(board, computer, human, random = Math.random) {
  const moves = getLegalMoves(board);
  return moves[Math.floor(random() * moves.length)];
}

export function MediumStrategy(board, computer, human) {
  const moves = getLegalMoves(board);
  const winningMove = side => moves.find(index => applyMove(position(board, side), index).winner);
  return winningMove(computer)
    ?? winningMove(human)
    ?? [4, 0, 2, 6, 8, 1, 3, 5, 7].find(index => moves.includes(index));
}

function score(game, computer) {
  if (game.winner) return game.winner.side === computer ? 1 : -1;
  if (game.phase === "draw") return 0;

  const scores = getLegalMoves(game.board).map(index => score(applyMove(game, index), computer));
  return game.side === computer ? Math.max(...scores) : Math.min(...scores);
}

export function HardStrategy(board, computer) {
  const game = position(board, computer);
  let bestMove;
  let bestScore = -Infinity;
  for (const index of getLegalMoves(board)) {
    const candidate = score(applyMove(game, index), computer);
    if (candidate > bestScore) {
      bestScore = candidate;
      bestMove = index;
    }
  }
  return bestMove;
}

export function playTurn(game, index, strategy) {
  if (strategy && game.side !== "X") return game;
  const next = applyMove(game, index);
  if (!strategy || next === game || next.phase !== "playing" || next.side !== "O") {
    return next;
  }
  return applyMove(next, strategy(next.board, "O", "X"));
}
