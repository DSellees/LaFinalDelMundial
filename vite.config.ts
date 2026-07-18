import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Project site: https://dsellees.github.io/LaFinalDelMundial/
const repoName = 'LaFinalDelMundial'
const base = process.env.GITHUB_ACTIONS === 'true' ? `/${repoName}/` : '/'

export default defineConfig({
  base,
  plugins: [react()],
  build: {
    sourcemap: true,
    target: 'es2020',
  },
})
