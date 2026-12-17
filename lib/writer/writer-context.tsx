import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from "react";

import {
  calculateStreak,
  countWords,
  defaultState,
  makeId,
  type AppState,
  type Chapter,
  type Story,
} from "./model";
import { loadWriterState, saveWriterState } from "./storage";

export type ChapterPatch = Partial<Pick<Chapter, "title" | "content" | "tags" | "characterTags" | "hookNote">>;
export type StoryPatch = Partial<Pick<Story, "title" | "description" | "tags">>;

type WriterContextValue = {
  state: AppState;
  loaded: boolean;
  todayWords: number;
  streak: number;
  createStory: (input: Pick<Story, "title" | "description" | "tags">) => string;
  updateStory: (storyId: string, patch: StoryPatch) => void;
  deleteStory: (storyId: string) => void;
  createChapter: (storyId: string, title: string) => string | undefined;
  updateChapter: (chapterId: string, patch: ChapterPatch) => void;
  deleteChapter: (storyId: string, chapterId: string) => void;
  setDailyGoal: (goal: number) => void;
  findStory: (storyId: string) => Story | undefined;
  findChapter: (chapterId: string) => { story: Story; chapter: Chapter } | undefined;
};

const WriterContext = createContext<WriterContextValue | null>(null);

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function WriterProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<AppState>(() => defaultState());
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;
    loadWriterState().then((stored) => {
      if (!mounted) return;
      setState(stored);
      setLoaded(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const updateState = (updater: (current: AppState) => AppState) => {
    setState((current) => {
      const next = updater(current);
      void saveWriterState(next);
      return next;
    });
  };

  const value = useMemo<WriterContextValue>(() => {
    const findStory = (storyId: string) => state.stories.find((story) => story.id === storyId);
    const findChapter = (chapterId: string) => {
      for (const story of state.stories) {
        const chapter = story.chapters.find((item) => item.id === chapterId);
        if (chapter) return { story, chapter };
      }
      return undefined;
    };

    return {
      state,
      loaded,
      todayWords: state.writingLog[todayKey()] ?? 0,
      streak: calculateStreak(state.writingLog),
      createStory: (input) => {
        const id = makeId("story");
        const now = new Date().toISOString();
        updateState((current) => ({
          ...current,
          stories: [{ ...input, id, chapters: [], createdAt: now, updatedAt: now }, ...current.stories],
        }));
        return id;
      },
      updateStory: (storyId, patch) => {
        updateState((current) => ({
          ...current,
          stories: current.stories.map((story) =>
            story.id === storyId ? { ...story, ...patch, updatedAt: new Date().toISOString() } : story,
          ),
        }));
      },
      deleteStory: (storyId) => {
        updateState((current) => ({ ...current, stories: current.stories.filter((story) => story.id !== storyId) }));
      },
      createChapter: (storyId, title) => {
        const story = findStory(storyId);
        if (!story) return undefined;
        const id = makeId("chapter");
        const now = new Date().toISOString();
        const chapter: Chapter = {
          id,
          storyId,
          order: story.chapters.length + 1,
          title: title.trim() || `Bölüm ${story.chapters.length + 1}`,
          content: "",
          tags: [],
          characterTags: [],
          hookNote: "",
          createdAt: now,
          updatedAt: now,
        };
        updateState((current) => ({
          ...current,
          stories: current.stories.map((item) =>
            item.id === storyId ? { ...item, chapters: [...item.chapters, chapter], updatedAt: now } : item,
          ),
        }));
        return id;
      },
      updateChapter: (chapterId, patch) => {
        updateState((current) => {
          let wordDelta = 0;
          const now = new Date().toISOString();
          const stories = current.stories.map((story) => {
            const chapter = story.chapters.find((item) => item.id === chapterId);
            if (!chapter) return story;
            if (patch.content !== undefined) {
              wordDelta = Math.max(0, countWords(patch.content) - countWords(chapter.content));
            }
            return {
              ...story,
              updatedAt: now,
              chapters: story.chapters.map((item) =>
                item.id === chapterId ? { ...item, ...patch, updatedAt: now } : item,
              ),
            };
          });
          const currentDay = todayKey();
          return {
            ...current,
            stories,
            writingLog: wordDelta
              ? { ...current.writingLog, [currentDay]: (current.writingLog[currentDay] ?? 0) + wordDelta }
              : current.writingLog,
          };
        });
      },
      deleteChapter: (storyId, chapterId) => {
        updateState((current) => ({
          ...current,
          stories: current.stories.map((story) =>
            story.id === storyId
              ? {
                  ...story,
                  updatedAt: new Date().toISOString(),
                  chapters: story.chapters
                    .filter((chapter) => chapter.id !== chapterId)
                    .map((chapter, index) => ({ ...chapter, order: index + 1 })),
                }
              : story,
          ),
        }));
      },
      setDailyGoal: (goal) => updateState((current) => ({ ...current, dailyGoal: Math.max(0, Math.round(goal)) })),
      findStory,
      findChapter,
    };
  }, [loaded, state]);

  return <WriterContext.Provider value={value}>{children}</WriterContext.Provider>;
}

export function useWriter(): WriterContextValue {
  const context = useContext(WriterContext);
  if (!context) throw new Error("useWriter must be used inside WriterProvider");
  return context;
}
