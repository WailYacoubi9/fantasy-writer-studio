# Deploying the demo on Vercel

The public demo is the React frontend plus one serverless function (`api/illustrate.ts`).
The Spring Boot backend and the audio service are not part of it.

## Steps

1. On vercel.com, import the GitHub repository and set **Root Directory** to `Frontend`.
   The framework (Vite), build command and output folder come from `vercel.json`.
2. Deploy. Without a key, the Try page shows the ready-made examples only.
3. To turn on live generation, add these in **Project Settings > Environment Variables**, then redeploy:

| Variable | Required | Default | What it does |
|---|---|---|---|
| `TOGETHER_API_KEY` | yes, for live mode | none | Together AI key. Server-side only: never name it `VITE_...`, or Vite puts it in the browser bundle. |
| `LIVE_DEMO` | no | on | Set to `false` to turn live generation off without removing the key. |
| `DAILY_LIMIT` | no | `100` | Illustrations per day per function instance. |
| `PER_VISITOR_PER_HOUR` | no | `5` | Illustrations per visitor IP per hour. |
| `USE_GENRE_LORAS` | no | off | `true` uses the genre LoRAs through FLUX.1-dev-lora (slower and more expensive than FLUX.1-schnell). Check the LoRA file URLs in `api/illustrate.ts` first. |
| `TOGETHER_IMAGE_MODEL` | no | `black-forest-labs/FLUX.1-schnell` | Image model when LoRAs are off. |
| `TOGETHER_TEXT_MODEL` | no | `meta-llama/Llama-3.3-70B-Instruct-Turbo` | Model that turns the passage into a visual prompt. |

The limits are kept in memory, so they are best-effort. Also set a spending limit in the Together AI dashboard.

## Making the examples

The landing page shows three example passages (`src/data/examples.json`). Their scene prompts and
illustrations come from the real pipeline. Once the deployment has `TOGETHER_API_KEY`, run from this folder:

```bash
node scripts/generate-examples.mjs https://your-demo.vercel.app
```

It saves the images in `public/examples/` and the prompts in `src/data/example-results.json`.
Commit both and redeploy. Run it again after changing a passage.

The home page and the "Under the hood" section also use `public/showcase/romantic-base.jpg` and
`romantic-lora.jpg`, the base vs. LoRA comparison made with `fine-tuning/inference/generate.py`.
