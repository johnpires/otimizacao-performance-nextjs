import { Suspense } from "react";
import { ProductGrid } from "@/components/ProductGrid";
import { ProductFilters } from "@/components/ProductFilters";
import { ProductGridSkeleton } from "@/components/skeletons/ProductGridSkeleton";
import { db } from "@/lib/db";

// ISR: regenera a cada 30 minutos
export const revalidate = 1800;

export const metadata = {
  title: "Produtos",
  description: "Explore nossa seleção de produtos de tecnologia.",
};

async function getProducts(category?: string, page = 1) {
  const LIMIT = 24;

  const [products, total] = await Promise.all([
    db.product.findMany({
      where: category ? { category } : {},
      include: { images: { take: 1 } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * LIMIT,
      take: LIMIT,
    }),
    db.product.count({ where: category ? { category } : {} }),
  ]);

  return { products, total, pages: Math.ceil(total / LIMIT) };
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: { category?: string; page?: string };
}) {
  const page = Number(searchParams.page ?? 1);
  const { products, total, pages } = await getProducts(
    searchParams.category,
    page
  );

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Produtos</h1>
      <p className="text-gray-500 mb-8">{total} produtos encontrados</p>

      {/* Client Component para filtros interativos */}
      <ProductFilters selectedCategory={searchParams.category} />

      {/* Suspense boundary para Streaming */}
      <Suspense fallback={<ProductGridSkeleton count={24} />}>
        <ProductGrid
          products={products}
          currentPage={page}
          totalPages={pages}
        />
      </Suspense>
    </main>
  );
}
