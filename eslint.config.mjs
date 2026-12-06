import { FlatCompat } from '@eslint/eslintrc';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });
const config = [
  { ignores: ['.next*/**', 'node_modules/**', 'dist/**', '.agents/**', '.codex/**', '.shared/**', 'next-env.d.ts', 'playwright-report/**', 'test-results/**', 'dropyoururl/**', 'producthunt/**', 'productsfarm/**', 'scrollaunch/**'] },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
];
export default config;
