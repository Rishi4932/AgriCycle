/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: { colors: { leaf: 'var(--leaf)', harvest: 'var(--harvest)', ember: 'var(--ember)' } } },
  plugins: [],
};