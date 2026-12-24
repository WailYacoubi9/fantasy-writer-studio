import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Download, Feather, Loader2, Sparkles, Wand2 } from "lucide-react";
import SceneArt from "@/components/landing/SceneArt";
import { examples, GENRE_LABELS, type Genre, type StoryExample } from "@/data/examples";
import { illustratePassage } from "@/services/imageGenerationService";

const MAX_LENGTH = 1500;

type Result =
  | { kind: "live"; prompt: string; image: string }
  | { kind: "example"; example: StoryExample };

export default function Try() {
  const [params] = useSearchParams();
  const initial = examples.find((e) => e.id === params.get("example")) ?? examples[0];

  const [text, setText] = useState(initial.passage);
  const [genre, setGenre] = useState<Genre>(initial.genre);
  const [selected, setSelected] = useState<StoryExample | null>(initial);
  const [live, setLive] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  // Ask the server whether live generation is turned on (a key is set and the demo is enabled).
  useEffect(() => {
    fetch("/api/illustrate")
      .then((r) => (r.ok ? r.json() : { live: false }))
      .then((d) => setLive(Boolean(d.live)))
      .catch(() => setLive(false));
  }, []);

  // The text still matches a ready-made example, so its stored result can be shown without a call.
  const matchingExample = useMemo(
    () => examples.find((e) => e.passage === text.trim() && e.genre === genre) ?? null,
    [text, genre],
  );
  const readyExample = matchingExample?.image ? matchingExample : null;

  const pickExample = (ex: StoryExample) => {
    setSelected(ex);
    setText(ex.passage);
    setGenre(ex.genre);
    setResult(null);
    setError("");
  };

  const run = async () => {
    setError("");
    if (!live) {
      if (readyExample) setResult({ kind: "example", example: readyExample });
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const { prompt, image } = await illustratePassage(text, genre);
      setResult({ kind: "live", prompt, image });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      if (readyExample) setResult({ kind: "example", example: readyExample });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dark min-h-screen bg-[#0b0a10] text-white font-sans">
      <header className="border-b border-white/5">
        <div className="mx-auto max-w-6xl px-5 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-serif text-2xl font-semibold text-amber-100">
            <Feather className="h-5 w-5 text-amber-400" /> Fantasy Writer
          </Link>
          <Link to="/" className="text-sm text-white/60 hover:text-white inline-flex items-center gap-1">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 grid lg:grid-cols-2 gap-8">
        <section className="space-y-6">
          <div>
            <h1 className="font-serif text-4xl font-semibold mb-2">Illustrate a passage</h1>
            <p className="text-white/60">
              Paste a paragraph from a story, pick its genre, and the app paints the scene. Start from an example if you like.
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/40">Examples</p>
            <div className="flex flex-wrap gap-2">
              {examples.map((ex) => (
                <button
                  key={ex.id}
                  onClick={() => pickExample(ex)}
                  className={`rounded-full px-4 py-2 text-sm transition ${
                    selected?.id === ex.id && matchingExample?.id === ex.id
                      ? "bg-amber-400 text-[#1a1206] font-medium"
                      : "border border-white/15 text-white/70 hover:text-white"
                  }`}
                >
                  {ex.title}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="passage" className="text-xs uppercase tracking-widest text-white/40">Your passage</label>
            <textarea
              id="passage"
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, MAX_LENGTH))}
              rows={8}
              placeholder="The castle stood at the edge of the frozen sea..."
              className="w-full rounded-2xl bg-white/[0.04] border border-white/10 p-4 font-serif text-lg leading-relaxed text-white/90 placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-amber-400/50"
            />
            <p className="text-xs text-white/40 text-right">{text.length} / {MAX_LENGTH}</p>
          </div>

          <div className="space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/40">Genre style</p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(GENRE_LABELS) as Genre[]).map((g) => (
                <button
                  key={g}
                  onClick={() => setGenre(g)}
                  className={`rounded-full px-4 py-2 text-sm transition ${
                    genre === g ? "bg-white text-[#0b0a10] font-medium" : "border border-white/15 text-white/70 hover:text-white"
                  }`}
                >
                  {GENRE_LABELS[g]}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={run}
            disabled={loading || text.trim().length < 20 || (live === false && !readyExample)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-amber-400 text-[#1a1206] font-medium px-6 py-3.5 hover:bg-amber-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
            {loading ? "Painting the scene..." : "Illustrate this passage"}
          </button>

          {live === false && (
            <p className="text-sm text-white/50">
              {examples.some((e) => e.image)
                ? "Live generation is turned off right now, so only the examples can be shown. They were made earlier with this same pipeline."
                : "Live generation is turned off in this demo right now. Please come back later."}
            </p>
          )}
          {error && <p className="text-sm text-rose-300">{error}</p>}
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/[0.02] overflow-hidden flex flex-col min-h-[420px]">
          {loading && (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-white/60 p-10 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-amber-300" />
              <p>Reading the passage, then painting it. This takes about 10 seconds.</p>
            </div>
          )}

          {!loading && !result && (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-white/40 p-10 text-center">
              <Sparkles className="h-8 w-8" />
              <p>Your illustration will appear here.</p>
            </div>
          )}

          {!loading && result?.kind === "live" && (
            <>
              <img src={result.image} alt="Generated illustration" className="w-full aspect-[4/3] object-cover" />
              <div className="p-5 space-y-3">
                <p className="text-xs uppercase tracking-widest text-amber-300/80">What the AI read in your passage</p>
                <p className="text-sm text-white/70 leading-relaxed">{result.prompt}</p>
                <a href={result.image} download="fantasy-writer-scene.jpg" className="inline-flex items-center gap-2 text-sm text-amber-300 hover:text-amber-200">
                  <Download className="h-4 w-4" /> Download
                </a>
              </div>
            </>
          )}

          {!loading && result?.kind === "example" && (
            <>
              <div className="aspect-[4/3]">
                <SceneArt src={result.example.image} genre={result.example.genre} alt={result.example.title} />
              </div>
              <div className="p-5 space-y-3">
                <p className="text-xs uppercase tracking-widest text-amber-300/80">What the AI read in the passage</p>
                <p className="text-sm text-white/70 leading-relaxed">{result.example.prompt}</p>
                <p className="text-xs text-white/40">Made earlier with this same pipeline.</p>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
