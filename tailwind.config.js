/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        porcelain: {
          DEFAULT: '#F5F5F7',
          stage: '#F2F2F5',
          white: '#FFFFFF',
        },
        paper: {
          DEFAULT: '#F5F5F7',
          light: '#FFFFFF',
          dark: '#F2F2F5',
        },
        ink: {
          DEFAULT: '#0B0C0E',
          pure: '#000000',
          obsidian: '#0B0C0E',
          hover: '#1D1F24',
          secondary: '#6E6E73',
          muted: '#6E6E73',
          light: '#8E8E93',
        },
        brand: {
          obsidian: '#0B0C0E',
          emerald: '#10B981',
          blue: '#0B0C0E',
          black: '#0B0C0E',
        },
        line: {
          DEFAULT: 'rgba(0, 0, 0, 0.08)',
          subtle: 'rgba(0, 0, 0, 0.06)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        tighter: '-0.03em',
        tight: '-0.02em',
        normal: '0',
        wide: '0.04em',
        widest: '0.12em',
      },
      borderRadius: {
        'none': '0',
        'sm': '8px',
        DEFAULT: '12px',
        'md': '16px',
        'lg': '20px',
        'xl': '24px',
        '2xl': '24px',
        '3xl': '28px',
      },
      boxShadow: {
        'ambient': '0 20px 48px -12px rgba(0, 0, 0, 0.08)',
        'subtle': '0 4px 16px -4px rgba(0, 0, 0, 0.04)',
        'lift': '0 20px 48px -12px rgba(0, 0, 0, 0.1)',
        'focus': '0 0 0 2px #0B0C0E',
      },
      transitionTimingFunction: {
        'apple': 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
