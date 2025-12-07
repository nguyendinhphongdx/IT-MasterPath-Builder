
import { AppData, Folder, Roadmap } from "../types";

const STORAGE_KEY = "it-masterpath-data-v1";

const defaultData: AppData = {
  roadmaps: [],
  folders: [],
  quizScores: [],
  completedNodes: [],
};

export const saveAppData = (data: AppData) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Failed to save data to localStorage", error);
  }
};

export const loadAppData = (): AppData => {
  try {
    const json = localStorage.getItem(STORAGE_KEY);
    if (!json) return defaultData;
    const loadedData = JSON.parse(json);
    return { ...defaultData, ...loadedData }; // Merge to ensure new fields exist
  } catch (error) {
    console.error("Failed to load data from localStorage", error);
    return defaultData;
  }
};

export const createId = () => Math.random().toString(36).substring(2, 9);
