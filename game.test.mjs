import assert from "node:assert/strict";
import { test } from "node:test";
import { applyMove, getLegalMoves, getWinner, isDraw, newGame } from "./game.mjs";

function play(moves) {
  return moves.reduce(applyMove, newGame());
}

const lines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

for (const [first, second, third] of lines) {
  test(`detects a win on cells ${first}, ${second}, ${third}`, () => {
    const [otherFirst, otherSecond] = [...Array(9).keys()].filter(
      index => ![first, second, third].includes(index),
    );
    const game = play([first, otherFirst, second, otherSecond, third]);
    assert.equal(game.phase, "won");
    assert.deepEqual(game.winner, { side: "X", line: [first, second, third] });
  });
}

test("X opens and accepted moves alternate without mutating prior state", () => {
  const initial = newGame();
  const afterX = applyMove(initial, 0);
  const afterO = applyMove(afterX, 8);
  assert.equal(initial.side, "X");
  assert.deepEqual(initial.board, Array(9).fill(null));
  assert.equal(afterX.side, "O");
  assert.equal(afterX.board[8], null);
  assert.equal(afterO.side, "X");
  assert.deepEqual(afterO.board, ["X", null, null, null, null, null, null, null, "O"]);
});

test("occupied cells and invalid indices leave state unchanged", () => {
  const game = play([0]);
  for (const index of [0, -1, 9, 1.5, "1", NaN, undefined]) {
    assert.strictEqual(applyMove(game, index), game);
  }
});

test("an O win ends play even with empty cells", () => {
  const game = play([0, 3, 1, 4, 8, 5]);
  assert.deepEqual(game.winner, { side: "O", line: [3, 4, 5] });
  assert.equal(game.phase, "won");
  assert.strictEqual(applyMove(game, 2), game);
});

test("a full grid without a winner is a tie and ends play", () => {
  const game = play([0, 1, 2, 4, 3, 5, 7, 6, 8]);
  assert.equal(game.phase, "draw");
  assert.equal(getWinner(game.board), null);
  assert.equal(isDraw(game.board), true);
  assert.strictEqual(applyMove(game, 0), game);
});

test("a winning move in the final cell takes precedence over a tie", () => {
  const game = play([0, 1, 4, 2, 5, 3, 6, 7, 8]);
  assert.equal(game.phase, "won");
  assert.deepEqual(game.winner, { side: "X", line: [0, 4, 8] });
  assert.equal(isDraw(game.board), false);
});

test("enumerates empty cells and resets to a fresh X opening", () => {
  const game = play([0, 4, 8]);
  assert.deepEqual(getLegalMoves(game.board), [1, 2, 3, 5, 6, 7]);
  assert.equal(isDraw(game.board), false);
  const restarted = newGame();
  assert.deepEqual(restarted, {
    board: Array(9).fill(null), side: "X", phase: "playing", winner: null,
  });
  assert.deepEqual(getLegalMoves(restarted.board), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(game.board[4], "O");
});
