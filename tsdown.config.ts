import { defineConfig, type UserConfig } from 'tsdown'

const HOST_EXTERNALS = [/^@deepseek-ai\//]
const CLIENT_EXTERNALS = [
  'react',
  'react-dom',
  'react-dom/client',
  'react/jsx-runtime',
  '@deepseek-ai/cordis',
  '@deepseek-ai/dsh-client-ui-slots',
]

const host: UserConfig = {
  name: 'dsh-momotalk-ui/host',
  entry: ['src/host/index.ts'],
  outDir: 'lib/host',
  format: 'esm',
  platform: 'node',
  target: 'es2022',
  dts: false,
  clean: false,
  fixedExtension: false,
  external: HOST_EXTERNALS,
}

const client: UserConfig = {
  name: 'dsh-momotalk-ui/client',
  entry: { client: 'src/client/index.ts' },
  outDir: 'lib',
  format: 'cjs',
  platform: 'browser',
  target: 'es2022',
  dts: false,
  sourcemap: false,
  clean: false,
  external: CLIENT_EXTERNALS,
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  outputOptions: {
    entryFileNames: 'client.js',
    banner: 'window.__ModuleLoader__.load({ id: "dsh-momotalk-ui", factory: (require) => {',
    intro: 'var module = { exports: {} }; var exports = module.exports;',
    footer: 'return module.exports; } });',
  },
}

export default [host, client]
