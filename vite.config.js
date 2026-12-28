import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'url';
import path from 'path';
// This creates a clean, absolute path to the 'src' folder
var __dirname = path.dirname(fileURLToPath(import.meta.url));
export default defineConfig({
    plugins: [react()],
    build: {
        rollupOptions: {
            output: {
                // Separate files for the big libraries: they download in parallel and stay cached
                // between deploys, so only the small app code is re-downloaded when the site changes.
                manualChunks: function (id) {
                    if (!id.includes("node_modules"))
                        return undefined;
                    if (/node_modules\/\.?(pnpm\/)?.*(react-dom|\/react\/|scheduler|react-router|@remix-run)/.test(id))
                        return "vendor-react";
                    if (id.includes("@supabase"))
                        return "vendor-supabase";
                    if (/motion/.test(id))
                        return "vendor-motion";
                    return undefined;
                },
            },
        },
    },
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
});
