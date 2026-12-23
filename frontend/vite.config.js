import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

const redirectTrailingSlash = () => ({
  name: 'redirect-base-trailing-slash',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url === '/demo/hf-power') {
        res.writeHead(302, { Location: '/demo/hf-power/' })
        res.end()
        return
      }
      next()
    })
  },
})

// https://vite.dev/config/
export default defineConfig({
  base: '/demo/hf-power/',
  plugins: [redirectTrailingSlash(), react(), tailwindcss()],
})
