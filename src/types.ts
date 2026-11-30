export type { ToolCategory, Tool, ToolStatus, SecurityScanReport, SecurityHeuristicCheck } from './types/nexus';
import type { Tool, ToolCategory } from './types/nexus';

export type AssistantTone =
  | 'Profissional'
  | 'Criativo'
  | 'Analítico'
  | 'Didático'
  | 'Futurista';

export interface ToolParameter {
  id: string;
  label: string;
  options: string[];
  defaultValue: string;
}

export interface ApiDocumentation {
  endpoint: string;
  method: 'POST' | 'GET';
  schemaDescription: string;
  samplePayload: Record<string, any>;
}

export type AITool = Tool;

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface ConversationSession {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface ToolExecutionHistoryItem {
  id: string;
  toolId: string;
  toolName: string;
  category: ToolCategory;
  prompt: string;
  result: string;
  timestamp: string;
  createdAt?: number;
  dateStr?: string;
}

export interface UserSyncPayload {
  userId: string;
  email?: string;
  displayName?: string;
  favorites: string[];
  toolHistory: ToolExecutionHistoryItem[];
  assistantTone?: AssistantTone;
  speechRate?: number;
  updatedAt: string;
}
