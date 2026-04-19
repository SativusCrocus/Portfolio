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
          void:    '#08080F',
          abyss:   '#05050A',
          deep:    '#0F0F1A',
          surface: '#14142A',
        },
        amber: {
          DEFAULT: '#F59E0B',
          glow:    '#FCD34D',
          dim:     '#B45309',
        },
        nebula: {
          DEFAULT: '#6D28D9',
          light:   '#8B5CF6',
          dark:    '#4C1D95',
        },
        danger: '#EF4444',
      },
      fontFamily: {
        heading: ['Syne', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      backdropBlur: {
        glass: '20px',
      },
      boxShadow: {
        'window':         '0 32px 64px rgba(0,0,0,0.9), 0 0 0 1px rgba(245,158,11,0.1)',
        'window-active':  '0 32px 64px rgba(0,0,0,0.9), 0 0 0 1px rgba(245,158,11,0.6), 0 0 40px rgba(245,158,11,0.2)',
        'glow':           '0 0 12px #F59E0B, 0 0 30px rgba(245,158,11,0.4)',
        'glow-strong':    '0 0 20px #F59E0B, 0 0 50px rgba(245,158,11,0.6)',
      },
      dropShadow: {
        'amber':        ['0 0 12px #F59E0B', '0 0 30px rgba(245,158,11,0.4)'],
        'amber-strong': ['0 0 20px #F59E0B', '0 0 50px rgba(245,158,11,0.6)'],
      },
      animation: {
        'pulse-amber': 'pulseAmber 2s ease-in-out infinite',
        'blink':       'blink 1.2s steps(2) infinite',
        'spin-slow':   'spin 8s linear infinite',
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
      },
    },
  },
  plugins: [],
};
