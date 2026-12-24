/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    screens: { tile: '545px', wide: '833px' },
    extend: {
      colors: {
        ink: '#14302f',
        soft: '#4a6463',
        turquoise: { DEFAULT: '#59d6ce', pale: '#dff6f4' },
        deep: '#0b6b66',
        cream: '#ffeeae',
        coral: { DEFAULT: '#c93a3f', pale: '#fdeeee', dark: '#9e2429' },
        star: '#d98200',
        line: '#cfe0de',
        control: '#78908e',
        off: { DEFAULT: '#e3eae9', ink: '#5d7270' },
      },
      fontFamily: {
        sans: ['system-ui', '"Segoe UI"', 'sans-serif'],
        display: ['"Bricolage Grotesque Variable"', 'system-ui', 'sans-serif'],
      },
      // Without a line height, so text keeps the one around it.
      fontSize: { base: '1rem', sm: '0.875rem', lg: '1.125rem', xl: '1.25rem' },
      borderWidth: { 1.5: '1.5px' },
      boxShadow: { paper: '0 1px 2px rgb(20 48 47 / 30%), 0 10px 20px -10px rgb(20 48 47 / 45%)' },
      transitionTimingFunction: { paper: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
    },
  },
};
