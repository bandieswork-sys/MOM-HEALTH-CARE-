import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}"],
  theme: { extend: { colors: { paper: "#F1F4F6", ink: "#14212B", line: "#C9D3DA" } } },
  plugins: [],
};
export default config;
