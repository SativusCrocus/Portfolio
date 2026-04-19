import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

export const useLocationStore = create(
  immer((set, get) => ({
    path: [],

    navigate: (segment) => {
      if (segment == null) return;
      set((d) => {
        d.path.push(segment);
      });
    },

    goBack: () => {
      const { path } = get();
      if (path.length === 0) return;
      set((d) => {
        d.path.pop();
      });
    },

    setPath: (segments) => {
      const next = Array.isArray(segments) ? segments.filter((s) => s != null) : [];
      set((d) => {
        d.path = next;
      });
    },

    reset: () => {
      set((d) => {
        d.path = [];
      });
    },
  }))
);
