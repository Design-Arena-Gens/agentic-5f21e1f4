"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import styles from "./page.module.css";

type StylePreset = {
  id: string;
  name: string;
  description: string;
};

type Inspiration = {
  id: string;
  label: string;
  prompt: string;
};

type HistoryItem = {
  prompt: string;
  url: string;
};

const stylePresets: StylePreset[] = [
  {
    id: "aurora",
    name: "Aurora Dreamscape",
    description: "Billowing northern lights over sweeping tundra and crystal lakes.",
  },
  {
    id: "zen",
    name: "Zen Garden",
    description: "Soft morning haze with bonsai, mossy stones, and koi ripples.",
  },
  {
    id: "tropics",
    name: "Tropical Symphony",
    description: "Vivid rainforest canopy with cascading waterfalls and bright flora.",
  },
  {
    id: "alpine",
    name: "Alpine Glow",
    description: "Golden hour peaks above misty valleys speckled with wildflowers.",
  },
];

const inspirations: Inspiration[] = [
  {
    id: "sunrise",
    label: "Sunrise Ridge",
    prompt: "Warm sunrise spilling over layered mountains and drifting clouds.",
  },
  {
    id: "rainforest",
    label: "Emerald Rainforest",
    prompt: "Ancient rainforest with giant ferns, glowing mist, and birds in flight.",
  },
  {
    id: "seaside",
    label: "Coastal Calm",
    prompt: "Glasslike tidal pools reflecting a pastel sky and rugged cliffs.",
  },
  {
    id: "stargazer",
    label: "Stargazer Valley",
    prompt: "Night sky shimmering with the Milky Way over a valley of fireflies.",
  },
];

export default function Home() {
  const [prompt, setPrompt] = useState(inspirations[0]?.prompt ?? "");
  const [selectedStyle, setSelectedStyle] = useState<StylePreset>(stylePresets[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const buttonLabel = useMemo(() => {
    if (isGenerating) {
      return "Summoning nature…";
    }
    return "Generate Nature Artwork";
  }, [isGenerating]);

  const handleInspirationClick = (sample: Inspiration) => {
    setPrompt(sample.prompt);
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt,
          style: selectedStyle.name,
        }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to generate image.");
      }

      const data = (await response.json()) as { imageUrl?: string; error?: string };
      if (!data.imageUrl) {
        throw new Error(data.error || "No image returned from the model.");
      }

      setImageUrl(data.imageUrl);
      setHistory((prev) => {
        const nextHistory: HistoryItem[] = [{ prompt, url: data.imageUrl! }, ...prev];
        return nextHistory.slice(0, 6);
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Generation failed.";
      setError(message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <header className={styles.hero}>
          <div className={styles.heroBadge}>
            <span className={styles.heroGradient}>AI-Nature Studio</span>
          </div>
          <h1 className={styles.heroTitle}>
            Paint living landscapes with a breath of intelligent light.
          </h1>
          <p className={styles.heroSubtitle}>
            Compose immersive nature scenes through a guided creative flow. Blend vibrant biomes,
            ethereal atmospherics, and storytelling prompts to manifest unique environments in
            seconds.
          </p>
        </header>

        <section className={styles.content}>
          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <h2 className={styles.panelTitle}>Describe your natural world</h2>
              <p className={styles.panelSubtitle}>
                Start with a scene, then select a mood to weave in tonal magic.
              </p>
            </div>

            <div className={styles.form}>
              <div className={styles.labelRow}>
                <span>Prompt</span>
                <span>{prompt.length} characters</span>
              </div>
              <textarea
                className={styles.promptInput}
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="Describe light, texture, wildlife, atmosphere…"
                spellCheck={false}
              />

              <div className={styles.labelRow}>
                <span>Mood palette</span>
                <span>Choose one</span>
              </div>
              <div className={styles.controls}>
                {stylePresets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSelectedStyle(preset)}
                    className={clsx(styles.chip, selectedStyle.id === preset.id && styles.chipActive)}
                  >
                    <span>{preset.name}</span>
                  </button>
                ))}
              </div>

              <div className={styles.labelRow}>
                <span>Need a spark?</span>
                <span>Tap to load</span>
              </div>
              <div className={styles.controls}>
                {inspirations.map((idea) => (
                  <button
                    key={idea.id}
                    type="button"
                    onClick={() => handleInspirationClick(idea)}
                    className={styles.chip}
                  >
                    {idea.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.submitRow}>
              <button
                type="button"
                className={styles.ctaButton}
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
              >
                {buttonLabel}
              </button>
              <div className={styles.status}>
                {error ? <span className={styles.error}>{error}</span> : "Model: gpt-image-1 • 1024x1024"}
              </div>
            </div>
          </article>

          <aside className={styles.previewPanel}>
            <div className={styles.previewFrame}>
              {imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className={styles.previewImage} src={imageUrl} alt={prompt} />
              ) : (
                <div className={styles.placeholderArt}>
                  <svg viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M40 110L70 70L95 98L110 80L140 120H35"
                      stroke="url(#paint0_linear)"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity="0.7"
                    />
                    <circle cx="52" cy="48" r="12" stroke="url(#paint0_linear)" strokeWidth="6" opacity="0.55" />
                    <defs>
                      <linearGradient id="paint0_linear" x1="40" y1="40" x2="140" y2="120" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#8cf1e2" />
                        <stop offset="1" stopColor="#43e97b" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <p className={styles.placeholderText}>
                    Your generated landscape will bloom here. Describe the horizon to begin.
                  </p>
                </div>
              )}
            </div>

            {history.length > 0 && (
              <div className={styles.history}>
                <span className={styles.historyTitle}>Recent transforms</span>
                <div className={styles.historyGrid}>
                  {history.map((item) => (
                    <figure key={`${item.url}-${item.prompt}`} className={styles.historyItem}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.url} alt={item.prompt} loading="lazy" />
                      <figcaption className={styles.historyPrompt}>{item.prompt}</figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </section>
      </main>
    </div>
  );
}
