
export enum AppStep {
  INPUT = 1,
  CONFIG = 2,
  SCRIPT = 3,
  VISUALS = 4,
  FINAL = 5
}

export enum ReferenceType {
  CHARACTER = 'Character Ref',
  STYLE = 'Style Ref'
}

export interface ReferenceImage {
  id: string;
  base64: string;
  type: ReferenceType;
  name: string;
}

export interface ScriptItem {
  id: number;
  description: string;
  cameraAngle: string;
  visualNotes: string;
}

export interface GeneratedImage {
  sceneId: number;
  base64: string | null;
  loading: boolean;
  promptUsed: string;
}

export interface AppState {
  step: AppStep;
  language: 'CN' | 'EN';
  input: {
    prompt: string;
    elements: string;
    optimize: boolean;
  };
  config: {
    shotCount: number; // Slider
    duration: number; // 5-15s
    references: ReferenceImage[];
  };
  script: ScriptItem[];
  images: GeneratedImage[];
  isGeneratingScript: boolean;
}
