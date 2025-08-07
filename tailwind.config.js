// tailwind.config.js
module.exports = {
    content: [
      './*.html',
      './js/**/*.js',
    ],
    theme: {
      extend: {
        colors: {
          primary: '#1d4ed8',
        },
        fontFamily: {
          main: ['Inter', 'sans-serif'],
        },
      },
    },
    plugins: [],
  };
