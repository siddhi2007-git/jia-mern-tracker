/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        jia: {
          50: '#f0f4ff',
          100: '#dce6ff',
          500: '#4f6ef7',
          600: '#3b57e8',
          700: '#2f46c9',
          900: '#1a2456',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
