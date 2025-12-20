import { useMemo, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { useCartStore } from '@/store'

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value)

export default function Cart() {
  const items = useCartStore((state) => state.items)
  const totalQuantity = useCartStore((state) => state.totalQuantity)
  const totalPrice = useCartStore((state) => state.totalPrice)
  const updateQuantity = useCartStore((state) => state.updateQuantity)
  const removeItem = useCartStore((state) => state.removeItem)
  const [coupon, setCoupon] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null)
  const [discountRate, setDiscountRate] = useState(0)
  const [hasFreeShipping, setHasFreeShipping] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const subtotal = totalPrice
  const shipping = useMemo(() => (hasFreeShipping ? 0 : subtotal > 0 ? 4.99 : 0), [hasFreeShipping, subtotal])
  const tax = useMemo(() => subtotal * 0.08, [subtotal])
  const discount = useMemo(() => subtotal * discountRate, [subtotal, discountRate])
  const total = Math.max(subtotal + shipping + tax - discount, 0)
  const couponMessageId = 'cart-coupon-feedback'

  const handleCouponApply = () => {
    const code = coupon.trim().toUpperCase()
    if (!code) {
      setError('Enter a promo code before applying.')
      setHasFreeShipping(false)
      return
    }

    const coupons: Record<string, number> = {
      SAVE10: 0.1,
      SAVE20: 0.2,
      FREESHIP: 0,
    }

    if (!(code in coupons)) {
      setError('This promo code is not valid.')
      setHasFreeShipping(false)
      return
    }

    setAppliedCoupon(code)
    const isFreeShipping = code === 'FREESHIP'
    setHasFreeShipping(isFreeShipping)
    setDiscountRate(isFreeShipping ? 0 : coupons[code])
    setError(null)
  }

  return (
    <div className="container mx-auto pt-8">
      <Helmet>
        <title>Your Shopping Cart | DesiWear Store</title>
        <meta
          name="description"
          content="Review your DesiWear cart, apply coupons, and get ready to buy shalwar kameez online in Pakistan or shop the men's kurta collection 2025 and hand-embroidered bridal wear."
        />
        <meta
          name="keywords"
          content="buy shalwar kameez online Pakistan, men's kurta collection 2025, hand-embroidered bridal wear DesiWear"
        />
      </Helmet>
      <h1 className="mb-6 text-3xl font-semibold">Shopping Cart</h1>
      {items.length === 0 ? (
        <p data-testid="cart-empty">Your cart is currently empty.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-[2fr,1fr]">
          <ul className="space-y-4" data-testid="cart-items">
            {items.map((item) => (
              <li
                key={item.id}
                data-testid="cart-item"
                className="flex items-center justify-between rounded border p-4"
              >
                <div>
                  <p className="text-lg font-semibold">{item.name}</p>
                  <p className="text-sm text-slate-600">{formatCurrency(item.price)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 rounded border p-1">
                    <button
                      type="button"
                      className="px-2 text-lg font-semibold text-emerald-700"
                      aria-label="Decrease quantity"
                      data-testid="cart-item-decrement"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    >
                      −
                    </button>
                    <span
                      data-testid="cart-item-qty"
                      className="min-w-[2ch] text-center text-sm font-medium"
                    >
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      className="px-2 text-lg font-semibold text-emerald-700"
                      aria-label="Increase quantity"
                      data-testid="cart-item-increment"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <p className="font-semibold" data-testid="cart-item-total">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                  <button
                    type="button"
                    className="text-sm text-red-600 hover:underline"
                    data-testid="cart-item-remove"
                    onClick={() => removeItem(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <aside className="h-fit space-y-6 rounded border p-4" data-testid="cart-summary">
            <section>
              <h2 className="mb-3 text-xl font-semibold">Have a coupon?</h2>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={coupon}
                  onChange={(event) => setCoupon(event.target.value)}
                  placeholder="Enter promo code"
                  className="flex-1 rounded border p-2 text-sm"
                  aria-describedby={
                    appliedCoupon || error ? couponMessageId : undefined
                  }
                  aria-invalid={Boolean(error)}
                />
                <button
                  type="button"
                  onClick={handleCouponApply}
                  className="rounded bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                  data-testid="coupon-apply"
                  aria-label="Apply promo code"
                >
                  Apply
                </button>
              </div>
              {appliedCoupon && (
                <p
                  id={couponMessageId}
                  className="mt-2 text-xs text-emerald-700"
                  data-testid="coupon-success"
                  role="status"
                  aria-live="polite"
                >
                  Coupon <span className="font-semibold">{appliedCoupon}</span> applied.
                </p>
              )}
              {error && (
                <p
                  id={couponMessageId}
                  className="mt-2 text-xs text-red-600"
                  role="alert"
                  aria-live="assertive"
                >
                  {error}
                </p>
              )}
            </section>

            <section>
              <h2 className="mb-3 text-xl font-semibold">Summary</h2>
              <dl className="space-y-2 text-sm text-slate-700">
                <div className="flex justify-between">
                  <dt>Items ({totalQuantity})</dt>
                  <dd>{formatCurrency(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Estimated tax</dt>
                  <dd>{formatCurrency(tax)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Shipping</dt>
                  <dd>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <dt>Discount</dt>
                    <dd>-{formatCurrency(discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-base font-semibold text-slate-900">
                  <dt>Total</dt>
                  <dd data-testid="cart-total">{formatCurrency(total)}</dd>
                </div>
              </dl>
            </section>

            <Link
              to="/checkout"
              className="block w-full rounded bg-emerald-600 px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Proceed to Checkout
            </Link>
          </aside>
        </div>
      )}
    </div>
  )
}
