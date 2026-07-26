/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        apple: {
          bg: '#09090B',
          card: '#0D0D0F',
          border: 'rgba(255,255,255,0.06)',
          text: '#FAFAFA',
          secondary: '#8E8E93',
          tertiary: '#636366',
          green: '#34C759',
          blue: '#007AFF',
          red: '#FF453A',
          orange: '#FF9F0A',
          yellow: '#FFD60A',
          purple: '#BF5AF2',
          teal: '#5AC8FA',
          gray: '#8E8E93',
        },
        surface: {
          DEFAULT: '#09090B',
          card: '#0D0D0F',
          hover: '#1C1C1E',
          elevated: '#1C1C1E',
        },
        border: {
          DEFAULT: 'rgba(255,255,255,0.06)',
          light: 'rgba(255,255,255,0.1)',
        },
        text: {
          primary: '#FAFAFA',
          secondary: '#8E8E93',
          tertiary: '#636366',
        },
        accent: {
          green: '#34C759',
          red: '#FF453A',
          blue: '#007AFF',
          yellow: '#FFD60A',
          purple: '#BF5AF2',
          orange: '#FF9F0A',
          teal: '#5AC8FA',
        },
      },
      fontFamily: {
        sans: ["-apple-system", "BlinkMacSystemFont", "'SF Pro Text'", "'SF Pro Display'", "'Helvetica Neue'", "Helvetica", "Arial", "sans-serif"],
        mono: ["'SF Mono'", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
        display: ["-apple-system", "BlinkMacSystemFont", "'SF Pro Display'", "'Helvetica Neue'", "sans-serif"],
      },
      fontSize: {
        '2xs': ['10px', '14px'],
        '3xl': ['28px', '34px'],
        '4xl': ['34px', '41px'],
        '5xl': ['48px', '54px'],
      },
      borderRadius: {
        'apple': '14px',
        'apple-lg': '20px',
        'apple-xl': '28px',
        'apple-full': '9999px',
      },
      spacing: {
        'apple': '20px',
        'apple-lg': '24px',
        'apple-xl': '32px',
      },
      letterSpacing: {
        tight: '-0.02em',
        tighter: '-0.04em',
        apple: '-0.01em',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        'scale-in': 'scaleIn 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        'pulse-dot': 'pulse-dot 2s ease-in-out infinite',
        'breathe': 'breathe 4s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'scale(0.95)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'pulse-dot': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
        breathe: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.02)' },
        },
      },
    },
  },
  plugins: [],
}
