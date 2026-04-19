import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const DEFAULT_WIDTH = 720;
const DEFAULT_HEIGHT = 480;
const MIN_WIDTH = 320;
const MIN_HEIGHT = 220;
const STAGGER_STEP = 28;

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

export const useWindowStore = create(
  immer((set, get) => ({
    windows: {},
    topZIndex: 10,

    open: (id, config = {}) => {
      const state = get();
      const existing = state.windows[id];

      if (existing) {
        set((d) => {
          d.topZIndex += 1;
          d.windows[id].zIndex = d.topZIndex;
          d.windows[id].minimized = false;
          if (config.title) d.windows[id].title = config.title;
        });
        return id;
      }

      const count = Object.keys(state.windows).length;
      const width = config.width ?? DEFAULT_WIDTH;
      const height = config.height ?? DEFAULT_HEIGHT;
      const stagger = (count % 6) * STAGGER_STEP;
      const defaultX = 80 + stagger;
      const defaultY = 72 + stagger;

      set((d) => {
        d.topZIndex += 1;
        d.windows[id] = {
          id,
          appId: config.appId ?? id,
          title: config.title ?? id,
          x: config.x ?? defaultX,
          y: config.y ?? defaultY,
          width,
          height,
          zIndex: d.topZIndex,
          minimized: false,
          maximized: false,
          payload: config.payload ?? null,
          origin: config.origin ?? null,
        };
      });
      return id;
    },

    close: (id) => {
      set((d) => {
        delete d.windows[id];
      });
    },

    minimize: (id) => {
      set((d) => {
        if (d.windows[id]) {
          d.windows[id].minimized = true;
        }
      });
    },

    restore: (id) => {
      set((d) => {
        if (d.windows[id]) {
          d.topZIndex += 1;
          d.windows[id].zIndex = d.topZIndex;
          d.windows[id].minimized = false;
        }
      });
    },

    bringToFront: (id) => {
      set((d) => {
        if (d.windows[id]) {
          d.topZIndex += 1;
          d.windows[id].zIndex = d.topZIndex;
        }
      });
    },

    toggleMaximize: (id) => {
      set((d) => {
        const w = d.windows[id];
        if (!w) return;
        w.maximized = !w.maximized;
      });
    },

    updatePosition: (id, { x, y }) => {
      set((d) => {
        const w = d.windows[id];
        if (!w) return;
        if (typeof x === 'number') w.x = x;
        if (typeof y === 'number') w.y = y;
      });
    },

    updateSize: (id, { width, height }) => {
      set((d) => {
        const w = d.windows[id];
        if (!w) return;
        if (typeof width === 'number')  w.width  = clamp(width,  MIN_WIDTH,  4000);
        if (typeof height === 'number') w.height = clamp(height, MIN_HEIGHT, 3000);
      });
    },
  }))
);

export const WINDOW_LIMITS = {
  MIN_WIDTH,
  MIN_HEIGHT,
  DEFAULT_WIDTH,
  DEFAULT_HEIGHT,
};
