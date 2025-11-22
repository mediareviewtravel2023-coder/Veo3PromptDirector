
export interface Scene {
  sceneNumber: number;
  shortDescription: string;
  videoStyle: string;
  countryContext: string;
  characterDescription: string;
  visuals: string;
  camera: string;
  audio: string;
  sfx: string;
  dialogue: string;
  music: string;
}

export type RewriteAction = 'expand' | 'alternative';

export interface CharacterProfile {
  id: string;
  name: string;
  description: string;
  image: string | null; // Base64 string without data URI prefix
  mimeType: string | null;
}

export interface FormInputs {
  description: string;
  duration: string;
  autoSplit: boolean;
  country: string;
  languages: string;
  videoStyle: string;
  noSinging: boolean;
  characterProfiles: CharacterProfile[];
  accent: string;
  fullDialogue: boolean;
  noDialogue: boolean;
  sceneCount: string;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  description: string;
  inputs: FormInputs;
}
