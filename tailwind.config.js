/** @type {import('tailwindcss').Config} */
export default {
  content: [
    // Scans your HTML file
    "./index.html",
    // Scans all JS/JSX/TS/TSX files inside the src directory (This is CRUCIAL)
    "./src/**/*.{js,ts,jsx,tsx}", 
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}