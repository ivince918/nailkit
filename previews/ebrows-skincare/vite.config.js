import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
export default defineConfig({ plugins:[react()], publicDir:fileURLToPath(new URL('../../sites/ebrows-artistry-westminster/public',import.meta.url)), server:{fs:{allow:[fileURLToPath(new URL('../../',import.meta.url))]}}, build:{target:'es2020'} });
