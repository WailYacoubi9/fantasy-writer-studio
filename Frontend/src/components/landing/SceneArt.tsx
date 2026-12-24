import { ImageIcon } from "lucide-react";
import { type Genre } from "@/data/examples";

// Shows an illustration, or a styled placeholder in the genre's colors while no image exists yet.
const PLACEHOLDER: Record<Genre, string> = {
  fantasy: "from-amber-700/60 via-rose-900/50 to-indigo-950",
  scifi: "from-cyan-600/50 via-blue-900/60 to-slate-950",
  romantic: "from-orange-300/50 via-rose-700/40 to-stone-900",
};

interface SceneArtProps {
  src?: string;
  genre: Genre;
  alt: string;
  className?: string;
}

export default function SceneArt({ src, genre, alt, className = "" }: SceneArtProps) {
  if (src) {
    return <img src={src} alt={alt} className={`w-full h-full object-cover ${className}`} loading="lazy" />;
  }
  return (
    <div
      role="img"
      aria-label={`${alt} (illustration placeholder)`}
      className={`w-full h-full bg-gradient-to-br ${PLACEHOLDER[genre]} flex items-end p-4 ${className}`}
    >
      <span className="inline-flex items-center gap-1.5 text-xs text-white/70 bg-black/30 rounded-full px-2.5 py-1">
        <ImageIcon className="h-3.5 w-3.5" /> Illustration
      </span>
    </div>
  );
}
