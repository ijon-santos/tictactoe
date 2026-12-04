const winningLines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export function getWinner(board) {
  for (const line of winningLines) {
    const [first, second, third] = line;
    const side = board[first];
    if (side !== null && side === board[second] && side === board[third]) {
      return { side, line: [...line] };
    }
  }
  return null;
}

export function getLegalMoves(board) {
  return board.flatMap((mark, index) => mark === null ? [index] : []);
}

export function isDraw(board) {
  return board.every(mark => mark !== null) && getWinner(board) === null;
}

export function newGame() {
  return { board: Array(9).fill(null), side: "X", phase: "playing", winner: null };
}

export function applyMove(game, index) {
  if (game.phase !== "playing" ||
      !Number.isInteger(index) || game.board[index] !== null) {
    return game;
  }

  const board = [...game.board];
  board[index] = game.side;
  const winner = getWinner(board);
  if (winner) return { ...game, board, phase: "won", winner };
  if (isDraw(board)) return { ...game, board, phase: "draw" };
  return { ...game, board, side: game.side === "X" ? "O" : "X" };
}
