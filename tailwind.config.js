/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"Segoe UI Variable"',
          '"Segoe UI"',
          'Inter',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'sans-serif',
        ],
        mono: [
          '"Cascadia Code"',
          '"JetBrains Mono"',
          '"SF Mono"',
          'Menlo',
          'Monaco',
          'monospace',
        ],
      },
      colors: {
        khidki: {
          50: '#eef7ff',
          100: '#d9ecff',
          200: '#bcdeff',
          300: '#8ecaff',
          400: '#59abff',
          500: '#2d88ff',
          600: '#1668f5',
          700: '#0f52d6',
          800: '#1343ad',
          900: '#163c88',
          amber: '#f59e0b',
          saffron: '#ff7a2f',
        },
      },
      boxShadow: {
        'win-window': '0 24px 60px rgba(0, 0, 0, 0.28), 0 4px 16px rgba(0, 0, 0, 0.14)',
        'win-window-inactive': '0 12px 32px rgba(0, 0, 0, 0.16), 0 2px 8px rgba(0, 0, 0, 0.08)',
        'win-flyout': '0 16px 48px rgba(0, 0, 0, 0.26), 0 2px 8px rgba(0, 0, 0, 0.12)',
        'win-menu': '0 8px 24px rgba(0, 0, 0, 0.22)',
      },
      animation: {
        'win-open': 'winOpen 180ms cubic-bezier(0.16, 1, 0.3, 1)',
        'flyout-up': 'flyoutUp 200ms cubic-bezier(0.16, 1, 0.3, 1)',
        'fade-in': 'fadeIn 220ms ease-out',
        'boot-pulse': 'bootPulse 1.6s ease-in-out infinite',
      },
      keyframes: {
        winOpen: {
          '0%': { opacity: '0', transform: 'scale(0.95) translateY(8px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        flyoutUp: {
          '0%': { opacity: '0', transform: 'translateY(14px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        bootPulse: {
          '0%, 100%': { opacity: '0.45', transform: 'scale(0.97)' },
          '50%': { opacity: '1', transform: 'scale(1.03)' },
        },
      },
    },
  },
  plugins: [],
};
