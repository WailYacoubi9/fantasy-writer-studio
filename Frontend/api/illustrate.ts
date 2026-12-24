// Vercel serverless function: turns a story passage into an illustration.
// The Together AI key stays on the server (TOGETHER_API_KEY), never in the browser bundle.
//
// POST /api/illustrate  { text: string, genre?: "fantasy" | "scifi" | "romantic" }
// -> 200 { prompt: string, image: string (data URL) }
// -> 503 when live generation is turned off (no key, or LIVE_DEMO=false)
// -> 429 when the visitor or the daily budget is over its limit

const TOGETHER_URL = "https://api.together.xyz/v1";
const TEXT_MODEL = process.env.TOGETHER_TEXT_MODEL || "meta-llama/Llama-3.3-70B-Instruct-Turbo";
const IMAGE_MODEL = process.env.TOGETHER_IMAGE_MODEL || "black-forest-labs/FLUX.1-schnell";
const LORA_MODEL = "black-forest-labs/FLUX.1-dev-lora";

const MAX_TEXT_LENGTH = 1500;
const PER_VISITOR_PER_HOUR = Number(process.env.PER_VISITOR_PER_HOUR || 5);
const DAILY_LIMIT = Number(process.env.DAILY_LIMIT || 100);

// Genre styles. With USE_GENRE_LORAS=true, each genre also loads its LoRA (fine-tuning/README.md)
// through Together's image_loras. The Romantic file URL is the one tested in fine-tuning/README.md;
// check the other two file names against the Hugging Face repos before turning LoRAs on.
// The Fantasy LoRA runs without its pivotal-tuning embeddings (the API can't load them), so it has
// no trigger word; its style still comes through the LoRA weights.
const HF = "https://huggingface.co/Wailyacoubi";
const GENRES: Record<string, { style: string; lora: string; trigger?: string }> = {
  fantasy: {
    style: "epic fantasy book illustration, painterly, dramatic light",
    lora: `${HF}/fantasy-flux-lora/resolve/main/pytorch_lora_weights.safetensors`,
  },
  scifi: {
    style: "science fiction concept art, cinematic",
    lora: `${HF}/scifi-art-flux-lora/resolve/main/pytorch_lora_weights.safetensors`,
    trigger: "science_fiction_style",
  },
  romantic: {
    style: "Romantic-era oil painting, soft light",
    lora: `${HF}/romantic-style-flux-lora-final/resolve/main/romantic_style_lora.safetensors`,
    trigger: "romantic_style",
  },
};

// Best-effort limits kept in memory. Each warm function instance keeps its own counters,
// so also set a spending limit in the Together AI dashboard.
const visitorHits = new Map<string, number[]>();
let dayKey = "";
let dayCount = 0;

function overLimit(ip: string): string | null {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== dayKey) {
    dayKey = today;
    dayCount = 0;
  }
  if (dayCount >= DAILY_LIMIT) return "The demo has reached today's limit. Please come back tomorrow.";

  const hourAgo = Date.now() - 60 * 60 * 1000;
  const hits = (visitorHits.get(ip) || []).filter((t) => t > hourAgo);
  if (hits.length >= PER_VISITOR_PER_HOUR) return "You've used this hour's free illustrations. Please try again later.";

  hits.push(Date.now());
  visitorHits.set(ip, hits);
  dayCount += 1;
  return null;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

async function together(path: string, body: unknown, key: string) {
  const res = await fetch(`${TOGETHER_URL}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Together ${path} failed (${res.status}): ${detail.slice(0, 300)}`);
  }
  return res.json();
}

// Step 1: an LLM reads the passage and writes a visual prompt (characters, setting, light, mood).
async function passageToPrompt(text: string, style: string, key: string): Promise<string> {
  const data = await together(
    "/chat/completions",
    {
      model: TEXT_MODEL,
      max_tokens: 200,
      temperature: 0.7,
      messages: [
        {
          role: "system",
          content:
            "You turn a passage from a novel into one prompt for an image generator. " +
            "Describe the main subject, the setting, the lighting, the mood and the composition " +
            "in one paragraph of at most 70 words. Return only the prompt.",
        },
        { role: "user", content: `Style: ${style}\n\nPassage:\n${text}` },
      ],
    },
    key,
  );
  return (data.choices?.[0]?.message?.content || "").trim();
}

// Step 2: FLUX draws the prompt, with the genre LoRA when it is turned on.
async function promptToImage(prompt: string, genre: string, key: string): Promise<string> {
  const g = GENRES[genre];
  const useLora = process.env.USE_GENRE_LORAS === "true";
  const body = useLora
    ? {
        model: LORA_MODEL,
        prompt: g.trigger ? `${prompt}, ${g.trigger}` : prompt,
        image_loras: [{ path: g.lora, scale: 1 }],
        width: 1024,
        height: 768,
        steps: 28,
        n: 1,
        response_format: "base64",
      }
    : { model: IMAGE_MODEL, prompt, width: 1024, height: 768, steps: 4, n: 1, response_format: "base64" };

  const data = await together("/images/generations", body, key);
  const b64 = data.data?.[0]?.b64_json;
  if (!b64) throw new Error("No image in the response");
  const mime = b64.startsWith("iVBOR") ? "image/png" : "image/jpeg";
  return `data:${mime};base64,${b64}`;
}

export async function POST(request: Request): Promise<Response> {
  const key = process.env.TOGETHER_API_KEY;
  if (!key || process.env.LIVE_DEMO === "false") {
    return json({ error: "Live generation is turned off in this demo." }, 503);
  }

  let text = "";
  let genre = "fantasy";
  try {
    const body = await request.json();
    text = String(body.text || "").trim();
    if (typeof body.genre === "string" && body.genre in GENRES) genre = body.genre;
  } catch {
    return json({ error: "Send JSON: { text, genre }" }, 400);
  }
  if (text.length < 20) return json({ error: "Write at least a sentence or two." }, 400);
  if (text.length > MAX_TEXT_LENGTH) return json({ error: `Keep the passage under ${MAX_TEXT_LENGTH} characters.` }, 400);

  const ip = (request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  const limited = overLimit(ip);
  if (limited) return json({ error: limited }, 429);

  try {
    const prompt = (await passageToPrompt(text, GENRES[genre].style, key)) || text;
    const image = await promptToImage(prompt, genre, key);
    return json({ prompt, image });
  } catch (error) {
    console.error(error);
    return json({ error: "The image service failed. Please try again in a moment." }, 502);
  }
}

export async function GET(): Promise<Response> {
  const live = Boolean(process.env.TOGETHER_API_KEY) && process.env.LIVE_DEMO !== "false";
  return json({ live });
}
