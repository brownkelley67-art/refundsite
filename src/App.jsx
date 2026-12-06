import { useState } from 'react'
import {
  ArrowRight,
  Check,
  ChevronDown,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react'

const images = {
  hero: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1400&q=85',
  travel: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=85',
  shopping: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=85',
  home: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=900&q=85',
  bills: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=900&q=85',
  person1: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
  person2: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
  person3: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
}

const refunds = [
  { title: 'Travel and events', text: 'Flights, bookings and tickets', image: images.travel, tone: 'bg-[#dce9c4]' },
  { title: 'Shopping', text: 'Orders, deliveries and returns', image: images.shopping, tone: 'bg-[#f1cfb9]' },
  { title: 'Home and utilities', text: 'Bills, rent and deposits', image: images.home, tone: 'bg-[#bfd9df]' },
  { title: 'Subscriptions', text: 'Apps, memberships and trials', image: images.bills, tone: 'bg-[#ddd1ef]' },
]

function Logo({ light = false }) {
  return (
    <a href="#" className="flex items-center gap-2" aria-label="RefundHans home">
      <span className={`grid h-9 w-9 place-items-center rounded-full ${light ? 'bg-[#e5efb7] text-[#202018]' : 'bg-[#202018] text-white'}`}>
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M4 12a8 8 0 1 0 16 0 8 8 0 0 0-16 0Z" />
          <path d="M8 12h8M12 8v8" />
        </svg>
      </span>
      <span className={`text-xl font-bold tracking-tight ${light ? 'text-white' : 'text-[#202018]'}`}>RefundHans</span>
    </a>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const submit = (event) => {
    event.preventDefault()
    if (email.trim()) setSubmitted(true)
  }

  return (
    <main className="overflow-hidden bg-[#f6f4ee]">
      <header className="relative z-30 mx-auto flex max-w-[1180px] items-center justify-between px-5 py-5 md:px-8">
        <Logo />
        <nav className="hidden items-center gap-8 text-[15px] font-semibold text-[#3d3d35] md:flex">
          <a href="#how-it-works" className="hover:text-black">How it works</a>
          <a href="#refund-types" className="hover:text-black">What we find</a>
          <a href="#stories" className="hover:text-black">Success stories</a>
        </nav>
        <button onClick={() => document.querySelector('#claim')?.scrollIntoView()} className="hidden rounded-full bg-[#202018] px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-black md:block">
          Check your refund
        </button>
        <button onClick={() => setMenuOpen(!menuOpen)} className="grid h-11 w-11 place-items-center rounded-full border border-[#d8d5cb] md:hidden" aria-label="Toggle menu">
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        {menuOpen && (
          <nav className="absolute left-5 right-5 top-[76px] flex flex-col gap-2 rounded-3xl border border-[#dedbd1] bg-white p-3 shadow-xl md:hidden">
            {['How it works', 'What we find', 'Success stories'].map((item, index) => (
              <a key={item} onClick={() => setMenuOpen(false)} href={index === 0 ? '#how-it-works' : index === 1 ? '#refund-types' : '#stories'} className="rounded-2xl px-4 py-3 font-semibold hover:bg-[#f6f4ee]">{item}</a>
            ))}
          </nav>
        )}
      </header>

      <section className="mx-auto grid max-w-[1180px] items-center gap-10 px-5 pb-16 pt-8 md:px-8 lg:grid-cols-[1.02fr_.98fr] lg:pb-24 lg:pt-12">
        <div className="relative z-10 max-w-[650px]">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#d7d9c7] bg-[#edf1df] px-3 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#62664b]">
            <Sparkles size={14} /> Money recovery, made simple
          </div>
          <h1 className="max-w-[620px] text-[52px] font-black leading-[0.98] tracking-[-0.055em] text-[#202018] sm:text-[68px] lg:text-[78px]">
            Find money you may have missed.
          </h1>
          <p className="mt-7 max-w-[550px] text-lg leading-8 text-[#68685f] md:text-xl">
            From old subscriptions to travel fees, we help you discover and claim refunds in a few simple steps.
          </p>
          <form id="claim" onSubmit={submit} className="mt-8 flex max-w-[520px] flex-col gap-3 sm:flex-row">
            {submitted ? (
              <div className="flex h-[58px] w-full items-center gap-3 rounded-full bg-[#dfe9c4] px-6 font-bold text-[#3d4725]">
                <Check size={20} /> We’re on it — check your inbox.
              </div>
            ) : (
              <>
                <label className="sr-only" htmlFor="email">Email address</label>
                <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" className="h-[58px] min-w-0 flex-1 rounded-full border border-[#d5d2c7] bg-white px-6 text-base outline-none transition placeholder:text-[#99998f] focus:border-[#777c51] focus:ring-4 focus:ring-[#e6ebd4]" />
                <button type="submit" className="flex h-[58px] items-center justify-center gap-2 rounded-full bg-[#ff7043] px-7 font-bold text-white shadow-[0_12px_30px_rgba(255,112,67,.25)] transition hover:-translate-y-0.5 hover:bg-[#ef6035]">
                  Start free <ArrowRight size={18} />
                </button>
              </>
            )}
          </form>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#77776e]">
            <span className="flex items-center gap-2"><ShieldCheck size={17} className="text-[#68734c]" /> Private and secure</span>
            <span>No upfront fee</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[560px] lg:mx-0 lg:ml-auto">
          <div className="relative aspect-[4/4.15] overflow-hidden rounded-[38px] bg-[#dfe8d1]">
            <img src={images.hero} alt="Friends enjoying a day together" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#202018]/20 via-transparent to-transparent" />
          </div>
          <div className="absolute -left-3 top-[12%] rounded-2xl border border-white/70 bg-white/95 p-3 pr-5 shadow-[0_18px_50px_rgba(32,32,24,.16)] backdrop-blur sm:-left-12 sm:p-4 sm:pr-6">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#89897f]">Found refund</p>
            <p className="mt-1 text-2xl font-black text-[#202018] sm:text-3xl">$284.50</p>
          </div>
          <div className="absolute -bottom-5 right-2 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/95 p-3 pr-5 shadow-[0_18px_50px_rgba(32,32,24,.16)] backdrop-blur sm:-right-5 sm:bottom-8">
            <div className="grid h-11 w-11 place-items-center rounded-full bg-[#e5efb7] text-[#536039]"><Check size={22} strokeWidth={3} /></div>
            <div>
              <p className="text-xs font-bold text-[#8b8b82]">CLAIM STATUS</p>
              <p className="font-bold text-[#202018]">Refund received</p>
            </div>
          </div>
        </div>
      </section>

      <section id="refund-types" className="bg-[#202018] px-5 py-20 text-white md:px-8 md:py-24">
        <div className="mx-auto max-w-[1180px]">
          <div className="mb-10 flex items-end justify-between gap-6">
            <div>
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.16em] text-[#bfcaa1]">A smarter search</p>
              <h2 className="max-w-[600px] text-4xl font-black tracking-[-0.04em] sm:text-5xl">What could be waiting for you?</h2>
            </div>
            <button className="hidden items-center gap-2 rounded-full border border-[#4d4d43] px-5 py-3 text-sm font-bold hover:bg-white hover:text-[#202018] sm:flex">
              View all categories <ArrowRight size={16} />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {refunds.map((item) => (
              <article key={item.title} className="group overflow-hidden rounded-[28px] bg-[#f6f4ee] text-[#202018]">
                <div className="relative h-52 overflow-hidden">
                  <img src={item.image} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <span className={`absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full ${item.tone}`}><ArrowRight size={18} /></span>
                </div>
                <div className="p-5">
                  <h3 className="text-xl font-black">{item.title}</h3>
                  <p className="mt-1 text-sm text-[#77776e]">{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-[1180px] px-5 py-20 md:px-8 md:py-28">
        <div className="grid items-start gap-12 lg:grid-cols-[.8fr_1.2fr]">
          <div className="lg:sticky lg:top-10">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.16em] text-[#7d8068]">Simple from the start</p>
            <h2 className="text-4xl font-black leading-tight tracking-[-0.045em] sm:text-5xl">Your refund, without the runaround.</h2>
            <p className="mt-5 max-w-[420px] text-lg leading-8 text-[#77776e]">We handle the busywork and keep you informed at every step.</p>
          </div>
          <div className="divide-y divide-[#dddacd] border-y border-[#dddacd]">
            {[
              ['01', 'Tell us what happened', 'Answer a few quick questions or securely connect the accounts you want us to review.'],
              ['02', 'We find every opportunity', 'Our system checks eligible purchases and prepares the strongest claim.'],
              ['03', 'Approve and get paid', 'Review the details, give approval, and track progress until the refund arrives.'],
            ].map(([number, title, text]) => (
              <div key={number} className="grid grid-cols-[58px_1fr] gap-4 py-8 sm:grid-cols-[82px_1fr] sm:py-10">
                <span className="text-sm font-black text-[#9a9c87]">{number}</span>
                <div>
                  <h3 className="text-2xl font-black tracking-tight">{title}</h3>
                  <p className="mt-3 max-w-[500px] leading-7 text-[#77776e]">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="stories" className="bg-[#dfe8ca] px-5 py-20 md:px-8 md:py-24">
        <div className="mx-auto grid max-w-[1180px] items-center gap-10 lg:grid-cols-2">
          <div className="relative">
            <div className="aspect-[4/3] overflow-hidden rounded-[32px]">
              <img src="https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?auto=format&fit=crop&w=1100&q=85" alt="Happy customers spending time together" className="h-full w-full object-cover" />
            </div>
            <div className="absolute -bottom-5 left-5 flex -space-x-3 rounded-full bg-white p-2 pr-5 shadow-lg sm:left-8">
              {[images.person1, images.person2, images.person3].map((src, index) => (
                <img key={src} src={src} alt={`Customer ${index + 1}`} className="h-11 w-11 rounded-full border-2 border-white object-cover" />
              ))}
              <span className="flex items-center pl-3 text-sm font-bold">12k+ helped</span>
            </div>
          </div>
          <div className="pt-4 lg:pl-10">
            <div className="mb-6 flex gap-1 text-[#202018]" aria-label="5 out of 5 stars">
              {[1, 2, 3, 4, 5].map((star) => <span key={star}>★</span>)}
            </div>
            <blockquote className="text-3xl font-black leading-tight tracking-[-0.035em] sm:text-4xl">
              “I didn’t realize how much was owed back. RefundHans found it and made the whole process feel easy.”
            </blockquote>
            <p className="mt-6 font-bold">Maya Chen</p>
            <p className="mt-1 text-sm text-[#727768]">Recovered $412 across travel bookings</p>
          </div>
        </div>
      </section>

      <section className="px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto flex max-w-[1180px] flex-col items-start justify-between gap-8 rounded-[32px] bg-[#ff7043] px-7 py-10 text-white sm:px-10 md:flex-row md:items-center md:px-14 md:py-12">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#ffe3d7]">Ready when you are</p>
            <h2 className="mt-2 max-w-[650px] text-4xl font-black leading-tight tracking-[-0.04em] sm:text-5xl">See what you could get back.</h2>
          </div>
          <button onClick={() => document.querySelector('#claim')?.scrollIntoView()} className="shrink-0 rounded-full bg-white px-7 py-4 font-bold text-[#202018] transition hover:-translate-y-0.5">Start free check <ArrowRight className="ml-2 inline" size={18} /></button>
        </div>
      </section>

      <footer className="bg-[#202018] px-5 pb-8 pt-14 text-white md:px-8">
        <div className="mx-auto max-w-[1180px]">
          <div className="grid gap-10 border-b border-[#414139] pb-12 sm:grid-cols-2 md:grid-cols-[1.5fr_1fr_1fr]">
            <div>
              <Logo light />
              <p className="mt-5 max-w-[360px] leading-7 text-[#aaa9a0]">Helping people recover money and make smarter financial decisions.</p>
            </div>
            <div>
              <p className="mb-4 text-sm font-bold text-[#dfe7c2]">Explore</p>
              <div className="flex flex-col gap-3 text-sm text-[#c4c4b9]">
                <a href="#how-it-works">How it works</a>
                <a href="#refund-types">Refund types</a>
                <a href="#stories">Stories</a>
              </div>
            </div>
            <div>
              <p className="mb-4 text-sm font-bold text-[#dfe7c2]">Company</p>
              <div className="flex flex-col gap-3 text-sm text-[#c4c4b9]">
                <a href="#">About</a>
                <a href="#">Privacy</a>
                <a href="#">Terms</a>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-3 pt-7 text-xs text-[#929287] sm:flex-row sm:justify-between">
            <p>© 2026 RefundHans. All rights reserved.</p>
            <p>Built for Vercel <ChevronDown className="inline" size={12} /></p>
          </div>
        </div>
      </footer>
    </main>
  )
}

export default App
