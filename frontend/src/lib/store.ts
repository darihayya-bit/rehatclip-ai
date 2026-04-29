import { create } from "zustand";

export interface Project {
  id: string;
  title: string;
  filename: string;
  duration: number;
  thumbnail?: string;
  status: "uploading" | "processing" | "completed" | "failed";
  createdAt: string;
  clipCount?: number;
}

export interface Clip {
  id: string;
  projectId: string;
  title: string;
  startTime: number;
  endTime: number;
  duration: number;
  score: number;
  reason: string;
  subtitleStyle: string;
  format: string;
  outputPath?: string;
}

export interface ProcessingStep {
  id: string;
  label: string;
  status: "pending" | "active" | "completed" | "failed";
  progress: number;
  message?: string;
}

interface AppStore {
  // Projects
  projects: Project[];
  currentProject: Project | null;
  setProjects: (projects: Project[]) => void;
  setCurrentProject: (project: Project | null) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  addProject: (project: Project) => void;
  removeProject: (id: string) => void;

  // Clips
  clips: Clip[];
  selectedClip: Clip | null;
  setClips: (clips: Clip[]) => void;
  setSelectedClip: (clip: Clip | null) => void;

  // Processing
  processingSteps: ProcessingStep[];
  setProcessingSteps: (steps: ProcessingStep[]) => void;
  updateStep: (id: string, updates: Partial<ProcessingStep>) => void;

  // Upload
  uploadProgress: number;
  setUploadProgress: (progress: number) => void;
  isUploading: boolean;
  setIsUploading: (val: boolean) => void;
}

export const PIPELINE_STEPS: ProcessingStep[] = [
  { id: "extract_audio", label: "Extracting Audio", status: "pending", progress: 0 },
  { id: "transcribe", label: "Transcribing", status: "pending", progress: 0 },
  { id: "detect_scenes", label: "Detecting Scenes", status: "pending", progress: 0 },
  { id: "score_highlights", label: "AI Scoring Highlights", status: "pending", progress: 0 },
  { id: "generate_clips", label: "Generating Clips", status: "pending", progress: 0 },
  { id: "add_subtitles", label: "Adding Subtitles", status: "pending", progress: 0 },
  { id: "reframe", label: "Reframing to 9:16", status: "pending", progress: 0 },
];

export const useAppStore = create<AppStore>((set) => ({
  // Projects
  projects: [],
  currentProject: null,
  setProjects: (projects) => set({ projects }),
  setCurrentProject: (project) => set({ currentProject: project }),
  updateProject: (id, updates) =>
    set((s) => ({
      projects: s.projects.map((p) => (p.id === id ? { ...p, ...updates } : p)),
      currentProject:
        s.currentProject?.id === id
          ? { ...s.currentProject, ...updates }
          : s.currentProject,
    })),
  addProject: (project) => set((s) => ({ projects: [project, ...s.projects] })),
  removeProject: (id) =>
    set((s) => ({ projects: s.projects.filter((p) => p.id !== id) })),

  // Clips
  clips: [],
  selectedClip: null,
  setClips: (clips) => set({ clips }),
  setSelectedClip: (clip) => set({ selectedClip: clip }),

  // Processing
  processingSteps: [...PIPELINE_STEPS],
  setProcessingSteps: (steps) => set({ processingSteps: steps }),
  updateStep: (id, updates) =>
    set((s) => ({
      processingSteps: s.processingSteps.map((step) =>
        step.id === id ? { ...step, ...updates } : step
      ),
    })),

  // Upload
  uploadProgress: 0,
  setUploadProgress: (progress) => set({ uploadProgress: progress }),
  isUploading: false,
  setIsUploading: (val) => set({ isUploading: val }),
}));
