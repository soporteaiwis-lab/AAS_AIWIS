// Defines the structure requested in "Prompt 1"
export interface SunoAnalysisResult {
  style_prompt: string;
  gender_detection: "Male" | "Female" | "Instrumental" | "Duet" | "Choir" | "Unknown";
  lyrics_transcription: string | null;
  bpm_estimate: number;
  mood_tags: string[];
  instrumentation: string[];
  technical_quality: string;
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  PROCESSING_AUDIO = 'PROCESSING_AUDIO',
  ANALYZING_GEMINI = 'ANALYZING_GEMINI',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export enum DSPStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED'
}

export interface AudioFileState {
  file: File | null;
  previewUrl: string | null;
}

export interface ProcessingOptions {
  targetBpm: number;
  format: 'wav' | 'mp3';
  bitrate: '192k' | '320k';
  sampleRate: '44100' | '48000';
}