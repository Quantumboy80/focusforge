/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        themeBg: 'var(--bg)',
        themeCard: 'var(--bg-card)',
        themeBorder: 'var(--border)',
        themeText: 'var(--text)',
        themeTextH: 'var(--text-h)',
        themeAccent: 'var(--accent)',
        themeAccentHover: 'var(--accent-hover)',
        coral: 'var(--coral)',
      },
      fontFamily: {
        display: ['Manrope', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
