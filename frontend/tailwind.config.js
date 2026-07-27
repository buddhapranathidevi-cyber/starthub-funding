/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0E1512',
        surface: '#16211C',
        surface2: '#1D2A23',
        paper: '#EDEAE0',
        muted: '#93A399',
        gold: '#C9A227',
        gold2: '#E4C860',
        green: '#5FBF97',
        rose: '#C9694B',
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      borderRadius: {
        card: '10px',
      },
    },
  },
  plugins: [],
};
