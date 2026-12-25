export interface PromptSnapshot {
  title: string;
  content: string;
  usageNote?: string;
  savedAt: string;
}

export interface PromptHistoryItem {
  id: string;
  title: string;
  content: string;
  usageNote?: string;
  savedAt: string;
  kind: 'default' | 'new' | 'edit' | 'reset' | 'replace-default';
}

export interface PromptStore {
  defaultPrompt: PromptSnapshot | null;
  activePrompt: PromptSnapshot | null;
  history: PromptHistoryItem[];
  tokenHash: string | null;
}

export interface TextMetrics {
  characters: number;
  words: number;
  lines: number;
}

export type ActiveTab = 'history' | 'editor';
