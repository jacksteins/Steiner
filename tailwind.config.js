/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e8f0fe',
          100: '#c5d8fd',
          200: '#9fbefb',
          300: '#75a3f9',
          400: '#5290f8',
          500: '#1a73e8',
          600: '#1557b0',
          700: '#103d7a',
          800: '#0a2448',
          900: '#050e1a',
        },
      },
    },
  },
  plugins: [],
}
