import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Feather, Github, Headphones, Image as ImageIcon, Sparkles } from "lucide-react";
import SceneArt from "@/components/landing/SceneArt";
import { examples } from "@/data/examples";

const REPO_URL = "https://github.com/WailYacoubi9/fantasy-writer-studio";
const LORA_DOCS_URL = `${REPO_URL}/tree/main/fine-tuning`;

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5 },
};

function Nav() {
  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-[#0b0a10]/80 backdrop-blur-lg border-b border-white/5">
      <nav className="mx-auto max-w-6xl px-5 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-serif text-2xl font-semibold text-amber-100">
          <Feather className="h-5 w-5 text-amber-400" /> Fantasy Writer
        </Link>
        <div className="flex items-center gap-1 sm:gap-5 text-sm">
          <a href="#examples" className="hidden sm:inline text-white/60 hover:text-white transition">Examples</a>
          <a href="#how" className="hidden sm:inline text-white/60 hover:text-white transition">How it works</a>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="p-2 text-white/60 hover:text-white transition" aria-label="Source code on GitHub">
            <Github className="h-5 w-5" />
          </a>
          <Link to="/try" className="rounded-full bg-amber-400 text-[#1a1206] font-medium px-4 py-2 hover:bg-amber-300 transition">
            Try it
          </Link>
        </div>
      </nav>
    </header>
  );
}

function ShowcaseImage() {
  return (
    <figure className="rounded-2xl overflow-hidden border border-white/10 bg-white/[0.03] shadow-2xl shadow-black/40">
      <img
        src="/showcase/romantic-lora.jpg"
        alt="A couple in a horse-drawn carriage at sunset, painted in a Romantic-era style"
        className="w-full aspect-[4/3] object-cover"
      />
      <figcaption className="p-5 flex items-center justify-between gap-4">
        <span className="font-serif italic text-white/80">"A couple in a horse-drawn carriage at sunset"</span>
        <span className="text-xs uppercase tracking-widest text-amber-300/80 whitespace-nowrap">Romantic LoRA</span>
      </figcaption>
    </figure>
  );
}

function Hero() {
  return (
    <section className="relative pt-32 pb-20 px-5 overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(251,191,36,0.12),transparent_60%)]" />
      <div className="mx-auto max-w-6xl grid lg:grid-cols-2 gap-12 items-center">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="space-y-6">
          <p className="inline-flex items-center gap-2 text-sm text-amber-200/80 border border-amber-300/20 rounded-full px-3 py-1">
            <Sparkles className="h-4 w-4" /> A writing studio for fiction authors
          </p>
          <h1 className="font-serif text-5xl md:text-6xl font-semibold leading-[1.05] text-white">
            Write the story.<br />
            <span className="text-amber-300">See and hear</span> every scene.
          </h1>
          <p className="text-lg text-white/70 max-w-xl">
            Write your chapters in Fantasy Writer, then select any passage: the app turns it into an
            illustration painted in your book's genre style, and into an audiobook narration.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/try" className="inline-flex items-center gap-2 rounded-full bg-amber-400 text-[#1a1206] font-medium px-6 py-3 hover:bg-amber-300 transition">
              Try it with an example <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#examples" className="inline-flex items-center gap-2 rounded-full border border-white/15 text-white px-6 py-3 hover:bg-white/5 transition">
              See examples
            </a>
          </div>
          <p className="text-sm text-white/40">No account needed to try the illustration demo.</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.15 }}>
          <ShowcaseImage />
        </motion.div>
      </div>
    </section>
  );
}

function Examples() {
  const [active, setActive] = useState(0);
  const ex = examples[active];
  return (
    <section id="examples" className="py-20 px-5 border-t border-white/5">
      <div className="mx-auto max-w-6xl">
        <motion.div {...fadeUp} className="max-w-2xl mb-10">
          <h2 className="font-serif text-4xl font-semibold text-white mb-3">From a paragraph to a picture</h2>
          <p className="text-white/60">
            Each book gets the visual style of its genre. Pick an example and follow a passage all the way
            to its illustration.
          </p>
        </motion.div>

        <div className="flex flex-wrap gap-2 mb-8" role="tablist">
          {examples.map((e, i) => (
            <button
              key={e.id}
              role="tab"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={`rounded-full px-4 py-2 text-sm transition ${
                i === active ? "bg-amber-400 text-[#1a1206] font-medium" : "border border-white/15 text-white/70 hover:text-white"
              }`}
            >
              {e.genreLabel}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-[1fr_auto_1fr_auto_1.2fr] gap-4 items-stretch">
          <Step n="1" label="The author writes" icon={<BookOpen className="h-4 w-4" />}>
            <p className="font-serif italic text-white/80 leading-relaxed">"{ex.passage}"</p>
          </Step>
          <Arrow />
          <Step n="2" label="The AI writes a scene prompt" icon={<Sparkles className="h-4 w-4" />}>
            {ex.prompt ? (
              <p className="text-sm text-white/70 leading-relaxed">{ex.prompt}</p>
            ) : (
              <p className="text-sm text-white/50 leading-relaxed">
                A language model reads the passage and describes what to paint: the characters, the setting,
                the light and the mood.
              </p>
            )}
          </Step>
          <Arrow />
          <div className="rounded-2xl overflow-hidden border border-white/10 min-h-[240px] flex flex-col">
            <div className="flex-1">
              <SceneArt src={ex.image} genre={ex.genre} alt={ex.title} />
            </div>
            <div className="px-4 py-3 bg-white/[0.03] flex items-center justify-between text-sm">
              <span className="text-white/60">3 · The illustration</span>
              <Link to={`/try?example=${ex.id}`} className="text-amber-300 hover:text-amber-200 inline-flex items-center gap-1">
                Try this passage <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Step({ n, label, icon, children }: { n: string; label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <motion.div {...fadeUp} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
      <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-amber-300/80">
        {icon} {n} · {label}
      </div>
      {children}
    </motion.div>
  );
}

function Arrow() {
  return (
    <div className="hidden lg:flex items-center text-white/20">
      <ArrowRight className="h-5 w-5" />
    </div>
  );
}

function HowItWorks() {
  const steps = [
    {
      icon: <Feather className="h-5 w-5" />,
      title: "Write",
      text: "Organize your book into chapters and pages in the editor.",
    },
    {
      icon: <ImageIcon className="h-5 w-5" />,
      title: "Illustrate",
      text: "Select a passage. A language model extracts the characters, setting, light and mood, then the FLUX image model paints the scene in the style of the book's genre.",
    },
    {
      icon: <Headphones className="h-5 w-5" />,
      title: "Narrate",
      text: "Turn a chapter into an audiobook with the Kokoro text-to-speech model, choosing from 54 voices.",
    },
  ];
  return (
    <section id="how" className="py-20 px-5 border-t border-white/5">
      <div className="mx-auto max-w-6xl">
        <motion.h2 {...fadeUp} className="font-serif text-4xl font-semibold text-white mb-10">How it works</motion.h2>
        <div className="grid md:grid-cols-3 gap-5">
          {steps.map((s) => (
            <motion.div key={s.title} {...fadeUp} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 space-y-3">
              <div className="h-10 w-10 rounded-full bg-amber-400/15 text-amber-300 flex items-center justify-center">{s.icon}</div>
              <h3 className="font-serif text-2xl text-white">{s.title}</h3>
              <p className="text-white/60 leading-relaxed">{s.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function UnderTheHood() {
  const stack = [
    "React + TypeScript + Tailwind",
    "Spring Boot (JWT, PostgreSQL, MongoDB)",
    "FLUX.1 image models on Together AI",
    "Llama 3.3 for scene prompts",
    "Kokoro text-to-speech (Python, Flask)",
    "MinIO object storage",
  ];
  return (
    <section className="py-20 px-5 border-t border-white/5">
      <div className="mx-auto max-w-6xl space-y-12">
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <motion.div {...fadeUp} className="space-y-4">
            <h2 className="font-serif text-4xl font-semibold text-white">Under the hood</h2>
            <p className="text-white/60 leading-relaxed">
              To give each genre its own look, three LoRA adapters (Fantasy, Science fiction, Romantic) were
              fine-tuned on FLUX.1-dev from curated image sets, on an NVIDIA L40S. The datasets, training
              settings and results are documented in the repository.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/15 text-white px-5 py-2.5 hover:bg-white/5 transition">
                <Github className="h-4 w-4" /> Source code
              </a>
              <a href={LORA_DOCS_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/15 text-white px-5 py-2.5 hover:bg-white/5 transition">
                Fine-tuning notes
              </a>
            </div>
          </motion.div>
          <motion.ul {...fadeUp} className="grid sm:grid-cols-2 gap-3">
            {stack.map((s) => (
              <li key={s} className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white/75">{s}</li>
            ))}
          </motion.ul>
        </div>

        <motion.figure {...fadeUp} className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="relative rounded-2xl overflow-hidden border border-white/10">
              <img src="/showcase/romantic-base.jpg" alt="The scene generated by FLUX.1-dev alone" className="w-full aspect-[4/3] object-cover" loading="lazy" />
              <span className="absolute top-3 left-3 text-xs bg-black/60 text-white/80 rounded-full px-2.5 py-1">FLUX.1-dev</span>
            </div>
            <div className="relative rounded-2xl overflow-hidden border border-white/10">
              <img src="/showcase/romantic-lora.jpg" alt="The same scene generated with the Romantic LoRA" className="w-full aspect-[4/3] object-cover" loading="lazy" />
              <span className="absolute top-3 left-3 text-xs bg-amber-400 text-[#1a1206] font-medium rounded-full px-2.5 py-1">FLUX.1-dev + Romantic LoRA</span>
            </div>
          </div>
          <figcaption className="text-sm text-white/50">
            Same prompt and seed, "a couple in a horse-drawn carriage at sunset": the base model on the left, the
            Romantic LoRA on the right.
          </figcaption>
        </motion.figure>
      </div>
    </section>
  );
}

function FinalCall() {
  return (
    <section className="py-20 px-5 border-t border-white/5">
      <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center space-y-5">
        <h2 className="font-serif text-4xl md:text-5xl font-semibold text-white">Paste a scene. See it painted.</h2>
        <p className="text-white/60">Bring a paragraph from your own story, or start from one of ours.</p>
        <Link to="/try" className="inline-flex items-center gap-2 rounded-full bg-amber-400 text-[#1a1206] font-medium px-7 py-3 hover:bg-amber-300 transition">
          Try it now <ArrowRight className="h-4 w-4" />
        </Link>
      </motion.div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="dark min-h-screen bg-[#0b0a10] text-white font-sans">
      <Nav />
      <main>
        <Hero />
        <Examples />
        <HowItWorks />
        <UnderTheHood />
        <FinalCall />
      </main>
      <footer className="py-8 px-5 border-t border-white/5 text-center text-sm text-white/40">
        Fantasy Writer AI · <a href={REPO_URL} className="hover:text-white/70" target="_blank" rel="noreferrer">GitHub</a>
      </footer>
    </div>
  );
}
