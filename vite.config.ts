import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  // Using '.' for cwd to avoid TypeScript errors with process.cwd()
  const env = loadEnv(mode, '.', '');

  return {
    plugins: [react()],
    define: {
      // Robustly check for multiple naming conventions of the API Key to prevent deployment errors
      'process.env.API_KEY': JSON.stringify(env.API_KEY || env.VITE_API_KEY || env.Gemini_API_KEY || '')
    }
  }
})