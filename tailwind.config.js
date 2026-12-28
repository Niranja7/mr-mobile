/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#FF5A1F',
          'orange-hover': '#E84D15',
          black: '#171717',
          white: '#FFFFFF',
          bg: '#F7F7F7',
          gray: '#858585',
          border: '#EAEAEA',
          success: '#16A34A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Manrope', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(23, 23, 23, 0.05)',
        'card-hover': '0 12px 28px rgba(23, 23, 23, 0.09)',
        nav: '0 -4px 20px rgba(0, 0, 0, 0.06)',
      },
    },
  },
  plugins: [],
};
