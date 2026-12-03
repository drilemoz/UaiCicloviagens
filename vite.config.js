import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
export default defineConfig({plugins:[vue(),VitePWA({registerType:'autoUpdate',includeAssets:['icon-192.png','icon-512.png','icon-maskable-192.png','icon-maskable-512.png'],manifest:{name:'Uai Cicloviagem',short_name:'Cicloviagem',lang:'pt-BR',start_url:'/',scope:'/',display:'standalone',theme_color:'#14532d',background_color:'#f6f7f6',icons:[{src:'/icon-192.png',sizes:'192x192',type:'image/png'},{src:'/icon-512.png',sizes:'512x512',type:'image/png'},{src:'/icon-maskable-192.png',sizes:'192x192',type:'image/png',purpose:'maskable'},{src:'/icon-maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]},workbox:{navigateFallbackDenylist:[/^\/api\//]}})]})
