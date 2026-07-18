import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Project site: https://dsellees.github.io/LaFinalDelMundial/
const repoName = 'LaFinalDelMundial'

export default defineConfig(({ command }) => ({
  base: command === 'build' ? `/${repoName}/` : '/',
  plugins: [react()],
  build: {
    sourcemap: true,
    target: 'es2020',
  },
}))
