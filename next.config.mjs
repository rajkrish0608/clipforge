/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    // Required for FFmpeg.wasm SharedArrayBuffer
    async headers() {
        return [
            {
                source: "/(.*)",
                headers: [
                    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
                    { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
                ],
            },
        ];
    },
    webpack: (config) => {
        // Suppress node-specific modules in the browser bundle
        config.resolve.fallback = {
            ...config.resolve.fallback,
            fs: false,
            path: false,
            crypto: false,
        };
        return config;
    },
    images: {
        domains: ["lh3.googleusercontent.com", "avatars.githubusercontent.com"],
    },
};

export default nextConfig;
