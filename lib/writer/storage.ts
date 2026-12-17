import AsyncStorage from "@react-native-async-storage/async-storage";

import { defaultState, STORAGE_KEY, type AppState } from "./model";

export async function loadWriterState(): Promise<AppState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!Array.isArray(parsed.stories)) return defaultState();
    return {
      dailyGoal: typeof parsed.dailyGoal === "number" ? parsed.dailyGoal : 500,
      writingLog: parsed.writingLog ?? {},
      stories: parsed.stories,
    };
  } catch {
    return defaultState();
  }
}

export async function saveWriterState(state: AppState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
