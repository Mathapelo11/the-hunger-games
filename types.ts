export type Theme = 
  | 'Fantasy' 
  | 'Sci-Fi' 
  | 'Mystery' 
  | 'Romance' 
  | 'Horror' 
  | 'Poetry' 
  | 'Historical' 
  | 'Philosophy';

export type TextLength = 'Flash (Short)' | 'Standard (Medium)' | 'Epic (Long)';

export interface PerformanceMetrics {
  durationMs: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
}

export interface WritingState {
  theme: Theme | null;
  length: TextLength;
  context: string;
  generatedContent: string;
  generatedImage: string | null;
  metrics: PerformanceMetrics | null;
  isLoading: boolean;
  error: string | null;
}

export const THEMES: Theme[] = [
  'Fantasy', 'Sci-Fi', 'Mystery', 'Romance', 
  'Horror', 'Poetry', 'Historical', 'Philosophy'
];

export const LENGTHS: TextLength[] = [
  'Flash (Short)', 
  'Standard (Medium)', 
  'Epic (Long)'
];