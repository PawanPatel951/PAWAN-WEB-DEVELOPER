import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { handler } from "./netlify/functions/portfolio.mjs";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  if (env.GAS_PUBLIC_URL) process.env.GAS_PUBLIC_URL = env.GAS_PUBLIC_URL;
  return {
    plugins: [react(), tailwindcss(), {
      name: "portfolio-cms-local-api",
      configureServer(server) {
        server.middlewares.use("/api/portfolio", async (req, res) => {
          const result = await handler({ httpMethod: req.method });
          res.writeHead(result.statusCode, result.headers);
          res.end(result.body);
        });
      },
    }],
  };
});
