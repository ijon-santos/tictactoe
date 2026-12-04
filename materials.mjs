const clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value));
const mix = (a, b, t) => a + (b - a) * t;

function hash(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function noise(x, y) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const u = x - i;
  const v = y - j;
  const s = u * u * (3 - 2 * u);
  const t = v * v * (3 - 2 * v);
  return mix(mix(hash(i, j), hash(i + 1, j), s),
    mix(hash(i, j + 1), hash(i + 1, j + 1), s), t);
}

function rasterSize(canvas, budget) {
  const { clientWidth: width, clientHeight: height } = canvas;
  if (!width || !height) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(budget / (width * height)));
  const w = Math.max(1, Math.round(width * ratio));
  const h = Math.max(1, Math.round(height * ratio));
  return { w, h, width, height, key: `${w}:${h}:${width}:${height}` };
}

function drawDesk(context, w, h, width, height) {
  const image = context.createImageData(w, h);
  const data = image.data;
  const scale = Math.min(w / width, h / height);
  for (let j = 0, k = 0; j < h; j++) {
    const y = (j + 0.5) / h;
    for (let i = 0; i < w; i++, k += 4) {
      const x = (i + 0.5) / w;
      const px = i / scale;
      const py = j / scale;
      const knotX = (x - .09) / .16;
      const knotY = (y - .41) / .085;
      const knotFalloff = Math.max(0, 1 - knotX * knotX - knotY * knotY);
      const bend = noise(px / 440, py / 160) * 17 + noise(px / 100, py / 68) * 2.8
        + 19 * knotFalloff * knotFalloff * knotY;
      const grainY = py + bend;
      const growth = Math.sin(grainY * .17 + 2.3 * noise(px / 310, grainY / 91));
      const grain = noise(px / 91, grainY / 2.05);
      const pores = Math.max(0, noise(px / 10, grainY * 1.35) - .67);
      const sheen = noise(px / 175, grainY / 52) - .5;
      const light = 1 - .26 * ((x - .36) ** 2 + (y - .22) ** 2);
      const value = (grain - .5) * 21 + growth * 4 + sheen * 15 - pores * 47 - knotFalloff ** 3 * 12;
      const abrasion = (hash(i, j) - .5) * 5;
      data[k] = (139 + value + abrasion) * light;
      data[k + 1] = (103 + value * .87 + abrasion) * light;
      data[k + 2] = (75 + value * .7 + abrasion) * light;
      data[k + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  context.setTransform(w / width, 0, 0, h / height, 0, 0);
  deskWear(context, width, height);
}

function scratch(context, path, depth = .32) {
  context.save();
  context.lineWidth = .8;
  context.strokeStyle = `rgba(43, 23, 16, ${depth})`;
  context.stroke(path);
  context.translate(0, .75);
  context.lineWidth = .55;
  context.strokeStyle = `rgba(239, 202, 157, ${depth})`;
  context.stroke(path);
  context.restore();
}

function deskWear(context, width, height) {
  for (let i = 0; i < 85; i++) {
    const x = hash(i, 11) * width;
    const y = hash(i, 13) * height;
    const length = 4 + hash(i, 17) ** 3 * 66;
    const slope = (hash(i, 29) - .5) * length * .34;
    scratch(context, new Path2D(`M${x} ${y} q${length * .45} ${slope * .25} ${length} ${slope}`),
      .08 + hash(i, 37) * .17);
  }

  context.save();
  context.translate(width < 600 ? width - 19 : width / 2 + 273, Math.min(height * .23, 165));
  context.rotate(width < 600 ? 1.42 : -.19);
  scratch(context, new Path2D("M0 12 l3 -12 5 11 M1 8 l6 -1 M12 8 l5 0 m-2 -3 0 6 M21 1 l-1 11 m1 -7 6 -5 m-6 5 6 6"), .55);
  context.restore();

  context.save();
  context.translate(width < 600 ? 12 : width / 2 - 294, Math.min(height * .68, 455));
  context.rotate(width < 600 ? -1.47 : -.22);
  context.strokeStyle = "#26364d86";
  context.lineWidth = .85;
  context.stroke(new Path2D("M0 9 C4 -3 6 -2 10 8 M2 6 L8 5 M12 8 q6 1 7 -2 q1 -3 -4 -3 q-5 -2 2 -4 M24 5 l3 2 4 -6 4 4 7 -9"));
  scratch(context, new Path2D("M-4 20 l29 -1 m-26 3 17 -1 m53 -38 l5 9 -11 3 z"), .47);
  context.restore();
}

// Distances and heights use CSS pixels so the relief behaves the same at each DPR.
function relief(x, y, width, height) {
  const u = x / width;
  const v = y / height;
  const diagonal = (y - (.63 * height - .54 * x + 16 * Math.sin(u * 7))) * .86;
  const fold = 9.2 * Math.exp(-Math.hypot(diagonal, 2.8) / 15) * Math.exp(-((u - .25) ** 2) / .20);
  const cross = (x - (.92 * width - .21 * y + 18 * Math.sin(v * 9))) * .9;
  const crease = -5.5 * Math.exp(-Math.hypot(cross, 1.9) / 8) * Math.exp(-((v - .78) ** 2) / .079);
  const lowerFold = (y - (.91 * height - .4 * x + 15 * Math.sin(u * 9))) * .9;
  const wrinkle = 5.2 * Math.exp(-Math.hypot(lowerFold, 3) / 13) * Math.exp(-((u - .86) ** 2) / .023);
  const corner = 12 * Math.exp(-(u * u + (v - 1) ** 2) / .014)
    + 7.5 * Math.exp(-((u - 1) ** 2 + v * v) / .013);
  return 6 + fold + crease + wrinkle + corner
    + 3.2 * Math.sin(8 * u + 6 * v) + 1.8 * Math.sin(11 * v - 7 * u)
    + 2.5 * (noise(u * 7 + 21, v * 8) - .5);
}

function paperFields(width, height) {
  const step = 3;
  const cols = Math.ceil(width / step) + 2;
  const rows = Math.ceil(height / step) + 2;
  const values = new Float32Array(cols * rows * 3);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = i * step;
      const y = j * step;
      const offset = (j * cols + i) * 3;
      const dx = (relief(x + .65, y, width, height) - relief(x - .65, y, width, height)) / 1.3;
      const dy = (relief(x, y + .65, width, height) - relief(x, y - .65, width, height)) / 1.3;
      const light = (.43 * dx + .56 * dy + .71) / Math.hypot(dx, dy, 1);
      values[offset] = 14 + 37 * light;
      values[offset + 1] = dx;
      values[offset + 2] = dy;
    }
  }
  return (x, y, channel) => {
    const a = clamp(x / step, 0, cols - 1.001);
    const b = clamp(y / step, 0, rows - 1.001);
    const i = Math.floor(a);
    const j = Math.floor(b);
    const index = (j * cols + i) * 3 + channel;
    return mix(mix(values[index], values[index + 3], a - i),
      mix(values[index + cols * 3], values[index + cols * 3 + 3], a - i), b - j);
  };
}

function drawPaper(context, w, h, width, height) {
  const image = context.createImageData(w, h);
  const data = image.data;
  const field = paperFields(width, height);
  const sx = w / width;
  const sy = h / height;
  const edges = Array.from({ length: w }, (_, i) => {
    const x = i / sx;
    const u = x / width;
    return [2 + noise(x / 76, 25) * 3 + noise(x / 2.7, 27) * .65 + 6 * u ** 12,
      2 + noise(x / 53, 28) * 3.9 + noise(x / 2.9, 29) * .8 + 7 * (1 - u) ** 10];
  });
  for (let j = 0, k = 0; j < h; j++) {
    const y = (j + .5) / sy;
    const left = 2 + noise(y / 41, 11) * 3.2 + noise(y / 2.1, 19) * .9
      + Math.max(0, Math.sin(y / 8.6)) ** 15 * 1.4;
    const right = 2 + noise(y / 79, 12) * 3.4 + noise(y / 3.4, 17) * .6;
    for (let i = 0; i < w; i++, k += 4) {
      const x = (i + .5) / sx;
      const edge = Math.min(x - left, width - x - right, y - edges[i][0], height - y - edges[i][1]);
      const alpha = clamp(.5 + edge * Math.min(sx, sy));
      if (!alpha) continue;
      const dx = field(x, y, 1);
      const dy = field(x, y, 2);
      const ruledY = y + dy * 5.6 + 1.7 * Math.sin(x / 80 + y / 124);
      const marginX = x + dx * 4.6 + 1.2 * Math.sin(y / 64);
      const ruling = clamp(1 - Math.abs(((ruledY + 5) % 23) - 11) / .95) * .35;
      const margin = clamp(1 - Math.abs(marginX - Math.min(width * .09, 44)) / 1.1) * .66;
      const fiber = (hash(i, j) - .5) * 6 + (noise(x / 5.8, y * 1.8) - .5) * 4;
      const reflected = 207 + field(x, y, 0) + fiber - Math.max(0, 1.4 - edge) * 7;
      data[k] = reflected - 72 * ruling - 30 * margin;
      data[k + 1] = reflected - 29 * ruling - 110 * margin;
      data[k + 2] = reflected + 1.5 - 6 * ruling - 92 * margin;
      data[k + 3] = 255 * alpha;
    }
  }
  context.putImageData(image, 0, 0);
}

const painters = { desk: drawDesk, paper: drawPaper };

if (typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope) {
  self.addEventListener("message", ({ data: { name, w, h, width, height, key } }) => {
    const surface = new OffscreenCanvas(w, h);
    painters[name](surface.getContext("2d"), w, h, width, height);
    const bitmap = surface.transferToImageBitmap();
    self.postMessage({ name, key, bitmap }, [bitmap]);
  });
}

export function mountMaterials(desk, paper) {
  const surfaces = {
    paper: { canvas: paper, budget: 640_000 },
    desk: { canvas: desk, budget: 810_000 },
  };
  let worker;
  if (typeof Worker === "function" && typeof OffscreenCanvas === "function") {
    try {
      worker = new Worker(new URL("./materials.mjs", import.meta.url), { type: "module" });
      worker.addEventListener("message", ({ data: { name, key, bitmap } }) => {
        const surface = surfaces[name];
        surface.pending = false;
        if (surface.size?.key === key) {
          const { canvas } = surface;
          canvas.width = bitmap.width;
          canvas.height = bitmap.height;
          canvas.getContext("2d")?.drawImage(bitmap, 0, 0);
          canvas.dataset.ready = "";
          surface.drawn = key;
        }
        bitmap.close();
        schedule();
      });
      worker.addEventListener("error", () => {
        worker?.terminate();
        worker = undefined;
        schedule();
      });
    } catch {
      worker = undefined;
    }
  }

  function render() {
    for (const [name, surface] of Object.entries(surfaces)) {
      const { canvas } = surface;
      const size = rasterSize(canvas, surface.budget);
      surface.size = size;
      if (!size || size.key === surface.drawn) continue;
      if (worker) {
        if (!surface.pending) {
          surface.pending = true;
          worker.postMessage({ name, ...size });
        }
      } else {
        const context = canvas.getContext("2d");
        if (!context) continue;
        canvas.width = size.w;
        canvas.height = size.h;
        painters[name](context, size.w, size.h, size.width, size.height);
        canvas.dataset.ready = "";
        surface.drawn = size.key;
      }
    }
  }

  let queued = 0;
  function schedule() {
    if (queued) return;
    queued = requestAnimationFrame(() => {
      queued = 0;
      render();
    });
  }

  const observer = new ResizeObserver(schedule);
  observer.observe(desk);
  observer.observe(paper);
  window.addEventListener("resize", schedule, { passive: true });
  schedule();
}
