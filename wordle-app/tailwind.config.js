/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {ontFamily: {
      pally: ['Pally', 'sans-serif'], // Add Pally font
    },},
  },
  plugins: [],
}
