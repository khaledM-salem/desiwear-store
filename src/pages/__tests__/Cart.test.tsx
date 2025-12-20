import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import Cart from '@/pages/Cart'
import { useCartStore } from '@/store'

describe('Cart page', () => {
  afterEach(() => {
    act(() => {
      useCartStore.setState({
        items: [],
        totalQuantity: 0,
        totalPrice: 0,
      })
    })
  })

  it('shows empty state when no items are in the cart', () => {
    act(() => {
      useCartStore.setState({
        items: [],
        totalQuantity: 0,
        totalPrice: 0,
      })
    })

    render(
      <HelmetProvider>
        <MemoryRouter>
          <Cart />
        </MemoryRouter>
      </HelmetProvider>,
    )

    expect(screen.getByTestId('cart-empty')).toBeInTheDocument()
  })

  it('displays cart items with quantities and totals', () => {
    act(() => {
      useCartStore.setState({
        items: [
          { id: '1', name: 'Men\'s Cotton Kurta', price: 50, quantity: 2 },
          { id: '2', name: 'Festive Sherwani Set', price: 90, quantity: 1 },
        ],
        totalQuantity: 3,
        totalPrice: 190,
      })
    })

    render(
      <HelmetProvider>
        <MemoryRouter>
          <Cart />
        </MemoryRouter>
      </HelmetProvider>,
    )

    const cartItems = screen.getAllByTestId('cart-item')
    expect(cartItems).toHaveLength(2)
    expect(screen.getAllByTestId('cart-item-qty')[0]).toHaveTextContent('2')
    expect(screen.getByText('Items (3)')).toBeInTheDocument()
    expect(screen.getByTestId('cart-total')).toBeInTheDocument()
  })

  it('updates quantity and removes items when decremented to zero', async () => {
    const user = userEvent.setup()

    act(() => {
      useCartStore.setState({
        items: [{ id: '1', name: 'Men\'s Cotton Kurta', price: 50, quantity: 1 }],
        totalQuantity: 1,
        totalPrice: 50,
      })
    })

    render(
      <HelmetProvider>
        <MemoryRouter>
          <Cart />
        </MemoryRouter>
      </HelmetProvider>,
    )

    await user.click(screen.getByTestId('cart-item-increment'))
    expect(screen.getByTestId('cart-item-qty')).toHaveTextContent('2')

    await user.click(screen.getByTestId('cart-item-decrement'))
    await user.click(screen.getByTestId('cart-item-decrement'))

    expect(screen.getByTestId('cart-empty')).toBeInTheDocument()
  })

  it('removes item when remove button clicked', async () => {
    const user = userEvent.setup()

    act(() => {
      useCartStore.setState({
        items: [{ id: '1', name: 'Men\'s Cotton Kurta', price: 50, quantity: 1 }],
        totalQuantity: 1,
        totalPrice: 50,
      })
    })

    render(
      <HelmetProvider>
        <MemoryRouter>
          <Cart />
        </MemoryRouter>
      </HelmetProvider>,
    )

    await user.click(screen.getByTestId('cart-item-remove'))
    expect(screen.getByTestId('cart-empty')).toBeInTheDocument()
  })

  it('applies coupon codes and updates summary', async () => {
    const user = userEvent.setup()

    act(() => {
      useCartStore.setState({
        items: [{ id: '1', name: 'Men\'s Cotton Kurta', price: 50, quantity: 2 }],
        totalQuantity: 2,
        totalPrice: 100,
      })
    })

    render(
      <HelmetProvider>
        <MemoryRouter>
          <Cart />
        </MemoryRouter>
      </HelmetProvider>,
    )

    await user.type(screen.getByPlaceholderText('Enter promo code'), 'save10')
    await user.click(screen.getByTestId('coupon-apply'))

    expect(screen.getByTestId('coupon-success')).toHaveTextContent('SAVE10')
    expect(screen.getByTestId('cart-total')).toBeInTheDocument()
  })
})
