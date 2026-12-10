import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Bell,
  ClipboardCheck,
  FileText,
  LogOut,
  Menu,
  Phone,
  X,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AdminDashboard from './AdminDashboard.jsx'
import LoadingIndicator, { FullScreenLoader } from './LoadingIndicator.jsx'
import SitePage from './Pages.jsx'
import ReviewCard from './ReviewCard.jsx'
import { clientReviews, reviewFilters } from './reviews.js'

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

function Logo({ light = false }) {
  return (
    <Link to="/" className={`inline-flex items-center gap-2 font-display text-2xl font-semibold tracking-tight ${light ? 'text-white' : 'text-ink'}`} aria-label="ChargeBack home">
      <img src="/logo-mark.png" alt="" className="h-8 w-9 shrink-0 object-contain" />
      ChargeBack
    </Link>
  )
}

const pageMetadata = {
  '/': {
    title: 'ChargeBack | Scam response guidance',
    description: 'Practical steps after an online scam: preserve evidence, secure accounts, and contact official payment and reporting channels. Recovery is never guaranteed.',
  },
  '/services': {
    title: 'Services | ChargeBack',
    description: 'Read about scam-response guidance, reporting options, evidence records, and safe next steps. No recovery is guaranteed.',
  },
  '/about': {
    title: 'About | ChargeBack',
    description: 'Learn what ChargeBack offers people affected by online scams and what the service cannot do.',
  },
  '/reviews': {
    title: 'Client reviews | ChargeBack',
    description: 'Read selected client review excerpts. Individual experiences and outcomes vary.',
  },
  '/how-it-works': {
    title: 'How it works | ChargeBack',
    description: 'A practical response plan for documenting a scam, contacting providers, and keeping case references.',
  },
  '/faq': {
    title: 'FAQ | ChargeBack',
    description: 'Answers about scam-response guidance, personal information, disputes, and recovery expectations.',
  },
  '/contact': {
    title: 'Contact | ChargeBack',
    description: 'Submit a message for ChargeBack support to review. Never include passwords, verification codes, or full payment details.',
  },
  '/register': {
    title: 'Register | ChargeBack',
    description: 'Create a ChargeBack account to submit and track case records.',
  },
  '/login': {
    title: 'Log in | ChargeBack',
    description: 'Sign in to view and manage your case records.',
  },
  '/dashboard': {
    title: 'Dashboard | ChargeBack',
    description: 'View your account profile and practical scam-response guidance.',
  },
  '/staff/console': {
    title: 'Staff Console | ChargeBack',
    description: 'Private staff submission review panel.',
  },
}

function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [session, setSession] = useState({ pathname: null, user: null })
  const [sessionLoaderPath, setSessionLoaderPath] = useState(null)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState('')
  const [footerEmail, setFooterEmail] = useState('')
  const [footerSubmitted, setFooterSubmitted] = useState(false)
  const [reviewFilter, setReviewFilter] = useState('All')
  const sessionIsCurrent = session.pathname === location.pathname
  const signedInUser = sessionIsCurrent ? session.user : null
  const isCheckingSession = !sessionIsCurrent
  const showSessionLoader = isCheckingSession && sessionLoaderPath === location.pathname
  const userDisplayName = signedInUser?.firstName || signedInUser?.username || signedInUser?.email || 'Account'
  const visibleReviews = reviewFilter === 'All'
    ? clientReviews
    : clientReviews.filter((review) => review.category === reviewFilter)

  useEffect(() => {
    if (!isCheckingSession) return undefined
    const path = location.pathname
    const timer = window.setTimeout(() => setSessionLoaderPath(path), 120)
    return () => window.clearTimeout(timer)
  }, [isCheckingSession, location.pathname])

  const handleHeaderSignOut = async () => {
    setIsSigningOut(true)
    setSignOutError('')
    try {
      const response = await fetch(`${apiBaseUrl}/api/auth/logout`, { method: 'POST' })
      if (!response.ok) {
        const result = await response.json()
        setSignOutError(result.error || 'We could not sign you out. Please try again.')
        return
      }
      setSession({ pathname: '/login', user: null })
      setMenuOpen(false)
      navigate('/login', { replace: true })
    } catch {
      setSignOutError('We could not reach the account service. Please try again.')
    } finally {
      setIsSigningOut(false)
    }
  }

  useEffect(() => {
    let active = true
    const handleAccountSessionUpdated = (event) => {
      if (active && event.detail) {
        setSession({ pathname: location.pathname, user: event.detail })
      }
    }

    window.addEventListener('account-session-updated', handleAccountSessionUpdated)

    fetch(`${apiBaseUrl}/api/auth/me`)
      .then(async (response) => {
        if (response.status === 401) {
          if (active) setSession({ pathname: location.pathname, user: null })
          return
        }
        const result = await response.json()
        if (active) setSession({ pathname: location.pathname, user: response.ok ? result.user : null })
      })
      .catch(() => {
        if (active) setSession({ pathname: location.pathname, user: null })
      })

    return () => {
      active = false
      window.removeEventListener('account-session-updated', handleAccountSessionUpdated)
    }
  }, [location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('keydown', onKeyDown)
    onScroll()

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [location.pathname])

  useEffect(() => {
    if (location.hash) {
      requestAnimationFrame(() => {
        document.getElementById(location.hash.slice(1))?.scrollIntoView()
      })
    } else {
      window.scrollTo({ top: 0 })
    }
  }, [location.pathname, location.hash])

  useEffect(() => {
    if (
      location.pathname !== '/'
      || !('IntersectionObserver' in window)
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return undefined

    const targets = [...document.querySelectorAll('[data-scroll-reveal], [data-scroll-image]')]
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        const isImage = entry.target.hasAttribute('data-scroll-image')
        entry.target.classList.remove(isImage ? 'scroll-image-pending' : 'scroll-reveal-pending')
        entry.target.classList.add(isImage ? 'scroll-image-visible' : 'scroll-reveal-visible')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' })

    targets.forEach((target) => {
      const bounds = target.getBoundingClientRect()
      const isImage = target.hasAttribute('data-scroll-image')
      if (bounds.top < window.innerHeight && bounds.bottom > 0) {
        target.classList.add(isImage ? 'scroll-image-visible' : 'scroll-reveal-visible')
      } else {
        target.classList.add(isImage ? 'scroll-image-pending' : 'scroll-reveal-pending')
        observer.observe(target)
      }
    })

    return () => {
      observer.disconnect()
      targets.forEach((target) => {
        target.classList.remove(
          'scroll-reveal-pending',
          'scroll-reveal-visible',
          'scroll-image-pending',
          'scroll-image-visible',
        )
      })
    }
  }, [location.pathname])

  useEffect(() => {
    const metadata = pageMetadata[location.pathname]
      ?? (location.pathname.startsWith('/dashboard/') ? pageMetadata['/dashboard'] : null)
      ?? {
        title: 'Page not found | ChargeBack',
        description: 'The requested ChargeBack page could not be found.',
      }

    document.title = metadata.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', metadata.description)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', metadata.title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', metadata.description)
    if (location.pathname === '/staff/console') {
      const robotsMeta = document.createElement('meta')
      robotsMeta.name = 'robots'
      robotsMeta.content = 'noindex, nofollow'
      document.head.append(robotsMeta)
      return () => robotsMeta.remove()
    }
    return undefined
  }, [location.pathname])

  return (
    <main className="overflow-x-clip bg-paper">
      <header className={`sticky top-0 z-50 w-full border-b border-line bg-paper transition-shadow duration-300 ${scrolled ? 'shadow-sm' : ''}`}>
        <div className="mx-auto max-w-[1180px] px-5 md:px-8">
          <div className={`flex items-center justify-between transition-all duration-300 ${scrolled ? 'py-3' : 'py-5'}`}>
            <Logo />
            <nav className="hidden items-center gap-5 lg:flex" aria-label="Primary navigation">
              {[
                ['How it works', '/how-it-works'],
                ['Services', '/services'],
                ['About', '/about'],
                ['Reviews', '/reviews'],
                ...(signedInUser ? [['Dashboard', '/dashboard']] : []),
                ['FAQ', '/faq'],
                ['Contact', '/contact'],
              ].map(([label, id]) => (
                <Link
                  key={id}
                  to={id}
                  className={`border-b-2 py-2 text-sm transition ${location.pathname === id || (id === '/dashboard' && location.pathname.startsWith('/dashboard/')) ? 'border-brand text-ink' : 'border-transparent text-muted hover:border-line hover:text-ink'}`}
                >
                  {label}
                </Link>
              ))}
            </nav>
            <div className="hidden items-center gap-4 lg:flex">
              {isCheckingSession ? (
                <LoadingIndicator label="Checking account…" className="text-sm text-muted" />
              ) : signedInUser ? (
                <Link to="/dashboard" className="text-sm font-semibold text-muted transition-colors hover:text-ink" aria-label={`Signed in as ${userDisplayName}`}>
                  {userDisplayName}
                </Link>
              ) : (
                <Link to="/login" className="text-sm font-semibold text-muted transition-colors hover:text-ink">Log in</Link>
              )}
              {signedInUser && (
                <button
                  type="button"
                  onClick={handleHeaderSignOut}
                  disabled={isSigningOut}
                  aria-label="Sign out"
                  title="Sign out"
                  className="grid h-10 w-10 place-items-center rounded-md border border-line bg-surface text-ink transition-colors hover:border-brand hover:text-brand disabled:cursor-wait disabled:opacity-60"
                >
                  <LogOut size={18} aria-hidden="true" />
                </button>
              )}
              {signedInUser ? (
                <Link to="/dashboard#new-case" className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-strong">
                  New case <ArrowRight size={16} />
                </Link>
              ) : (
                <Link to="/register" className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-strong">
                  Start a claim <ArrowRight size={16} />
                </Link>
              )}
            </div>
            <div className="flex items-center gap-2 lg:hidden">
              {signedInUser && (
                <button
                  type="button"
                  onClick={handleHeaderSignOut}
                  disabled={isSigningOut}
                  aria-label="Sign out"
                  title="Sign out"
                  className="grid h-11 w-11 place-items-center rounded-md border border-line bg-surface text-ink transition-colors hover:border-brand hover:text-brand disabled:cursor-wait disabled:opacity-60"
                >
                  <LogOut size={18} aria-hidden="true" />
                </button>
              )}
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="grid h-11 w-11 place-items-center rounded-md border border-line bg-surface transition-colors hover:bg-paper-deep"
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>
        {signOutError && <p role="alert" className="mx-auto max-w-[1180px] px-5 pb-3 text-sm font-semibold text-brand md:px-8">{signOutError}</p>}
        {menuOpen && (
          <nav className="mx-5 border-y border-line bg-surface p-3 lg:hidden" aria-label="Mobile navigation">
            {[
              ['How it works', '/how-it-works'],
              ['Services', '/services'],
              ['About', '/about'],
              ['Reviews', '/reviews'],
              ...(signedInUser ? [['Dashboard', '/dashboard']] : []),
              ['FAQ', '/faq'],
              ['Contact', '/contact'],
              ...(isCheckingSession
                ? []
                : signedInUser
                  ? [[userDisplayName, '/dashboard'], ['New case', '/dashboard#new-case']]
                  : [['Log in', '/login'], ['Start a claim', '/register']]),
            ].map(([label, id]) => (
              <Link
                key={id}
                onClick={() => setMenuOpen(false)}
                to={id}
                className={`mb-1 flex items-center justify-between border-b border-line px-3 py-3.5 font-semibold last:mb-0 ${location.pathname === id ? 'text-brand' : 'text-ink hover:text-brand'}`}
              >
                {label} <ArrowRight size={17} />
              </Link>
            ))}
          </nav>
        )}
      </header>

      {showSessionLoader && <FullScreenLoader label="Checking your account…" />}

      {location.pathname === '/staff/console' ? (
        <AdminDashboard />
      ) : location.pathname === '/' ? (
        <>
      <section data-scroll-reveal className="mx-auto grid max-w-[1180px] items-center gap-10 px-5 pb-16 pt-8 md:px-8 lg:grid-cols-[1.02fr_.98fr] lg:pb-24 lg:pt-12">
        <div className="relative z-10 max-w-[650px]">
          <div className="mb-5 text-sm font-semibold text-brand">
            Guidance after an online scam
          </div>
          <h1 className="max-w-[620px] text-[48px] leading-[1.02] tracking-[-0.045em] text-ink sm:text-[62px] lg:text-[72px]">
            Lost money to an online scam?
          </h1>
          <p className="mt-6 max-w-[550px] text-lg leading-8 text-muted md:text-xl">
            Find practical guidance for investment fraud, crypto, romance, and phishing. Preserve evidence, secure your accounts, and contact official reporting or payment-dispute channels. Refunds are not guaranteed.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/register"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-strong"
            >
              Start a claim <ArrowRight size={18} />
            </Link>
            <Link
              to="/login"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-line bg-surface px-5 py-3 font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
            >
              Log in
            </Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[560px] lg:mx-0 lg:ml-auto">
          <figure>
            <div className="grid grid-cols-2 gap-3">
              <img data-scroll-image src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1400&q=85" alt="A person reviewing paperwork at a desk" className="col-span-2 aspect-[16/9] w-full object-cover" />
              <img
                data-scroll-image
                src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=700&q=85"
                alt="A person working at a laptop"
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
              <img
                data-scroll-image
                src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=700&q=85"
                alt="A customer making a card payment"
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <figcaption className="mt-3 border-t border-line pt-3 text-sm text-muted">Keep records. Use official channels. Make decisions at your own pace.</figcaption>
          </figure>
        </div>
        <dl className="grid grid-cols-2 gap-y-7 border-y border-line py-6 sm:grid-cols-4 lg:col-span-2 lg:mt-4">
          {[
            ['$48M+', 'Funds Recovered'],
            ['12,400+', 'Cases Resolved'],
            ['87%', 'Success Rate'],
            ['40+', 'Countries Served'],
          ].map(([value, label]) => (
            <div key={label} className="border-l-2 border-brand pl-4 sm:pl-5">
              <dd className="font-display text-3xl font-semibold leading-none text-ink sm:text-4xl">{value}</dd>
              <dt className="mt-2 text-sm text-muted">{label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section data-scroll-reveal id="refund-types" className="scroll-mt-24 bg-paper-deep px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto grid max-w-[1180px] gap-10 md:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className="mb-3 text-sm font-semibold text-brand">Start here</p>
            <h2 className="max-w-[460px] text-4xl leading-tight text-ink sm:text-5xl">If money has just left your account</h2>
            <p className="mt-4 leading-7 text-muted">Contact your bank or payment provider now, using its official number or website.</p>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {[
              ['Call your bank', 'Ask whether a transfer recall or card dispute is possible.', '/#scam-response-steps'],
              ['Keep the evidence', 'Save the messages, receipts, payment details, and dates.', '/#scam-response-steps'],
              ['Find scam-specific guidance', 'Review the scam types and safer next steps.', '/#scams-we-help-with'],
            ].map(([title, text, to]) => (
              <Link key={title} to={to} className="group grid grid-cols-[1fr_auto] items-center gap-4 py-5">
                <span>
                  <span className="block font-semibold text-ink">{title}</span>
                  <span className="mt-1 block text-sm leading-6 text-muted">{text}</span>
                </span>
                <ArrowRight size={18} className="text-brand transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section data-scroll-reveal className="border-y border-line px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto grid max-w-[1180px] gap-10 md:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className="mb-3 text-sm font-semibold text-brand">What we offer</p>
            <h2 className="max-w-[480px] text-4xl leading-tight text-ink sm:text-5xl">Guidance for the next practical step.</h2>
            <p className="mt-4 max-w-[420px] leading-7 text-muted">We explain options, help organize information, and point to official channels. We cannot reverse payments or promise a result.</p>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {[
              ['Scam recovery', 'Understand reporting and dispute options.', 'scam-recovery'],
              ['Recovery services', 'Organize records and plan a safe follow-up.', 'recovery-services'],
              ['Why choose us', 'See our approach and its limits.', 'why-choose-us'],
              ['Get help now', 'Read how to contact us and what to include.', 'get-help-now'],
            ].map(([title, text, id]) => (
              <Link key={id} to={`/services#${id}`} className="group grid grid-cols-[1fr_auto] items-center gap-4 py-4">
                <span>
                  <span className="block font-semibold text-ink">{title}</span>
                  <span className="mt-1 block text-sm leading-6 text-muted">{text}</span>
                </span>
                <ArrowRight size={18} className="text-brand transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section data-scroll-reveal id="scams-we-help-with" className="bg-paper-deep px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-[1180px]">
          <div className="mb-9 grid gap-5 md:grid-cols-[1fr_.7fr] md:items-end">
            <div>
              <p className="mb-3 text-sm font-semibold text-brand">Scam types</p>
              <h2 className="text-4xl leading-tight text-ink sm:text-5xl">Guidance for common online scams.</h2>
            </div>
            <p className="leading-7 text-muted">Learn how to document what happened and where to ask about reporting or disputes. Recovery is never guaranteed.</p>
          </div>
          <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ['Investment & crypto scams', 'Fake investment offers, fraudulent trading platforms, and requests to send digital currency.'],
              ['Phishing scams', 'Fake emails, texts, or websites designed to steal login details or payment information.'],
              ['Identity theft', 'Personal information used without permission to open accounts or make purchases.'],
              ['Impersonation scams', 'Calls or messages pretending to be from a bank, public office, or familiar company.'],
              ['Romance scams', 'Fraud that builds trust online before asking for money or financial help.'],
              ['Pet scams', 'Fake pet listings or breeders asking for deposits or surprise shipping fees.'],
              ['Online shopping scams', 'Fake storefronts, goods that never arrive, or sellers who disappear after payment.'],
              ['Job & task scams', 'Fake job offers or online tasks that require deposits or fees.'],
              ['Advance-fee & loan scams', 'Promises of a loan, prize, or payout that require an upfront payment.'],
            ].map(([title, text], index) => (
              <article key={title} className="grid grid-cols-[32px_1fr] gap-3 border-t border-line py-5">
                <span className="pt-1 text-xs font-semibold text-brand">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="text-lg text-ink">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-6 border-l-2 border-brand bg-surface px-5 py-4 text-sm leading-6 text-muted">
            Contact your bank or payment provider promptly through its official channel. Be cautious of anyone promising recovery for an upfront fee.
          </div>
        </div>
      </section>

      <section data-scroll-reveal id="scam-response-steps" className="px-5 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-[1180px]">
          <div className="max-w-[760px]">
            <p className="mb-3 text-sm font-semibold text-brand">If you were scammed today</p>
            <h2 className="text-4xl text-ink sm:text-5xl">5 steps to take right now.</h2>
            <p className="mt-4 leading-7 text-muted">Start by limiting further loss and securing your accounts.</p>
          </div>
          <ol className="mt-9 divide-y divide-line border-y border-line">
            {[
              ['Stop contact', 'Stop all contact with the scammer. Do not send more money or pay anyone promising to recover it.'],
              ['Save the evidence', 'Screenshot chats, emails, websites, wallet addresses, and receipts. Keep copies somewhere safe.'],
              ['Call your bank', 'Contact your bank, card issuer, or payment provider immediately through its official channel and ask whether a recall or dispute is possible.'],
              ['Secure your accounts', 'Change passwords for affected financial and email accounts, and enable two-factor authentication.'],
              ['Follow the official process', 'Report what happened through your provider’s or platform’s official process. Include dates, amounts, and payment methods, and keep any case reference.'],
            ].map(([title, text], index) => (
              <li key={title} className="grid gap-3 py-5 sm:grid-cols-[64px_1fr] sm:gap-5 sm:py-6">
                <span className="font-display text-xl text-brand">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="text-xl text-ink">{title}</h3>
                  <p className="mt-2 max-w-[760px] leading-7 text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-col gap-5 border-y border-line bg-paper-deep px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div>
              <h3 className="text-xl text-ink">Preparing a claim message?</h3>
              <p className="mt-2 max-w-[650px] leading-6 text-muted">Use the contact form to send a message for support review. Never include passwords, one-time codes, or wallet recovery phrases.</p>
            </div>
            <Link to="/contact#contact-form" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-strong">
              Open contact form <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <section data-scroll-reveal id="how-it-works" className="border-y border-line bg-paper-deep px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-[1180px]">
          <div className="mx-auto max-w-[760px] text-center">
            <p className="mb-3 text-sm font-semibold text-brand">How it works</p>
            <h2 className="text-4xl leading-tight text-ink sm:text-5xl">What to do after you report a scam.</h2>
            <p className="mt-5 text-lg leading-8 text-muted">The process depends on your bank, payment provider, or platform. These steps can help you stay organized.</p>
          </div>
          <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [Phone, 'Contact your provider', 'Call your bank, card issuer, or payment provider through its official channel and ask which options may apply.'],
              [FileText, 'Organize the evidence', 'Gather transaction details, dates, receipts, messages, and any reference numbers.'],
              [ClipboardCheck, 'Follow official instructions', 'If a provider accepts a report or dispute, submit details through its official process and keep the case reference.'],
              [Bell, 'Check for updates', 'Follow up through the provider’s official channel. It decides whether funds can be returned; outcomes vary.'],
            ].map(([Icon, title, text], index) => (
              <li key={title} className="border-t border-line pt-5">
                <div className="flex items-center justify-between">
                  <span className="font-display text-xl text-brand">{String(index + 1).padStart(2, '0')}</span>
                  <Icon size={22} className="text-brand" aria-hidden="true" />
                </div>
                <h3 className="mt-7 text-xl text-ink">{title}</h3>
                <p className="mt-3 leading-7 text-muted">{text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-10 border-l-2 border-brand pl-4 leading-7 text-muted">ChargeBack provides guidance only. It does not investigate cases, contact providers, or guarantee a recovery.</p>
        </div>
      </section>

      <section data-scroll-reveal id="recovery-resources" className="border-y border-line bg-paper-deep px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-[1180px]">
          <div className="mx-auto max-w-[760px] text-center">
            <p className="mb-3 text-sm font-semibold text-brand">Recovery services and preparation</p>
            <h2 className="text-4xl leading-tight text-ink sm:text-5xl">What to gather and what to expect.</h2>
            <p className="mt-5 text-lg leading-8 text-muted">The records below may help with a review. Response times depend on the payment method, provider, and circumstances.</p>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            <article className="border-y border-line bg-surface p-6 sm:p-8">
              <h3 className="text-2xl text-ink">Documents that may help your case</h3>
              <ul className="mt-5 list-disc space-y-3 pl-5 leading-6 text-muted marker:text-brand">
                <li>Bank statements and wire-transfer confirmations related to the payment.</li>
                <li>Credit or debit card transaction receipts.</li>
                <li>Screenshots of chats, emails, websites, and relevant account usernames.</li>
                <li>Public crypto wallet addresses and transaction hashes, if applicable.</li>
                <li>Police or official complaint reference numbers.</li>
                <li>Relevant contracts, invoices, or platform records.</li>
              </ul>
              <p className="mt-6 border-l-2 border-brand pl-4 text-sm leading-6 text-muted">The upload portal is not connected yet. Never share passwords, one-time codes, wallet recovery phrases, or full card numbers.</p>
            </article>

            <article className="border-y border-line bg-surface p-6 sm:p-8">
              <h3 className="text-2xl text-ink">Typical recovery timelines</h3>
              <ul className="mt-5 space-y-4">
                {[
                  ['Card chargebacks', 'Your card issuer sets the process and deadlines; report promptly.'],
                  ['Wire recall requests', 'Contact your bank immediately. Whether a recall is possible depends on the transfer.'],
                  ['Crypto tracing cases', 'Reviews can be complex, and tracing does not guarantee that funds can be returned.'],
                  ['Multi-jurisdiction cases', 'Timing depends on the organizations and laws involved.'],
                ].map(([title, text]) => (
                  <li key={title} className="border-t border-line pt-3">
                    <h4 className="font-semibold text-ink">{title}</h4>
                    <p className="mt-1 leading-6 text-muted">{text}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-sm leading-6 text-muted">Timelines and outcomes vary by payment method, location, and how quickly the issue is reported. No recovery is guaranteed.</p>
            </article>
          </div>

          <div className="mt-12">
            <h3 className="mb-5 text-2xl text-ink">Available services</h3>
            <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ['Fraud investigation', 'Review of transaction records and relevant evidence.'],
                ['Chargebacks and disputes', 'Support preparing information for bank and card-issuer dispute processes.'],
                ['Tax and refund recovery', 'Guidance for tax-related fraud and relevant official refund channels.'],
                ['Identity theft recovery', 'Help responding to identity misuse and securing affected accounts.'],
                ['Legal coordination', 'Coordination with legal professionals when appropriate.'],
                ['Case tracking portal', 'Submit a case record and follow its status from your account dashboard. Document uploads are not available.'],
              ].map(([title, text]) => (
                <article key={title} className="border-t border-line py-5">
                  <h4 className="text-lg text-ink">{title}</h4>
                  <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section data-scroll-reveal id="why-chargeback" className="border-y border-line bg-paper px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto grid max-w-[1180px] items-center gap-10 lg:grid-cols-[1fr_1fr]">
          <div className="grid grid-cols-2 gap-3">
            <img
              data-scroll-image
              src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=85"
              alt="A person preparing paperwork at a desk"
              loading="lazy"
              decoding="async"
              className="col-span-2 aspect-[16/9] w-full object-cover"
            />
            <img
              data-scroll-image
              src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=700&q=85"
              alt="Colleagues working together at a table"
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full object-cover"
            />
            <img
              data-scroll-image
              src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=700&q=85"
              alt="A person reviewing information on a laptop"
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div>
            <p className="mb-3 text-sm font-semibold text-brand">Our services</p>
            <h2 className="text-4xl leading-tight text-ink sm:text-5xl">Support from people who understand what you’re facing.</h2>
            <p className="mt-4 leading-7 text-muted">We provide practical recovery support with a focus on your case, clear next steps, and respectful guidance.</p>
            <ul className="mt-7 space-y-3">
              {[
                ['Free initial case review', 'Understand potential next steps before deciding how to proceed.'],
                ['Dedicated case managers', 'Work with a dedicated manager as your case progresses.'],
                ['Worldwide recovery support', 'Support for cases involving providers and parties across regions.'],
                ['No-judgment approach', 'Scams can happen to anyone. We focus on support, not blame.'],
              ].map(([title, text]) => (
                <li key={title} className="border-t border-line pt-3">
                  <h3 className="font-semibold text-ink">{title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted">{text}</p>
                </li>
              ))}
            </ul>
            <div className="mt-7 border-l-2 border-brand bg-paper-deep px-5 py-4 text-sm leading-6 text-muted">
              Account registration and case tracking are available. Claim filing and document uploads are not. No recovery is guaranteed.
            </div>
            <Link to="/services" className="mt-6 inline-flex items-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-strong">
              Explore our services <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <section data-scroll-reveal id="stories" className="border-y border-line bg-brand-soft px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-[1180px]">
          <div className="text-center">
            <p className="inline-flex rounded-sm bg-brand-soft px-3 py-1 text-sm font-semibold text-brand">★ 52+ Verified Client Reviews</p>
            <h2 className="mt-4 text-4xl leading-tight text-ink sm:text-5xl">Client recovery stories.</h2>
            <p className="mt-3 text-muted">Client experiences shared with permission. Individual results vary.</p>
            <p className="mt-3" role="img" aria-label="4.9 out of 5 average rating from 52 reviews">
              <span className="text-brand" aria-hidden="true">★★★★★</span>
              <span className="ml-2 font-semibold text-ink">4.9/5</span>
              <span className="ml-2 text-sm text-muted">average from 52 reviews</span>
            </p>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-2" aria-label="Filter client reviews">
            {reviewFilters.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setReviewFilter(filter)}
                aria-pressed={reviewFilter === filter}
                className={`rounded-sm border px-3 py-1.5 text-sm transition-colors ${reviewFilter === filter ? 'border-brand bg-brand text-white' : 'border-line bg-surface text-ink hover:border-brand'}`}
              >
                {filter}
              </button>
            ))}
          </div>
          <p className="mt-5 text-center text-sm text-muted">Showing {visibleReviews.length} selected stories from 52 verified reviews.</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleReviews.map((review) => (
              <ReviewCard key={review.name} review={review} />
            ))}
          </div>
          <p className="mt-8 border-l-2 border-brand pl-4 text-sm leading-6 text-muted">Review excerpts are shortened for display. Past outcomes are individual experiences and do not guarantee a similar result. Document uploads are not available on this site.</p>
          <div className="mt-7 text-center">
            <Link to="/reviews" className="mr-3 inline-flex items-center gap-2 rounded-md border border-brand px-5 py-3 font-semibold text-brand transition-colors hover:bg-brand hover:text-white">
              Read all reviews <ArrowRight size={17} />
            </Link>
            <Link to="/services" className="inline-flex items-center gap-2 rounded-md border border-brand px-5 py-3 font-semibold text-brand transition-colors hover:bg-brand hover:text-white">
              Explore our services <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <section data-scroll-reveal className="px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto flex max-w-[1180px] flex-col items-start justify-between gap-8 border-y border-line py-9 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-semibold text-brand">Next step</p>
            <h2 className="mt-2 max-w-[650px] text-4xl leading-tight text-ink sm:text-5xl">Know what to do next.</h2>
          </div>
          <button onClick={() => document.querySelector('#how-it-works')?.scrollIntoView({ behavior: 'smooth' })} className="inline-flex shrink-0 items-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-strong">Read the response plan <ArrowRight size={18} /></button>
        </div>
      </section>
        </>
      ) : (
        <SitePage path={location.pathname} />
      )}

      <footer className="bg-ink px-5 pb-8 pt-14 text-white md:px-8 md:pt-16">
        <div className="mx-auto max-w-[1180px]">
          <div className="grid gap-8 border-b border-white/20 pb-12 sm:grid-cols-2 lg:grid-cols-[1.2fr_.72fr_1.05fr_.65fr_1fr]">
            <div>
              <Logo light />
              <p className="mt-4 max-w-[330px] leading-7 text-white/75">Plain-language guidance for people affected by online scams.</p>
            </div>
            <div>
              <p className="mb-4 text-sm font-semibold text-white">Explore</p>
              <div className="flex flex-col gap-3 text-sm text-white/75">
                <Link className="transition hover:text-white" to="/how-it-works">How it works</Link>
                <Link className="transition hover:text-white" to="/services">Services</Link>
                <Link className="transition hover:text-white" to="/#refund-types">What to do first</Link>
                <Link className="transition hover:text-white" to="/reviews">Customer reviews</Link>
              </div>
            </div>
            <div>
              <p className="mb-4 text-sm font-semibold text-white">Services</p>
              <div className="flex flex-col gap-3 text-sm text-white/75">
                <Link className="transition hover:text-white" to="/services#scam-recovery">Scam recovery</Link>
                <Link className="transition hover:text-white" to="/services#recovery-services">Recovery services</Link>
                <Link className="transition hover:text-white" to="/services#why-choose-us">Why choose us</Link>
                <Link className="transition hover:text-white" to="/services#get-help-now">Get help now</Link>
              </div>
            </div>
            <div>
              <p className="mb-4 text-sm font-semibold text-white">Company</p>
              <div className="flex flex-col gap-3 text-sm text-white/75">
                <Link className="transition hover:text-white" to="/about">About</Link>
                <Link className="transition hover:text-white" to="/faq">FAQ</Link>
                <Link className="transition hover:text-white" to="/dashboard">Dashboard</Link>
                <Link className="transition hover:text-white" to="/contact">Contact</Link>
                <Link className="transition hover:text-white" to="/login">Log in</Link>
                <Link className="transition hover:text-white" to="/register">Start a claim</Link>
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold text-white">Email updates</p>
              <p className="mb-3 text-sm leading-6 text-white/75">Signup is not connected; no email is saved.</p>
              {footerSubmitted ? (
                <div role="status" className="text-sm text-white/75">
                  Signup is not connected. No email was saved.
                </div>
              ) : (
                <form
                  onSubmit={(event) => {
                    event.preventDefault()
                    if (footerEmail.trim()) setFooterSubmitted(true)
                  }}
                  className="flex border border-white/40 p-1 focus-within:border-white"
                >
                  <label className="sr-only" htmlFor="footer-email">Email address</label>
                  <input
                    id="footer-email"
                    type="email"
                    required
                    value={footerEmail}
                    onChange={(event) => setFooterEmail(event.target.value)}
                    placeholder="Email address"
                    className="min-w-0 flex-1 bg-transparent px-3 text-sm text-white outline-none placeholder:text-white/65"
                  />
                  <button type="submit" aria-label="Subscribe" className="grid h-10 w-10 shrink-0 place-items-center rounded-sm bg-brand-soft text-brand transition-colors hover:bg-white">
                    <ArrowRight size={17} />
                  </button>
                </form>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-4 pt-6 text-xs text-white/65 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 ChargeBack. All rights reserved.</p>
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-2 self-start border-b border-white/50 py-1 text-white transition-colors hover:border-white sm:self-auto">
              Back to top <ArrowRight className="-rotate-90" size={13} />
            </button>
          </div>
        </div>
      </footer>
    </main>
  )
}

export default App
