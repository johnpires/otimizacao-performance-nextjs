/**
 * Helpers de fetch com cache estratégico para o NextShop.
 *
 * Cada função define a estratégia de cache adequada para o tipo de dado:
 * - Produtos/categorias: ISR com revalidação por tag
 * - Carrinho/perfil: no-store (sempre fresco)
 * - Config da loja: force-cache (muda raramente)
 */

const API_BASE = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

// Tipagem genérica para fetch helpers
async function fetchJSON<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${res.statusText} — ${url}`);
  }

  return res.json() as Promise<T>;
}

export type Product = {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  images: { url: string; alt: string; blurHash?: string }[];
};

export type Category = {
  id: string;
  name: string;
  slug: string;
};

// ─── Produtos ────────────────────────────────────────────────────────────────

/** Lista de produtos com paginação — ISR 30min + cache tag */
export async function getProducts(params?: {
  category?: string;
  page?: number;
  limit?: number;
}) {
  const query = new URLSearchParams();
  if (params?.category) query.set("category", params.category);
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));

  return fetchJSON<{ products: Product[]; total: number }>(
    `${API_BASE}/api/products?${query}`,
    {
      next: { revalidate: 1800, tags: ["products"] },
    }
  );
}

/** Produto individual — ISR 1h + cache tag por ID */
export async function getProduct(id: string) {
  return fetchJSON<Product>(`${API_BASE}/api/products/${id}`, {
    next: { revalidate: 3600, tags: ["products", `product-${id}`] },
  });
}

/** Top produtos para generateStaticParams — cache estático */
export async function getTopProducts(limit = 100) {
  return fetchJSON<Product[]>(`${API_BASE}/api/products/top?limit=${limit}`, {
    next: { revalidate: 86400, tags: ["products"] }, // 24h
  });
}

// ─── Categorias ──────────────────────────────────────────────────────────────

/** Categorias mudam raramente — cache estático */
export async function getCategories() {
  return fetchJSON<Category[]>(`${API_BASE}/api/categories`, {
    cache: "force-cache",
  });
}

// ─── Carrinho (sem cache) ─────────────────────────────────────────────────────

export type CartItem = {
  id: string;
  product: Product;
  quantity: number;
};

export type Cart = {
  id: string;
  items: CartItem[];
  total: number;
};

/** Carrinho sempre fresco — dados do usuário logado */
export async function getCart() {
  return fetchJSON<Cart>(`${API_BASE}/api/cart`, {
    cache: "no-store",
  });
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

export { fetchJSON };
