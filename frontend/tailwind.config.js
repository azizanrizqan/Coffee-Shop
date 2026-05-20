/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Outfit', 'sans-serif'],
        bungee: ['Bungee', 'cursive'],
        luckiest: ['"Luckiest Guy"', 'cursive'],
      },
      colors: {
        kickblue: '#7dd3fc', // sky-300
        kickyellow: '#facc15', // yellow-400
        retro: {
          cream: '#F6E7CB',
          blue: '#6EC6FF',
          brown: '#3A2A1F',
          yellow: '#FFD54A',
          orange: '#D97A3A',
          softblack: '#1A1A1A'
        }
      }
    },
  },
  plugins: [],
}