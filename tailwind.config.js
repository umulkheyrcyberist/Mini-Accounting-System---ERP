module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: { abyss: "#050a18", steel: "#0c1a38", azure: "#4f8cff", ice: "#d6e6ff", mist: "#7e92b8", warn: "#ffb347" },
      fontFamily: { display: ["var(--font-display)", "serif"], sans: ["var(--font-body)", "sans-serif"] },
    },
  },
  plugins: [],
};
