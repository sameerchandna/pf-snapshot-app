// Test-only module hooks so Node can run the app's TypeScript sources directly:
//  - resolves extensionless relative imports ('../types' -> '../types.ts' / '/index.ts')
//  - defines the React Native global __DEV__
import { registerHooks } from 'node:module';
import { existsSync, statSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

globalThis.__DEV__ = false;

registerHooks({
  resolve(specifier, context, nextResolve) {
    if ((specifier.startsWith('./') || specifier.startsWith('../')) && context.parentURL) {
      const base = new URL(specifier, context.parentURL);
      const basePath = fileURLToPath(base);
      const candidates = [`${basePath}.ts`, `${basePath}/index.ts`];
      if (!/\.[cm]?[jt]sx?$/.test(basePath)) {
        for (const candidate of candidates) {
          if (existsSync(candidate) && statSync(candidate).isFile()) {
            return nextResolve(pathToFileURL(candidate).href, context);
          }
        }
      }
    }
    return nextResolve(specifier, context);
  },
});
