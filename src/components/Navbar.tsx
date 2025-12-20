import { Link, useNavigate } from 'react-router-dom'
import { FaShoppingCart } from 'react-icons/fa'
import { useAuthStore } from '@/store'

const Navbar = () => {
  const navigate = useNavigate()
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="fixed inset-x-0 top-0 z-50 bg-white shadow-md" data-testid="navbar">
      <div className="container mx-auto flex items-center justify-between p-4">
        <Link to="/" className="text-2xl font-semibold text-emerald-700">
          DesiWear
        </Link>
        <div className="hidden items-center gap-6 md:flex">
          <Link to="/" className="font-medium text-slate-700 hover:text-emerald-700">
            Home
          </Link>
          <Link
            to="/products"
            className="font-medium text-slate-700 hover:text-emerald-700"
          >
            Products
          </Link>
          <Link to="/cart" className="font-medium text-slate-700 hover:text-emerald-700">
            Cart
          </Link>
          <Link
            to="/checkout"
            className="font-medium text-slate-700 hover:text-emerald-700"
          >
            Checkout
          </Link>
        </div>
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <>
              <span
                className="hidden text-sm text-slate-600 md:inline"
                data-testid="navbar-greeting"
              >
                Hi, <span className="font-semibold">{user?.name}</span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                data-testid="navbar-logout"
                className="rounded border border-emerald-700 px-3 py-1 text-sm font-medium text-emerald-700 transition hover:bg-emerald-700 hover:text-white"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              data-testid="navbar-login"
              className="rounded bg-emerald-700 px-3 py-1 text-sm font-medium text-white transition hover:bg-emerald-800"
            >
              Login
            </Link>
          )}
          <Link to="/cart" className="text-2xl text-emerald-700" data-testid="navbar-cart">
            <FaShoppingCart />
          </Link>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
