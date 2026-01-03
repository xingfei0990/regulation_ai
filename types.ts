export interface Regulation {
  id: string;
  code: string;
  title: string;
  region: 'EU' | 'CN' | 'Global';
  description: string;
  category: 'Autonomous' | 'Safety' | 'Emissions' | 'Administrative';
  url: string;
  fileObject?: File; // Store the raw file for AI processing
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  EDITOR = 'EDITOR',
  ANALYZER = 'ANALYZER',
  CHAT = 'CHAT',
  DOC_QA = 'DOC_QA', // New View
  KNOWLEDGE = 'KNOWLEDGE'
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  image?: string; // base64
  sources?: { title: string; uri: string }[]; // Google Search Grounding sources
}

export type ProcessingState = 'idle' | 'processing' | 'success' | 'error';