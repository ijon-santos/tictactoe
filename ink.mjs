const svgNamespace = "http://www.w3.org/2000/svg";

const marks = {
  X: [
    ["M29 22 C37 29 42 42 51 52 Q62 68 72 76", "M73 23 Q59 35 49 51 Q34 66 25 76"],
    ["M24 25 Q40 33 49 50 T75 73", "M65 19 C61 33 51 43 39 60 Q32 71 27 79"],
    ["M31 18 C31 29 43 37 47 48 Q57 61 67 77", "M76 26 Q60 29 48 46 Q40 60 22 68"],
    ["M24 27 C34 30 41 42 54 50 Q69 64 74 72", "M72 19 Q59 30 48 48 T31 77"],
    ["M31 24 Q39 45 51 55 L70 76", "M71 25 C67 35 54 44 45 56 Q34 73 27 73"],
  ],
  O: [
    ["M58 24 C43 19 30 28 27 40 C18 60 30 76 44 77 C65 81 76 64 75 49 Q76 27 58 24 L50 25"],
    ["M51 20 C36 20 23 36 25 54 C28 73 39 78 53 77 C69 76 78 61 75 44 Q71 23 54 20"],
    ["M64 29 C48 16 35 26 29 36 C20 48 25 70 41 75 C58 81 72 68 75 55 C79 42 70 27 56 25"],
    ["M44 23 C34 25 21 41 24 55 Q29 80 52 76 C72 72 76 54 72 39 Q66 20 44 23"],
    ["M58 23 C43 20 31 27 26 48 C21 66 32 76 46 79 C61 80 75 62 75 46 Q74 25 58 24"],
  ],
};

const pacing = [[0, 0], [.22, .17], [.49, .54], [.72, .83], [1, 1]];
const pacingCss = `linear(${pacing.map(([time, distance]) => `${distance} ${time * 100}%`).join(",")})`;
const approach = 75;
const exit = 115;

function progress(t) {
  for (let i = 1; i < pacing.length; i++) {
    const [time, distance] = pacing[i];
    if (t <= time) {
      const [previousTime, previousDistance] = pacing[i - 1];
      return previousDistance + (distance - previousDistance) * (t - previousTime) / (time - previousTime);
    }
  }
  return 1;
}

function svgElement(name, attributes) {
  const element = document.createElementNS(svgNamespace, name);
  for (const [key, value] of Object.entries(attributes)) {
    element.setAttribute(key, value);
  }
  return element;
}

function contour(path, length, phase, weight) {
  const steps = Math.max(2, Math.ceil(length / .9));
  const upper = [];
  const lower = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const at = t * length;
    const { x, y } = path.getPointAtLength(at);
    const before = path.getPointAtLength(Math.max(0, at - .25));
    const after = path.getPointAtLength(Math.min(length, at + .25));
    const magnitude = Math.hypot(after.x - before.x, after.y - before.y) || 1;
    const taper = Math.min(1, .23 + at / 3.5, .15 + (length - at) / 4.7);
    const halfWidth = weight * taper * (.82 + .13 * Math.sin(t * 13 + phase) + .08 * Math.sin(at * 2.8));
    const dx = (before.y - after.y) * halfWidth / magnitude;
    const dy = (after.x - before.x) * halfWidth / magnitude;
    upper.push(`${(x + dx).toFixed(2)} ${(y + dy).toFixed(2)}`);
    lower.push(`${(x - dx).toFixed(2)} ${(y - dy).toFixed(2)}`);
  }
  return `M${upper.join("L")}L${lower.reverse().join("L")}Z`;
}

function addStroke(layer, geometry, id, duration, delay, weight) {
  const mask = svgElement("mask", {
    id, maskUnits: "userSpaceOnUse", x: -8, y: -8, width: 316, height: 316,
  });
  const path = svgElement("path", { d: geometry, pathLength: 1, class: "stroke-reveal" });
  path.style.setProperty("--duration", `${duration}ms`);
  path.style.setProperty("--delay", `${delay}ms`);
  path.style.setProperty("--pace", pacingCss);
  mask.append(path);
  layer.append(mask);
  const length = path.getTotalLength();
  const ink = svgElement("g", { mask: `url(#${id})` });
  ink.append(
    svgElement("path", { d: contour(path, length, delay / 27, weight), class: "ink-fill" }),
    svgElement("path", { d: geometry, class: "ink-deposits" }),
  );
  layer.append(ink);
  return { path, length, duration, delay };
}

export function drawMark(cell, side, index, turn) {
  const variant = Math.floor(turn / 2) % marks[side].length;
  const skew = [-10, 5, -3, 10, -6][variant];
  const offsetX = [-4, 1, 3, -2, 4][variant];
  const offsetY = [2, -4, 4, 0, -2][variant];
  const width = [.97, 1.10, .93, 1.05, 1.01][variant];
  const height = [1.08, .94, 1.04, .98, 1.1][variant];
  const layer = svgElement("svg", {
    class: "mark-ink", viewBox: "0 0 100 100", "aria-hidden": "true", "data-side": side,
  });
  const transformed = svgElement("g", {
    transform: `translate(${50 + offsetX} ${50 + offsetY}) rotate(${skew}) scale(${width} ${height}) translate(-50 -50)`,
  });
  cell.append(layer);
  layer.append(transformed);
  const duration = side === "O" ? 405 + variant * 13 : 155 + variant * 8;
  const strokes = marks[side][variant].map((geometry, stroke) => addStroke(
    transformed, geometry, `mark-${index}-${stroke}`, duration, approach + stroke * (duration + 55),
    .43 + ((variant + stroke) % 4) * .035,
  ));
  const last = strokes.at(-1);
  return { strokes, transformed, index, side, end: last.delay + last.duration };
}

export function drawWinningLine(layer, { side, line }, after) {
  const centers = line.map(index => [(index % 3) * 100 + 50, Math.floor(index / 3) * 100 + 50]);
  const [start, middle, end] = centers;
  const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
  const dx = ((end[0] - start[0]) / length) * 27;
  const dy = ((end[1] - start[1]) / length) * 27;
  const geometry = `M${start[0] - dx} ${start[1] - dy}
    Q${start[0] + 10} ${start[1] - 3} ${middle[0]} ${middle[1]}
    Q${end[0] - 11} ${end[1] + 3} ${end[0] + dx} ${end[1] + dy}`;
  layer.dataset.side = side;
  addStroke(layer, geometry, "winning-stroke", 275, after + 50, .54);
}

function strokePoint({ path, length }, fraction) {
  return path.getPointAtLength(length * fraction);
}

function handPoint(strokes, elapsed) {
  const first = strokes[0];
  if (elapsed < first.delay) {
    const point = strokePoint(first, 0);
    const t = 1 - elapsed / first.delay;
    return { x: point.x + 22 * t, y: point.y + 11 * t };
  }
  for (const [index, stroke] of strokes.entries()) {
    const end = stroke.delay + stroke.duration;
    if (elapsed <= end) return strokePoint(stroke, progress((elapsed - stroke.delay) / stroke.duration));
    const next = strokes[index + 1];
    if (next && elapsed < next.delay) {
      const a = strokePoint(stroke, 1);
      const b = strokePoint(next, 0);
      const t = (elapsed - end) / (next.delay - end);
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t - 9 * Math.sin(t * Math.PI) };
    }
  }
  const point = strokePoint(strokes.at(-1), 1);
  const t = (elapsed - strokes.at(-1).delay - strokes.at(-1).duration) / exit;
  return { x: point.x + t * 29, y: point.y + t * 18 };
}

export function createDrawingHand(hand) {
  let frame = 0;
  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    hand.setAttribute("visibility", "hidden");
  }

  function show({ strokes, transformed, index, side, end }) {
    clear();
    hand.dataset.side = side;
    const matrix = transformed.transform.baseVal.consolidate().matrix;
    const start = performance.now();
    hand.setAttribute("visibility", "visible");
    function tick(now) {
      const elapsed = Math.max(0, now - start);
      if (elapsed >= end + exit) {
        clear();
        return;
      }
      const { x, y } = handPoint(strokes, elapsed);
      const point = new DOMPoint(x, y).matrixTransform(matrix);
      const horizontal = index % 3 === 2;
      // Mirror at the right edge so the drawing hand stays over the board on phones.
      const rock = Math.sin(elapsed / 135) * 3;
      hand.setAttribute("transform", `translate(${point.x + (index % 3) * 100} ${point.y + Math.floor(index / 3) * 100}) rotate(${rock}) scale(${horizontal ? -.56 : .56} .56)`);
      hand.style.opacity = Math.min(1, elapsed / 50, (end + exit - elapsed) / 85);
      frame = requestAnimationFrame(tick);
    }
    tick(start);
  }

  return { show, clear };
}
