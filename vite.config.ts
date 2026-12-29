import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import type { Connect, Plugin } from "vite";
import { defineConfig } from "vite";
import aircraft from "./api/aircraft.ts";

/** Serves the Vercel function from Vite, so local work needs no Vercel login. */
function localApi(): Plugin {
  const handle: Connect.NextHandleFunction = async (request, response) => {
    const result = await aircraft.fetch(
      new Request(`http://localhost${request.originalUrl}`, { method: request.method }),
    );
    response.writeHead(result.status, Object.fromEntries(result.headers));
    response.end(await result.text());
  };
  return {
    name: "local-api",
    configureServer: (server) => void server.middlewares.use("/api/aircraft", handle),
    configurePreviewServer: (server) => void server.middlewares.use("/api/aircraft", handle),
  };
}

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] }), tailwindcss(), localApi()],
});
