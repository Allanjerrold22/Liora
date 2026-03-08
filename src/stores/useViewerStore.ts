import { create } from "zustand";

type ViewerMode = "normal" | "flip" | "epub";

interface ViewerState {
  mode: ViewerMode;
  currentPage: number;
  totalPages: number;
  zoom: number;
  setMode: (mode: ViewerMode) => void;
  setCurrentPage: (page: number) => void;
  setTotalPages: (total: number) => void;
  setZoom: (zoom: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  reset: () => void;
}

const ZOOM_STEP = 0.15;
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 3;

export const useViewerStore = create<ViewerState>((set, get) => ({
  mode: "normal",
  currentPage: 1,
  totalPages: 0,
  zoom: 1,
  setMode: (mode) => set({ mode }),
  setCurrentPage: (page) => set({ currentPage: page }),
  setTotalPages: (total) => set({ totalPages: total }),
  setZoom: (zoom) => set({ zoom: Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom)) }),
  zoomIn: () => {
    const next = Math.min(ZOOM_MAX, parseFloat((get().zoom + ZOOM_STEP).toFixed(2)));
    set({ zoom: next });
  },
  zoomOut: () => {
    const next = Math.max(ZOOM_MIN, parseFloat((get().zoom - ZOOM_STEP).toFixed(2)));
    set({ zoom: next });
  },
  reset: () => set({ mode: "normal", currentPage: 1, totalPages: 0, zoom: 1 }),
}));
