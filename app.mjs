import { applyMove, newGame } from "./game.mjs";
import { createDrawingHand, drawMark, drawWinningLine } from "./ink.mjs";
import { writeLettering } from "./lettering.mjs";
import { mountMaterials } from "./materials.mjs";

const board = document.querySelector("#board");
const announcement = document.querySelector("#announcement");
const statusInk = document.querySelector("#status-ink");
const restart = document.querySelector("#restart");
const sheet = document.querySelector("#sheet");
const resultInk = document.querySelector("#result-ink");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const drawingHand = createDrawingHand(document.querySelector("#drawing-hand"));
let game = newGame();
let sheetAnimation;
let turn = 0;
let round = 0;

mountMaterials(document.querySelector("#desk"), document.querySelector("#paper"));
writeLettering(document.querySelector("#title-ink"), "Grid9");
writeLettering(document.querySelector("#reset-ink"), "New game");

const cells = game.board.map((_, index) => {
  const cell = document.createElement("button");
  cell.type = "button";
  cell.className = "cell";
  cell.addEventListener("click", () => {
    const next = applyMove(game, index);
    if (next === game) return;
    game = next;
    const drawing = drawMark(cell, game.board[index], index, 2 * round + turn++);
    if (!reducedMotion.matches) drawingHand.show(drawing);
    if (game.winner) drawWinningLine(resultInk, game.winner, drawing.end);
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
    cell.setAttribute("aria-label", `Row ${row}, column ${column}, ${mark ?? "empty"}`);
    cell.setAttribute("aria-disabled", String(mark !== null || game.phase !== "playing"));
  });

  const label = game.winner ? `${game.winner.side} wins!`
    : game.phase === "draw" ? "Tie" : `${game.side} to move`;
  announcement.textContent = label;
  writeLettering(statusInk, label);
}

restart.addEventListener("click", () => {
  game = newGame();
  turn = 0;
  round++;
  drawingHand.clear();
  cells.forEach(cell => cell.replaceChildren());
  resultInk.replaceChildren();
  render();
  cells[0].focus();
  sheetAnimation?.cancel();
  if (!reducedMotion.matches) {
    sheetAnimation = sheet.animate([
      { transform: "translate(-8px, 6px) rotate(-0.7deg)" },
      { transform: "none" },
    ], { duration: 260, easing: "cubic-bezier(.2,.7,.25,1)" });
  }
});

reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches) {
    drawingHand.clear();
    sheetAnimation?.cancel();
  }
});

render();
