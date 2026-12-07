import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

function serveLandingIndex() {
  return (req, _res, next) => {
    const path = req.url?.split('?')[0]
    if (path === '/strona' || path === '/strona/') {
      req.url = '/strona/index.html'
    }
    next()
  }
}

export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'landing-index',
      configureServer(server) {
        server.middlewares.use(serveLandingIndex())
      },
      configurePreviewServer(server) {
        server.middlewares.use(serveLandingIndex())
      },
    },
    react(),
  ],
  server: {
    host: true,
    port: 5180,
  },
  preview: {
    host: true,
    port: 4180,
  },
})
