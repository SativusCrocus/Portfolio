import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import {
  playSound as playSoundEvent,
  muteAll,
  unmuteAll,
  setAmbientPan,
} from '../audio/index.js';

export const useAudioStore = create(
  immer((set, get) => ({
    isMuted: false,
    isBooted: false,

    toggleMute: () => {
      const next = !get().isMuted;
      set((state) => {
        state.isMuted = next;
      });
      if (next) muteAll();
      else unmuteAll();
    },

    setBooted: (v) => {
      set((state) => {
        state.isBooted = !!v;
      });
    },

    playSound: async (event, ...args) => {
      if (get().isMuted) return null;
      return await playSoundEvent(event, ...args);
    },

    setPan: (x) => {
      if (get().isMuted) return;
      setAmbientPan(x);
    },
  }))
);
