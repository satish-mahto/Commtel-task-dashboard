// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Your repository name is "Commtel-task-dashboard"
const repoName = 'Commtel-task-dashboard'; 

export default defineConfig({
  // **CRUCIAL CHANGE FOR GITHUB PAGES**
  // The 'base' property tells Vite where to find static assets (CSS, JS, images)
  base: `/${repoName}/`, 
  plugins: [react()],
})