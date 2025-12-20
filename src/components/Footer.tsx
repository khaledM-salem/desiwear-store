import { FaFacebookF, FaInstagram, FaTiktok, FaYoutube, FaTwitter } from 'react-icons/fa'

const socialLinks = [
  {
    href: 'https://www.instagram.com/desiwear',
    label: 'Follow DesiWear on Instagram',
    icon: FaInstagram,
  },
  {
    href: 'https://www.facebook.com/desiwear',
    label: 'Connect with DesiWear on Facebook',
    icon: FaFacebookF,
  },
  {
    href: 'https://www.tiktok.com/@desiwear',
    label: 'Watch DesiWear on TikTok',
    icon: FaTiktok,
  },
  {
    href: 'https://twitter.com/desiwear',
    label: 'Follow DesiWear on Twitter',
    icon: FaTwitter,
  },
  {
    href: 'https://www.youtube.com/desiwear',
    label: 'Subscribe to DesiWear on YouTube',
    icon: FaYoutube,
  },
]

export default function Footer() {
  return (
    <footer className="mt-20 bg-emerald-700 p-6 text-white" aria-labelledby="desiwear-footer">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 text-center md:flex-row md:justify-between md:text-left">
        <div>
          <p id="desiwear-footer" className="text-sm font-semibold tracking-wide uppercase">
            DesiWear
          </p>
          <p className="text-sm text-emerald-100">
            © {new Date().getFullYear()} DesiWear. All rights reserved.
          </p>
        </div>
        <div className="flex flex-col items-center gap-2 md:items-end">
          <span className="text-sm font-medium text-emerald-50">Join the DesiWear community</span>
          <ul className="flex gap-3" aria-label="Social media links">
            {socialLinks.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-emerald-100 text-emerald-50 transition hover:border-white hover:bg-emerald-600 hover:text-white"
                >
                  <Icon aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
