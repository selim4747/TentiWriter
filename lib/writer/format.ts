import type { Chapter, Story } from "./model";

function tags(tags: string[]): string {
  return tags.length ? tags.join(" ") : "—";
}

export function formatChapterAsTxt(story: Story, chapter: Chapter): string {
  return [
    story.title,
    `Hikâye etiketleri: ${tags(story.tags)}`,
    "",
    `${chapter.order}. Bölüm — ${chapter.title}`,
    `Bölüm etiketleri: ${tags(chapter.tags)}`,
    `Karakterler: ${tags(chapter.characterTags)}`,
    "",
    chapter.content.trim(),
    "",
    "Kanca / Not",
    chapter.hookNote.trim() || "—",
  ].join("\n");
}

export function formatStoryAsTxt(story: Story): string {
  return story.chapters
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((chapter) => formatChapterAsTxt(story, chapter))
    .join("\n\n────────────────────────\n\n");
}
