import { Helmet } from 'react-helmet-async'
import { Banner, ProductCard } from '@components'
import products from '@/data/products.json'
import type { Product } from '@/types/product'

export default function Home() {
  const featuredProducts = products as Product[]

  return (
    <div className="pt-8">
      <Helmet>
        <title>DesiWear Store | South Asian Fashion for Every Celebration</title>
        <meta
          name="description"
          content="Buy shalwar kameez online in Pakistan, explore the men's kurta collection 2025, and shop hand-embroidered bridal wear at DesiWear."
        />
        <meta
          name="keywords"
          content="buy shalwar kameez online Pakistan, men's kurta collection 2025, hand-embroidered bridal wear DesiWear"
        />
      </Helmet>
      <Banner />
      <section className="container mx-auto py-8">
        <h2 className="text-2xl font-semibold mb-4">Best Sellers</h2>
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
          {featuredProducts.slice(0, 6).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  )
}
