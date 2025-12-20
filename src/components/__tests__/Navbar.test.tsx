import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useNavigate } from 'react-router-dom'
import Navbar from '@/components/Navbar'
import { useAuthStore } from '@/store'

jest.mock('react-router-dom', () => {
  const actual = jest.requireActual('react-router-dom')
  return {
    ...actual,
    useNavigate: jest.fn(),
  }
})

jest.mock('js-cookie', () => ({
  get: jest.fn(),
  set: jest.fn(),
  remove: jest.fn(),
}))

const mockedUseNavigate = useNavigate as unknown as jest.Mock

describe('Navbar', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    useAuthStore.setState({
      user: null,
      token: null,
      isAuthenticated: false,
      error: null,
    })
  })

  it('renders login link when user is not authenticated', () => {
    mockedUseNavigate.mockReturnValue(jest.fn())

    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>,
    )

    expect(screen.getByTestId('navbar-login')).toBeInTheDocument()
    expect(screen.queryByTestId('navbar-logout')).not.toBeInTheDocument()
  })

  it('logs out and navigates home when logout button is clicked', async () => {
    const navigateMock = jest.fn()
    mockedUseNavigate.mockReturnValue(navigateMock)

    useAuthStore.setState({
      user: { id: 1, name: 'Test User', email: 'test@example.com' },
      token: 'token',
      isAuthenticated: true,
      error: null,
    })

    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>,
    )

    await user.click(screen.getByTestId('navbar-logout'))

    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(navigateMock).toHaveBeenCalledWith('/')
  })
})
