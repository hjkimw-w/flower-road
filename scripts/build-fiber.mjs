import { build } from 'esbuild';
import { resolve } from 'node:path';

await build({
  entryPoints: ['src/valley-frames.tsx'],
  outfile: 'public/valley/fiber.js',
  globalName: 'FlowerRoadFrames',
  bundle: true,
  minify: true,
  legalComments: 'inline',
  plugins: [{
    name: 'reuse-valley-three',
    setup(bundler) {
      bundler.onResolve({ filter: /^three$/ }, () => ({ path: resolve('src/fiber-three.js') }));
    },
  }],
});
