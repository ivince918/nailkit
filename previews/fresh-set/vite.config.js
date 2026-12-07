import {defineConfig} from 'vite'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import tailwind from 'tailwindcss'
import autoprefixer from 'autoprefixer'
import preset from '../../packages/template/src/tailwind-preset.js'
const root=path.dirname(fileURLToPath(import.meta.url))
export default defineConfig({
  root,
  publicDir:path.resolve(root,'../../sites/signature-bellagio-nail-spa/public'),
  css:{postcss:{plugins:[tailwind({presets:[preset],content:[path.resolve(root,'../../packages/template/src/designs/fresh-set/**/*.jsx'),path.resolve(root,'../../packages/template/src/sections/Booking.jsx'),path.resolve(root,'../../packages/template/src/components/Primitives.jsx')]}),autoprefixer()]}},
  server:{host:'127.0.0.1',port:4184,strictPort:true,fs:{allow:[path.resolve(root,'../..')]}},
  build:{rollupOptions:{input:{home:path.join(root,'index.html'),gallery:path.join(root,'gallery/index.html'),book:path.join(root,'book/index.html')}}}
})
