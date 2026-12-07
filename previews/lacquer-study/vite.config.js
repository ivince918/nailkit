import {defineConfig} from 'vite'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const root=path.dirname(fileURLToPath(import.meta.url))
export default defineConfig({root,server:{host:'127.0.0.1',port:4185,strictPort:true,fs:{allow:[path.resolve(root,'../..')]}},css:{postcss:{plugins:[]}},build:{outDir:'dist'}})
