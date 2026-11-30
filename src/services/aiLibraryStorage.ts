import { LibraryAITool, INITIAL_LIBRARY_TOOLS } from '../data/aiLibraryData';

const STORAGE_KEY = 'nexus_ai_library_tools';

export function getStoredLibraryTools(): LibraryAITool[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return INITIAL_LIBRARY_TOOLS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_LIBRARY_TOOLS;
  } catch (err) {
    console.error('Failed to load library tools from localStorage:', err);
    return INITIAL_LIBRARY_TOOLS;
  }
}

export function saveStoredLibraryTools(tools: LibraryAITool[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tools));
  } catch (err) {
    console.error('Failed to save library tools to localStorage:', err);
  }
}

export function resetLibraryToolsToDefault(): LibraryAITool[] {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error('Failed to reset library tools:', err);
  }
  return INITIAL_LIBRARY_TOOLS;
}
