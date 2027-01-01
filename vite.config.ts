import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tw from '@tailwindcss/vite'
import {VitePWA} from 'vite-plugin-pwa'
export default defineConfig({plugins:[react(),tw(),VitePWA({registerType:'autoUpdate',manifest:{name:'PKM-KC Asisten Tani — Team Tracker',short_name:'Tim Tani',lang:'id',display:'standalone',theme_color:'#0E1012',background_color:'#0E1012',icons:[{src:'i192.png',sizes:'192x192',type:'image/png'},{src:'i512.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}]}})]})
