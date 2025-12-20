import { useCallback, useMemo, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import * as Toast from '@radix-ui/react-toast'
import products from '@/data/products.json'
import { productImages } from '@assets/images'
import type { Product } from '@/types/product'
import { useAuthStore, useCartStore, useCrmStore } from '@/store'
import type { CustomerProfile } from '@/store/crmStore'

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value)

const createProductJsonLd = (product: Product, imageSrc: string) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: product.name,
  image: [imageSrc],
  description: product.description,
  sku: product.slug,
  brand: {
    '@type': 'Brand',
    name: 'DesiWear',
  },
  offers: {
    '@type': 'Offer',
    priceCurrency: 'USD',
    price: product.price,
    availability: 'https://schema.org/InStock',
  },
})

const ProductDetails = () => {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const addItem = useCartStore((state) => state.addItem)
  const upsertProfile = useCrmStore((state) => state.upsertProfile)
  const appendNote = useCrmStore((state) => state.appendNote)
  const catalog = products as Product[]
  const product = catalog.find((item) => item.slug === slug)
  const [toastOpen, setToastOpen] = useState(false)

  const imageSrc = useMemo(() => {
    if (!product) return ''
    return productImages[product.image] ?? product.image
  }, [product])

  const handleAddToCart = useCallback(() => {
    if (!product) return

    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: location.pathname } } })
      return
    }

    addItem(
      {
        id: String(product.id),
        name: product.name,
        price: product.price,
        image: imageSrc,
      },
      1,
    )

    const profileId = String(product.id)
    const existingProfile = useCrmStore.getState().profiles[profileId]
    const updatedProfile: CustomerProfile = existingProfile
      ? {
          ...existingProfile,
          lifetimeValue: existingProfile.lifetimeValue,
          lastContactedAt: new Date().toISOString(),
        }
      : {
          id: profileId,
          name: product.name,
          email: `${product.slug}@desiwear.example`,
          tags: ['interest', product.category.toLowerCase()],
          lifetimeValue: 0,
          notes: [],
          lastContactedAt: new Date().toISOString(),
        }

    upsertProfile(updatedProfile)

    appendNote(profileId, {
      id: crypto.randomUUID(),
      message: `Customer viewed ${product.name} and added it to cart.`,
      createdAt: new Date().toISOString(),
    })

    setToastOpen(true)
  }, [addItem, appendNote, imageSrc, isAuthenticated, location.pathname, navigate, product, upsertProfile])

  if (!product) {
    return (
      <main className="container mx-auto pt-12" aria-labelledby="product-not-found">
        <Helmet>
          <title>Product Not Found | DesiWear Store</title>
          <meta
            name="description"
            content="We couldn't locate the product you're looking for. Explore the DesiWear catalog to find your perfect outfit."
          />
        </Helmet>
        <h1 id="product-not-found" className="text-3xl font-semibold text-slate-900">
          Product not found
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          The item you are looking for may have been removed or is temporarily unavailable.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-block rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          Browse products
        </Link>
      </main>
    )
  }

  const jsonLd = JSON.stringify(createProductJsonLd(product, imageSrc))

  const shareUrl = `https://desiwear.example.com/products/${product.slug}`

  return (
    <main className="container mx-auto pt-8" aria-labelledby="product-title">
      <Helmet>
        <title>{`${product.name} | DesiWear Store`}</title>
        <meta
          name="description"
          content={
            product.description ??
            `Shop the ${product.name}, buy shalwar kameez online in Pakistan, browse men's kurta collection 2025, and discover hand-embroidered bridal wear at DesiWear.`
          }
        />
        <meta
          name="keywords"
          content="buy shalwar kameez online Pakistan, men's kurta collection 2025, hand-embroidered bridal wear DesiWear"
        />
        <link rel="canonical" href={`https://desiwear.example.com/products/${product.slug}`} />
        <meta property="og:title" content={`${product.name} | DesiWear Store`} />
        <meta property="og:description" content={product.description ?? `Shop ${product.name} at DesiWear.`} />
        <meta property="og:image" content={imageSrc} />
        <meta property="og:url" content={shareUrl} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${product.name} | DesiWear Store`} />
        <meta
          name="twitter:description"
          content={product.description ?? `Shop ${product.name} at DesiWear.`}
        />
        <meta name="twitter:image" content={imageSrc} />
        <script type="application/ld+json">{jsonLd}</script>
      </Helmet>

      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-600">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link to="/" className="text-emerald-700 hover:text-emerald-800">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to="/products" className="text-emerald-700 hover:text-emerald-800">
              Products
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-semibold text-slate-900">
            {product.name}
          </li>
        </ol>
      </nav>

      <section className="grid gap-8 md:grid-cols-[1.2fr,1fr]" aria-label="Product details">
        <div>
          <img
            src={imageSrc}
            alt={product.name}
            loading="lazy"
            className="w-full rounded-lg object-cover shadow-sm"
          />
        </div>
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-emerald-700">
              {product.category}
            </p>
            <h1 id="product-title" className="mt-1 text-3xl font-semibold text-slate-900">
              {product.name}
            </h1>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              {formatCurrency(product.price)}
            </p>
          </div>
          {product.description && (
            <p className="text-sm leading-relaxed text-slate-700">{product.description}</p>
          )}
          {product.tags && product.tags.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="Product tags">
              {product.tags.map((tag) => (
                <li key={tag} className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  #{tag}
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={handleAddToCart}
            className="w-full rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Add to cart
          </button>
          <p className="text-xs text-slate-500">
            Free returns within 30 days. Shipping calculated at checkout.
          </p>
          <section aria-label="Share this product" className="pt-4">
            <h2 className="text-sm font-semibold text-slate-800">Share</h2>
            <div className="mt-2 flex flex-wrap gap-3">
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700 transition hover:border-emerald-300 hover:text-emerald-900"
              >
                Facebook
              </a>
              <a
                href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(product.name)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700 transition hover:border-emerald-300 hover:text-emerald-900"
              >
                Twitter
              </a>
              <a
                href={`https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(shareUrl)}&media=${encodeURIComponent(imageSrc)}&description=${encodeURIComponent(product.description ?? product.name)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700 transition hover:border-emerald-300 hover:text-emerald-900"
              >
                Pinterest
              </a>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${product.name} - ${shareUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700 transition hover:border-emerald-300 hover:text-emerald-900"
              >
                WhatsApp
              </a>
            </div>
          </section>
        </div>
      </section>

      <Toast.Root
        open={toastOpen}
        onOpenChange={setToastOpen}
        className="fixed bottom-6 right-6 max-w-sm rounded border border-emerald-200 bg-white p-4 shadow-xl"
      >
        <Toast.Title className="text-sm font-semibold text-emerald-700">
          Added to cart
        </Toast.Title>
        <Toast.Description className="mt-1 text-sm text-slate-700">
          {product.name} was added to your cart.
        </Toast.Description>
        <Toast.Action altText="View cart" asChild>
          <Link
            to="/cart"
            className="mt-3 inline-flex rounded bg-emerald-600 px-3 py-1 text-sm font-medium text-white hover:bg-emerald-700"
          >
            View cart
          </Link>
        </Toast.Action>
      </Toast.Root>
    </main>
  )
}

export default ProductDetails
