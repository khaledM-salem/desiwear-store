import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import userEvent from '@testing-library/user-event'
import * as Toast from '@radix-ui/react-toast'
import ProductCard from '@/components/ProductCard'
import { useAuthStore, useCartStore } from '@/store'

const product = {
  id: 99,
  slug: 'test-kurta',
  name: 'Test Kurta',
  price: 120,
  image: 'MenCotton.jpg',
  category: 'Men',
}

describe('ProductCard', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: {
        id: 1,
        name: 'Ayesha Khan',
        email: 'ayesha@example.com',
      },
      token: 'test-token',
      isAuthenticated: true,
      error: null,
    })

    useCartStore.setState({
      items: [],
      totalQuantity: 0,
      totalPrice: 0,
    })
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('adds product to cart and shows toast when authenticated', async () => {
    jest.useFakeTimers()
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    render(
      <Toast.Provider>
        <MemoryRouter>
          <ProductCard product={product} />
        </MemoryRouter>
        <Toast.Viewport />
      </Toast.Provider>,
    )

    await user.click(screen.getByTestId('add-to-cart-button'))
    await user.click(screen.getByTestId('add-to-cart-button'))

    const cartState = useCartStore.getState()

    expect(cartState.items).toHaveLength(1)
    expect(cartState.items[0]?.id).toBe(String(product.id))
    expect(cartState.items[0]?.quantity).toBe(2)
    expect(cartState.totalQuantity).toBe(2)
    expect(cartState.totalPrice).toBe(product.price * 2)
    expect(screen.getByTestId('product-toast')).toBeInTheDocument()
    expect(screen.getByText('added to your cart. Click to open the cart.')).toBeInTheDocument()

    act(() => {
      jest.runOnlyPendingTimers()
    })

    expect(screen.queryByTestId('product-toast')).not.toBeInTheDocument()
  })
})
