/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        space: {
          void:    '#0A0620',
          abyss:   '#070416',
          deep:    '#140A33',
          surface: '#1E1048',
        },
        // Token name kept as "amber" for drop-in class compatibility,
        // remapped to the Liquid Glass Dark + Purple accent palette.
        amber: {
          DEFAULT: '#A78BFA', // violet-400 — primary accent
          glow:    '#DDD6FE', // violet-200 — bright highlight
          dim:     '#6D28D9', // violet-700 — muted
        },
        nebula: {
          DEFAULT: '#8B5CF6',
          light:   '#C4B5FD',
          dark:    '#4C1D95',
        },
        aurora: {
          magenta: '#EC4899',
          azure:   '#60A5FA',
          violet:  '#A78BFA',
          mint:    '#34D399',
        },
        danger: '#F87171',
      },
      fontFamily: {
        heading: ['Syne', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      backdropBlur: {
        glass: '24px',
      },
      boxShadow: {
        'window':         '0 32px 64px rgba(0,0,0,0.9), 0 0 0 1px rgba(167,139,250,0.18)',
        'window-active':  '0 32px 64px rgba(0,0,0,0.9), 0 0 0 1px rgba(167,139,250,0.55), 0 0 40px rgba(139,92,246,0.28)',
        'glow':           '0 0 12px #A78BFA, 0 0 30px rgba(167,139,250,0.45)',
        'glow-strong':    '0 0 20px #A78BFA, 0 0 50px rgba(167,139,250,0.6)',
      },
      dropShadow: {
        'amber':        ['0 0 12px #A78BFA', '0 0 30px rgba(167,139,250,0.45)'],
        'amber-strong': ['0 0 20px #A78BFA', '0 0 50px rgba(167,139,250,0.6)'],
      },
      animation: {
        'pulse-amber': 'pulseAmber 2s ease-in-out infinite',
        'blink':       'blink 1.2s steps(2) infinite',
        'spin-slow':   'spin 8s linear infinite',
        'aurora-shift':'auroraShift 14s ease-in-out infinite',
      },
      keyframes: {
        pulseAmber: {
          '0%, 100%': { opacity: '0.55', transform: 'scale(1)' },
          '50%':      { opacity: '1',    transform: 'scale(1.05)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0' },
        },
        auroraShift: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '50%':      { transform: 'translate3d(2%, -1.5%, 0) scale(1.05)' },
        },
      },
    },
  },
  plugins: [],
};
