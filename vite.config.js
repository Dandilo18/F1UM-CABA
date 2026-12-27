import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configuración mínima de Vite para compilar el proyecto React en Vercel
export default defineConfig({
  plugins: [react()],
});
