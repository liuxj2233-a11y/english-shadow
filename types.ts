
export interface SentenceSegment {
  id: string;
  text: string;
  startTime: number;
  endTime: number;
}

export interface AppState {
  videoFile: File | null;
  videoUrl: string | null;
  segments: SentenceSegment[];
  currentIndex: number;
  isProcessing: boolean;
  error: string | null;
}
