import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [
        react(),
        VitePWA({
          registerType: 'autoUpdate',
          injectRegister: null, // We are registering manually in index.tsx
          includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
          manifest: {
            name: 'Ambiental Controle de Pragas',
            short_name: 'Ambiental',
            description: 'Controle de pragas com tecnologia avançada e respeito ao meio ambiente.',
            theme_color: '#10B981',
            background_color: '#ffffff',
            display: 'standalone',
            icons: [
              {
                src: 'https://images.unsplash.com/photo-1558449028-b53a39d100fc?q=80&w=192&auto=format&fit=crop', // Placeholder icon
                sizes: '192x192',
                type: 'image/png'
              },
              {
                src: 'https://images.unsplash.com/photo-1558449028-b53a39d100fc?q=80&w=512&auto=format&fit=crop', // Placeholder icon
                sizes: '512x512',
                type: 'image/png'
              }
            ]
          }
        })
      ],
      define: {
        'process.env.API_KEY': JSON.stringify(process.env.API_KEY || process.env.GEMINI_API_KEY || env.API_KEY || env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(process.env.API_KEY || process.env.GEMINI_API_KEY || env.API_KEY || env.GEMINI_API_KEY),
        '__API_KEY__': JSON.stringify(process.env.API_KEY || process.env.GEMINI_API_KEY || env.API_KEY || env.GEMINI_API_KEY || '')
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
