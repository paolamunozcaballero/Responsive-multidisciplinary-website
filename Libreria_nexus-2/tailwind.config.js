const plugin = require("tailwindcss/plugin");

module.exports = {
  content: ["./cafeteria.html", "./jsCafeteria.js", "./src/cafeteria.tailwind.css"],
  prefix: "tw-",
  important: "#tw-cafe",
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        nexus: {
          50: "#f5f0ff",
          100: "#ebe2ff",
          500: "#7C59F0",
          600: "#6a49e6",
        },
      },
      borderRadius: {
        nexus: "18px",
      },
      boxShadow: {
        soft: "0 10px 30px rgba(0,0,0,0.04)",
      },
    },
  },
  plugins: [
    plugin(({ addVariant }) => addVariant("hocus", "&:hover, &:focus-visible")),
  ],
};
