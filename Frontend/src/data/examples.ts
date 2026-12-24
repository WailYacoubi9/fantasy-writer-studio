// Ready-made examples shown on the landing page and the Try page.
// The passages live in examples.json. Their results (the scene prompt and the image) are made by
// the real pipeline with `node scripts/generate-examples.mjs <deployed-url>`, which saves the images
// in public/examples/ and writes example-results.json. Until then, the cards show a placeholder.
import passages from "./examples.json";
import results from "./example-results.json";

export type Genre = "fantasy" | "scifi" | "romantic";

export const GENRE_LABELS: Record<Genre, string> = {
  fantasy: "Fantasy",
  scifi: "Science fiction",
  romantic: "Romantic",
};

export interface StoryExample {
  id: string;
  genre: Genre;
  genreLabel: string;
  title: string;
  passage: string;
  /** The scene prompt the pipeline wrote from the passage, once generated. */
  prompt?: string;
  /** Path of the generated illustration in public/, once generated. */
  image?: string;
}

const generated = results as Record<string, { prompt: string; image: string }>;

export const examples: StoryExample[] = (passages as Omit<StoryExample, "genreLabel">[]).map((p) => ({
  ...p,
  genreLabel: GENRE_LABELS[p.genre],
  prompt: generated[p.id]?.prompt,
  image: generated[p.id]?.image,
}));
