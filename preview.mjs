import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const assets = new Map([
  ["/", ["index.html", "text/html"]],
  ["/styles.css", ["styles.css", "text/css"]],
  ["/app.mjs", ["app.mjs", "text/javascript"]],
  ["/ink.mjs", ["ink.mjs", "text/javascript"]],
  ["/materials.mjs", ["materials.mjs", "text/javascript"]],
  ["/lettering.mjs", ["lettering.mjs", "text/javascript"]],
  ["/hands.svg", ["hands.svg", "image/svg+xml"]],
  ["/game.mjs", ["game.mjs", "text/javascript"]],
]);

const host = "127.0.0.1";
const port = process.argv[2] === undefined ? 8080 : Number(process.argv[2]);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new RangeError("Preview port must be an integer from 1 to 65535.");
}

createServer(async (request, response) => {
  const asset = assets.get(request.url);
  if (!asset) {
    response.writeHead(404).end();
    return;
  }

  const [file, contentType] = asset;
  try {
    const contents = await readFile(new URL(file, import.meta.url));
    response.writeHead(200, { "Content-Type": `${contentType}; charset=utf-8` }).end(contents);
  } catch (error) {
    console.error(error);
    response.writeHead(500).end();
  }
}).listen(port, host, () => {
  console.log(`Grid9 preview at http://${host}:${port}/`);
});
