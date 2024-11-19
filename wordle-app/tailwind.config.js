/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        pally: ['Pally', 'sans-serif'], // Add Pally font
      },
      animation: {
        pulse: 'pulse 1.2s ease-in-out infinite', // Custom pulse animation to make it faster (0.5s)
      },
    },
  },
  plugins: [],
}
