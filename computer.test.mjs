import assert from "node:assert/strict";
import { test } from "node:test";
import { applyMove, getLegalMoves, newGame } from "./game.mjs";
import { EasyStrategy, MediumStrategy, HardStrategy, playTurn } from "./computer.mjs";

const play = moves => moves.reduce(applyMove, newGame());

test("Easy gives every legal move an equal interval", () => {
  const { board } = play([0, 1, 4]);
  const moves = getLegalMoves(board);
  for (const [index, move] of moves.entries()) {
    assert.equal(EasyStrategy(board, "O", "X", () => (index + 0.1) / moves.length), move);
    assert.equal(EasyStrategy(board, "O", "X", () => (index + 0.9) / moves.length), move);
  }
});

test("Medium takes a win before blocking, then prefers center and corners", () => {
  for (const [moves, expected] of [
    [[0, 3, 1, 4, 8], 5],
    [[0, 4, 1], 2],
    [[0], 4],
    [[4], 0],
    [[0, 8, 2, 6, 4], 7],
  ]) {
    assert.equal(MediumStrategy(play(moves).board, "O", "X"), expected);
  }
});

test("Hard never loses and can be held to a tie when playing second", () => {
  function verify(game) {
    if (game.phase === "draw") return true;
    if (game.winner) {
      assert.equal(game.winner.side, "O");
      return false;
    }
    const results = getLegalMoves(game.board).map(index => {
      const next = playTurn(game, index, HardStrategy);
      const computerMoves = Number(applyMove(game, index).phase === "playing");
      assert.equal(next.board.filter(mark => mark === "O").length,
        game.board.filter(mark => mark === "O").length + computerMoves);
      return verify(next);
    });
    return results.some(Boolean);
  }

  assert.equal(verify(newGame()), true);
});

test("The strategy runs only after a valid human move that leaves play ongoing", () => {
  let calls = 0;
  const strategy = (board, computer, human) => {
    calls++;
    assert.equal(board[0], "X");
    assert.deepEqual([computer, human], ["O", "X"]);
    return 4;
  };
  const game = playTurn(newGame(), 0, strategy);
  assert.equal(game.board[4], "O");
  assert.equal(game.side, "X");
  assert.equal(playTurn(game, 4, strategy), game);
  const computerTurn = play([0]);
  assert.equal(playTurn(computerTurn, 1, strategy), computerTurn);
  const won = playTurn(play([0, 3, 1, 4]), 2, strategy);
  assert.equal(won.winner.side, "X");
  assert.equal(playTurn(won, 8, strategy), won);
  assert.equal(playTurn(play([0, 1, 2, 4, 3, 5, 7, 6]), 8, strategy).phase, "draw");
  assert.equal(calls, 1);
});
