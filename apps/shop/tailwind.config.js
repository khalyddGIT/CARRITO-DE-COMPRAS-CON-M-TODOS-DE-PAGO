const { createGlobPatternsForDependencies } = require('@nx/react/tailwind');
const { join } = require('path');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    join(__dirname, 'src/**/*!(*.spec|*.test).{ts,tsx,html}'),
    ...createGlobPatternsForDependencies(__dirname),
  ],
  theme: {
    extend: {
      colors: {
        vermilion: {
          50: '#fff4ed',
          100: '#ffe5d4',
          200: '#ffc8a8',
          300: '#ffa170',
          400: '#ff6f37',
          500: '#ff5722',
          600: '#f02e06',
          700: '#c71e07',
          800: '#9e1a0e',
          900: '#7f190f',
          950: '#450805',
        },
        primary: {
          DEFAULT: '#ff5722',
          50: '#fff4ed',
          100: '#ffe5d4',
          200: '#ffc8a8',
          300: '#ffa170',
          400: '#ff6f37',
          500: '#ff5722',
          600: '#f02e06',
          700: '#c71e07',
          800: '#9e1a0e',
          900: '#7f190f',
          950: '#450805',
        },
        secondary: '#0c0c12',
        accent: '#ff5722',
      },
    },
  },
  plugins: [],
};
