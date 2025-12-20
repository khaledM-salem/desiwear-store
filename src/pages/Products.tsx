import { useMemo, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { ProductCard } from '@components'
import products from '@/data/products.json'
import type { Product } from '@/types/product'

export default function Products() {
  const catalog = products as Product[]
  const categories = useMemo(() => {
    const unique = Array.from(new Set(catalog.map((item) => item.category))).sort()
    return ['All', ...unique]
  }, [catalog])
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [sortOption, setSortOption] = useState('popular')

  const sortedCatalog = useMemo(() => {
    const base = [...catalog]
    switch (sortOption) {
      case 'price-asc':
        return base.sort((a, b) => a.price - b.price)
      case 'price-desc':
        return base.sort((a, b) => b.price - a.price)
      case 'newest':
        return base.sort((a, b) =>
          new Date(b.releasedAt ?? 0).getTime() - new Date(a.releasedAt ?? 0).getTime(),
        )
      case 'popular':
      default:
        return base.sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
    }
  }, [catalog, sortOption])

  const filteredCatalog = useMemo(
    () =>
      selectedCategory === 'All'
        ? sortedCatalog
        : sortedCatalog.filter((product) => product.category === selectedCategory),
    [sortedCatalog, selectedCategory],
  )

  return (
    <div className="container mx-auto pt-8">
      <Helmet>
        <title>Shop All DesiWear Products | DesiWear Store</title>
        <meta
          name="description"
          content="Compare DesiWear men's kurta collection 2025, buy shalwar kameez online in Pakistan, and discover hand-embroidered bridal wear filtered by category."
        />
        <meta
          name="keywords"
          content="buy shalwar kameez online Pakistan, men's kurta collection 2025, hand-embroidered bridal wear DesiWear"
        />
      </Helmet>
      <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">All Products</h1>
          <p className="mt-1 text-sm text-slate-600">
            Discover handcrafted outfits for every celebration and everyday comfort.
          </p>
        </div>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-6">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <span>Filter by category</span>
            <select
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
              className="rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              aria-label="Filter products by category"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <span>Sort by</span>
            <select
              value={sortOption}
              onChange={(event) => setSortOption(event.target.value)}
              className="rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              aria-label="Sort products"
            >
              <option value="popular">Popularity</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest</option>
            </select>
          </label>
        </div>
      </header>

      <p className="mb-4 text-sm text-slate-600" role="status" aria-live="polite">
        Showing {filteredCatalog.length} {filteredCatalog.length === 1 ? 'product' : 'products'}
        {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}.
      </p>

      <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3" aria-live="polite">
        {filteredCatalog.map((product) => (
          <article key={product.slug} className="flex flex-col">
            <ProductCard product={product} />
            <Link
              to={`/products/${product.slug}`}
              className="mt-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
              aria-label={`View details for ${product.name}`}
            >
              View details
            </Link>
          </article>
        ))}
      </div>
    </div>
  )
}
