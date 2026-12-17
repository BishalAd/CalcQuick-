export interface TextAnalysis {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  sentences: number;
  paragraphs: number;
  readingTimeMinutes: number;
  speakingTimeMinutes: number;
  topKeywords: Array<{ word: string; count: number; densityPct: number }>;
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'are', 'was', 'were',
  'have', 'has', 'had', 'not', 'but', 'you', 'your', 'can', 'will', 'all',
  'one', 'two', 'use', 'how', 'when', 'what', 'who', 'which', 'into', 'out',
]);

export function analyzeText(text: string): TextAnalysis {
  const trimmed = text.trim();
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, '').length;
  const wordMatches = trimmed ? trimmed.match(/\b[\w'-]+\b/g) ?? [] : [];
  const words = wordMatches.length;
  const sentences = trimmed
    ? trimmed.split(/[.!?]+(?:\s|$)/).filter((s) => s.trim().length > 0).length
    : 0;
  const paragraphs = trimmed
    ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length
    : 0;

  const readingTimeMinutes = Number((words / 225).toFixed(2));
  const speakingTimeMinutes = Number((words / 135).toFixed(2));

  const counts = new Map<string, number>();
  for (const w of wordMatches) {
    const lower = w.toLowerCase();
    if (lower.length >= 3 && !STOP_WORDS.has(lower)) {
      counts.set(lower, (counts.get(lower) ?? 0) + 1);
    }
  }
  const topKeywords = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([word, count]) => ({
      word,
      count,
      densityPct: words > 0 ? Number(((count / words) * 100).toFixed(1)) : 0,
    }));

  return {
    characters,
    charactersNoSpaces,
    words,
    sentences,
    paragraphs,
    readingTimeMinutes,
    speakingTimeMinutes,
    topKeywords,
  };
}
