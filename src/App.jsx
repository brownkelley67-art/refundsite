import { useEffect, useState } from 'react'
import {
  ArrowRight,
  MessageCircle,
  Menu,
  X,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import SitePage from './Pages.jsx'

function Logo({ light = false }) {
  return (
    <Link to="/" className={`font-display text-2xl font-semibold tracking-tight ${light ? 'text-white' : 'text-ink'}`} aria-label="RefundHans home">
      RefundHans
    </Link>
  )
}

const pageMetadata = {
  '/': {
    title: 'RefundHans | Scam response guidance',
    description: 'Practical steps after an online scam: preserve evidence, secure accounts, and contact official payment and reporting channels. Recovery is never guaranteed.',
  },
  '/services': {
    title: 'Services | RefundHans',
    description: 'Read about scam-response guidance, reporting options, evidence records, and safe next steps. No recovery is guaranteed.',
  },
  '/about': {
    title: 'About | RefundHans',
    description: 'Learn what RefundHans offers people affected by online scams and what the service cannot do.',
  },
  '/how-it-works': {
    title: 'How it works | RefundHans',
    description: 'A practical response plan for documenting a scam, contacting providers, and keeping case references.',
  },
  '/faq': {
    title: 'FAQ | RefundHans',
    description: 'Answers about scam-response guidance, personal information, disputes, and recovery expectations.',
  },
  '/contact': {
    title: 'Contact | RefundHans',
    description: 'Prepare a message for RefundHans. The contact form and case tracking are not connected to a live support system yet.',
  },
}

function App() {
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [footerEmail, setFooterEmail] = useState('')
  const [footerSubmitted, setFooterSubmitted] = useState(false)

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
    const metadata = pageMetadata[location.pathname] ?? {
      title: 'Page not found | RefundHans',
      description: 'The requested RefundHans page could not be found.',
    }

    document.title = metadata.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', metadata.description)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', metadata.title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', metadata.description)
  }, [location.pathname])

  return (
    <main className="overflow-x-clip bg-paper">
      <header className={`sticky top-0 z-50 w-full border-b border-line bg-paper transition-shadow duration-300 ${scrolled ? 'shadow-sm' : ''}`}>
        <div className="mx-auto max-w-[1180px] px-5 md:px-8">
          <div className={`flex items-center justify-between transition-all duration-300 ${scrolled ? 'py-3' : 'py-5'}`}>
            <Logo />
            <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
              {[
                ['How it works', '/how-it-works'],
                ['Services', '/services'],
                ['About', '/about'],
                ['FAQ', '/faq'],
              ].map(([label, id]) => (
                <Link
                  key={id}
                  to={id}
                  className={`border-b-2 py-2 text-sm transition ${location.pathname === id ? 'border-brand text-ink' : 'border-transparent text-muted hover:border-line hover:text-ink'}`}
                >
                  {label}
                </Link>
              ))}
            </nav>
            <Link
              to="/contact"
              className="hidden items-center gap-2 rounded-md bg-brand px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-strong md:flex"
            >
              Contact us <ArrowRight size={16} />
            </Link>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="grid h-11 w-11 place-items-center rounded-md border border-line bg-surface transition-colors hover:bg-paper-deep md:hidden"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="mx-5 border-y border-line bg-surface p-3 md:hidden" aria-label="Mobile navigation">
            {[
              ['How it works', '/how-it-works'],
              ['Services', '/services'],
              ['About', '/about'],
              ['FAQ', '/faq'],
              ['Contact', '/contact'],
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

      {location.pathname === '/' ? (
        <>
      <section className="mx-auto grid max-w-[1180px] items-center gap-10 px-5 pb-16 pt-8 md:px-8 lg:grid-cols-[1.02fr_.98fr] lg:pb-24 lg:pt-12">
        <div className="relative z-10 max-w-[650px]">
          <div className="mb-5 text-sm font-semibold text-brand">
            Guidance after an online scam
          </div>
          <h1 className="max-w-[620px] text-[48px] leading-[1.02] tracking-[-0.045em] text-ink sm:text-[62px] lg:text-[72px]">
            A clear next step after an online scam.
          </h1>
          <p className="mt-6 max-w-[550px] text-lg leading-8 text-muted md:text-xl">
            Organize what happened, secure your accounts, and understand where to report a scam or ask about a payment dispute. No recovery is guaranteed.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/contact#contact-form"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-strong"
            >
              Prepare a claim message <ArrowRight size={18} />
            </Link>
            <Link
              to="/contact#case-support"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-line bg-surface px-5 py-3 font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
            >
              Ask about a case <MessageCircle size={18} />
            </Link>
          </div>
          <div className="mt-5 max-w-[520px] border-l-2 border-brand pl-4 text-sm leading-6 text-muted">
            Never share passwords, one-time codes, or wallet recovery phrases.
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[560px] lg:mx-0 lg:ml-auto">
          <figure>
            <img src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1400&q=85" alt="A person reviewing paperwork at a desk" className="aspect-[4/3.5] w-full object-cover" />
            <figcaption className="mt-3 border-t border-line pt-3 text-sm text-muted">Keep records. Use official channels. Make decisions at your own pace.</figcaption>
          </figure>
        </div>
      </section>

      <section id="refund-types" className="scroll-mt-24 bg-paper-deep px-5 py-16 md:px-8 md:py-20">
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

      <section className="border-y border-line px-5 py-16 md:px-8 md:py-20">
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

      <section id="scams-we-help-with" className="bg-paper-deep px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-[1180px]">
          <div className="mb-9 grid gap-5 md:grid-cols-[1fr_.7fr] md:items-end">
            <div>
              <p className="mb-3 text-sm font-semibold text-brand">Scam types</p>
              <h2 className="text-4xl leading-tight text-ink sm:text-5xl">Guidance for common online scams.</h2>
            </div>
            <p className="leading-7 text-muted">Learn how to document what happened and where to ask about reporting or disputes. Recovery is never guaranteed.</p>
          </div>
          <div className="mb-9 grid items-end gap-5 md:grid-cols-[1.25fr_.75fr]">
            <figure>
              <img
                src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=85"
                alt="A person working at a laptop"
                loading="lazy"
                decoding="async"
                className="aspect-[16/9] w-full object-cover"
              />
              <figcaption className="mt-3 border-t border-line pt-3 text-sm text-muted">Save messages, emails, and transaction records.</figcaption>
            </figure>
            <figure className="md:pb-6">
              <img
                src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=85"
                alt="A customer making a card payment"
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
              <figcaption className="mt-3 border-t border-line pt-3 text-sm text-muted">Ask your payment provider about available options.</figcaption>
            </figure>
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

      <section id="scam-response-steps" className="px-5 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-[1180px]">
          <div className="max-w-[760px]">
            <p className="mb-3 text-sm font-semibold text-brand">First actions</p>
            <h2 className="text-4xl text-ink sm:text-5xl">Five things to do after a scam.</h2>
            <p className="mt-4 leading-7 text-muted">Start by limiting further loss and securing your accounts.</p>
          </div>
          <ol className="mt-9 divide-y divide-line border-y border-line">
            {[
              ['Stop contact', 'Stop all contact with the scammer. Do not send more money or pay anyone promising to recover it.'],
              ['Save the evidence', 'Screenshot chats, emails, websites, wallet addresses, and receipts. Keep copies somewhere safe.'],
              ['Call your bank', 'Call your bank or card issuer immediately using its official number and ask about a recall or dispute.'],
              ['Secure your accounts', 'Change passwords for affected financial and email accounts, and enable two-factor authentication.'],
              ['Prepare a record', 'Write down the dates, amounts, and payment methods so you can explain what happened.'],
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
              <p className="mt-2 max-w-[650px] leading-6 text-muted">The contact form is a preview and does not send or save messages. Never include passwords, one-time codes, or wallet recovery phrases.</p>
            </div>
            <Link to="/contact#contact-form" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-strong">
              Open contact form <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-[1180px] px-5 py-20 md:px-8 md:py-28">
        <div className="grid items-start gap-12 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className="mb-3 text-sm font-semibold text-brand">How it works</p>
            <h2 className="text-4xl leading-tight text-ink sm:text-5xl">A response plan, not a recovery promise.</h2>
            <p className="mt-5 max-w-[420px] text-lg leading-8 text-muted">Use the information here to decide which official channels to contact.</p>
          </div>
          <ol className="divide-y divide-line border-y border-line">
            {[
              ['01', 'Record the timeline', 'Write down when contact began, what was promised, and when money or personal information was shared.'],
              ['02', 'Contact the right provider', 'Use the official number or website for your bank, card issuer, payment provider, or platform.'],
              ['03', 'Keep the case reference', 'Save the report or dispute number and follow the provider’s instructions. A decision is not guaranteed.'],
            ].map(([number, title, text]) => (
              <li key={number} className="grid grid-cols-[58px_1fr] gap-4 py-7 sm:grid-cols-[82px_1fr] sm:py-8">
                <span className="font-display text-xl text-brand">{number}</span>
                <div>
                  <h3 className="text-2xl text-ink">{title}</h3>
                  <p className="mt-3 max-w-[500px] leading-7 text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="stories" className="border-y border-line bg-brand-soft px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[.7fr_1.3fr]">
          <div>
            <p className="mb-3 text-sm font-semibold text-brand">Customer reviews</p>
            <h2 className="max-w-[430px] text-4xl leading-tight text-ink sm:text-5xl">Experiences from people who shared theirs.</h2>
            <p className="mt-4 max-w-[360px] leading-7 text-muted">Outcomes depend on the provider and circumstances. A dispute or recovery is never guaranteed.</p>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {[
              ['Michael Thompson', 'Investment / crypto', 'I sent money to a fake trading site. The team helped me file reports with my bank and the exchange, and they were honest that crypto is hard to recover.', 4.5],
              ['Sarah Johnson', 'Phishing', 'A fake bank text got my login. They helped me secure my accounts and dispute the charges, and part of the money was reversed because I acted fast.', 4.9],
              ['David Ramirez', 'Romance scam', 'They never judged me. They helped me save the chats, report the profile, and find someone to talk to. They warned the money was unlikely to come back.', 4.3],
              ['Emily Carter', 'Shopping scam', 'The store vanished after I paid. They helped me file a card dispute, which was approved. Deadlines are strict, so don’t wait.', 4.7],
              ['James Whitaker', 'Job / task scam', 'I was told to pay “deposits” to unlock earnings. They helped me stop sending money and document everything. I lost what I’d paid, but no more.', 4.9],
            ].map(([name, category, quote, rating]) => (
              <article key={name} className="py-6">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-brand">{name} <span className="px-1 text-muted">/</span> <span className="font-normal text-muted">{category}</span></p>
                  <div className="flex items-center gap-2" role="img" aria-label={`${rating} out of 5 stars`}>
                    <span className="flex text-brand" aria-hidden="true">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span key={star} className="relative leading-none">
                          <span className="text-line">★</span>
                          <span className="absolute left-0 top-0 overflow-hidden text-brand" style={{ width: `${Math.min(100, Math.max(0, (rating - star + 1) * 100))}%` }}>★</span>
                        </span>
                      ))}
                    </span>
                    <span className="text-xs text-muted">{rating}/5</span>
                  </div>
                </div>
                <blockquote className="max-w-[760px] text-lg leading-7 text-ink">“{quote}”</blockquote>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-16 md:px-8 md:py-20">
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
                <Link className="transition hover:text-white" to="/#stories">Customer reviews</Link>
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
                <Link className="transition hover:text-white" to="/contact">Contact</Link>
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
            <p>© 2026 RefundHans. All rights reserved.</p>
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
