import { newGame } from "./game.mjs";
import { EasyStrategy, MediumStrategy, HardStrategy, playTurn } from "./computer.mjs";

const board = document.querySelector("#board");
const status = document.querySelector("#status");
const restart = document.querySelector("#restart");
const mode = document.querySelector("#mode");
const difficulty = document.querySelector("#difficulty");
const difficultySettings = document.querySelector("#difficulty-settings");
const strategies = { easy: EasyStrategy, medium: MediumStrategy, hard: HardStrategy };
let game = newGame();

const cells = game.board.map((_, index) => {
  const cell = document.createElement("button");
  cell.type = "button";
  cell.className = "cell";
  cell.addEventListener("click", () => {
    const strategy = mode.value === "computer" ? strategies[difficulty.value] : undefined;
    const next = playTurn(game, index, strategy);
    if (next === game) return;
    game = next;
    render();
  });
  board.append(cell);
  return cell;
});

function render() {
  cells.forEach((cell, index) => {
    const mark = game.board[index];
    const row = Math.floor(index / 3) + 1;
    const column = index % 3 + 1;
    cell.textContent = mark ?? "";
    cell.classList.toggle("winning", game.winner?.line.includes(index) ?? false);
    cell.setAttribute("aria-label", `Row ${row}, column ${column}, ${mark ?? "empty"}`);
    cell.setAttribute("aria-disabled", String(mark !== null || game.phase !== "playing"));
  });

  status.textContent = game.winner ? `${game.winner.side} wins!`
    : game.phase === "draw" ? "Tie" : `${game.side} to move`;
}

function reset() {
  game = newGame();
  render();
}

restart.addEventListener("click", () => {
  reset();
  cells[0].focus();
});

mode.addEventListener("change", () => {
  difficultySettings.hidden = mode.value !== "computer";
  reset();
});

difficulty.addEventListener("change", reset);

difficultySettings.hidden = mode.value !== "computer";


render();
