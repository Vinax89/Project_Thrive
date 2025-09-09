import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(() => {
  const port = Number(process.env.npm_config_port || process.env.PORT || 5173);
  const host = process.env.npm_config_hostname || process.env.HOST || '0.0.0.0';
  return {
    plugins: [react()],
    server: { host, port, strictPort: true }
  };
});
