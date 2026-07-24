/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        dark: {
          DEFAULT: '#0f0f0f',
          card: '#1a1a1a',
          border: '#2a2a2a',
          muted: '#888888',
        },
        accent: {
          DEFAULT: '#3b82f6',
          cyan: '#06b6d4',
        },
      },
    },
  },
  plugins: [],
};
