import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import Checkout from '@/pages/Checkout'
import { useCartStore } from '@/store'

describe('Checkout page', () => {
  beforeEach(() => {
    act(() => {
      useCartStore.setState({
        items: [
          { id: '1', name: 'Test Product', price: 100, quantity: 2 },
        ],
        totalQuantity: 2,
        totalPrice: 200,
      })
    })
  })

  afterEach(() => {
    act(() => {
      useCartStore.setState({
        items: [],
        totalQuantity: 0,
        totalPrice: 0,
      })
    })
  })

  it('walks through checkout and shows confirmation', async () => {
    jest.useFakeTimers()

    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    render(
      <HelmetProvider>
        <MemoryRouter>
          <Checkout />
        </MemoryRouter>
      </HelmetProvider>,
    )

    await user.type(screen.getByPlaceholderText('Full Name'), 'John Doe')
    await user.type(screen.getByPlaceholderText('Street, City, Country'), '123 Main St, Springfield')
    await user.type(screen.getByPlaceholderText('you@example.com'), 'john@example.com')
    await user.type(screen.getByPlaceholderText('Name on card'), 'John Doe')
    await user.type(screen.getByPlaceholderText('1234 5678 9012 3456'), '4242424242424242')
    await user.type(screen.getByPlaceholderText('08/27'), '08/27')
    await user.type(screen.getByPlaceholderText('123'), '123')

    await user.click(screen.getByRole('button', { name: /place order/i }))

    await act(async () => {
      jest.runOnlyPendingTimers()
      await Promise.resolve()
    })

    await waitFor(() => {
      expect(screen.getByText(/order confirmed/i)).toBeInTheDocument()
      expect(screen.getByText(/Estimated delivery date:/i)).toBeInTheDocument()
      expect(screen.getByText(/Test Product/i)).toBeInTheDocument()
      expect(useCartStore.getState().items).toHaveLength(0)
    })

    jest.useRealTimers()
  })
})
