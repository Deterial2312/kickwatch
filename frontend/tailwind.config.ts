import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        yt: {
          bg:      "#0f0f0f",
          surface: "#212121",
          hover:   "#272727",
          border:  "#3d3d3d",
          text:    "#f1f1f1",
          sub:     "#aaaaaa",
          faint:   "#717171",
          green:   "#53FC18",
          gdark:   "#2d8a0e",
        },
      },
    },
  },
  plugins: [],
};
export default config;
