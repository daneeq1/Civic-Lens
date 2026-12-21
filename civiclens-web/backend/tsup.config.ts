import { defineConfig } from 'tsup'

export default defineConfig({
  entry: {
    server: 'src/server.ts',
    'create-admin': 'scripts/create-admin.ts',
    purge: 'scripts/purge.ts',
  },
  format: 'esm',
  target: 'node22',
  platform: 'node',
  sourcemap: true,
  clean: true,
  // The shared workspace is TypeScript source, so it is compiled into the bundle.
  noExternal: ['@civiclens/shared'],
})
