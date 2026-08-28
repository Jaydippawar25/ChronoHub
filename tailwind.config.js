/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        body: ['"Inter"', 'sans-serif'],
      },
      colors: {
        gold: {
          50: '#fbf7ee', 100: '#f5ecd4', 200: '#ecd7a3',
          300: '#e0bd6e', 400: '#d4a544', 500: '#c28d2e',
          600: '#a67122', 700: '#83571e', 800: '#6b471f',
          900: '#5a3b1e',
        },
        charcoal: {
          850: '#1a1a1d', 900: '#121214', 950: '#0a0a0b',
        },
      },
      boxShadow: {
        luxe: '0 10px 40px -10px rgba(194,141,46,0.25)',
      },
    },
  },
  plugins: [],
}
