/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#0a0a0a',
          card: '#0f0f0f',
          hover: '#161616',
          elevated: '#1a1a1a',
        },
        border: {
          DEFAULT: '#1a1a1a',
          light: '#222222',
        },
        text: {
          primary: '#e8e8e8',
          secondary: '#888890',
          tertiary: '#5c5c62',
        },
        medical: {
          ecg: '#22c55e',
          heartbeat: '#ef4444',
          oxygen: '#3b82f6',
          warning: '#eab308',
          brain: '#a855f7',
          bg: '#050505',
        },
      },
      fontFamily: {
        sans: ["-apple-system", "BlinkMacSystemFont", "'SF Pro Display'", "'SF Pro Text'", "'Helvetica Neue'", "Helvetica", "Arial", "sans-serif"],
        mono: ["'SF Mono'", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.35s ease-out',
      },
    },
  },
  plugins: [],
}
