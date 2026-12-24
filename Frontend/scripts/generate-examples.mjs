// Makes the landing-page examples with the real pipeline of a deployed demo.
//
// Usage (Node 18+), from the Frontend folder:
//   node scripts/generate-examples.mjs https://your-demo.vercel.app
//
// For each passage in src/data/examples.json, it calls <url>/api/illustrate, saves the image
// in public/examples/<id>.jpg (or .png) and writes the scene prompt to src/data/example-results.json.
// The deployment needs TOGETHER_API_KEY. Three calls stay under the default limit of 5 per hour.
import { readFile, writeFile, mkdir } from "node:fs/promises";

const baseUrl = (process.argv[2] || "").replace(/\/$/, "");
if (!baseUrl.startsWith("http")) {
  console.error("Usage: node scripts/generate-examples.mjs https://your-demo.vercel.app");
  process.exit(1);
}

const examples = JSON.parse(await readFile("src/data/examples.json", "utf8"));
const resultsPath = "src/data/example-results.json";
const results = JSON.parse(await readFile(resultsPath, "utf8"));
await mkdir("public/examples", { recursive: true });

for (const ex of examples) {
  process.stdout.write(`${ex.id}... `);
  const res = await fetch(`${baseUrl}/api/illustrate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: ex.passage, genre: ex.genre }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.log(`failed (${res.status}): ${data.error || "no details"}`);
    continue;
  }
  const [, mime, b64] = data.image.match(/^data:(image\/\w+);base64,(.*)$/) || [];
  if (!b64) {
    console.log("failed: the response has no image");
    continue;
  }
  const file = `${ex.id}.${mime === "image/png" ? "png" : "jpg"}`;
  await writeFile(`public/examples/${file}`, Buffer.from(b64, "base64"));
  results[ex.id] = { prompt: data.prompt, image: `/examples/${file}` };
  await writeFile(resultsPath, JSON.stringify(results, null, 2) + "\n");
  console.log(`saved public/examples/${file}`);
}
