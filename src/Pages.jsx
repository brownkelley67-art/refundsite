import { useState } from 'react'
import { ArrowRight, Check, Mail, MessageCircle, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'

const pageClass = 'mx-auto max-w-[1180px] px-5 py-16 md:px-8 md:py-24'
const eyebrowClass = 'mb-4 text-sm font-bold uppercase tracking-[0.16em] text-[#7d8068]'
const headingClass = 'max-w-[820px] text-5xl font-black leading-[1.02] tracking-[-0.05em] text-[#202018] sm:text-6xl'
const leadClass = 'mt-6 max-w-[680px] text-lg leading-8 text-[#68685f] md:text-xl'

function PageIntro({ eyebrow, title, lead }) {
  return (
    <div>
      <p className={eyebrowClass}>{eyebrow}</p>
      <h1 className={headingClass}>{title}</h1>
      <p className={leadClass}>{lead}</p>
    </div>
  )
}

function AboutPage() {
  return (
    <>
      <section className={pageClass}>
        <PageIntro
          eyebrow="A little about us"
          title="Money you’re owed should be easier to get back."
          lead="RefundHans helps people find overlooked refunds and understand what to do next, without adding more hassle to their day."
        />
        <div className="mt-14 grid items-center gap-8 lg:grid-cols-[1.1fr_.9fr]">
          <div className="overflow-hidden rounded-[32px]">
            <img
              src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=85"
              alt="A team working together around a table"
              className="aspect-[4/3] h-full w-full object-cover"
            />
          </div>
          <div className="rounded-[32px] bg-[#dfe8ca] p-8 sm:p-10">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#66704e]">Our mission</p>
            <h2 className="mt-4 text-3xl font-black leading-tight tracking-[-0.04em] sm:text-4xl">Make money recovery feel clear, fair, and human.</h2>
            <p className="mt-5 leading-7 text-[#626658]">We turn a confusing process into simple steps, explain what’s happening, and help people make informed decisions about their claims.</p>
          </div>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            ['Clarity first', 'Plain-language guidance at every step.'],
            ['Your call', 'You stay in control of what you choose to pursue.'],
            ['Privacy matters', 'We believe sensitive information deserves careful handling.'],
          ].map(([title, text]) => (
            <article key={title} className="rounded-[26px] border border-[#e1ded4] bg-white/70 p-6">
              <ShieldCheck className="mb-5 text-[#737b53]" size={22} />
              <h3 className="text-lg font-black">{title}</h3>
              <p className="mt-2 leading-6 text-[#77776e]">{text}</p>
            </article>
          ))}
        </div>
      </section>
      <PageCta title="Let’s make your next step a simple one." />
    </>
  )
}

function ServicesPage() {
  const supportSteps = [
    ['01', 'Organize what happened', 'Create a clear timeline and gather receipts, messages, transaction details, and other relevant records.'],
    ['02', 'Understand your options', 'Review the appropriate bank, payment provider, platform, or official reporting channel for your situation.'],
    ['03', 'Plan a safe next step', 'Use a practical checklist to follow up, keep records, and avoid sharing sensitive account credentials.'],
  ]

  return (
    <>
      <section className="mx-auto grid max-w-[1180px] gap-8 px-5 pb-12 pt-16 md:px-8 md:pt-24 lg:grid-cols-[1.1fr_.9fr]">
        <div>
          <p className={eyebrowClass}>Services</p>
          <h1 className="max-w-[740px] text-5xl font-black leading-[1.02] tracking-[-0.05em] text-[#202018] sm:text-6xl">Clear, careful support when money is at stake.</h1>
          <p className={leadClass}>Practical help to understand refund and scam-recovery options, organize information, and take safer next steps. No false promises. You stay in control.</p>
          <Link to="/contact" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#ff7043] px-6 py-3.5 font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#ef6035]">
            Get help now <ArrowRight size={17} />
          </Link>
        </div>
        <div className="relative min-h-[300px] overflow-hidden rounded-[32px] bg-[#dfe8ca] sm:min-h-[380px]">
          <img
            src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1100&q=85"
            alt="Reviewing paperwork and planning next steps"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#202018]/70 via-transparent to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 rounded-2xl border border-white/40 bg-white/90 p-5 backdrop-blur">
            <p className="flex items-center gap-2 text-sm font-bold text-[#454b34]"><ShieldCheck size={18} /> Practical guidance, with realistic expectations</p>
          </div>
        </div>
      </section>

      <section id="scam-recovery" className="scroll-mt-28 bg-[#f0dfd1] px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.16em] text-[#8b6048]">Scam recovery</p>
            <h2 className="text-4xl font-black leading-tight tracking-[-0.045em] sm:text-5xl">Targeted by a scam? Start with safe, informed steps.</h2>
          </div>
          <div>
            <p className="text-lg leading-8 text-[#5f5148]">We can help you organize what happened and understand where to report it or ask about a dispute. Contact your bank or payment provider promptly using the number on your card or their official website.</p>
            <div className="mt-7 rounded-[24px] border border-[#d9c2b2] bg-white/70 p-6">
              <p className="font-black text-[#492f22]">Important: recovery is never guaranteed.</p>
              <p className="mt-2 leading-7 text-[#6d5b50]">Be wary of anyone who promises to recover funds for an upfront payment, asks for your password or wallet recovery phrase, or contacts you unexpectedly claiming they can reverse a transfer. We cannot reverse payments or guarantee that funds will be returned.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="recovery-services" className="scroll-mt-28 mx-auto max-w-[1180px] px-5 py-16 md:px-8 md:py-24">
        <p className={eyebrowClass}>Recovery services</p>
        <h2 className="max-w-[760px] text-4xl font-black tracking-[-0.045em] sm:text-5xl">A useful plan, one step at a time.</h2>
        <p className="mt-5 max-w-[700px] text-lg leading-8 text-[#68685f]">Our guidance focuses on documentation and legitimate channels—not risky shortcuts or guaranteed outcomes.</p>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {supportSteps.map(([number, title, text], index) => (
            <article key={number} className="rounded-[28px] border border-[#e1ded4] bg-white/70 p-7">
              <span className={`grid h-12 w-12 place-items-center rounded-full text-sm font-black ${index === 0 ? 'bg-[#dfe9c4]' : index === 1 ? 'bg-[#f1cfb9]' : 'bg-[#bfd9df]'}`}>{number}</span>
              <h3 className="mt-6 text-xl font-black">{title}</h3>
              <p className="mt-3 leading-7 text-[#77776e]">{text}</p>
            </article>
          ))}
        </div>
        <div className="mt-6 flex items-start gap-3 rounded-[22px] bg-[#202018] p-5 text-sm leading-6 text-[#d2d2c8]">
          <ShieldCheck className="mt-0.5 shrink-0 text-[#dfe9c4]" size={19} />
          <p>We do not provide legal representation, access your accounts, or ask for passwords, one-time codes, or wallet recovery phrases.</p>
        </div>
      </section>

      <section id="why-choose-us" className="scroll-mt-28 bg-[#202018] px-5 py-16 text-white md:px-8 md:py-20">
        <div className="mx-auto max-w-[1180px]">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.16em] text-[#bfcaa1]">Why choose us</p>
          <h2 className="max-w-[700px] text-4xl font-black tracking-[-0.045em] sm:text-5xl">Help that puts your decisions first.</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              ['Straight answers', 'We set clear expectations and never promise a recovery or refund outcome.'],
              ['Safer by design', 'We encourage official contact channels and never need your password or verification codes.'],
              ['You stay in control', 'You decide which steps to take and what information to share.'],
            ].map(([title, text]) => (
              <article key={title} className="rounded-[26px] border border-[#45453c] bg-[#292920] p-6">
                <Check className="mb-5 text-[#dfe9c4]" size={22} />
                <h3 className="text-lg font-black">{title}</h3>
                <p className="mt-2 leading-6 text-[#c4c4b9]">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="get-help-now" className="scroll-mt-28 px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto flex max-w-[1180px] flex-col items-start justify-between gap-7 rounded-[32px] bg-[#dfe8ca] px-7 py-9 sm:px-10 md:flex-row md:items-center md:px-14 md:py-12">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#66704e]">Get help now</p>
            <h2 className="mt-2 max-w-[650px] text-3xl font-black leading-tight tracking-[-0.04em] sm:text-4xl">Tell us what happened. We’ll help you identify a safer next step.</h2>
            <p className="mt-3 max-w-[600px] leading-7 text-[#626658]">If money has just left your account, contact your bank or payment provider immediately through its official channel.</p>
          </div>
          <Link to="/contact" className="shrink-0 rounded-full bg-[#202018] px-6 py-3.5 font-bold text-white transition hover:-translate-y-0.5">
            Contact us <ArrowRight className="ml-2 inline" size={17} />
          </Link>
        </div>
      </section>
    </>
  )
}

function HowItWorksPage() {
  const steps = [
    ['01', 'Tell us what happened', 'Choose the kind of refund you’re looking for and share a few details. We’ll explain what information is relevant before you continue.'],
    ['02', 'Review your options', 'We help identify possible next steps and make the process easier to understand. You decide what to pursue.'],
    ['03', 'Follow the claim', 'Keep track of what you’ve done and what comes next. We’ll keep the experience clear from start to finish.'],
  ]

  return (
    <>
      <section className={pageClass}>
        <PageIntro
          eyebrow="How it works"
          title="A clearer path from “I’m owed” to “I got it back.”"
          lead="No confusing maze of steps. Start with what happened, understand your options, and move forward at your own pace."
        />
        <div className="mt-14 grid gap-4">
          {steps.map(([number, title, text], index) => (
            <article key={number} className="grid gap-5 rounded-[30px] border border-[#e1ded4] bg-white/70 p-6 sm:grid-cols-[76px_1fr] sm:p-9">
              <span className={`grid h-14 w-14 place-items-center rounded-full text-sm font-black ${index === 0 ? 'bg-[#dfe9c4]' : index === 1 ? 'bg-[#f1cfb9]' : 'bg-[#bfd9df]'}`}>{number}</span>
              <div>
                <h2 className="text-2xl font-black tracking-tight">{title}</h2>
                <p className="mt-3 max-w-[720px] leading-7 text-[#77776e]">{text}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-8 flex items-start gap-3 rounded-[24px] bg-[#202018] p-6 text-white">
          <ShieldCheck className="mt-1 shrink-0 text-[#dfe9c4]" size={21} />
          <p className="leading-7 text-[#d2d2c8]">You’re in control. Review details carefully and only continue when you’re comfortable.</p>
        </div>
      </section>
      <PageCta title="Have questions before getting started?" link="/faq" label="Read the FAQs" />
    </>
  )
}

const faqs = [
  ['What is RefundHans?', 'RefundHans is a service concept designed to help people understand potential refund opportunities and the steps involved in pursuing them.'],
  ['Does it cost anything to check?', 'There is no upfront fee shown on this site. Any service fees, eligibility requirements, or terms should be clearly explained before you submit a claim.'],
  ['What kinds of refunds can I look into?', 'Common categories include travel and event bookings, shopping orders, home and utility bills, and subscriptions. Eligibility depends on the provider and your specific situation.'],
  ['Do I need to share my account password?', 'Never share a password unless you are using a verified, secure authorization flow and understand exactly what access is requested. This site currently does not connect to financial accounts.'],
  ['How long does a refund take?', 'Timing depends on the company processing the refund and the details of the claim. We recommend checking the provider’s stated timelines.'],
  ['Is my refund guaranteed?', 'No. A refund is never guaranteed; the final decision is made by the company or organization handling the claim.'],
]

function FaqPage() {
  return (
    <>
      <section className={pageClass}>
        <PageIntro
          eyebrow="Frequently asked questions"
          title="Good questions. Straight answers."
          lead="A few helpful details about looking for refunds, protecting your information, and what to expect."
        />
        <div className="mt-12 divide-y divide-[#e1ded4] border-y border-[#e1ded4]">
          {faqs.map(([question, answer]) => (
            <details key={question} className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-lg font-black marker:content-none sm:text-xl">
                {question}
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white transition group-open:rotate-45"><span className="text-2xl font-normal leading-none">+</span></span>
              </summary>
              <p className="max-w-[760px] pt-4 leading-7 text-[#73736a]">{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <PageCta title="Still have a question?" link="/contact" label="Get in touch" />
    </>
  )
}

function ContactPage() {
  const [messageReady, setMessageReady] = useState(false)

  return (
    <section className={pageClass}>
      <PageIntro
        eyebrow="Contact"
        title="We’re here to help you find your next step."
        lead="Tell us what you need help with. We’ll make sure the right details are ready for our support team."
      />
      <div className="mt-12 grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
        <div id="case-support" className="scroll-mt-32 rounded-[30px] bg-[#202018] p-7 text-white sm:p-9">
          <MessageCircle className="mb-7 text-[#dfe9c4]" size={28} />
          <h2 className="text-2xl font-black">Case status or a new claim?</h2>
          <p className="mt-3 leading-7 text-[#c4c4b9]">Use the form to describe your request. Live case lookup is not connected yet, so include your case reference if you’re asking for an update. Never send passwords, one-time codes, wallet recovery phrases, or full card numbers.</p>
          <div className="mt-7 flex items-center gap-3 rounded-2xl border border-[#4c4c43] p-4 text-sm text-[#dfe9c4]">
            <ShieldCheck size={19} /> We’ll never ask you to send a password.
          </div>
        </div>
        <div id="contact-form" className="scroll-mt-32 rounded-[30px] border border-[#e1ded4] bg-white/70 p-7 sm:p-9">
          {messageReady ? (
            <div role="status" className="flex min-h-[300px] flex-col items-start justify-center">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-[#dfe9c4] text-[#3d4725]"><Check size={22} /></span>
              <h2 className="mt-5 text-2xl font-black">Thanks for reaching out.</h2>
              <p className="mt-2 leading-7 text-[#77776e]">This contact form is ready for messages, but message delivery needs to be connected to a support inbox before launch.</p>
            </div>
          ) : (
            <form onSubmit={(event) => { event.preventDefault(); setMessageReady(true) }} className="space-y-5">
              <div>
                <label htmlFor="contact-name" className="mb-2 block text-sm font-bold">Your name</label>
                <input id="contact-name" name="name" required autoComplete="name" className="h-12 w-full rounded-2xl border border-[#d5d2c7] bg-white px-4 outline-none focus:border-[#777c51] focus:ring-4 focus:ring-[#e6ebd4]" />
              </div>
              <div>
                <label htmlFor="contact-email" className="mb-2 block text-sm font-bold">Email address</label>
                <input id="contact-email" type="email" name="email" required autoComplete="email" className="h-12 w-full rounded-2xl border border-[#d5d2c7] bg-white px-4 outline-none focus:border-[#777c51] focus:ring-4 focus:ring-[#e6ebd4]" />
              </div>
              <div>
                <label htmlFor="contact-message" className="mb-2 block text-sm font-bold">How can we help?</label>
                <textarea id="contact-message" name="message" required rows="5" className="w-full resize-y rounded-2xl border border-[#d5d2c7] bg-white p-4 outline-none focus:border-[#777c51] focus:ring-4 focus:ring-[#e6ebd4]" />
              </div>
              <button type="submit" className="flex items-center gap-2 rounded-full bg-[#ff7043] px-6 py-3.5 font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#ef6035]">
                Prepare message <ArrowRight size={17} />
              </button>
            </form>
          )}
        </div>
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[#77776e]">
        <Mail size={17} /> Need an answer right away? Browse the <Link className="font-bold text-[#454b34] underline underline-offset-4" to="/faq">frequently asked questions</Link>.
      </div>
    </section>
  )
}

function PageCta({ title, link = '/how-it-works', label = 'How it works' }) {
  return (
    <section className="px-5 pb-16 md:px-8 md:pb-20">
      <div className="mx-auto flex max-w-[1180px] flex-col items-start justify-between gap-7 rounded-[32px] bg-[#ff7043] px-7 py-9 text-white sm:px-10 md:flex-row md:items-center md:px-14 md:py-11">
        <h2 className="max-w-[640px] text-3xl font-black leading-tight tracking-[-0.04em] sm:text-4xl">{title}</h2>
        <Link to={link} className="shrink-0 rounded-full bg-white px-6 py-3.5 font-bold text-[#202018] transition hover:-translate-y-0.5">
          {label} <ArrowRight className="ml-2 inline" size={17} />
        </Link>
      </div>
    </section>
  )
}

export default function SitePage({ path }) {
  if (path === '/services') return <ServicesPage />
  if (path === '/about') return <AboutPage />
  if (path === '/how-it-works') return <HowItWorksPage />
  if (path === '/faq') return <FaqPage />
  if (path === '/contact') return <ContactPage />

  return (
    <section className={pageClass}>
      <PageIntro eyebrow="Page not found" title="This page took a wrong turn." lead="The page you’re looking for doesn’t exist, but there’s plenty to explore." />
      <Link to="/" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#202018] px-6 py-3.5 font-bold text-white">
        Back to home <ArrowRight size={17} />
      </Link>
    </section>
  )
}
