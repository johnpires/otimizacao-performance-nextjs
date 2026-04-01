import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Middleware de performance e segurança.
 * Roda no Edge — latência < 1ms.
 */
export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const { pathname } = request.nextUrl;

  // 1. Headers de segurança (todas as rotas)
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");

  // 2. Cache agressivo para assets estáticos com hash
  if (pathname.startsWith("/_next/static/")) {
    response.headers.set(
      "Cache-Control",
      "public, max-age=31536000, immutable"
    );
  }

  // 3. Cache para imagens otimizadas (7 dias)
  if (pathname.startsWith("/_next/image")) {
    response.headers.set(
      "Cache-Control",
      "public, max-age=604800, stale-while-revalidate=86400"
    );
  }

  // 4. Detectar dispositivo para hints nos Server Components
  const ua = request.headers.get("user-agent") ?? "";
  if (/Mobile|Android|iPhone/i.test(ua)) {
    response.headers.set("X-Device", "mobile");
  } else {
    response.headers.set("X-Device", "desktop");
  }

  // 5. Geolocalização (Vercel fornece automaticamente)
  const country = request.geo?.country ?? "BR";
  response.headers.set("X-Country", country);

  return response;
}

export const config = {
  matcher: [
    // Aplica a todas as rotas exceto arquivos estáticos do Next.js e favicon
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
