import next from 'eslint-config-next/core-web-vitals';
import ts from 'eslint-config-next/typescript';

const config = [
  { ignores: ['.next/**', '.open-next/**', '.wrangler/**', 'next-env.d.ts'] },
  ...next,
  ...ts,
  // Images come from R2 and are sized on upload, so the Next image optimiser is not used.
  { rules: { '@next/next/no-img-element': 'off' } },
];

export default config;
