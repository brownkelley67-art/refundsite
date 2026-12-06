import { useState } from 'react'
import { ArrowRight, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'

const pageClass = 'mx-auto max-w-[1180px] px-5 py-14 md:px-8 md:py-20'
const eyebrowClass = 'mb-3 text-sm font-semibold text-brand'
const headingClass = 'max-w-[820px] font-display text-5xl leading-[1.02] tracking-[-0.04em] text-ink sm:text-6xl'
const leadClass = 'mt-5 max-w-[680px] text-lg leading-8 text-muted md:text-xl'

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
          eyebrow="About RefundHans"
          title="Clear information after an online scam."
          lead="RefundHans is a guidance website for people affected by online scams. It explains immediate steps and points visitors toward official reporting and payment-dispute channels."
        />
        <div className="mt-14 grid items-center gap-8 lg:grid-cols-[1.1fr_.9fr]">
          <div className="overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=85"
              alt="People reviewing documents around a table"
              className="aspect-[4/3] h-full w-full object-cover"
            />
          </div>
          <div className="border-l-2 border-brand pl-6 sm:pl-9">
            <p className="text-sm font-semibold text-brand">What this site does</p>
            <h2 className="mt-3 text-3xl leading-tight text-ink sm:text-4xl">It helps you make an informed next move.</h2>
            <p className="mt-5 leading-7 text-muted">The guidance covers evidence, account safety, and the channels that may handle a report or dispute. It does not submit claims, contact providers, or guarantee a recovery.</p>
          </div>
        </div>
        <div className="mt-12 grid gap-6 border-y border-line py-6 sm:grid-cols-3">
          {[
            ['Use official channels', 'Contact your bank, provider, or reporting authority directly.'],
            ['Keep a record', 'Save messages, receipts, dates, and reference numbers.'],
            ['Expect uncertainty', 'A provider decides whether a payment can be disputed or returned.'],
          ].map(([title, text]) => (
            <div key={title} className="border-t border-line pt-4">
              <h3 className="text-lg text-ink">{title}</h3>
              <p className="mt-2 leading-6 text-muted">{text}</p>
            </div>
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
      <section className="mx-auto grid max-w-[1180px] gap-8 px-5 pb-12 pt-14 md:px-8 md:pt-20 lg:grid-cols-[1.1fr_.9fr]">
        <div>
          <p className={eyebrowClass}>Services</p>
          <h1 className={headingClass}>Practical steps when money is at stake.</h1>
          <p className={leadClass}>Guidance for documenting an online scam, protecting your accounts, and contacting the organizations that handle reports or payment disputes.</p>
          <Link to="/contact" className="mt-7 inline-flex items-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-strong">
            Open the contact form <ArrowRight size={17} />
          </Link>
        </div>
        <figure className="min-w-0">
          <img
            src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1100&q=85"
            alt="A person reviewing paperwork at a desk"
            className="aspect-[4/3] w-full object-cover"
          />
          <figcaption className="mt-3 border-t border-line pt-3 text-sm text-muted">Keep records and use official channels.</figcaption>
        </figure>
      </section>

      <section id="scam-recovery" className="scroll-mt-28 border-y border-line bg-paper-deep px-5 py-14 md:px-8 md:py-20">
        <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className={eyebrowClass}>Scam recovery</p>
            <h2 className="text-4xl leading-tight text-ink sm:text-5xl">Targeted by a scam? Start with safe, informed steps.</h2>
          </div>
          <div>
            <p className="text-lg leading-8 text-muted">This site offers information to help you organize what happened and identify possible official reporting or dispute routes. Contact your bank or payment provider promptly through its official channel.</p>
            <div className="mt-7 border-l-2 border-brand bg-surface px-6 py-5">
              <p className="font-semibold text-ink">Recovery is never guaranteed.</p>
              <p className="mt-2 leading-7 text-muted">Be wary of anyone who promises to recover funds for an upfront payment, asks for a password or wallet recovery phrase, or contacts you unexpectedly claiming they can reverse a transfer.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="recovery-services" className="scroll-mt-28 mx-auto max-w-[1180px] px-5 py-14 md:px-8 md:py-20">
        <p className={eyebrowClass}>Recovery guidance</p>
        <h2 className="max-w-[760px] text-4xl text-ink sm:text-5xl">A clear record helps you explain what happened.</h2>
        <p className="mt-5 max-w-[700px] text-lg leading-8 text-muted">Use these steps to prepare before contacting a bank, platform, or reporting authority.</p>
        <ol className="mt-10 divide-y divide-line border-y border-line">
          {supportSteps.map(([number, title, text]) => (
            <li key={number} className="grid gap-3 py-5 sm:grid-cols-[64px_1fr] sm:gap-5 sm:py-6">
              <span className="font-display text-xl text-brand">{number}</span>
              <div>
                <h3 className="text-xl text-ink">{title}</h3>
                <p className="mt-2 max-w-[760px] leading-7 text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-5 border-l-2 border-brand pl-4 text-sm leading-6 text-muted">Do not share passwords, one-time codes, or wallet recovery phrases. This website does not access accounts or provide legal representation.</p>
      </section>

      <section id="why-choose-us" className="scroll-mt-28 border-y border-line bg-paper-deep px-5 py-14 md:px-8 md:py-20">
        <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className={eyebrowClass}>Why this approach</p>
            <h2 className="max-w-[460px] text-4xl text-ink sm:text-5xl">Clear limits are part of good guidance.</h2>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {[
              ['No recovery promise', 'Only a bank, provider, platform, or other responsible organization can decide whether funds are returned.'],
              ['No account access', 'The website does not connect to financial accounts or request credentials.'],
              ['Official channels', 'Guidance points to providers and public reporting channels, not private recovery agents.'],
            ].map(([title, text]) => (
              <div key={title} className="py-5">
                <h3 className="text-xl text-ink">{title}</h3>
                <p className="mt-2 leading-7 text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="get-help-now" className="scroll-mt-28 px-5 py-14 md:px-8 md:py-20">
        <div className="mx-auto flex max-w-[1180px] flex-col items-start justify-between gap-7 border-y border-line py-8 md:flex-row md:items-center">
          <div>
            <p className={eyebrowClass}>Get help now</p>
            <h2 className="mt-2 max-w-[650px] text-3xl leading-tight text-ink sm:text-4xl">Prepare the details before you contact a provider.</h2>
            <p className="mt-3 max-w-[600px] leading-7 text-muted">If money has just left your account, contact your bank or payment provider immediately through its official channel.</p>
          </div>
          <Link to="/contact" className="inline-flex shrink-0 items-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-strong">
            Open the contact page <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </>
  )
}

function HowItWorksPage() {
  const steps = [
    ['01', 'Contact your provider', 'Call your bank, card issuer, or payment provider through its official contact channel and ask what options apply.'],
    ['02', 'Keep a clear record', 'Save the messages, receipts, dates, amounts, and payment details related to the incident.'],
    ['03', 'Follow the official process', 'Keep the case reference and follow the provider’s instructions. A reversal or refund is not guaranteed.'],
  ]

  return (
    <>
      <section className={pageClass}>
        <PageIntro
          eyebrow="How it works"
          title="What to do after an online scam."
          lead="This guide helps you organize the facts and find the right official channel. It does not file a claim or contact a provider for you."
        />
        <ol className="mt-12 divide-y divide-line border-y border-line">
          {steps.map(([number, title, text]) => (
            <li key={number} className="grid gap-4 py-6 sm:grid-cols-[76px_1fr] sm:py-8">
              <span className="font-display text-xl text-brand">{number}</span>
              <div>
                <h2 className="text-2xl text-ink">{title}</h2>
                <p className="mt-3 max-w-[720px] leading-7 text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-5 max-w-[760px] border-l-2 border-brand pl-4 leading-7 text-muted">If money has just been sent, contact your bank or payment provider now. Do not pay a third party who promises a guaranteed recovery.</p>
      </section>
      <PageCta title="Have questions before getting started?" link="/faq" label="Read the FAQs" />
    </>
  )
}

const faqs = [
  ['What does RefundHans do?', 'RefundHans provides information to help people affected by online scams preserve evidence, secure accounts, and find official reporting or payment-dispute channels.'],
  ['Can RefundHans recover my money?', 'No. The site cannot reverse a payment, file a dispute on your behalf, or guarantee that funds will be returned. Your bank, payment provider, or platform decides what options are available.'],
  ['Does the contact form send my information?', 'No. The contact form is a front-end preview and does not send or save messages. Case tracking is not connected.'],
  ['Should I share passwords or verification codes?', 'No. Never send passwords, one-time codes, wallet recovery phrases, or full card numbers through a form or to someone who contacts you.'],
  ['What should I do if I just paid a scammer?', 'Contact your bank or payment provider immediately through its official number or website and ask about a recall or dispute.'],
  ['Can anyone guarantee a recovery?', 'No legitimate recovery outcome can be guaranteed. Be cautious of people asking for an upfront fee to retrieve lost funds.'],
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
        <div className="mt-12 divide-y divide-line border-y border-line">
          {faqs.map(([question, answer]) => (
            <details key={question} className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-lg font-semibold marker:content-none sm:text-xl">
                {question}
                <span className="shrink-0 text-xl text-brand transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-[760px] pt-4 leading-7 text-muted">{answer}</p>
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
        title="Prepare a message about your situation."
        lead="This page shows the information a support request could include. The form preview does not send or save submissions."
      />
      <div className="mt-12 grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
        <div id="case-support" className="scroll-mt-32 border-t-2 border-brand bg-paper-deep p-6 sm:p-8">
          <h2 className="text-2xl text-ink">Case status or a new claim?</h2>
          <p className="mt-3 leading-7 text-muted">Live case lookup is not connected. Never send passwords, one-time codes, wallet recovery phrases, or full card numbers.</p>
          <p className="mt-5 border-t border-line pt-4 text-sm leading-6 text-muted">For urgent payment issues, contact your bank or payment provider through its official channel.</p>
        </div>
        <div id="contact-form" className="scroll-mt-32 border-y border-line bg-surface p-6 sm:p-8">
          {messageReady ? (
            <div role="status" className="flex min-h-[300px] flex-col items-start justify-center">
              <p className="text-sm font-semibold text-brand">Preview only</p>
              <h2 className="mt-3 text-2xl text-ink">No message was sent or saved.</h2>
              <p className="mt-2 leading-7 text-muted">A support inbox is not connected to this form.</p>
            </div>
          ) : (
            <form onSubmit={(event) => { event.preventDefault(); setMessageReady(true) }} className="space-y-5">
              <div>
                <label htmlFor="contact-name" className="mb-2 block text-sm font-bold">Your name</label>
                <input id="contact-name" name="name" required autoComplete="name" className="h-12 w-full rounded-sm border border-line bg-surface px-4 outline-none focus:border-brand" />
              </div>
              <div>
                <label htmlFor="contact-email" className="mb-2 block text-sm font-bold">Email address</label>
                <input id="contact-email" type="email" name="email" required autoComplete="email" className="h-12 w-full rounded-sm border border-line bg-surface px-4 outline-none focus:border-brand" />
              </div>
              <div>
                <label htmlFor="contact-message" className="mb-2 block text-sm font-bold">How can we help?</label>
                <textarea id="contact-message" name="message" required rows="5" className="w-full resize-y rounded-sm border border-line bg-surface p-4 outline-none focus:border-brand" />
              </div>
              <button type="submit" className="flex items-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-strong">
                Preview message <ArrowRight size={17} />
              </button>
            </form>
          )}
        </div>
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
        <Mail size={17} /> Need an answer right away? Browse the <Link className="font-semibold text-brand underline underline-offset-4" to="/faq">frequently asked questions</Link>.
      </div>
    </section>
  )
}

function PageCta({ title, link = '/how-it-works', label = 'How it works' }) {
  return (
    <section className="px-5 pb-14 md:px-8 md:pb-20">
      <div className="mx-auto flex max-w-[1180px] flex-col items-start justify-between gap-7 border-y border-line py-7 md:flex-row md:items-center">
        <h2 className="max-w-[640px] text-3xl leading-tight text-ink sm:text-4xl">{title}</h2>
        <Link to={link} className="inline-flex shrink-0 items-center rounded-md bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-strong">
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
      <Link to="/" className="mt-8 inline-flex items-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white">
        Back to home <ArrowRight size={17} />
      </Link>
    </section>
  )
}
