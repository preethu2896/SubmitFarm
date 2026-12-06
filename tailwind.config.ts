import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: { extend: { colors: {
    soil: { base: '#080c09', card: '#0e1410', elevated: '#141d17', subtle: '#29352c' },
    sprout: '#22c55e', crop: '#10b981', water: '#06b6d4', harvest: '#f59e0b',
  } } },
  plugins: [],
} satisfies Config;
