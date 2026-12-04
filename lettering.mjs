const glyphs = {
  G: [15, "M13 4 C8 -2 1 4 1 11 S8 16 12 12 L13 9 8 10"],
  N: [15, "M1 15 4 1 Q8 7 11 14 L14 0"],
  O: [15, "M11 2 C5 -1 0 5 1 11 S10 17 13 10 Q16 3 10 2"],
  T: [13, "M0 3 Q6 1 13 2 M8 2 5 15"],
  X: [14, "M2 2 Q8 7 12 14 M13 1 Q6 9 1 15"],
  9: [12, "M10 6 C11 1 6 -1 3 3 S2 10 6 8 Q10 7 10 4 Q10 11 4 16"],
  a: [10, "M8 8 Q5 3 2 8 C-2 16 4 16 8 8 Q5 17 10 13"],
  d: [10, "M8 8 Q5 3 2 8 C-2 16 4 16 8 8 L11 0 Q6 15 8 15 L11 13"],
  e: [9, "M1 10 Q10 8 6 6 C2 4 0 10 1 13 Q3 17 9 12"],
  g: [10, "M8 8 Q5 3 2 8 C-2 16 4 16 8 8 Q5 21 1 20 Q-2 18 9 13"],
  i: [5, "M3 7 Q0 17 5 13 M4 3 l.2 -.6"],
  m: [14, "M1 15 3 7 Q2 12 4 9 Q10 3 8 9 L6 14 Q13 3 14 7 Q11 16 15 13"],
  n: [10, "M1 15 3 7 Q2 12 4 9 Q10 3 9 8 Q6 16 11 13"],
  o: [10, "M7 6 C2 3 -1 11 2 14 S11 10 8 7 Q8 9 10 8"],
  r: [8, "M1 15 4 7 Q3 12 5 9 Q7 6 9 7"],
  s: [8, "M7 7 Q4 4 2 8 Q2 10 6 11 Q8 15 1 14"],
  t: [8, "M6 2 Q0 15 4 14 L8 12 M1 7 8 6"],
  v: [9, "M1 7 Q0 13 3 15 Q7 11 9 6"],
  w: [13, "M1 7 Q0 17 5 12 L7 7 Q5 17 10 13 L14 6"],
  "!": [5, "M5 1 2 10 M1 14 l.2 -.5"],
  " ": [5, ""],
};

export function writeLettering(svg, phrase) {
  let x = 3;
  const letters = [...phrase].map((letter, index) => {
    const [width, shape] = glyphs[letter];
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    const rise = [.2, -.6, .35, 0, -.45][index % 5];
    path.setAttribute("d", shape);
    path.setAttribute("transform", `translate(${x} ${rise})`);
    x += width + 1;
    return path;
  });
  svg.setAttribute("viewBox", `0 -2 ${x + 2} 24`);
  svg.style.setProperty("--letter-width", x + 2);
  svg.replaceChildren(...letters);
}
