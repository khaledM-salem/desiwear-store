import { useCallback, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useCartStore } from '@/store'
import { checkoutSchema, type CheckoutFormValues } from '@/schema/checkout'
import type { CartItem } from '@/store/cartStore'
import { useCrmStore } from '@/store'
import type { CustomerProfile } from '@/store/crmStore'

const randomOrderNumber = () =>
  Math.random().toString(36).replace(/[^a-z0-9]+/gi, '').slice(0, 8).toUpperCase()

const addDays = (days: number) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date
}

const formatDate = (date: Date) =>
  date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value)

const deliveryOptions = [
  {
    id: 'standard',
    label: 'Standard Shipping',
    eta: 'Arrives in 3-5 business days',
    fee: 0,
    days: 5,
  },
  {
    id: 'express',
    label: 'Express Shipping',
    eta: 'Arrives in 1-2 business days',
    fee: 9.99,
    days: 2,
  },
  {
    id: 'overnight',
    label: 'Next-Day Delivery',
    eta: 'Arrives tomorrow',
    fee: 19.99,
    days: 1,
  },
] as const

const paymentOptions = [
  { id: 'card', label: 'Credit Card' },
  { id: 'paypal', label: 'PayPal' },
  { id: 'cod', label: 'Cash on Delivery' },
] as const

type ConfirmationDetails = {
  orderNumber: string
  estimatedDelivery: string
  customerName: string
  deliveryLabel: string
  paymentLabel: string
  items: CartItem[]
  subtotal: number
  shipping: number
  total: number
  totalQuantity: number
}

export default function Checkout() {
  const clearCart = useCartStore((state) => state.clearCart)
  const items = useCartStore((state) => state.items)
  const subtotal = useCartStore((state) => state.totalPrice)
  const upsertProfile = useCrmStore((state) => state.upsertProfile)
  const appendNote = useCrmStore((state) => state.appendNote)
  const [isConfirmed, setIsConfirmed] = useState(false)
  const [confirmation, setConfirmation] = useState<ConfirmationDetails | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: '',
      address: '',
      email: '',
      deliveryMethod: 'standard',
      paymentMethod: 'card',
      cardName: '',
      cardNumber: '',
      cardExpiry: '',
      cardCvv: '',
      paypalEmail: '',
    },
  })

  const deliveryMethod = watch('deliveryMethod')
  const paymentMethod = watch('paymentMethod')

  const selectedDelivery = useMemo(
    () => deliveryOptions.find((option) => option.id === deliveryMethod) ?? deliveryOptions[0],
    [deliveryMethod],
  )

  const shippingFee = selectedDelivery.fee
  const grandTotal = subtotal + shippingFee

  const onSubmit = useCallback(
    async (values: CheckoutFormValues) => {
      await new Promise((resolve) => setTimeout(resolve, 400))
      const generated = randomOrderNumber()
      const snapshot = useCartStore.getState()
      const deliveryOption =
        deliveryOptions.find((option) => option.id === values.deliveryMethod) ?? deliveryOptions[0]
      const paymentLabel =
        paymentOptions.find((option) => option.id === values.paymentMethod)?.label ?? values.paymentMethod

      const estimated = formatDate(addDays(deliveryOption.days))

      const profileId = (snapshot.items[0]?.id as string | undefined) ?? String(Date.now())
      const existingProfile = useCrmStore.getState().profiles[profileId]

      const updatedProfile: CustomerProfile = existingProfile
        ? {
            ...existingProfile,
            name: values.name,
            email: values.email,
            lifetimeValue: existingProfile.lifetimeValue + snapshot.totalPrice,
            lastContactedAt: new Date().toISOString(),
          }
        : {
            id: profileId,
            name: values.name,
            email: values.email,
            tags: ['customer'],
            lifetimeValue: snapshot.totalPrice,
            notes: [],
            lastContactedAt: new Date().toISOString(),
          }

      upsertProfile(updatedProfile)

      appendNote(profileId, {
        id: crypto.randomUUID(),
        message: `Order ${generated} placed with ${snapshot.totalQuantity} item(s).`,
        createdAt: new Date().toISOString(),
      })

      setConfirmation({
        orderNumber: generated,
        estimatedDelivery: estimated,
        customerName: values.name,
        deliveryLabel: `${deliveryOption.label} (${deliveryOption.eta})`,
        paymentLabel,
        items: snapshot.items.map((item) => ({ ...item })),
        subtotal: snapshot.totalPrice,
        shipping: deliveryOption.fee,
        total: snapshot.totalPrice + deliveryOption.fee,
        totalQuantity: snapshot.totalQuantity,
      })

      clearCart()
      reset()
      setIsConfirmed(true)
    },
    [appendNote, clearCart, reset, upsertProfile],
  )

  const steps = useMemo(
    () => [
      { id: 1, label: 'Shipping', description: 'Provide delivery details' },
      { id: 2, label: 'Payment', description: 'Choose payment method' },
      { id: 3, label: 'Confirmation', description: 'Review order details' },
    ],
    [],
  )

  const currentStep = isConfirmed ? 3 : 2

  if (isConfirmed && confirmation) {
    return (
      <div className="container mx-auto pt-8">
        <Helmet>
          <title>Order Confirmed | DesiWear Store</title>
          <meta
            name="description"
            content={`Order ${confirmation.orderNumber} confirmed. Estimated delivery on ${confirmation.estimatedDelivery}.`}
          />
          <meta
            name="keywords"
            content="buy shalwar kameez online Pakistan, men's kurta collection 2025, hand-embroidered bridal wear DesiWear"
          />
        </Helmet>
        <ol className="mb-10 flex items-center gap-4" aria-label="Checkout progress">
          {steps.map((step, index) => {
            const isComplete = step.id <= currentStep
            const isLast = index === steps.length - 1
            return (
              <li
                key={step.id}
                className="flex flex-1 items-center gap-3"
                aria-current={step.id === currentStep ? 'step' : undefined}
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold ${
                    isComplete ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                  }`}
                  >
                  {step.id}
                </div>
                <span
                  className={`text-sm font-medium ${isComplete ? 'text-emerald-700' : 'text-slate-500'}`}
                >
                  {step.label}
                </span>
                {!isLast && <div className="h-px flex-1 bg-slate-300" />}
              </li>
            )
          })}
        </ol>

        <div className="mx-auto max-w-3xl rounded-lg border bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-semibold text-emerald-700">Order Confirmed</h1>
          <p className="mt-2 text-slate-700">
            Thank you, {confirmation.customerName}. Your order number is{' '}
            <span className="font-semibold">{confirmation.orderNumber}</span>.
          </p>
          <p className="mt-2 text-slate-700">
            Estimated delivery date:{' '}
            <span className="font-semibold">{confirmation.estimatedDelivery}</span>
          </p>
        </div>

        <section className="mx-auto mt-8 grid max-w-3xl gap-6 md:grid-cols-[2fr,1fr]">
          <div className="rounded-lg border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800">Order Summary</h2>
            <ul className="mt-4 space-y-4" data-testid="confirmation-items">
              {confirmation.items.map((item) => (
                <li key={item.id} className="flex items-center justify-between text-sm text-slate-700">
                  <div>
                    <p className="font-medium text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.quantity} × {formatCurrency(item.price)}
                    </p>
                  </div>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <aside className="rounded-lg border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800">Details</h2>
            <dl className="mt-4 space-y-2 text-sm text-slate-700">
              <div className="flex justify-between">
                <dt>Items ({confirmation.totalQuantity})</dt>
                <dd>{formatCurrency(confirmation.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>{confirmation.deliveryLabel}</dt>
                <dd>{formatCurrency(confirmation.shipping)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Payment Method</dt>
                <dd>{confirmation.paymentLabel}</dd>
              </div>
              <div className="flex justify-between text-base font-semibold text-slate-900">
                <dt>Total</dt>
                <dd>{formatCurrency(confirmation.total)}</dd>
              </div>
            </dl>
          </aside>
        </section>

        <div className="mt-8 flex justify-center">
          <Link
            to="/products"
            className="rounded bg-emerald-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto pt-8">
      <Helmet>
        <title>Secure Checkout | DesiWear Store</title>
        <meta
          name="description"
          content="Complete your DesiWear order securely. Provide shipping details, select delivery and payment options, and review your order summary."
        />
        <meta
          name="keywords"
          content="buy shalwar kameez online Pakistan, men's kurta collection 2025, hand-embroidered bridal wear DesiWear"
        />
      </Helmet>
      <ol className="mb-10 flex items-center gap-4" aria-label="Checkout progress">
        {steps.map((step, index) => {
          const isComplete = step.id <= currentStep
          const isLast = index === steps.length - 1
          return (
            <li key={step.id} className="flex flex-1 items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold ${
                  isComplete ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                }`}
              >
                {step.id}
              </div>
              <span className={`text-sm font-medium ${isComplete ? 'text-emerald-700' : 'text-slate-500'}`}>
                {step.label}
              </span>
              {!isLast && <div className="h-px flex-1 bg-slate-300" />}
            </li>
          )
        })}
      </ol>

      <h1 className="mb-6 text-3xl font-semibold">Checkout</h1>
      <form
        className="grid max-w-md gap-4"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <fieldset className="rounded-lg border bg-white p-4 shadow-sm" aria-labelledby="checkout-shipping">
          <legend id="checkout-shipping" className="mb-4 text-lg font-semibold text-slate-800">
            1. Shipping Details
          </legend>
          <label className="grid gap-1 text-sm">
            <span className="font-medium">Full Name</span>
            <input
              type="text"
              {...register('name')}
              className="rounded border p-2"
              placeholder="Full Name"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'checkout-name-error' : undefined}
            />
            {errors.name && (
              <span id="checkout-name-error" className="text-xs text-red-600" role="alert">
                {errors.name.message}
              </span>
            )}
          </label>
          <label className="grid gap-1 text-sm">
            <span className="font-medium">Address</span>
            <input
              type="text"
              {...register('address')}
              className="rounded border p-2"
              placeholder="Street, City, Country"
              aria-invalid={Boolean(errors.address)}
              aria-describedby={errors.address ? 'checkout-address-error' : undefined}
            />
            {errors.address && (
              <span id="checkout-address-error" className="text-xs text-red-600" role="alert">
                {errors.address.message}
              </span>
            )}
          </label>
          <label className="grid gap-1 text-sm">
            <span className="font-medium">Email</span>
            <input
              type="email"
              {...register('email')}
              className="rounded border p-2"
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'checkout-email-error' : undefined}
            />
            {errors.email && (
              <span id="checkout-email-error" className="text-xs text-red-600" role="alert">
                {errors.email.message}
              </span>
            )}
          </label>
        </fieldset>

        <fieldset className="rounded-lg border bg-white p-4 shadow-sm" aria-labelledby="checkout-delivery">
          <legend id="checkout-delivery" className="mb-4 text-lg font-semibold text-slate-800">
            2. Delivery Method
          </legend>
          <div className="space-y-3">
            {deliveryOptions.map((option) => (
              <label
                key={option.id}
                className={`flex cursor-pointer items-start justify-between gap-4 rounded border p-3 transition ${
                  selectedDelivery.id === option.id ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      value={option.id}
                      {...register('deliveryMethod')}
                      className="mt-0.5"
                      aria-describedby={`${option.id}-description`}
                    />
                    <span className="font-medium text-slate-900">{option.label}</span>
                  </div>
                  <p id={`${option.id}-description`} className="ml-6 text-xs text-slate-600">
                    {option.eta}
                  </p>
                </div>
                <span className="text-sm font-semibold text-slate-900">
                  {option.fee === 0 ? 'Free' : formatCurrency(option.fee)}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="rounded-lg border bg-white p-4 shadow-sm" aria-labelledby="checkout-payment">
          <legend id="checkout-payment" className="mb-4 text-lg font-semibold text-slate-800">
            3. Payment Information
          </legend>
          <div className="space-y-3">
            {paymentOptions.map((option) => (
              <label key={option.id} className="flex items-center gap-3 text-sm font-medium text-slate-800">
                <input
                  type="radio"
                  value={option.id}
                  {...register('paymentMethod')}
                  className="mt-0.5"
                  aria-describedby={option.id === paymentMethod ? 'payment-selection' : undefined}
                />
                {option.label}
              </label>
            ))}
          </div>

          {paymentMethod === 'card' && (
            <div className="mt-4 grid gap-3">
              <label className="grid gap-1 text-sm">
                <span className="font-medium">Cardholder Name</span>
                <input
                  type="text"
                  {...register('cardName')}
                  className="rounded border p-2"
                  placeholder="Name on card"
                  aria-invalid={Boolean(errors.cardName)}
                  aria-describedby={errors.cardName ? 'checkout-card-name-error' : undefined}
                />
                {errors.cardName && (
                  <span id="checkout-card-name-error" className="text-xs text-red-600" role="alert">
                    {errors.cardName.message}
                  </span>
                )}
              </label>
              <label className="grid gap-1 text-sm">
                <span className="font-medium">Card Number</span>
                <input
                  type="text"
                  inputMode="numeric"
                  {...register('cardNumber')}
                  className="rounded border p-2"
                  placeholder="1234 5678 9012 3456"
                  aria-invalid={Boolean(errors.cardNumber)}
                  aria-describedby={errors.cardNumber ? 'checkout-card-number-error' : undefined}
                />
                {errors.cardNumber && (
                  <span id="checkout-card-number-error" className="text-xs text-red-600" role="alert">
                    {errors.cardNumber.message}
                  </span>
                )}
              </label>
              <div className="grid gap-3 md:grid-cols-2">
                <label className="grid gap-1 text-sm">
                  <span className="font-medium">Expiry (MM/YY)</span>
                  <input
                    type="text"
                    {...register('cardExpiry')}
                    className="rounded border p-2"
                    placeholder="08/27"
                    aria-invalid={Boolean(errors.cardExpiry)}
                    aria-describedby={errors.cardExpiry ? 'checkout-card-expiry-error' : undefined}
                  />
                  {errors.cardExpiry && (
                    <span id="checkout-card-expiry-error" className="text-xs text-red-600" role="alert">
                      {errors.cardExpiry.message}
                    </span>
                  )}
                </label>
                <label className="grid gap-1 text-sm">
                  <span className="font-medium">CVV</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    {...register('cardCvv')}
                    className="rounded border p-2"
                    placeholder="123"
                    aria-invalid={Boolean(errors.cardCvv)}
                    aria-describedby={errors.cardCvv ? 'checkout-card-cvv-error' : undefined}
                  />
                  {errors.cardCvv && (
                    <span id="checkout-card-cvv-error" className="text-xs text-red-600" role="alert">
                      {errors.cardCvv.message}
                    </span>
                  )}
                </label>
              </div>
            </div>
          )}

          {paymentMethod === 'paypal' && (
            <label className="mt-4 grid gap-1 text-sm">
              <span className="font-medium">PayPal Email</span>
              <input
                type="email"
                {...register('paypalEmail')}
                className="rounded border p-2"
                placeholder="paypal@example.com"
                aria-invalid={Boolean(errors.paypalEmail)}
                aria-describedby={errors.paypalEmail ? 'checkout-paypal-error' : undefined}
              />
              {errors.paypalEmail && (
                <span id="checkout-paypal-error" className="text-xs text-red-600" role="alert">
                  {errors.paypalEmail.message}
                </span>
              )}
            </label>
          )}

          {paymentMethod === 'cod' && (
            <p className="mt-4 text-sm text-slate-600">
              You will pay the full amount in cash when the order is delivered.
            </p>
          )}
        </fieldset>

        <section
          className="rounded-lg border bg-white p-4 shadow-sm"
          aria-labelledby="checkout-summary"
          role="region"
        >
          <h2 id="checkout-summary" className="mb-4 text-lg font-semibold text-slate-800">
            4. Order Summary
          </h2>
          {items.length === 0 ? (
            <p className="text-sm text-slate-600">Your cart is empty. Add items before placing an order.</p>
          ) : (
            <>
              <ul className="space-y-3 text-sm text-slate-700">
                {items.map((item) => (
                  <li key={item.id} className="flex justify-between">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span>{formatCurrency(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 space-y-1 text-sm text-slate-700">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>{selectedDelivery.label}</span>
                  <span>{shippingFee === 0 ? 'Free' : formatCurrency(shippingFee)}</span>
                </div>
                <div className="flex justify-between text-base font-semibold text-slate-900">
                  <span>Total</span>
                  <span>{formatCurrency(grandTotal)}</span>
                </div>
              </div>
            </>
          )}
        </section>

        <button
          type="submit"
          className="rounded bg-emerald-700 py-2 text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-emerald-400"
          disabled={isSubmitting || items.length === 0}
        >
          {isSubmitting ? 'Placing Order...' : 'Place Order'}
        </button>
      </form>
    </div>
  )
}
