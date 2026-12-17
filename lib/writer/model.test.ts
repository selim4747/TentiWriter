import { describe, expect, it } from "vitest";

import { calculateStreak, countWords, parseTags } from "./model";
import { searchStories } from "./search";

const story = {
  id: "s1",
  title: "Yıldız Tozu",
  description: "Bir istasyon hikâyesi",
  tags: ["#UH"],
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  chapters: [{
    id: "c1",
    storyId: "s1",
    order: 1,
    title: "İstasyon",
    content: "Tarı kapıyı açtı ve yıldızlara baktı.",
    tags: ["#Sır"],
    characterTags: ["#Tarı"],
    hookNote: "Feil geri dönecek.",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  }],
};

describe("writer model", () => {
  it("counts Turkish text words without punctuation assumptions", () => {
    expect(countWords("Tarı kapıyı açtı.")).toBe(3);
    expect(countWords("   ")).toBe(0);
  });

  it("normalizes tags and removes duplicates", () => {
    expect(parseTags("UH #uh #Tarı")).toEqual(["#UH", "#Tarı"]);
  });

  it("calculates consecutive writing days", () => {
    expect(calculateStreak({ "2026-01-08": 100, "2026-01-07": 40, "2026-01-06": 10 }, new Date("2026-01-08T12:00:00Z"))).toBe(3);
    expect(calculateStreak({ "2026-01-08": 100, "2026-01-06": 10 }, new Date("2026-01-08T12:00:00Z"))).toBe(1);
  });

  it("returns chapter and character context for archive search", () => {
    const results = searchStories([story], "#Tarı");
    expect(results.some((result) => result.kind === "karakter" && result.chapterId === "c1")).toBe(true);
    expect(searchStories([story], "geri dönecek")[0]?.kind).toBe("kanca");
  });
});
