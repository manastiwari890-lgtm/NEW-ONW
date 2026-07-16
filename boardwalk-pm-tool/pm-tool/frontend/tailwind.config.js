/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0F1620',
          900: '#16202A',
          800: '#1F2C3A',
          700: '#2B3B4C',
        },
        board: '#EEF1F6',
        slate: {
          500: '#3D5A80',
        },
        amber: {
          500: '#E9A23B',
        },
        coral: {
          500: '#E07A5F',
        },
        sage: {
          500: '#81B29A',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 22, 32, 0.06), 0 1px 1px rgba(15, 22, 32, 0.04)',
        'card-hover': '0 4px 12px rgba(15, 22, 32, 0.12)',
      },
    },
  },
  plugins: [],
};
