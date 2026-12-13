import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/SAMBA-RECORDS-COVER-ART-STUDIO/',
  plugins: [react()],
  server: { host: '0.0.0.0' }
});