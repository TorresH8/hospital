import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  //Configuracion para que se pueda abrir pagina desde dominios externos
  server: {
    allowedHosts: [
      'untrue-caddie-untouched.ngrok-free.dev'
    ],
    proxy:{'/api':'http://localhost:3000'}
  }
})
