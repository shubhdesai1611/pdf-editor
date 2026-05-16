/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: { DEFAULT: '#FAF6F0', dark: '#F0E8D8' },
        terracotta: { DEFAULT: '#C15F3C', light: '#D4795A', dark: '#9E4A2B' },
        amber: { DEFAULT: '#D48B3A', light: '#E8A855', dark: '#B07020' },
        brown: { DEFAULT: '#3D2B1F', mid: '#6B4C38', light: '#9B7B6A' },
        parchment: { DEFAULT: '#EDE0CC', dark: '#D8C9AD' },
        ink: '#2C1810',
        smoke: '#F5EFE6',
        canvas: '#E8DDD0',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      boxShadow: {
        warm: '0 2px 16px rgba(61,43,31,0.12)',
        'warm-lg': '0 8px 32px rgba(61,43,31,0.16)',
      },
    },
  },
  plugins: [],
}
