export interface GenerateImageRequest {
  prompt: string;
  size?: '512x512' | '1024x1024' | '1024x1536';
  style?: string;
}

export interface ModifyImageRequest {
  imageUrl: string;
  prompt: string;
  changeType?: 'replace' | 'add' | 'remove';
  maskPrompt?: string;
}

export interface GenerateImageResponse {
  success: boolean;
  imageUrl?: string;
  error?: string;
}

export interface ImageHistoryItem {
  id: string;
  prompt: string;
  imageUrl: string;
  createdAt: string;
}

export interface SpeechRecognitionState {
  isListening: boolean;
  transcript: string;
  isFinished: boolean;
  error?: string;
}