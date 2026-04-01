/**
 * loading.tsx da home — exibido instantaneamente durante navegação.
 * Mantém o layout estável (evita CLS) com skeletons do mesmo tamanho.
 */
export default function HomeLoading() {
  return (
    <div className="animate-pulse">
      {/* Hero skeleton */}
      <div className="w-full h-[600px] bg-gray-200" />

      {/* Featured products skeleton */}
      <div className="container mx-auto px-4 py-12">
        <div className="h-8 bg-gray-200 rounded w-48 mb-8" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i}>
              <div className="bg-gray-200 rounded-lg aspect-square mb-3" />
              <div className="bg-gray-200 h-4 rounded mb-2 w-3/4" />
              <div className="bg-gray-200 h-4 rounded w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
