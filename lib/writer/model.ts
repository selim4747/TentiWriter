export type Tag = string;

export type Chapter = {
  id: string;
  storyId: string;
  order: number;
  title: string;
  content: string;
  tags: Tag[];
  characterTags: Tag[];
  hookNote: string;
  createdAt: string;
  updatedAt: string;
};

export type Story = {
  id: string;
  title: string;
  description: string;
  tags: Tag[];
  chapters: Chapter[];
  createdAt: string;
  updatedAt: string;
};

export type AppState = {
  stories: Story[];
  dailyGoal: number;
  writingLog: Record<string, number>;
};

export const STORAGE_KEY = "tentiwriter.state.v1";

export function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function parseTags(input: string): string[] {
  const seen = new Set<string>();
  return input
    .split(/[\s,]+/)
    .map((tag) => tag.trim())
    .filter(Boolean)
    .map((tag) => (tag.startsWith("#") ? tag : `#${tag}`))
    .filter((tag) => {
      const normalized = tag.toLocaleLowerCase("tr-TR");
      if (seen.has(normalized)) return false;
      seen.add(normalized);
      return true;
    });
}

export function tagsToText(tags: string[]): string {
  return tags.join(" ");
}

export function countWords(value: string): number {
  return value.trim() ? value.trim().split(/\s+/u).length : 0;
}

export function storyWordCount(story: Story): number {
  return story.chapters.reduce((total, chapter) => total + countWords(chapter.content), 0);
}

export function totalWordCount(stories: Story[]): number {
  return stories.reduce((total, story) => total + storyWordCount(story), 0);
}

function isoDate(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function calculateStreak(writingLog: Record<string, number>, date = new Date()): number {
  let streak = 0;
  const cursor = new Date(date);
  while (writingLog[isoDate(cursor)] > 0) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function defaultState(): AppState {
  const now = new Date().toISOString();
  const storyId = "story-demo";
  const chapterId = "chapter-demo-1";
  return {
    dailyGoal: 500,
    writingLog: {},
    stories: [
      {
        id: storyId,
        title: "Kayıp Yörünge",
        description: "Bir evrengezerin, hafızasını kaybetmeden önce bıraktığı son kayıt.",
        tags: ["#UH", "#Evrengezer"],
        createdAt: now,
        updatedAt: now,
        chapters: [
          {
            id: chapterId,
            storyId,
            order: 1,
            title: "Sessiz İstasyon",
            content:
              "İstasyonun bütün ışıkları yanıyordu; yalnızca kimse onları görmüyordu. Tarı, kapının üzerindeki paslı işareti sildi ve içeride kendisinden önce birinin beklediğini anladı.",
            tags: ["#Açılış", "#Sır"],
            characterTags: ["#Tarı"],
            hookNote: "Bir sonraki bölümde istasyonun neden hâlâ enerji çektiği açılacak.",
            createdAt: now,
            updatedAt: now,
          },
        ],
      },
    ],
  };
}
