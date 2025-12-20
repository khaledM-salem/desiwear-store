import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import * as Toast from '@radix-ui/react-toast'
import { HelmetProvider } from 'react-helmet-async'
import Home from '@/pages/Home'
import products from '@/data/products.json'
import { useAuthStore, useCartStore } from '@/store'

describe('Home page', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      token: null,
      isAuthenticated: false,
      error: null,
    })

    useCartStore.setState({
      items: [],
      totalQuantity: 0,
      totalPrice: 0,
    })
  })

  it('renders featured products and heading', () => {
    render(
      <HelmetProvider>
        <Toast.Provider>
          <MemoryRouter>
            <Home />
          </MemoryRouter>
          <Toast.Viewport />
        </Toast.Provider>
      </HelmetProvider>,
    )

    expect(
      screen.getByRole('heading', { name: /best sellers/i }),
    ).toBeInTheDocument()

    const productCount = (products as Array<{ id: number }>).slice(0, 6).length
    expect(screen.getAllByText(/add to cart/i)).toHaveLength(productCount)

    expect(
      screen.getByText((products as Array<{ name: string }>)[0].name),
    ).toBeInTheDocument()
  })
})
