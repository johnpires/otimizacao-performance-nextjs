const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});

/** @type {import("next").NextConfig} */
const nextConfig = {
  // Compressão de assets
  compress: true,

  // React strict mode para detectar bugs
  reactStrictMode: true,

  // Otimização de importações (tree shaking agressivo)
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "date-fns",
      "lodash-es",
      "@radix-ui/react-icons",
    ],
  },

  // Configuração de imagens
  images: {
    // Formatos modernos em ordem de preferência
    formats: ["image/avif", "image/webp"],

    // Cache de imagens otimizadas por 7 dias
    minimumCacheTTL: 60 * 60 * 24 * 7,

    // Breakpoints para srcset responsivo
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],

    // Domínios externos permitidos
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.nextshop.com",
        pathname: "/products/**",
      },
      {
        protocol: "https",
        hostname: "**.amazonaws.com",
      },
    ],
  },

  // Headers de segurança e cache
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
      {
        // Assets JS/CSS com hash: cache de 1 ano (imutável)
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        // Imagens otimizadas: 7 dias
        source: "/_next/image:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=604800, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },

  // Redirects permanentes (301)
  async redirects() {
    return [
      // Exemplo: redirecionar rotas antigas
      // {
      //   source: "/products",
      //   destination: "/loja",
      //   permanent: true,
      // },
    ];
  },
};

module.exports = withBundleAnalyzer(nextConfig);
