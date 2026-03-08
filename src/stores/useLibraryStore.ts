import { create } from "zustand";
import type { Document } from "@/types/document";

interface LibraryState {
  documents: Document[];
  searchQuery: string;
  setDocuments: (docs: Document[]) => void;
  addDocument: (doc: Document) => void;
  removeDocument: (id: string) => void;
  setSearchQuery: (query: string) => void;
}

export const useLibraryStore = create<LibraryState>((set) => ({
  documents: [],
  searchQuery: "",
  setDocuments: (documents) => set({ documents }),
  addDocument: (doc) =>
    set((state) => ({ documents: [doc, ...state.documents] })),
  removeDocument: (id) =>
    set((state) => ({
      documents: state.documents.filter((d) => d.id !== id),
    })),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
}));
