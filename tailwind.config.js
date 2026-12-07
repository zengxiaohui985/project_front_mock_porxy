/** @type {import('tailwindcss').Config} */
export default {
  content: ['./public/index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        'sd': '0 2px 8px rgba(0, 0, 0, 0.08)'
      }
    }
  },
  plugins: []
}