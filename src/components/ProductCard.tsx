import { useCallback, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import * as Toast from '@radix-ui/react-toast'
import { useAuthStore, useCartStore } from '@/store'
import type { Product } from '@/types/product'
import { productImages } from '@assets/images'

type ProductCardProps = {
  product: Product
}

const ProductCard = ({ product }: ProductCardProps) => {
  const navigate = useNavigate()
  const location = useLocation()
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const addItem = useCartStore((state) => state.addItem)
  const [toastOpen, setToastOpen] = useState(false)
  const imageSrc = productImages[product.image] ?? product.image

  const handleToastClick = useCallback(() => {
    setToastOpen(false)
    navigate('/cart')
  }, [navigate])

  const handleAddToCart = useCallback(() => {
    if (!isAuthenticated) {
      alert('Please log in to add items to your cart.')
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

    setToastOpen(true)
  }, [
    addItem,
    isAuthenticated,
    location.pathname,
    navigate,
    product.id,
    product.name,
    product.price,
    imageSrc,
  ])

  return (
    <>
      <div className="relative rounded-lg border p-3 transition hover:shadow-lg">
        <img
          src={imageSrc}
          alt={product.name}
          loading="lazy"
          className="h-64 w-full rounded object-cover"
        />
        <h3 className="mt-2 text-lg font-medium">{product.name}</h3>
        <p className="font-semibold text-emerald-700">${product.price}</p>
        <button
          type="button"
          onClick={handleAddToCart}
          data-testid="add-to-cart-button"
          className="mt-2 w-full rounded bg-emerald-700 py-2 text-white hover:bg-emerald-800"
        >
          Add to Cart
        </button>
      </div>
      <Toast.Root
        open={toastOpen}
        onOpenChange={setToastOpen}
        data-testid="product-toast"
        className="rounded border border-emerald-200 bg-white p-4 shadow-xl"
      >
        <Toast.Title className="text-sm font-semibold text-emerald-700">
          {product.name}
        </Toast.Title>
        <Toast.Description className="mt-1 text-sm text-slate-700">
          added to your cart. Click to open the cart.
        </Toast.Description>
        <Toast.Action altText="View cart" asChild>
          <button
            type="button"
            onClick={handleToastClick}
            className="mt-3 rounded bg-emerald-600 px-3 py-1 text-sm font-medium text-white hover:bg-emerald-700"
          >
            View cart
          </button>
        </Toast.Action>
      </Toast.Root>
    </>
  )
}

export default ProductCard
