
export interface GeneratedImage {
  id: string;
  prompt: string;
  imageUrl: string;
  timestamp: Date;
}

export interface EnhancedPromptResult {
  originalPrompt: string;
  enhancedPrompt: string;
}

/**
 * Illustrate a passage through the server function in api/illustrate.ts.
 * The Together AI key lives on the server, so it never reaches the browser.
 */
export const illustratePassage = async (
  text: string,
  genre: "fantasy" | "scifi" | "romantic" = "fantasy"
): Promise<{ prompt: string; image: string }> => {
  const response = await fetch("/api/illustrate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, genre }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Image service error (${response.status})`);
  }
  return data;
};

export const generateImageWithTogether = async (prompt: string): Promise<string> => {
  const { prompt: enhancedPrompt, image } = await illustratePassage(prompt);

  // Store both prompts globally for the UI to access
  window.lastEnhancedPrompt = {
    original: prompt,
    enhanced: enhancedPrompt,
  };

  return image;
};

export const saveGeneratedImage = (prompt: string, imageUrl: string): GeneratedImage => {
  const image: GeneratedImage = {
    id: Date.now().toString(),
    prompt,
    imageUrl,
    timestamp: new Date()
  };
  
  // Save to localStorage for persistence
  const existingImages = getStoredImages();
  const updatedImages = [image, ...existingImages];
  localStorage.setItem('generated-images', JSON.stringify(updatedImages));
  
  return image;
};

export const getStoredImages = (): GeneratedImage[] => {
  try {
    const stored = localStorage.getItem('generated-images');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};
