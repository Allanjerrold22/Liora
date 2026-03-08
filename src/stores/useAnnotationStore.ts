import { create } from "zustand";

const ANNOTATION_COLORS = [
  "#FFEB3B", // yellow
  "#81C784", // green
  "#64B5F6", // blue
  "#F48FB1", // pink
  "#FFB74D", // orange
  "#CE93D8", // purple
] as const;

interface AnnotationState {
  selectedColor: string;
  isAnnotating: boolean;
  colors: readonly string[];
  setSelectedColor: (color: string) => void;
  setIsAnnotating: (annotating: boolean) => void;
}

export const useAnnotationStore = create<AnnotationState>((set) => ({
  selectedColor: ANNOTATION_COLORS[0],
  isAnnotating: false,
  colors: ANNOTATION_COLORS,
  setSelectedColor: (color) => set({ selectedColor: color }),
  setIsAnnotating: (annotating) => set({ isAnnotating: annotating }),
}));
