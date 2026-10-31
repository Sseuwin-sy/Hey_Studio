/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        night: '#060615',
        frost: '#8eeeff',
        violet: '#8c71ff',
        silver: '#e9e9f4',
      },
      fontFamily: {
        display: ['Inter', 'Pretendard', 'Noto Sans KR', 'sans-serif'],
        mono: ['IBM Plex Mono', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
}
