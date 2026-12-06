import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, normalizePath } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteStaticCopy } from 'vite-plugin-static-copy'

const pythonRuntime = dirname(fileURLToPath(import.meta.resolve('pyodide')))
const pythonFiles = ['pyodide.asm.mjs', 'pyodide.asm.wasm', 'pyodide-lock.json', 'python_stdlib.zip']
const socialPreview = normalizePath(join(dirname(fileURLToPath(import.meta.url)), 'assets/social-preview.png'))

export default defineConfig({
  server: { cors: { origin: [/^null$/, /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/] } },
  plugins: [react(), tailwindcss(), viteStaticCopy({ targets: [
    {
      src: pythonFiles.map(file => normalizePath(join(pythonRuntime, file))),
      dest: 'assets/pyodide',
      rename: { stripBase: true },
    },
    {
      src: socialPreview,
      dest: 'assets',
      rename: { stripBase: true },
    },
  ] })],
  optimizeDeps: { exclude: ['pyodide'] },
  worker: { format: 'es' },
  build: {
    rolldownOptions: { output: { codeSplitting: { groups: [
      { name: 'firebase-firestore', test: /node_modules[\\/]@firebase[\\/]firestore[\\/]/, priority: 3 },
      { name: 'firebase-auth', test: /node_modules[\\/]@firebase[\\/]/, priority: 2 },
      { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/, priority: 1 },
    ] } } },
  },
})
