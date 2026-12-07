import {defineConfig} from 'vite'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
const here=path.dirname(fileURLToPath(import.meta.url))
export default defineConfig({
  resolve:{alias:[{find:'three/addons',replacement:path.join(here,'node_modules/three/examples/jsm')},{find:'three',replacement:path.join(here,'node_modules/three/build/three.module.js')}]},
  server:{fs:{allow:[path.resolve(here,'../..')]}},
  build:{assetsInlineLimit:0,outDir:'dist',emptyOutDir:true}
})
