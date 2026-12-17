import type { Chapter, Story } from "./model";

export type SearchResult = {
  storyId: string;
  storyTitle: string;
  chapterId?: string;
  chapterTitle?: string;
  kind: "hikâye" | "bölüm" | "metin" | "karakter" | "kanca";
  excerpt: string;
  matchedTags: string[];
};

function includes(value: string, query: string): boolean {
  return value.toLocaleLowerCase("tr-TR").includes(query.toLocaleLowerCase("tr-TR"));
}

function excerpt(value: string, query: string): string {
  const clean = value.replace(/\s+/gu, " ").trim();
  const index = clean.toLocaleLowerCase("tr-TR").indexOf(query.toLocaleLowerCase("tr-TR"));
  if (index < 0) return clean.slice(0, 120);
  const start = Math.max(0, index - 42);
  return `${start > 0 ? "…" : ""}${clean.slice(start, start + 120)}${start + 120 < clean.length ? "…" : ""}`;
}

function chapterResults(story: Story, chapter: Chapter, query: string): SearchResult[] {
  const results: SearchResult[] = [];
  const allTags = [...chapter.tags, ...chapter.characterTags];
  if (includes(chapter.title, query)) {
    results.push({ storyId: story.id, storyTitle: story.title, chapterId: chapter.id, chapterTitle: chapter.title, kind: "bölüm", excerpt: chapter.title, matchedTags: allTags });
  }
  if (includes(chapter.content, query)) {
    results.push({ storyId: story.id, storyTitle: story.title, chapterId: chapter.id, chapterTitle: chapter.title, kind: "metin", excerpt: excerpt(chapter.content, query), matchedTags: allTags });
  }
  if (allTags.some((tag) => includes(tag, query))) {
    results.push({ storyId: story.id, storyTitle: story.title, chapterId: chapter.id, chapterTitle: chapter.title, kind: chapter.characterTags.some((tag) => includes(tag, query)) ? "karakter" : "bölüm", excerpt: `${allTags.join(" ")} · ${chapter.title}`, matchedTags: allTags });
  }
  if (includes(chapter.hookNote, query)) {
    results.push({ storyId: story.id, storyTitle: story.title, chapterId: chapter.id, chapterTitle: chapter.title, kind: "kanca", excerpt: excerpt(chapter.hookNote, query), matchedTags: allTags });
  }
  return results;
}

export function searchStories(stories: Story[], query: string): SearchResult[] {
  const normalized = query.trim();
  if (!normalized) return [];
  return stories.flatMap((story) => {
    const results: SearchResult[] = [];
    if (includes(story.title, normalized) || includes(story.description, normalized)) {
      results.push({ storyId: story.id, storyTitle: story.title, kind: "hikâye", excerpt: story.description || story.title, matchedTags: story.tags });
    }
    if (story.tags.some((tag) => includes(tag, normalized))) {
      results.push({ storyId: story.id, storyTitle: story.title, kind: "hikâye", excerpt: story.tags.join(" "), matchedTags: story.tags });
    }
    return [...results, ...story.chapters.flatMap((chapter) => chapterResults(story, chapter, normalized))];
  });
}
