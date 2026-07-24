import { defineConfig } from 'tsup'
import * as fs from 'fs'
import * as path from 'path'

export default defineConfig({
  entry: {
    extension: 'src/extension.ts',
  },
  format: ['cjs'],
  target: 'es2022',
  sourcemap: true,
  clean: true,
  external: ['vscode'],
  esbuildOptions(options) {
    options.platform = 'node'
  },
  onSuccess: () => {
    const distDir = path.resolve(__dirname, 'dist')
    const wasmSrc = path.resolve(__dirname, 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm')
    const wasmDest = path.join(distDir, 'sql-wasm.wasm')
    if (fs.existsSync(wasmSrc)) {
      fs.copyFileSync(wasmSrc, wasmDest)
      console.log(`Copied WASM: ${wasmDest}`)
    }

    const schemaSrc = path.resolve(__dirname, 'src', 'database', 'schema.sql')
    const schemaDest = path.join(distDir, 'schema.sql')
    if (fs.existsSync(schemaSrc)) {
      fs.copyFileSync(schemaSrc, schemaDest)
      console.log(`Copied schema: ${schemaDest}`)
    }
  },
})