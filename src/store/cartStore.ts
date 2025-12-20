import { create } from 'zustand'

type CartItem = {
  id: string
  name: string
  price: number
  image?: string
  quantity: number
}

type CartStore = {
  items: CartItem[]
  totalQuantity: number
  totalPrice: number
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
}

const withTotals = (items: CartItem[]) => {
  const totalQuantity = items.reduce((acc, item) => acc + item.quantity, 0)
  const totalPrice = items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0,
  )

  return { items, totalQuantity, totalPrice }
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  totalQuantity: 0,
  totalPrice: 0,
  addItem: (item, quantity = 1) => {
    const { items } = get()
    const existing = items.find((cartItem) => cartItem.id === item.id)

    const nextItems = existing
      ? items.map((cartItem) =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + quantity }
            : cartItem,
        )
      : [...items, { ...item, quantity }]

    set(withTotals(nextItems))
  },
  removeItem: (id) => {
    const { items } = get()
    set(withTotals(items.filter((item) => item.id !== id)))
  },
  updateQuantity: (id, quantity) => {
    if (quantity <= 0) {
      const { removeItem } = get()
      removeItem(id)
      return
    }

    const { items } = get()
    const nextItems = items.map((item) =>
      item.id === id ? { ...item, quantity } : item,
    )

    set(withTotals(nextItems))
  },
  clearCart: () => {
    set({ items: [], totalQuantity: 0, totalPrice: 0 })
  },
}))

export type { CartItem, CartStore }
