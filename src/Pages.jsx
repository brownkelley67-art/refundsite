import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Bitcoin, BookOpen, Building2, CheckCircle2, CircleDollarSign, Clock, Contact, CreditCard, FileText, Flag, Globe2, Hourglass, Info, Landmark, Mail, Menu, Plus, RefreshCw, Send, ShieldCheck, SlidersHorizontal, UploadCloud, User, UserRound, Wallet, X, Zap } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import LoadingIndicator, { FullScreenLoader } from './LoadingIndicator.jsx'
import ReviewCard from './ReviewCard.jsx'
import { clientReviews, reviewFilters } from './reviews.js'

const pageClass = 'mx-auto max-w-[1180px] px-5 py-14 md:px-8 md:py-20'
const eyebrowClass = 'mb-3 text-sm font-semibold text-brand'
const headingClass = 'max-w-[820px] font-display text-5xl leading-[1.02] tracking-[-0.04em] text-ink sm:text-6xl'
const leadClass = 'mt-5 max-w-[680px] text-lg leading-8 text-muted md:text-xl'
const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')
const apiPath = (path) => `${apiBaseUrl}/api/${path}`
const currentTaxYear = new Date().getFullYear()
const availableTaxYears = Array.from({ length: 10 }, (_, index) => String(currentTaxYear - index))
const latestKycBirthDate = new Date()
latestKycBirthDate.setUTCDate(latestKycBirthDate.getUTCDate() - 1)
const latestAllowedKycBirthDate = latestKycBirthDate.toISOString().slice(0, 10)
const kycImageMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp']
const maxKycImageSize = 10 * 1024 * 1024
const maxKycTotalImageSize = 40 * 1024 * 1024
const kycFieldLabels = {
  fullName: 'Full name',
  email: 'Email',
  phone: 'Phone',
  title: 'Title',
  gender: 'Gender',
  dateOfBirth: 'Date of birth',
  addressLine: 'Address line',
  city: 'City',
  state: 'State / province / region',
  nationality: 'Nationality',
  postalCode: 'ZIP / postal code',
  nextOfKinLegalName: 'Beneficiary legal name',
  nextOfKinAddress: 'Next of kin address',
  nextOfKinRelationship: 'Relationship',
  nextOfKinAge: 'Age',
  frontImage: 'Upload front side',
  backImage: 'Upload back side',
  selfieImage: 'Selfie holding your document',
  passportPhotoImage: 'Passport photograph',
  governmentId: 'Government ID number',
  accountType: 'Account type',
  employmentType: 'Type of employment',
  annualIncomeRange: 'Annual income range',
  consent: 'Consent',
}

function encodeBase64(bytes) {
  return window.btoa(String.fromCharCode(...bytes))
}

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
          eyebrow="About ChargeBack"
          title="Clear information after an online scam."
          lead="ChargeBack is a guidance website for people affected by online scams. It explains immediate steps and points visitors toward official reporting and payment-dispute channels."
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
  ['What does ChargeBack do?', 'ChargeBack provides information to help people affected by online scams preserve evidence, secure accounts, and find official reporting or payment-dispute channels.'],
  ['Can ChargeBack recover my money?', 'No. The site cannot reverse a payment, file a dispute on your behalf, or guarantee that funds will be returned. Your bank, payment provider, or platform decides what options are available.'],
  ['Does the contact form send my information?', 'Yes. Your name, email address, and message are saved in the support database for review. Do not include passwords, one-time codes, full card numbers, or wallet recovery phrases. Sign in to your dashboard to submit and track a case record.'],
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

function ReviewsPage() {
  const [reviewFilter, setReviewFilter] = useState('All')
  const visibleReviews = reviewFilter === 'All'
    ? clientReviews
    : clientReviews.filter((review) => review.category === reviewFilter)

  return (
    <>
      <section className={pageClass}>
        <PageIntro
          eyebrow="Client reviews"
          title="Experiences shared by people we’ve supported."
          lead="Read selected client review excerpts. Every situation is different, and individual outcomes do not guarantee a similar result."
        />
        <div className="mt-10 flex flex-col gap-5 border-y border-line py-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="inline-flex rounded-sm bg-brand-soft px-3 py-1 text-sm font-semibold text-brand">52+ verified client reviews</p>
            <p className="mt-3 text-sm text-muted">Selected excerpts from 52 reviews</p>
          </div>
          <div role="img" aria-label="4.9 out of 5 average rating from 52 reviews">
            <span className="text-brand" aria-hidden="true">★★★★★</span>
            <span className="ml-2 font-semibold text-ink">4.9/5</span>
            <span className="ml-2 text-sm text-muted">average rating</span>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-2" aria-label="Filter client reviews">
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
        <p className="mt-5 text-sm text-muted">Showing {visibleReviews.length} selected stories from 52 reviews.</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleReviews.map((review) => (
            <ReviewCard key={review.name} review={review} />
          ))}
        </div>
        <p className="mt-8 border-l-2 border-brand pl-4 text-sm leading-6 text-muted">Review excerpts are shortened for display. Past outcomes are individual experiences and do not guarantee a similar result. Document uploads are not available on this site.</p>
      </section>
      <PageCta title="Need practical guidance for your next step?" link="/how-it-works" label="Read how it works" />
    </>
  )
}

function ContactPage() {
  const [messageReady, setMessageReady] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)
    setSubmitError('')

    const formData = new FormData(event.currentTarget)
    try {
      const response = await fetch(apiPath('contact'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.get('name'),
          email: formData.get('email'),
          message: formData.get('message'),
        }),
      })
      const result = await response.json()

      if (!response.ok) {
        setSubmitError(result.error || 'We could not send your message. Please try again later.')
        return
      }

      setMessageReady(true)
    } catch {
      setSubmitError('We could not reach the contact service. Please try again later.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className={pageClass}>
      <PageIntro
        eyebrow="Contact"
        title="Prepare a message about your situation."
        lead="Submit a message for the support team to review. Your name, email address, and message are saved in the support database. Do not include passwords, verification codes, full card numbers, or wallet recovery phrases."
      />
      <div className="mt-12 grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
        <div id="case-support" className="scroll-mt-32 border-t-2 border-brand bg-paper-deep p-6 sm:p-8">
          <h2 className="text-2xl text-ink">Need to track a case?</h2>
          <p className="mt-3 leading-7 text-muted">Sign in to submit a case record and see its latest status in your dashboard. This does not submit a claim to your bank or guarantee a recovery.</p>
          <Link to="/dashboard" className="mt-5 inline-flex items-center gap-2 font-semibold text-brand underline underline-offset-4">
            Go to your dashboard <ArrowRight size={17} />
          </Link>
          <p className="mt-5 border-t border-line pt-4 text-sm leading-6 text-muted">Never send passwords, one-time codes, wallet recovery phrases, or full card numbers. For urgent payment issues, contact your bank or payment provider through its official channel.</p>
        </div>
        <div id="contact-form" className="scroll-mt-32 border-y border-line bg-surface p-6 sm:p-8">
          {messageReady ? (
            <div role="status" className="flex min-h-[300px] flex-col items-start justify-center">
              <p className="text-sm font-semibold text-brand">Message sent</p>
              <h2 className="mt-3 text-2xl text-ink">Your message was saved for review.</h2>
              <p className="mt-2 leading-7 text-muted">For urgent payment issues, contact your bank or payment provider through its official channel.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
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
              {submitError && <p role="alert" className="text-sm font-semibold text-brand">{submitError}</p>}
              <button type="submit" disabled={isSubmitting} className="flex items-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-60">
                {isSubmitting ? <LoadingIndicator label="Sending…" /> : <>Send message <ArrowRight size={17} /></>}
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

function AccountPage({ mode }) {
  const navigate = useNavigate()
  const isRegister = mode === 'register'
  const [activeStep, setActiveStep] = useState(0)
  const [accountActionComplete, setAccountActionComplete] = useState(false)
  const [passwordMismatch, setPasswordMismatch] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [completionMessage, setCompletionMessage] = useState('')
  const [registration, setRegistration] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    username: '',
    password: '',
    passwordConfirm: '',
  })
  const registrationSteps = [
    { label: 'Personal', icon: User },
    { label: 'Contact', icon: Mail },
    { label: 'Account', icon: UserRound },
    { label: 'Security', icon: ShieldCheck },
  ]

  useEffect(() => {
    let active = true

    fetch(apiPath('auth/me'))
      .then(async (response) => {
        if (response.status === 401) return
        const result = await response.json()
        if (!response.ok) {
          if (active) setSubmitError(result.error || 'We could not verify your account.')
          return
        }
        if (active) navigate('/dashboard', { replace: true })
      })
      .catch(() => {
        if (active) setSubmitError('We could not reach the account service.')
      })

    return () => {
      active = false
    }
  }, [navigate])

  const handleRegistrationChange = (event) => {
    setRegistration((current) => ({ ...current, [event.target.name]: event.target.value }))
    setSubmitError('')
    if (event.target.name === 'password' || event.target.name === 'passwordConfirm') {
      setPasswordMismatch(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitError('')

    if (isRegister && activeStep < registrationSteps.length - 1) {
      setActiveStep((current) => current + 1)
      return
    }

    if (isRegister && registration.password !== registration.passwordConfirm) {
      setPasswordMismatch(true)
      return
    }

    const formData = new FormData(event.currentTarget)
    const payload = isRegister
      ? {
          firstName: registration.firstName,
          lastName: registration.lastName,
          email: registration.email,
          phone: registration.phone,
          username: registration.username,
          password: registration.password,
        }
      : {
          email: formData.get('email'),
          password: formData.get('password'),
        }

    setIsSubmitting(true)
    try {
      const response = await fetch(apiPath(`auth/${isRegister ? 'register' : 'login'}`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await response.json()

      if (!response.ok) {
        setSubmitError(result.error || 'We could not complete your request. Please try again.')
        return
      }

      if (result.user) {
        navigate('/dashboard', { replace: true })
        return
      }

      setCompletionMessage(result.message)
      setAccountActionComplete(true)
      if (isRegister) {
        setRegistration({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          username: '',
          password: '',
          passwordConfirm: '',
        })
        setActiveStep(0)
      }
    } catch {
      setSubmitError('We could not reach the account service. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className={pageClass}>
      <PageIntro
        eyebrow={isRegister ? 'Create an account' : 'Account sign-in'}
        title={isRegister ? 'Register for a ChargeBack account.' : 'Sign in to your account.'}
        lead={isRegister
          ? 'Create an account to submit and track case records. This does not file a claim with your bank or payment provider.'
          : 'Sign in securely to your ChargeBack account.'}
      />
      <div className="mt-10 grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
        <aside className="relative flex min-h-[360px] items-center justify-center overflow-hidden border-l-2 border-brand bg-paper-deep p-6 sm:min-h-[460px] sm:p-8" aria-label="ChargeBack sign-in illustration">
          <div aria-hidden="true" className="absolute -right-16 -top-20 h-56 w-56 rounded-full border border-brand/10" />
          <div aria-hidden="true" className="absolute -bottom-28 -left-20 h-64 w-64 rounded-full border border-brand/10" />
          <div aria-hidden="true" className="relative w-full max-w-[390px]">
            <svg viewBox="0 0 420 340" role="img" aria-label="A person using a computer to sign in">
              <ellipse cx="210" cy="315" rx="157" ry="15" fill="#d9c8b5" />
              <circle cx="210" cy="164" r="120" fill="#eadccd" />
              <circle cx="332" cy="85" r="14" fill="#d49a73" opacity=".65" />
              <circle cx="82" cy="118" r="8" fill="#91472f" opacity=".45" />

              <path d="M76 205v-62c0-15 12-27 27-27h14v18h-14v55h53v20H95c-11 0-19-2-19-4Z" fill="#b87953" />
              <path d="M104 293h52l15 18h-82l15-18Zm58 0h24l21 18h-46l1-18Z" fill="#68412f" />
              <path d="M100 288h66l-10 10h-56v-10Zm61 0h28l11 10h-38l-1-10Z" fill="#493327" />

              <path d="M116 141c-15 4-25 17-28 37l-9 68h105l-5-70c-2-20-15-34-33-37Z" fill="#91472f" />
              <path d="M112 155c14 8 25 14 42 17l-13 22-35-20Z" fill="#7b3928" />
              <path d="M150 158c17 3 26 17 38 32l18 13-9 12-29-16-26-23Z" fill="#91472f" />
              <path d="M187 202c11 1 19 5 26 12l-6 10c-12-5-21-9-29-15Z" fill="#d39a72" />

              <path d="M114 87c0-20 13-34 31-34 20 0 33 14 33 35v14h-64Z" fill="#493327" />
              <circle cx="145" cy="91" r="27" fill="#d39a72" />
              <path d="M119 84c4-20 16-31 34-31 14 0 25 8 29 22-11 2-17-1-24-9-7 11-21 17-39 18Z" fill="#493327" />
              <path d="M140 98h2m17 0h2" stroke="#493327" strokeWidth="3" strokeLinecap="round" />
              <path d="M148 108c4 3 8 3 12 0" fill="none" stroke="#91472f" strokeWidth="2" strokeLinecap="round" />
              <path d="M137 116v16c7 6 16 6 23 0v-17" fill="#d39a72" />

              <path d="M193 126h129a8 8 0 0 1 8 8v88H185v-88a8 8 0 0 1 8-8Z" fill="#493327" />
              <rect x="194" y="136" width="127" height="75" rx="3" fill="#fffdf9" />
              <image href="/logo-mark.png" x="240" y="139" width="35" height="31" preserveAspectRatio="xMidYMid meet" />
              <rect x="215" y="176" width="85" height="5" rx="2.5" fill="#d9c8b5" />
              <rect x="215" y="187" width="85" height="13" rx="3" fill="#f3ece3" stroke="#d9c8b5" />
              <path d="M185 222h145l20 12H168l17-12Z" fill="#68412f" />
              <path d="M219 224h78l-8 6h-62l-8-6Z" fill="#d9c8b5" />

              <path d="M53 244h311" stroke="#91472f" strokeWidth="5" strokeLinecap="round" />
              <path d="M83 250h248l-13 42H99l-16-42Z" fill="#c18a64" opacity=".18" />
            </svg>
            <p className="mt-2 text-center font-display text-xl font-semibold text-ink">ChargeBack</p>
            <p className="mt-1 text-center text-sm text-muted">Account access, made simple.</p>
          </div>
          <span aria-hidden="true" className="absolute right-8 top-8 grid h-12 w-12 place-items-center rounded-full border border-line bg-white text-brand shadow-sm sm:right-12 sm:top-12">
            <ShieldCheck size={23} />
          </span>
        </aside>
        <div className="border-y border-line bg-surface p-6 sm:p-8">
          {accountActionComplete ? (
            <div role="status" className="flex min-h-[280px] flex-col items-start justify-center">
              <p className="text-sm font-semibold text-brand">{isRegister ? 'Registration' : 'Account'}</p>
              <h2 className="mt-3 text-2xl text-ink">{isRegister ? 'Account created' : 'Account update'}</h2>
              <p className="mt-2 leading-7 text-muted">{completionMessage}</p>
              <button type="button" onClick={() => setAccountActionComplete(false)} className="mt-5 font-semibold text-brand underline underline-offset-4">
                Continue to {isRegister ? 'registration' : 'sign in'}
              </button>
            </div>
          ) : (
            <>
              {isRegister && (
                <div className="mb-8">
                  <div className="mb-4 flex items-center justify-between gap-4">
                    <h2 className="text-xl font-semibold text-ink">Create Account</h2>
                    <span className="text-sm text-muted">Step {activeStep + 1} of {registrationSteps.length}</span>
                  </div>
                  <div
                    className="h-2 overflow-hidden rounded-full bg-paper-deep"
                    role="progressbar"
                    aria-label="Registration progress"
                    aria-valuemin={1}
                    aria-valuemax={registrationSteps.length}
                    aria-valuenow={activeStep + 1}
                  >
                    <div className="h-full bg-brand transition-[width]" style={{ width: `${((activeStep + 1) / registrationSteps.length) * 100}%` }} />
                  </div>
                  <ol className="mt-4 grid grid-cols-4 gap-2">
                    {registrationSteps.map(({ label, icon: StepIcon }, index) => (
                      <li key={label}>
                        <button
                          type="button"
                          onClick={() => index < activeStep && setActiveStep(index)}
                          disabled={index > activeStep}
                          aria-current={index === activeStep ? 'step' : undefined}
                          className="flex w-full flex-col items-center gap-2 text-center disabled:cursor-not-allowed"
                        >
                          <span className={`grid h-8 w-8 place-items-center rounded-full ${index === activeStep ? 'bg-brand text-white' : index < activeStep ? 'bg-brand-soft text-brand' : 'bg-paper-deep text-muted'}`}>
                            <StepIcon size={16} aria-hidden="true" />
                          </span>
                          <span className={`text-xs sm:text-sm ${index === activeStep ? 'font-semibold text-brand' : 'text-muted'}`}>{label}</span>
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              <form autoComplete="on" onSubmit={handleSubmit} className="space-y-5">
                {isRegister ? (
                  <>
                    {activeStep === 0 && (
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="account-first-name" className="mb-2 block text-sm font-bold">First name</label>
                          <input id="account-first-name" type="text" name="firstName" value={registration.firstName} onChange={handleRegistrationChange} required maxLength={100} autoComplete="given-name" className="h-12 w-full rounded-sm border border-line bg-surface px-4 outline-none focus:border-brand" />
                        </div>
                        <div>
                          <label htmlFor="account-last-name" className="mb-2 block text-sm font-bold">Last name</label>
                          <input id="account-last-name" type="text" name="lastName" value={registration.lastName} onChange={handleRegistrationChange} required maxLength={100} autoComplete="family-name" className="h-12 w-full rounded-sm border border-line bg-surface px-4 outline-none focus:border-brand" />
                        </div>
                      </div>
                    )}
                    {activeStep === 1 && (
                      <>
                        <div>
                          <label htmlFor="account-email" className="mb-2 block text-sm font-bold">Email address</label>
                          <input id="account-email" type="email" name="email" value={registration.email} onChange={handleRegistrationChange} required maxLength={254} autoComplete="email" className="h-12 w-full rounded-sm border border-line bg-surface px-4 outline-none focus:border-brand" />
                        </div>
                        <div>
                          <label htmlFor="account-phone" className="mb-2 block text-sm font-bold">Phone number <span className="font-normal text-muted">(optional)</span></label>
                          <input id="account-phone" type="tel" name="phone" value={registration.phone} onChange={handleRegistrationChange} maxLength={30} autoComplete="tel" className="h-12 w-full rounded-sm border border-line bg-surface px-4 outline-none focus:border-brand" />
                        </div>
                      </>
                    )}
                    {activeStep === 2 && (
                      <div>
                        <label htmlFor="account-username" className="mb-2 block text-sm font-bold">Choose a username</label>
                        <input id="account-username" type="text" name="username" value={registration.username} onChange={handleRegistrationChange} required minLength={3} maxLength={30} pattern="[A-Za-z0-9_]{3,30}" autoComplete="username" className="h-12 w-full rounded-sm border border-line bg-surface px-4 outline-none focus:border-brand" />
                      </div>
                    )}
                    {activeStep === 3 && (
                      <>
                        <div>
                          <label htmlFor="account-password" className="mb-2 block text-sm font-bold">Create password</label>
                          <input id="account-password" type="password" name="password" value={registration.password} onChange={handleRegistrationChange} required minLength={8} maxLength={128} autoComplete="new-password" className="h-12 w-full rounded-sm border border-line bg-surface px-4 outline-none focus:border-brand" />
                        </div>
                        <div>
                          <label htmlFor="account-password-confirm" className="mb-2 block text-sm font-bold">Confirm password</label>
                          <input id="account-password-confirm" type="password" name="passwordConfirm" value={registration.passwordConfirm} onChange={handleRegistrationChange} required minLength={8} maxLength={128} autoComplete="new-password" className="h-12 w-full rounded-sm border border-line bg-surface px-4 outline-none focus:border-brand" />
                        </div>
                        {passwordMismatch && <p role="alert" className="text-sm font-semibold text-brand">The passwords do not match.</p>}
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <div>
                      <label htmlFor="account-email" className="mb-2 block text-sm font-bold">Email address</label>
                      <input id="account-email" type="email" name="email" required maxLength={254} autoComplete="email" className="h-12 w-full rounded-sm border border-line bg-surface px-4 outline-none focus:border-brand" />
                    </div>
                    <div>
                      <label htmlFor="account-password" className="mb-2 block text-sm font-bold">Password</label>
                      <input id="account-password" type="password" name="password" required maxLength={128} autoComplete="current-password" className="h-12 w-full rounded-sm border border-line bg-surface px-4 outline-none focus:border-brand" />
                    </div>
                  </>
                )}
                <div className="flex flex-wrap gap-3">
                  {isRegister && activeStep > 0 && (
                    <button type="button" onClick={() => setActiveStep((current) => current - 1)} className="rounded-md border border-line px-5 py-3 font-semibold text-ink transition-colors hover:border-brand">
                      Back
                    </button>
                  )}
                  {submitError && <p role="alert" className="w-full text-sm font-semibold text-brand">{submitError}</p>}
                  <button type="submit" disabled={isSubmitting} className="flex items-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-60">
                    {isSubmitting ? (
                      <LoadingIndicator label={isRegister ? 'Creating account…' : 'Signing in…'} />
                    ) : (
                      <>
                        {isRegister
                          ? activeStep === registrationSteps.length - 1 ? 'Create account' : 'Continue'
                          : 'Sign in'}
                        <ArrowRight size={17} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </>
          )}
          <p className="mt-6 border-t border-line pt-5 text-sm text-muted">
            {isRegister ? 'Already have an account?' : 'New to ChargeBack?'}{' '}
            <Link className="font-semibold text-brand underline underline-offset-4" to={isRegister ? '/login' : '/register'}>
              {isRegister ? 'Log in' : 'Register'}
            </Link>
          </p>
        </div>
      </div>
    </section>
  )
}

const caseCategoryLabels = {
  crypto_scam: 'Cryptocurrency scam',
  investment_fraud: 'Investment fraud',
  payment_fraud: 'Payment fraud',
  identity_theft: 'Identity theft',
  other: 'Other',
}

const caseStatusLabels = {
  submitted: 'Submitted',
  in_review: 'In review',
  action_required: 'Action needed',
  resolved: 'Resolved',
}

const caseStatusClasses = {
  submitted: 'bg-paper-deep text-ink',
  in_review: 'bg-brand-soft text-brand',
  action_required: 'bg-amber-100 text-amber-900',
  resolved: 'bg-emerald-100 text-emerald-900',
}

function formatCaseDate(value) {
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value)
  const date = new Date(dateOnly ? `${value}T12:00:00` : value)
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date)
}

const accountRequestTypes = {
  local_transfer: 'Local transfer',
  international_transfer: 'International transfer',
  deposit: 'Deposit',
  crypto_withdrawal: 'Cryptocurrency withdrawal',
  currency_swap: 'Currency swap',
  card_support: 'Simulated card application',
  loan_inquiry: 'Loan inquiry',
  tax_refund_inquiry: 'Tax refund',
  grant_inquiry: 'Grants',
}

const requestPageConfigs = {
  '/dashboard/cards': {
    type: 'card_support',
    section: 'Cards',
    title: 'Virtual Cards',
    description: 'Apply for a display-only simulated card; staff review applications and may issue one.',
  },
  '/dashboard/transactions/local-transfer': {
    type: 'local_transfer',
    section: 'Transactions',
    title: 'Local transfer request',
    description: 'Create a record for a local transfer inquiry. This form does not initiate or track a real bank transfer.',
  },
  '/dashboard/transactions/international': {
    type: 'international_transfer',
    section: 'Transactions',
    title: 'International transfer request',
    description: 'Create a record for an international transfer inquiry. This form does not initiate or track a real transfer.',
  },
  '/dashboard/transactions/crypto-withdrawal': {
    type: 'crypto_withdrawal',
    section: 'Transactions',
    title: 'Cryptocurrency withdrawal',
    description: 'Submit a demo withdrawal inquiry. No cryptocurrency is sent or withdrawn.',
  },
  '/dashboard/transactions/deposit': {
    type: 'deposit',
    section: 'Transactions',
    title: 'Deposit inquiry',
    description: 'Record a deposit-related inquiry for staff follow-up. No funds are deposited through this site.',
  },
  '/dashboard/transactions/currency-swap': {
    type: 'currency_swap',
    section: 'Transactions',
    title: 'Currency swap inquiry',
    description: 'Record a currency exchange inquiry. This site does not exchange or convert funds.',
  },
  '/dashboard/services/loans': {
    type: 'loan_inquiry',
    section: 'Services',
    title: 'Loan Services',
    description: 'Browse loan inquiry categories. No lender is connected and this site does not offer or approve loans.',
  },
  '/dashboard/services/tax-refund': {
    type: 'tax_refund_inquiry',
    section: 'Services',
    title: 'Tax refund information',
    description: 'Get general guidance and use official tax-authority tools. This site does not file returns or issue refunds.',
  },
  '/dashboard/services/grants': {
    type: 'grant_inquiry',
    section: 'Services',
    title: 'Grant Information',
    description: 'Choose an inquiry category and contact staff. This site does not award or approve grants.',
  },
}

const transactionRequestTypes = new Set([
  'local_transfer',
  'international_transfer',
  'crypto_withdrawal',
  'deposit',
  'currency_swap',
])

const kycTitleOptions = [
  ['mr', 'Mr'],
  ['mrs', 'Mrs'],
  ['ms', 'Ms'],
  ['miss', 'Miss'],
  ['mx', 'Mx'],
  ['dr', 'Dr'],
  ['prefer_not_to_say', 'Prefer not to say'],
]

const kycGenderOptions = [
  ['female', 'Female'],
  ['male', 'Male'],
  ['non_binary', 'Non-binary'],
  ['other', 'Other'],
  ['prefer_not_to_say', 'Prefer not to say'],
]

const kycDocumentTypes = [
  ['passport', "Int'l Passport", BookOpen],
  ['national_id', 'National ID', Flag],
  ['drivers_license', "Driver's License", Contact],
]

const kycAccountTypeOptions = [
  ['personal', 'Personal'],
  ['business', 'Business'],
  ['joint', 'Joint'],
  ['other', 'Other'],
]

const kycEmploymentOptions = [
  ['full_time', 'Full time'],
  ['part_time', 'Part time'],
  ['self_employed', 'Self-employed'],
  ['unemployed', 'Unemployed'],
  ['retired', 'Retired'],
  ['student', 'Student'],
  ['other', 'Other'],
]

const kycIncomeOptions = [
  ['under_25000', 'Under $25,000'],
  ['25000_49999', '$25,000–$49,999'],
  ['50000_99999', '$50,000–$99,999'],
  ['100000_249999', '$100,000–$249,999'],
  ['250000_plus', '$250,000 or more'],
  ['prefer_not_to_say', 'Prefer not to say'],
]

const kycStatusLabels = {
  pending_review: 'Submitted',
  in_review: 'In review',
  action_required: 'Action needed',
  verified: 'Verified',
  rejected: 'Not verified',
}

const dashboardMenuSections = [
  {
    title: 'Main',
    items: [
      { label: 'Dashboard', to: '/dashboard' },
      { label: 'Transactions', to: '/dashboard/transactions' },
      { label: 'Virtual Cards', to: '/dashboard/cards' },
    ],
  },
  {
    title: 'Transactions',
    items: [
      { label: 'Local transfer', to: '/dashboard/transactions/local-transfer' },
      { label: 'International', to: '/dashboard/transactions/international' },
      { label: 'Crypto withdrawal', to: '/dashboard/transactions/crypto-withdrawal' },
      { label: 'Deposit', to: '/dashboard/transactions/deposit' },
      { label: 'Currency swap', to: '/dashboard/transactions/currency-swap' },
    ],
  },
  {
    title: 'Services',
    items: [
      { label: 'Loans', to: '/dashboard/services/loans' },
      { label: 'Tax refund', to: '/dashboard/services/tax-refund' },
      { label: 'Grants', to: '/dashboard/services/grants' },
    ],
  },
  {
    title: 'Account',
    items: [
      { label: 'Settings', to: '/dashboard/settings' },
      { label: 'KYC Verification', to: '/dashboard/kyc' },
      { label: 'Support', to: '/dashboard/support' },
    ],
  },
]

function AccountRequestList({ requests, isLoading, error, filter }) {
  const visibleRequests = filter
    ? requests.filter((request) => filter(request.request_type))
    : requests

  if (isLoading) {
    return <LoadingIndicator label="Loading your requests…" className="mt-5 text-muted" />
  }
  if (error) {
    return <p role="alert" className="mt-5 border-l-2 border-brand bg-paper-deep p-4 text-muted">{error}</p>
  }
  if (!visibleRequests.length) {
    return <p className="mt-5 border-l-2 border-line bg-surface p-5 text-muted">You have no request records here yet.</p>
  }

  return (
    <div className="mt-5 grid gap-4 md:grid-cols-2">
      {visibleRequests.map((request) => (
        <article key={request.id} className="border-y border-line bg-surface p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-brand">{request.reference}</p>
              <h3 className="mt-2 text-xl text-ink">{accountRequestTypes[request.request_type] || 'Account request'}</h3>
            </div>
            <span className={`rounded-full px-3 py-1 text-sm font-semibold ${caseStatusClasses[request.status] || caseStatusClasses.submitted}`}>
              {caseStatusLabels[request.status] || 'Submitted'}
            </span>
          </div>
          <p className="mt-3 text-sm text-muted">Submitted {formatCaseDate(request.created_at)}</p>
          <p className="mt-4 whitespace-pre-wrap break-words leading-7 text-muted">{request.summary}</p>
        </article>
      ))}
    </div>
  )
}

function CryptoWithdrawalPage({ requests, isLoading, listError, onSubmit, isSubmitting, error, success }) {
  const [demoAccount, setDemoAccount] = useState(null)
  const [isLoadingDemoAccount, setIsLoadingDemoAccount] = useState(true)
  const [demoAccountError, setDemoAccountError] = useState('')
  const [amount, setAmount] = useState('')
  const [destinationLabel, setDestinationLabel] = useState('')
  const [note, setNote] = useState('')
  const withdrawalRequests = requests.filter((request) => request.request_type === 'crypto_withdrawal')
  const btcBalance = Number(demoAccount?.btc_balance || 0)

  useEffect(() => {
    const controller = new AbortController()
    fetch(apiPath('demo-account'), { signal: controller.signal })
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok || result.demo !== true) throw new Error(result.error || 'Demo balance is unavailable.')
        setDemoAccount(result.account)
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setDemoAccountError(requestError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingDemoAccount(false)
      })
    return () => controller.abort()
  }, [])

  const handleSubmit = (event) => {
    const summary = [
      'DEMO CRYPTOCURRENCY WITHDRAWAL INQUIRY — no cryptocurrency will be sent.',
      `Requested amount: ${amount} BTC.`,
      'Requested network: Bitcoin mainnet (inquiry context only).',
      destinationLabel.trim() ? `Destination label/reference: ${destinationLabel.trim()}.` : '',
      note.trim() ? `Note: ${note.trim()}` : '',
    ].filter(Boolean).join(' ')
    onSubmit(event, summary)
  }

  return (
    <div className="mt-8 space-y-5">
      <header className="rounded-xl bg-gradient-to-r from-sky-600 to-sky-800 px-5 py-6 text-center text-white shadow-sm">
        <h2 className="text-2xl font-bold">Cryptocurrency Withdrawal</h2>
        <p className="mt-2 text-sm text-white/85">Demo inquiries only. This website does not send cryptocurrency.</p>
      </header>

      <section aria-labelledby="crypto-balance-title">
        <h3 id="crypto-balance-title" className="text-sm font-semibold text-muted">Demo Available Balance</h3>
        <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-sky-300 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-amber-100 text-amber-700"><Bitcoin size={20} aria-hidden="true" /></span>
            <div>
              <p className="text-sm text-muted">Sample Bitcoin Balance</p>
              <p className="font-bold text-ink">{isLoadingDemoAccount ? 'Loading…' : demoAccountError ? 'Unavailable' : `${btcBalance.toFixed(8)} BTC`}</p>
            </div>
          </div>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">SIMULATED · NOT SPENDABLE</span>
        </div>
        {demoAccountError && <p role="status" className="mt-2 text-sm text-muted">{demoAccountError}</p>}
      </section>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-line bg-white p-5 shadow-sm sm:p-6">
        <label className="grid gap-2 text-sm font-semibold text-ink">
          Amount to inquire about
          <div className="flex min-h-14 items-center rounded-md border border-line px-3">
            <input type="number" min="0.00000001" max="999999999999.99999999" step="0.00000001" required value={amount} onChange={(event) => setAmount(event.target.value)} className="min-h-12 w-full border-0 px-3 text-lg font-bold outline-none focus:ring-0" placeholder="0.00000000" />
            <span className="font-bold text-muted">BTC</span>
          </div>
          <span className="text-xs font-normal text-muted">Amounts are illustrative only; they cannot be withdrawn here.</span>
        </label>

        <div className="flex flex-wrap gap-2" aria-label="Sample amounts">
          {[0.001, 0.01, 0.1].map((value) => (
            <button key={value} type="button" onClick={() => setAmount(value.toFixed(8))} className="rounded-md bg-paper-deep px-3 py-2 text-xs font-semibold text-ink hover:bg-sky-100">
              {value} BTC
            </button>
          ))}
          <button type="button" disabled={isLoadingDemoAccount || Boolean(demoAccountError) || !demoAccount} onClick={() => setAmount(btcBalance.toFixed(8))} className="rounded-md bg-paper-deep px-3 py-2 text-xs font-semibold text-ink hover:bg-sky-100 disabled:opacity-50">
            Demo max
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold text-ink">
            Cryptocurrency
            <select value="BTC" disabled className="min-h-11 rounded-md border border-line bg-paper-deep px-3 text-ink">
              <option value="BTC">Bitcoin (BTC)</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm font-semibold text-ink">
            Network (inquiry context only)
            <select value="bitcoin_mainnet" disabled className="min-h-11 rounded-md border border-line bg-paper-deep px-3 text-ink">
              <option value="bitcoin_mainnet">Bitcoin mainnet</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm font-semibold text-ink sm:col-span-2">
            Destination label / reference (optional)
            <input maxLength={100} value={destinationLabel} onChange={(event) => setDestinationLabel(event.target.value)} className="min-h-11 rounded-md border border-line px-3 font-normal" placeholder="A label only; do not enter a wallet address" />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-ink sm:col-span-2">
            Note (optional)
            <textarea maxLength={500} rows={3} value={note} onChange={(event) => setNote(event.target.value)} className="rounded-md border border-line px-3 py-3 font-normal" placeholder="Optional inquiry note" />
          </label>
        </div>

        <div className="border-l-4 border-amber-500 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
          Submitting records an inquiry only. No blockchain transaction will occur. Never enter a wallet address, seed phrase, private key, transaction PIN, password, or verification code here.
        </div>
        {error && <p role="alert" className="text-sm font-semibold text-brand">{error}</p>}
        {success && <p role="status" className="text-sm font-semibold text-emerald-800">{success}</p>}
        <button type="submit" disabled={isSubmitting} className="inline-flex min-h-11 items-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white disabled:opacity-60">
          {isSubmitting ? <LoadingIndicator label="Submitting…" /> : 'Submit withdrawal inquiry'}
        </button>
      </form>

      <section aria-labelledby="crypto-withdrawal-history-title">
        <h3 id="crypto-withdrawal-history-title" className="text-2xl font-bold text-ink">Your withdrawal inquiries</h3>
        <AccountRequestList requests={withdrawalRequests} isLoading={isLoading} error={listError} filter={(type) => type === 'crypto_withdrawal'} />
      </section>
    </div>
  )
}

function GrantInquiryPage({ requests, isLoading, listError, onSubmit, isSubmitting, error, success }) {
  const [applicantType, setApplicantType] = useState('')
  const [organizationName, setOrganizationName] = useState('')
  const [organizationType, setOrganizationType] = useState('')
  const [foundingYear, setFoundingYear] = useState('')
  const [missionStatement, setMissionStatement] = useState('')
  const [projectTitle, setProjectTitle] = useState('')
  const [projectDescription, setProjectDescription] = useState('')
  const [expectedOutcomes, setExpectedOutcomes] = useState('')
  const [requestedAmount, setRequestedAmount] = useState('')
  const [selectedPurposes, setSelectedPurposes] = useState([])
  const grantRequests = requests.filter((request) => request.request_type === 'grant_inquiry')
  const fundingPurposes = [
    ['program', 'Program funding', 'Develop or expand educational, cultural, or community programs.'],
    ['equipment', 'Equipment funding', 'Ask about equipment or technology costs.'],
    ['research', 'Research funding', 'Ask about research or study programs.'],
    ['community', 'Community outreach', 'Ask about activities supporting local communities.'],
  ]

  const handleSubmit = (event) => {
    const typeLabel = applicantType === 'company' ? 'Organization' : 'Individual'
    const summary = applicantType === 'company'
      ? [
          'COMPANY GRANT INQUIRY — not an application, award, or approval.',
          `Organization name: ${organizationName.trim()}.`,
          `Organization type: ${organizationType}.`,
          `Founding year: ${foundingYear}.`,
          `Mission statement: ${missionStatement.trim()}.`,
          `Project title: ${projectTitle.trim()}.`,
          `Project description: ${projectDescription.trim()}.`,
          `Expected outcomes: ${expectedOutcomes.trim()}.`,
          `Illustrative amount: $${requestedAmount}.`,
          'No application fee, tax ID, bank credentials, or identity documents requested.',
        ].join(' ')
      : [
          'INDIVIDUAL GRANT INQUIRY — not an application, award, or approval.',
          `Applicant category: ${typeLabel}.`,
          `Illustrative amount: $${requestedAmount}.`,
          `Funding purposes: ${selectedPurposes.map((purpose) => fundingPurposes.find(([value]) => value === purpose)?.[1]).filter(Boolean).join(', ')}.`,
          'No application fee, tax ID, bank credentials, or identity documents requested.',
        ].join(' ')
    onSubmit(event, summary)
  }

  const togglePurpose = (purpose) => {
    setSelectedPurposes((current) => current.includes(purpose)
      ? current.filter((value) => value !== purpose)
      : [...current, purpose])
  }

  if (applicantType) {
    const typeLabel = applicantType === 'company' ? 'Organization' : 'Individual'
    return (
      <div className="mt-8 space-y-5">
        <header className="flex items-center gap-3">
          <button type="button" onClick={() => setApplicantType('')} aria-label="Back to grant inquiry type" className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-ink hover:border-brand">
            <ArrowRight size={17} className="rotate-180" aria-hidden="true" />
          </button>
          <h2 className="text-xl font-bold text-ink">{typeLabel} Grant Inquiry</h2>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-line bg-white p-5 shadow-sm sm:p-6">
          <div className="border-b border-line pb-4">
            <h3 className="flex items-center gap-2 font-semibold text-ink">
              {applicantType === 'company' ? <Building2 size={18} className="text-sky-600" aria-hidden="true" /> : <User size={18} className="text-sky-600" aria-hidden="true" />}
              {typeLabel} inquiry details
            </h3>
          </div>
          {applicantType === 'company' ? (
            <>
              <p className="text-sm text-muted">Share general organization and project context for staff review.</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-2 text-sm font-semibold text-ink">
                  Organization name
                  <input required maxLength={120} value={organizationName} onChange={(event) => setOrganizationName(event.target.value)} className="min-h-11 rounded-md border border-line px-3 font-normal" placeholder="Legal name of organization" />
                </label>
                <label className="grid gap-2 text-sm font-semibold text-ink">
                  Organization type
                  <select required value={organizationType} onChange={(event) => setOrganizationType(event.target.value)} className="min-h-11 rounded-md border border-line bg-white px-3 font-normal">
                    <option value="">Select a type</option>
                    <option value="nonprofit">Nonprofit</option>
                    <option value="small_business">Small business</option>
                    <option value="education">Education or research</option>
                    <option value="community">Community organization</option>
                    <option value="other">Other</option>
                  </select>
                </label>
                <label className="grid gap-2 text-sm font-semibold text-ink">
                  Founding year
                  <input type="number" min="1800" max={currentTaxYear} required value={foundingYear} onChange={(event) => setFoundingYear(event.target.value)} className="min-h-11 rounded-md border border-line px-3 font-normal" placeholder="YYYY" />
                </label>
                <label className="grid gap-2 text-sm font-semibold text-ink">
                  Illustrative amount (USD)
                  <input type="number" min="1" max="999999999999.99" step="0.01" required value={requestedAmount} onChange={(event) => setRequestedAmount(event.target.value)} className="min-h-11 rounded-md border border-line px-3 font-normal" placeholder="Amount for inquiry context" />
                </label>
              </div>
              <label className="grid gap-2 text-sm font-semibold text-ink">
                Mission statement
                <textarea required minLength={10} maxLength={500} rows={3} value={missionStatement} onChange={(event) => setMissionStatement(event.target.value)} className="rounded-md border border-line px-3 py-3 font-normal" placeholder="Describe the organization's mission" />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-ink">
                Project title
                <input required maxLength={120} value={projectTitle} onChange={(event) => setProjectTitle(event.target.value)} className="min-h-11 rounded-md border border-line px-3 font-normal" placeholder="A concise project title" />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-ink">
                Project description
                <textarea required minLength={10} maxLength={700} rows={4} value={projectDescription} onChange={(event) => setProjectDescription(event.target.value)} className="rounded-md border border-line px-3 py-3 font-normal" placeholder="Describe what the project aims to do" />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-ink">
                Expected outcomes
                <textarea required minLength={10} maxLength={500} rows={3} value={expectedOutcomes} onChange={(event) => setExpectedOutcomes(event.target.value)} className="rounded-md border border-line px-3 py-3 font-normal" placeholder="Describe intended outcomes" />
              </label>
            </>
          ) : (
            <>
              <label className="grid gap-2 text-sm font-semibold text-ink">
                Illustrative amount (USD)
                <input type="number" min="1" max="999999999999.99" step="0.01" required value={requestedAmount} onChange={(event) => setRequestedAmount(event.target.value)} className="min-h-11 rounded-md border border-line px-3 font-normal" placeholder="Enter an amount to ask about" />
                <span className="text-xs font-normal text-muted">Inquiry context only; not an offer or funding commitment.</span>
              </label>
              <fieldset>
                <legend className="text-sm font-semibold text-ink">Select funding topics for your inquiry</legend>
                <div className="mt-3 space-y-3">
                  {fundingPurposes.map(([value, title, description]) => (
                    <label key={value} className="flex cursor-pointer items-start gap-3 rounded-lg border border-line p-4 hover:border-sky-300">
                      <input type="checkbox" checked={selectedPurposes.includes(value)} onChange={() => togglePurpose(value)} className="mt-1 h-4 w-4 accent-sky-600" />
                      <span>
                        <span className="block text-sm font-semibold text-ink">{title}</span>
                        <span className="mt-1 block text-xs leading-5 text-muted">{description}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </>
          )}
          <div className="border-l-4 border-amber-500 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
            This submits an inquiry only. This website does not provide grants, assess eligibility, approve funds, or disburse money. Do not enter tax IDs, bank credentials, passwords, verification codes, or pay an upfront fee.
          </div>
          {error && <p role="alert" className="text-sm font-semibold text-brand">{error}</p>}
          {success && <p role="status" className="text-sm font-semibold text-emerald-800">{success}</p>}
          <div className="flex flex-wrap justify-end gap-3">
            <button type="button" onClick={() => setApplicantType('')} className="min-h-11 rounded-md border border-line px-5 py-3 font-semibold text-ink">Back</button>
            <button type="submit" disabled={isSubmitting || (applicantType === 'individual' && !selectedPurposes.length)} className="inline-flex min-h-11 items-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white disabled:opacity-50">
              {isSubmitting ? <LoadingIndicator label="Submitting…" /> : 'Submit grant inquiry'}
            </button>
          </div>
        </form>

        <section aria-labelledby="grant-inquiry-history-title">
          <h3 id="grant-inquiry-history-title" className="text-2xl font-bold text-ink">Your grant inquiries</h3>
          <AccountRequestList requests={grantRequests} isLoading={isLoading} error={listError} filter={(type) => type === 'grant_inquiry'} />
        </section>
      </div>
    )
  }

  return (
    <div className="mt-8 space-y-5">
      <header>
        <h2 className="text-2xl font-bold text-ink">Grant Information</h2>
        <p className="mt-1 text-sm text-muted">Select an inquiry category. This site is not a grant provider.</p>
      </header>

      <section className="rounded-xl border border-line bg-white p-5 shadow-sm sm:p-7" aria-labelledby="grant-applicant-type-title">
        <div className="text-center">
          <h3 id="grant-applicant-type-title" className="text-xl font-bold text-ink">Select inquiry type</h3>
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-muted">
            Choose the category that best describes your general question. No grant application or funding decision is made here.
          </p>
        </div>
        <div className="mx-auto mt-6 grid max-w-3xl gap-4 md:grid-cols-2">
          {[
            ['individual', 'Individual inquiry', 'For a personal question about a grant program or eligibility information.', User, 'bg-sky-600'],
            ['company', 'Organization inquiry', 'For a general question from a business or community organization.', Building2, 'bg-slate-700'],
          ].map(([type, title, description, Icon, color]) => (
            <article key={type} className={`rounded-xl border p-5 text-center transition-colors ${applicantType === type ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-100' : 'border-line bg-white'}`}>
              <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-sky-100 text-sky-700"><Icon size={19} aria-hidden="true" /></span>
              <h4 className="mt-3 font-semibold text-ink">{title}</h4>
              <p className="mt-2 min-h-10 text-sm leading-5 text-muted">{description}</p>
              <button type="button" onClick={() => setApplicantType(type)} className={`mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-bold text-white ${color} hover:opacity-90`}>
                Continue <ArrowRight size={15} aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="grant-inquiry-history-title">
        <h3 id="grant-inquiry-history-title" className="text-2xl font-bold text-ink">Your grant inquiries</h3>
        <AccountRequestList requests={grantRequests} isLoading={isLoading} error={listError} filter={(type) => type === 'grant_inquiry'} />
      </section>
    </div>
  )
}

function TaxRefundInquiryPage({ requests, isLoading, listError, onSubmit, isSubmitting, error, success }) {
  const [country, setCountry] = useState('United States')
  const [taxYear, setTaxYear] = useState(String(currentTaxYear - 1))
  const [details, setDetails] = useState('')
  const taxRequests = requests.filter((request) => request.request_type === 'tax_refund_inquiry')

  const handleSubmit = (event) => {
    const summary = [
      'TAX REFUND INFORMATION INQUIRY — not a tax filing or refund claim.',
      `Tax jurisdiction: ${country}.`,
      `Tax year: ${taxYear}.`,
      `Question: ${details.trim()}`,
      'No SSN, tax return documents, bank details, or sign-in credentials requested.',
    ].join(' ')
    onSubmit(event, summary)
  }

  return (
    <div className="mx-auto mt-8 max-w-4xl space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-sky-100 text-sky-700"><FileText size={21} aria-hidden="true" /></span>
          <div>
            <h2 className="text-2xl font-bold text-ink">Tax Refund Information</h2>
            <p className="text-sm text-muted">Ask a general question or use your tax authority's official status tool.</p>
          </div>
        </div>
        <a href="https://www.irs.gov/wheres-my-refund" target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold text-ink hover:border-brand">
          Track IRS status <ArrowRight size={15} aria-hidden="true" />
        </a>
      </header>

      <section className="rounded-xl border border-line bg-white p-5 shadow-sm sm:p-6">
        <div className="text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sky-100 text-sky-700"><FileText size={24} aria-hidden="true" /></span>
          <h3 className="mt-3 text-xl font-bold text-ink">Submit a tax refund inquiry</h3>
          <p className="mt-1 text-sm text-muted">This creates a support request only. It does not submit a tax return or contact a tax authority.</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <section className="rounded-lg bg-paper-deep p-4 sm:p-5" aria-labelledby="tax-inquiry-details-title">
            <h4 id="tax-inquiry-details-title" className="font-bold text-ink">Inquiry details</h4>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-semibold text-ink">
                Tax jurisdiction
                <select value={country} onChange={(event) => setCountry(event.target.value)} className="min-h-11 rounded-md border border-line bg-white px-3 font-normal">
                  {['United States', 'Canada', 'United Kingdom', 'Australia', 'Other'].map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              </label>
              <label className="grid gap-2 text-sm font-semibold text-ink">
                Tax year
                <select value={taxYear} onChange={(event) => setTaxYear(event.target.value)} className="min-h-11 rounded-md border border-line bg-white px-3 font-normal">
                  {availableTaxYears.map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              </label>
              <label className="grid gap-2 text-sm font-semibold text-ink sm:col-span-2">
                Your question
                <textarea required minLength={10} maxLength={1500} rows={4} value={details} onChange={(event) => setDetails(event.target.value)} className="rounded-md border border-line bg-white px-3 py-3 font-normal" placeholder="Ask a general question. Do not include identity numbers, tax documents, bank details, passwords, or verification codes." />
              </label>
            </div>
          </section>

          <div className="border-l-4 border-amber-500 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
            We do not collect SSNs, tax documents, ID.me email/passwords, one-time codes, or bank credentials. Sign in only through official government or ID.me websites, and never share your password with support staff.
          </div>
          {error && <p role="alert" className="text-sm font-semibold text-brand">{error}</p>}
          {success && <p role="status" className="text-sm font-semibold text-emerald-800">{success}</p>}
          <button type="submit" disabled={isSubmitting} className="inline-flex min-h-11 items-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white disabled:opacity-60">
            {isSubmitting ? <LoadingIndicator label="Submitting…" /> : 'Submit inquiry'}
          </button>
        </form>
      </section>

      <section aria-labelledby="tax-inquiry-history-title">
        <h3 id="tax-inquiry-history-title" className="text-2xl font-bold text-ink">Your tax inquiries</h3>
        <AccountRequestList requests={taxRequests} isLoading={isLoading} error={listError} filter={(type) => type === 'tax_refund_inquiry'} />
      </section>
    </div>
  )
}

function LoanInquiryPage({ requests, isLoading, listError, onSubmit, isSubmitting, error, success }) {
  const formRef = useRef(null)
  const [loanType, setLoanType] = useState('home')
  const [amount, setAmount] = useState('')
  const [details, setDetails] = useState('')
  const loanRequests = requests.filter((request) => request.request_type === 'loan_inquiry')
  const loanTypes = [
    ['home', 'Personal home loan', 'Ask a general question about home financing.', Building2, 'bg-sky-100 text-sky-700'],
    ['auto', 'Automobile loan', 'Ask a general question about vehicle financing.', Wallet, 'bg-blue-100 text-blue-700'],
    ['business', 'Business loan', 'Ask about business financing options.', FileText, 'bg-emerald-100 text-emerald-700'],
    ['joint', 'Joint mortgage', 'Ask about a mortgage with a co-borrower.', UserRound, 'bg-violet-100 text-violet-700'],
    ['overdraft', 'Secured overdraft', 'Ask about secured credit products.', CreditCard, 'bg-amber-100 text-amber-700'],
    ['health', 'Health financing', 'Ask about financing for medical expenses.', CheckCircle2, 'bg-pink-100 text-pink-700'],
  ]
  const selectedLoan = loanTypes.find(([value]) => value === loanType)

  const handleSubmit = (event) => {
    const summary = [
      'LOAN INQUIRY — not a loan application, offer, or approval.',
      `Category: ${selectedLoan?.[1] ?? 'General loan inquiry'}.`,
      amount ? `Illustrative amount requested: $${amount}.` : '',
      `Inquiry details: ${details.trim()}`,
    ].filter(Boolean).join(' ')
    onSubmit(event, summary)
  }

  const scrollToForm = () => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })

  return (
    <div className="mt-8 space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-ink">Loan Services</h2>
          <p className="mt-1 text-sm text-muted">Explore inquiry categories. No lender or loan application service is connected.</p>
        </div>
        <button type="button" onClick={scrollToForm} className="inline-flex min-h-10 items-center gap-2 rounded-md bg-sky-600 px-4 py-2 text-sm font-bold text-white hover:bg-sky-700">
          <Plus size={16} aria-hidden="true" /> Start an Inquiry
        </button>
      </header>

      <section className="space-y-5 rounded-xl border border-line bg-white p-5 shadow-sm sm:p-6">
        <div>
          <h3 className="flex items-center gap-2 font-bold text-ink"><Info size={19} className="text-sky-600" aria-hidden="true" /> About these loan inquiries</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {[
              [Clock, 'Review is not guaranteed', 'Staff may review your inquiry; no decision timeline is promised.'],
              [CircleDollarSign, 'No rates or offers', 'This site does not provide interest rates, quotes, or loan offers.'],
              [FileText, 'Simple inquiry', 'Share only a general question—do not submit financial credentials.'],
              [ShieldCheck, 'No lender connected', 'No lender receives or approves applications through this site.'],
            ].map(([Icon, title, description]) => (
              <div key={title} className="flex gap-3 rounded-lg bg-paper-deep p-4">
                <Icon size={18} className="mt-0.5 shrink-0 text-sky-600" aria-hidden="true" />
                <div><p className="text-sm font-semibold text-ink">{title}</p><p className="mt-1 text-xs leading-5 text-muted">{description}</p></div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-bold text-ink">Inquiry categories</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {loanTypes.map(([value, name, description, Icon, color]) => (
              <button
                key={value}
                type="button"
                aria-pressed={loanType === value}
                onClick={() => setLoanType(value)}
                className={`rounded-lg border p-4 text-left transition-colors ${loanType === value ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-100' : 'border-line bg-white hover:border-sky-300'}`}
              >
                <span className="flex items-center gap-2 text-sm font-semibold text-ink"><Icon size={17} className={color.split(' ')[1]} aria-hidden="true" />{name}</span>
                <span className="mt-2 block text-xs leading-5 text-muted">{description}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-bold text-ink">What happens next</h3>
          <ol className="mt-3 grid gap-3 md:grid-cols-3">
            {[
              ['1', 'Submit an inquiry', 'Send a general question for staff review.'],
              ['2', 'Staff review', 'Staff may follow up using your account contact details.'],
              ['3', 'Contact a lender directly', 'Any actual application must be made through a lender you independently verify.'],
            ].map(([number, title, description]) => (
              <li key={number} className="flex gap-3 rounded-lg bg-paper-deep p-4">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sky-100 text-sm font-bold text-sky-700">{number}</span>
                <span><strong className="text-sm text-ink">{title}</strong><span className="mt-1 block text-xs leading-5 text-muted">{description}</span></span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-lg border border-sky-100 bg-sky-50 p-5 text-center">
          <p className="font-bold text-ink">Have a loan-related question?</p>
          <p className="mt-1 text-sm text-muted">Submit an inquiry for staff follow-up. This does not apply for, approve, or disburse a loan.</p>
          <button type="button" onClick={scrollToForm} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-md bg-sky-600 px-4 py-2 text-sm font-bold text-white hover:bg-sky-700">
            <Plus size={16} aria-hidden="true" /> Start loan inquiry
          </button>
        </div>
      </section>

      <form ref={formRef} onSubmit={handleSubmit} className="scroll-mt-24 space-y-4 rounded-xl border border-line bg-white p-5 shadow-sm sm:p-6">
        <h3 className="text-lg font-bold text-ink">Loan inquiry form</h3>
        <p className="text-sm text-muted">Selected category: {selectedLoan?.[1]}</p>
        <label className="grid gap-2 text-sm font-semibold text-ink">
          Illustrative amount (optional)
          <div className="flex min-h-11 items-center rounded-md border border-line px-3">
            <span className="text-muted">$</span>
            <input type="number" min="1" max="999999999999.99" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} className="min-h-10 w-full border-0 px-3 font-normal outline-none focus:ring-0" placeholder="0.00" />
            <span className="text-xs text-muted">USD</span>
          </div>
        </label>
        <label className="grid gap-2 text-sm font-semibold text-ink">
          What would you like to ask?
          <textarea required minLength={10} maxLength={1500} rows={4} value={details} onChange={(event) => setDetails(event.target.value)} className="rounded-md border border-line px-3 py-3 font-normal" placeholder="Share a general question. Do not include bank details, government ID numbers, passwords, or verification codes." />
        </label>
        <p className="border-l-4 border-amber-500 bg-amber-50 p-3 text-sm leading-6 text-amber-950">
          This form creates an inquiry only. Do not pay fees or share passwords, one-time codes, complete account numbers, or identity documents in this form.
        </p>
        {error && <p role="alert" className="text-sm font-semibold text-brand">{error}</p>}
        {success && <p role="status" className="text-sm font-semibold text-emerald-800">{success}</p>}
        <button type="submit" disabled={isSubmitting} className="inline-flex min-h-11 items-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white disabled:opacity-60">
          {isSubmitting ? <LoadingIndicator label="Submitting…" /> : 'Submit loan inquiry'}
        </button>
      </form>

      <section aria-labelledby="loan-inquiry-history-title">
        <h3 id="loan-inquiry-history-title" className="text-2xl font-bold text-ink">Your loan inquiries</h3>
        <AccountRequestList requests={loanRequests} isLoading={isLoading} error={listError} filter={(type) => type === 'loan_inquiry'} />
      </section>
    </div>
  )
}

function CurrencySwapPage({ requests, isLoading, listError, onSubmit, isSubmitting, error, success }) {
  const [demoAccount, setDemoAccount] = useState(null)
  const [isLoadingDemoAccount, setIsLoadingDemoAccount] = useState(true)
  const [demoAccountError, setDemoAccountError] = useState('')
  const [fromCurrency, setFromCurrency] = useState('USD')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const currencySwapRequests = requests.filter((request) => request.request_type === 'currency_swap')
  const toCurrency = fromCurrency === 'USD' ? 'BTC' : 'USD'
  const demoUsdBalance = Number(demoAccount?.usd_balance || 0)
  const demoBtcBalance = Number(demoAccount?.btc_balance || 0)
  const illustrativeUsdPerBtc = 48526
  const numericAmount = Number(amount)
  const estimatedAmount = amount && Number.isFinite(numericAmount)
    ? fromCurrency === 'USD'
      ? `${(numericAmount / illustrativeUsdPerBtc).toFixed(8)} BTC`
      : `$${(numericAmount * illustrativeUsdPerBtc).toFixed(2)} USD`
    : ''

  useEffect(() => {
    const controller = new AbortController()
    fetch(apiPath('demo-account'), { signal: controller.signal })
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok || result.demo !== true) throw new Error(result.error || 'Demo balances are unavailable.')
        setDemoAccount(result.account)
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setDemoAccountError(requestError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingDemoAccount(false)
      })
    return () => controller.abort()
  }, [])

  const handleSubmit = (event) => {
    const summary = [
      'DEMO CURRENCY SWAP INQUIRY — no currency will be exchanged.',
      `Requested conversion: ${amount} ${fromCurrency} to ${estimatedAmount}.`,
      `Illustrative demo rate only: 1 BTC = ${illustrativeUsdPerBtc.toLocaleString('en-US')} USD (not live).`,
      note.trim() ? `Note: ${note.trim()}` : '',
    ].filter(Boolean).join(' ')
    onSubmit(event, summary)
  }

  return (
    <div className="mt-8 space-y-5">
      <header className="flex items-center gap-3 rounded-xl border border-line bg-white p-5 shadow-sm">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-sky-500 text-white"><RefreshCw size={22} aria-hidden="true" /></span>
        <div>
          <h2 className="text-2xl font-bold text-ink">Currency Swap</h2>
          <p className="text-sm text-muted">Preview illustrative USD/BTC math. No currency is exchanged.</p>
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="space-y-3 rounded-xl bg-paper-deep p-5" aria-labelledby="swap-balances-title">
          <h3 id="swap-balances-title" className="font-bold text-ink">Simulated Balances</h3>
          <div className="flex items-center justify-between rounded-lg bg-white p-4">
            <span className="flex items-center gap-3 text-sm text-muted"><Wallet size={19} className="text-blue-600" aria-hidden="true" /> USD Balance</span>
            <strong className="text-ink">{isLoadingDemoAccount ? 'Loading…' : demoAccountError ? 'Unavailable' : `$${demoUsdBalance.toFixed(2)}`}</strong>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-white p-4">
            <span className="flex items-center gap-3 text-sm text-muted"><Bitcoin size={19} className="text-amber-600" aria-hidden="true" /> Bitcoin Balance</span>
            <strong className="text-ink">{isLoadingDemoAccount ? 'Loading…' : demoAccountError ? 'Unavailable' : `${demoBtcBalance.toFixed(8)} BTC`}</strong>
          </div>
          {demoAccountError && <p role="status" className="text-sm text-muted">{demoAccountError}</p>}
          <div className="rounded-lg border border-sky-200 bg-sky-50 p-4 text-center">
            <p className="text-xs font-semibold text-sky-800">Illustrative demo rate · not live</p>
            <p className="mt-2 text-sm font-bold text-ink">1 BTC = $48,526.00 USD</p>
          </div>
        </section>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-line bg-white p-5 shadow-sm">
          <label className="grid gap-2 text-sm font-semibold text-ink">
            From Currency
            <select value={fromCurrency} onChange={(event) => { setFromCurrency(event.target.value); setAmount('') }} className="min-h-11 rounded-md border border-line bg-white px-3 font-normal">
              <option value="USD">USD</option>
              <option value="BTC">Bitcoin (BTC)</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm font-semibold text-ink">
            To Currency
            <select value={toCurrency} disabled className="min-h-11 rounded-md border border-line bg-paper-deep px-3 text-ink">
              <option value={toCurrency}>{toCurrency === 'BTC' ? 'Bitcoin (BTC)' : 'USD'}</option>
            </select>
            <span className="text-xs font-normal text-muted">Destination is selected automatically.</span>
          </label>
          <label className="grid gap-2 text-sm font-semibold text-ink">
            Amount to inquire about
            <div className="flex min-h-11 items-center rounded-md border border-line px-3">
              <input type="number" min={fromCurrency === 'USD' ? '0.01' : '0.00000001'} max={fromCurrency === 'USD' ? '999999999999.99' : '999999999999.99999999'} step={fromCurrency === 'USD' ? '0.01' : '0.00000001'} value={amount} onChange={(event) => setAmount(event.target.value)} className="min-h-10 w-full border-0 font-normal outline-none focus:ring-0" placeholder={fromCurrency === 'USD' ? '0.00' : '0.00000000'} required />
              <span className="text-sm font-bold text-muted">{fromCurrency}</span>
            </div>
          </label>
          <div>
            <p className="text-sm font-semibold text-ink">Estimated demo conversion</p>
            <div className="mt-2 rounded-md border border-line bg-paper-deep p-4 text-center text-sm text-muted">
              {estimatedAmount || 'Enter an amount to see the illustrative estimate.'}
            </div>
          </div>
          <label className="grid gap-2 text-sm font-semibold text-ink">
            Note (optional)
            <textarea maxLength={500} rows={2} value={note} onChange={(event) => setNote(event.target.value)} className="rounded-md border border-line px-3 py-3 font-normal" placeholder="Optional inquiry note" />
          </label>
          <div className="border-l-4 border-amber-500 bg-amber-50 p-3 text-sm leading-6 text-amber-950">
            Demo request only. The rate is illustrative, not current; no funds or cryptocurrency will be converted or moved.
          </div>
          {error && <p role="alert" className="text-sm font-semibold text-brand">{error}</p>}
          {success && <p role="status" className="text-sm font-semibold text-emerald-800">{success}</p>}
          <button type="submit" disabled={isSubmitting} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white disabled:opacity-60">
            {isSubmitting ? <LoadingIndicator label="Submitting…" /> : <><RefreshCw size={16} aria-hidden="true" /> Submit swap inquiry</>}
          </button>
        </form>
      </div>

      <section aria-labelledby="currency-swap-history-title">
        <h3 id="currency-swap-history-title" className="text-2xl font-bold text-ink">Your swap inquiries</h3>
        <AccountRequestList requests={currencySwapRequests} isLoading={isLoading} error={listError} filter={(type) => type === 'currency_swap'} />
      </section>
    </div>
  )
}

function InternationalTransferPage({ requests, isLoading, listError, onSubmit, isSubmitting, error, success }) {
  const [selectedMethod, setSelectedMethod] = useState('')
  const [showMoreOptions, setShowMoreOptions] = useState(false)
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState('USD')
  const [details, setDetails] = useState('')
  const internationalRequests = requests.filter((request) => request.request_type === 'international_transfer')
  const methods = [
    [Landmark, 'Wire transfer', 'Record an inquiry about an international bank transfer.', 'bg-blue-100 text-blue-700'],
    [Bitcoin, 'Cryptocurrency', 'Ask a question about a cryptocurrency transfer.', 'bg-amber-100 text-amber-700'],
    [Wallet, 'PayPal', 'Record a PayPal-related inquiry.', 'bg-indigo-100 text-indigo-700'],
    [Globe2, 'Wise Transfer', 'Record a Wise-related inquiry.', 'bg-emerald-100 text-emerald-700'],
    [CircleDollarSign, 'Cash App', 'Record a Cash App-related inquiry.', 'bg-pink-100 text-pink-700'],
  ]
  const additionalMethods = [
    [Wallet, 'Skrill', 'Record a Skrill-related inquiry.', 'bg-indigo-100 text-indigo-700'],
    [CreditCard, 'Venmo', 'Record a Venmo-related inquiry.', 'bg-blue-100 text-blue-700'],
    [Zap, 'Zelle', 'Record a Zelle-related inquiry.', 'bg-purple-100 text-purple-700'],
    [CreditCard, 'Revolut', 'Record a Revolut-related inquiry.', 'bg-cyan-100 text-cyan-700'],
    [CircleDollarSign, 'Alipay', 'Record an Alipay-related inquiry.', 'bg-sky-100 text-sky-700'],
    [Globe2, 'WeChat Pay', 'Record a WeChat Pay-related inquiry.', 'bg-emerald-100 text-emerald-700'],
  ]
  const methodOptions = (options) => options.map(([Icon, name, description, color]) => (
    <button
      key={name}
      type="button"
      aria-pressed={selectedMethod === name}
      onClick={() => setSelectedMethod(name)}
      className={`rounded-xl border bg-white p-4 text-left shadow-sm transition-colors ${selectedMethod === name ? 'border-sky-500 ring-2 ring-sky-200' : 'border-line hover:border-sky-300'}`}
    >
      <span className="flex items-center gap-3">
        <span className={`grid h-9 w-9 place-items-center rounded-lg ${color}`}><Icon size={18} aria-hidden="true" /></span>
        <span className="font-semibold text-ink">{name}</span>
      </span>
      <span className="mt-2 block text-sm leading-5 text-muted">{description}</span>
    </button>
  ))

  const handleSubmit = (event) => {
    const inquiry = [
      'INTERNATIONAL TRANSFER INQUIRY — no money will move.',
      `Requested method: ${selectedMethod}.`,
      amount ? `Illustrative amount: ${currency} ${amount}.` : '',
      details.trim() ? `Inquiry details: ${details.trim()}` : '',
    ].filter(Boolean).join(' ')
    onSubmit(event, inquiry)
  }

  return (
    <div className="mt-8 space-y-6">
      <header className="flex items-center gap-3 rounded-xl border border-line bg-white p-5 shadow-sm">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-sky-500 text-white"><Globe2 size={22} aria-hidden="true" /></span>
        <div>
          <h2 className="text-2xl font-bold text-ink">International Transfer</h2>
          <p className="text-sm text-muted">Choose a service to ask staff about. No services are connected for sending money.</p>
        </div>
      </header>

      <section aria-labelledby="international-method-title">
        <h3 id="international-method-title" className="text-lg font-bold text-ink">Select an inquiry method</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {methodOptions(methods)}
        </div>
        <button
          type="button"
          aria-expanded={showMoreOptions}
          aria-controls="additional-transfer-methods"
          onClick={() => setShowMoreOptions((visible) => !visible)}
          className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold text-ink hover:border-sky-400"
        >
          <Plus size={16} aria-hidden="true" />
          {showMoreOptions ? 'Hide additional methods' : 'More Options'}
        </button>
        {showMoreOptions && (
          <section id="additional-transfer-methods" className="mt-4" aria-labelledby="additional-transfer-methods-title">
            <h4 id="additional-transfer-methods-title" className="font-bold text-ink">Additional Transfer Methods</h4>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {methodOptions(additionalMethods)}
            </div>
          </section>
        )}
      </section>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-line bg-white p-5 shadow-sm sm:p-6">
        <div className="border-l-4 border-amber-500 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
          Demo inquiry only. This website does not connect to banks, wallets, PayPal, Wise, Cash App, or other payment services and cannot send or receive funds.
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold text-ink">
            Illustrative amount (optional)
            <div className="flex min-h-11 items-center rounded-md border border-line px-3">
              <input type="number" min="0.01" max="999999999999.99" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} className="min-h-10 w-full border-0 font-normal outline-none focus:ring-0" placeholder="0.00" />
              <select aria-label="Currency" value={currency} onChange={(event) => setCurrency(event.target.value)} className="border-0 bg-white text-sm font-semibold text-ink">
                {['USD', 'EUR', 'GBP', 'CAD'].map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
            </div>
          </label>
          <p className="self-end text-xs leading-5 text-muted">An amount is optional and is stored only as part of your inquiry, not as a payment.</p>
          <label className="grid gap-2 text-sm font-semibold text-ink sm:col-span-2">
            Inquiry details (optional)
            <textarea maxLength={1000} rows={3} value={details} onChange={(event) => setDetails(event.target.value)} className="rounded-md border border-line px-3 py-3 font-normal" placeholder="What would you like staff to review? Do not include account numbers, wallet addresses, passwords, PINs, or verification codes." />
          </label>
        </div>
        {error && <p role="alert" className="text-sm font-semibold text-brand">{error}</p>}
        {success && <p role="status" className="text-sm font-semibold text-emerald-800">{success}</p>}
        <button type="submit" disabled={!selectedMethod || isSubmitting} className="inline-flex min-h-11 items-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white disabled:opacity-50">
          {isSubmitting ? <LoadingIndicator label="Submitting…" /> : 'Submit international transfer inquiry'}
        </button>
      </form>

      <section aria-labelledby="international-history-title">
        <h3 id="international-history-title" className="text-2xl font-bold text-ink">Your international transfer inquiries</h3>
        <AccountRequestList requests={internationalRequests} isLoading={isLoading} error={listError} filter={(type) => type === 'international_transfer'} />
      </section>
    </div>
  )
}

function LocalTransferPage({ requests, isLoading, listError, onSubmit, isSubmitting, error, success }) {
  const [demoAccount, setDemoAccount] = useState(null)
  const [isLoadingDemoAccount, setIsLoadingDemoAccount] = useState(true)
  const [demoAccountError, setDemoAccountError] = useState('')
  const [amount, setAmount] = useState('')
  const [recipientName, setRecipientName] = useState('')
  const [bankName, setBankName] = useState('')
  const [accountType, setAccountType] = useState('online_banking')
  const [details, setDetails] = useState('')
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const recipientInputRef = useRef(null)
  const localTransferRequests = requests.filter((request) => request.request_type === 'local_transfer')

  useEffect(() => {
    const controller = new AbortController()
    fetch(apiPath('demo-account'), { signal: controller.signal })
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok || result.demo !== true) throw new Error(result.error || 'Demo balance is unavailable.')
        setDemoAccount(result.account)
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setDemoAccountError(requestError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingDemoAccount(false)
      })
    return () => controller.abort()
  }, [])

  const formatUsd = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value || 0))
  const handleSubmit = (event) => {
    const inquiry = [
      'DEMO LOCAL TRANSFER INQUIRY — no money will move.',
      `Requested amount: ${formatUsd(amount)}.`,
      `Recipient name/reference: ${recipientName.trim()}.`,
      `Bank name: ${bankName.trim()}.`,
      `Account type: ${accountType.replaceAll('_', ' ')}.`,
      details.trim() ? `Memo: ${details.trim()}` : '',
    ].join(' ')
    onSubmit(event, inquiry)
  }

  return (
    <div className="mt-8 space-y-5">
      <header className="flex flex-wrap items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-sky-500 text-white"><Send size={22} aria-hidden="true" /></span>
        <div>
          <h2 className="text-2xl font-bold text-ink">Local Transfer</h2>
          <p className="text-sm text-muted">Submit a transfer inquiry for staff review. Transfers are not processed.</p>
        </div>
      </header>

      <section className="rounded-xl bg-gradient-to-r from-sky-500 to-sky-700 p-6 text-white shadow-lg sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-white/20"><Send size={21} aria-hidden="true" /></span>
            <div>
              <h3 className="text-xl font-bold">Local Transfer</h3>
              <p className="text-sm text-white/85">Demo request · no money moves</p>
            </div>
          </div>
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">DEMO ONLY</span>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            ['Mode', 'Inquiry only'],
            ['Fee', 'None charged'],
            ['Banks', 'Not connected'],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg bg-white/15 p-3">
              <p className="text-xs font-semibold text-white/75">{label}</p>
              <p className="mt-1 font-bold">{value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-line bg-white p-5 shadow-sm" aria-labelledby="quick-transfer-title">
        <div className="flex items-center justify-between gap-3">
          <h3 id="quick-transfer-title" className="font-bold text-ink">Quick Transfer</h3>
          <span className="inline-flex items-center gap-1 text-xs text-muted"><RefreshCw size={13} aria-hidden="true" /> Demo only</span>
        </div>
        <div className="mt-5 flex min-h-24 flex-wrap items-center gap-5">
          <button type="button" onClick={() => recipientInputRef.current?.focus()} className="flex flex-col items-center gap-2 text-xs font-semibold text-muted hover:text-brand">
            <span className="grid h-12 w-12 place-items-center rounded-full border border-dashed border-line text-lg">+</span>
            Add recipient
          </button>
          <p className="text-sm text-muted">No saved recipients yet. Enter a recipient name below to create an inquiry.</p>
        </div>
      </section>

      <section aria-labelledby="available-balance-title">
        <h3 id="available-balance-title" className="flex items-center gap-2 font-bold text-ink">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-sky-500 text-white"><Wallet size={14} aria-hidden="true" /></span>
          Demo Balance
        </h3>
        <div className="mt-3 rounded-xl border border-line bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-blue-500 text-white"><Building2 size={20} aria-hidden="true" /></span>
            <div>
              <p className="font-semibold text-ink">Sample Account Balance</p>
              <p className="text-xs text-muted">Simulated USD · not transferable</p>
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-ink">
            {isLoadingDemoAccount ? 'Loading…' : demoAccountError ? 'Unavailable' : formatUsd(demoAccount?.usd_balance)}
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            {demoAccountError || 'Display data only. It is not money available to send.'}
          </p>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-line bg-white p-5 shadow-sm sm:p-6">
        <fieldset>
          <legend className="flex items-center gap-2 font-bold text-ink">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-sky-500 text-white"><CircleDollarSign size={15} aria-hidden="true" /></span>
            Transfer Amount
          </legend>
          <div className="mt-3 flex items-center rounded-lg border border-line bg-white px-3">
            <span aria-hidden="true" className="text-lg font-bold text-muted">$</span>
            <input id="local-transfer-amount" type="number" min="0.01" max="999999999999.99" step="0.01" required value={amount} onChange={(event) => setAmount(event.target.value)} className="min-h-14 w-full border-0 px-3 text-xl font-bold text-ink outline-none focus:ring-0" placeholder="0.00" aria-describedby="local-transfer-warning" />
          </div>
          <p className="mt-3 text-xs font-semibold text-muted">Quick amounts · for inquiry display only</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[100, 500, 1000].map((quickAmount) => (
              <button key={quickAmount} type="button" onClick={() => setAmount(String(quickAmount))} className="rounded-full border border-line bg-paper-deep px-4 py-2 text-sm font-semibold text-ink hover:border-brand">
                ${quickAmount.toLocaleString('en-US')}
              </button>
            ))}
            <button type="button" onClick={() => setAmount(demoAccount?.usd_balance ?? '')} disabled={isLoadingDemoAccount || Boolean(demoAccountError) || !demoAccount} className="inline-flex items-center gap-1 rounded-full bg-sky-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">
              <Wallet size={14} aria-hidden="true" /> Demo balance
            </button>
          </div>
        </fieldset>

        <section className="rounded-lg border border-line p-4 sm:p-5" aria-labelledby="beneficiary-details-title">
          <h3 id="beneficiary-details-title" className="font-bold text-ink">Beneficiary Details</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold text-ink">
              Account holder name
              <input ref={recipientInputRef} required maxLength={100} value={recipientName} onChange={(event) => setRecipientName(event.target.value)} className="min-h-11 rounded-md border border-line px-3 font-normal" placeholder="Recipient name or reference" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-ink">
              Bank name
              <input required maxLength={100} value={bankName} onChange={(event) => setBankName(event.target.value)} className="min-h-11 rounded-md border border-line px-3 font-normal" placeholder="Bank or institution" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-ink sm:col-span-2">
              Account type
              <select value={accountType} onChange={(event) => setAccountType(event.target.value)} className="min-h-11 rounded-md border border-line bg-white px-3 font-normal">
                <option value="online_banking">Online banking</option>
                <option value="checking">Checking</option>
                <option value="savings">Savings</option>
                <option value="other">Other</option>
              </select>
            </label>
          </div>
          <p className="mt-3 text-xs leading-5 text-muted">
            For your safety, this form does not request or store account numbers, routing numbers, or SWIFT/BIC codes.
          </p>
        </section>

        <section className="rounded-lg border border-line p-4 sm:p-5" aria-labelledby="transfer-additional-title">
          <h3 id="transfer-additional-title" className="font-bold text-ink">Additional Information</h3>
          <label className="mt-4 grid gap-2 text-sm font-semibold text-ink">
            Description / memo (optional)
            <textarea maxLength={500} rows={3} value={details} onChange={(event) => setDetails(event.target.value)} className="rounded-md border border-line px-3 py-3 font-normal" placeholder="Optional inquiry note. Do not include sensitive account details." />
          </label>
          <p className="mt-4 flex items-start gap-2 text-sm leading-6 text-muted">
            <ShieldCheck size={17} className="mt-0.5 shrink-0 text-brand" aria-hidden="true" />
            A transfer PIN is never needed here. Do not enter a PIN, password, security code, or verification code.
          </p>
        </section>

        <div id="local-transfer-warning" className="border-l-4 border-amber-500 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
          This only records an inquiry; it will not initiate a transfer or save a beneficiary. Share actual transfer details only through your bank's official secure channel.
        </div>
        {isPreviewOpen && (
          <div role="status" className="rounded-lg border border-sky-200 bg-sky-50 p-4 text-sm leading-6 text-sky-950">
            <p className="font-bold">Inquiry preview · no transfer will be made</p>
            <p className="mt-1">{formatUsd(amount)} to {recipientName} at {bankName} ({accountType.replaceAll('_', ' ')}).</p>
            {details && <p className="mt-1">Memo: {details}</p>}
          </div>
        )}
        {error && <p role="alert" className="text-sm font-semibold text-brand">{error}</p>}
        {success && <p role="status" className="text-sm font-semibold text-emerald-800">{success}</p>}
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => setIsPreviewOpen(true)} disabled={!amount || !recipientName.trim() || !bankName.trim()} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md bg-sky-600 px-5 py-3 font-semibold text-white disabled:opacity-50">
            Preview inquiry
          </button>
          <button type="submit" disabled={isSubmitting} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white disabled:opacity-60">
            {isSubmitting ? <LoadingIndicator label="Submitting…" /> : 'Submit inquiry'}
          </button>
          <Link to="/dashboard" className="inline-flex min-h-11 items-center justify-center rounded-md border border-line px-5 py-3 font-semibold text-ink">Back to Dashboard</Link>
        </div>
      </form>

      <section aria-labelledby="local-transfer-history-title">
        <h3 id="local-transfer-history-title" className="text-2xl font-bold text-ink">Your transfer inquiries</h3>
        <AccountRequestList requests={localTransferRequests} isLoading={isLoading} error={listError} filter={(type) => type === 'local_transfer'} />
      </section>
    </div>
  )
}

function VirtualCardsPage({ requests, isLoading, listError, summary, setSummary, onSubmit, isSubmitting, error, success }) {
  const [demoAccount, setDemoAccount] = useState(null)
  const [isLoadingDemoAccount, setIsLoadingDemoAccount] = useState(true)
  const [demoAccountError, setDemoAccountError] = useState('')
  const [demoCards, setDemoCards] = useState([])
  const [isLoadingCards, setIsLoadingCards] = useState(true)
  const [cardsError, setCardsError] = useState('')
  const [cardsRefreshKey, setCardsRefreshKey] = useState(0)
  const [isApplicationOpen, setIsApplicationOpen] = useState(false)
  const cardRequests = requests.filter((request) => request.request_type === 'card_support')
  const pendingApplications = cardRequests.filter((request) => request.status !== 'resolved').length

  useEffect(() => {
    const controller = new AbortController()
    fetch(apiPath('demo-account'), { signal: controller.signal })
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok || result.demo !== true) throw new Error(result.error || 'Demo balance is unavailable.')
        setDemoAccount(result.account)
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setDemoAccountError(requestError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingDemoAccount(false)
      })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetch(apiPath('demo-cards'), { signal: controller.signal })
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok || result.demo !== true) throw new Error(result.error || 'Simulated cards are unavailable.')
        setDemoCards(result.cards)
        setCardsError('')
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setCardsError(requestError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingCards(false)
      })
    return () => controller.abort()
  }, [cardsRefreshKey])

  const formatUsd = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(amount || 0))

  return (
    <div className="mt-8 space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-sky-500 text-white"><CreditCard size={22} aria-hidden="true" /></span>
          <div>
            <h2 className="text-2xl font-bold text-ink">Virtual Cards</h2>
            <p className="text-sm text-muted">Staff may issue a display-only simulated card after reviewing your application.</p>
          </div>
        </div>
        <button type="button" onClick={() => setIsApplicationOpen((open) => !open)} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-bold text-white shadow hover:bg-sky-700">
          <Plus size={18} aria-hidden="true" /> Apply for Simulated Card
        </button>
      </header>

      <section className="grid gap-3 md:grid-cols-3" aria-label="Card summary">
        {[
          ['Simulated cards', isLoadingCards ? 'Loading…' : demoCards.length, 'Display only · no payments', CreditCard, 'bg-sky-500'],
          ['Pending applications', pendingApplications, 'Support requests only', Hourglass, 'bg-amber-500'],
          ['Demo balance', isLoadingDemoAccount ? 'Loading…' : demoAccountError ? 'Unavailable' : formatUsd(demoAccount?.usd_balance), 'Simulated only · not spendable', Wallet, 'bg-emerald-500'],
        ].map(([label, value, detail, Icon, color]) => (
          <article key={label} className="flex items-center gap-4 rounded-xl border border-line bg-white p-4 shadow-sm">
            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl text-white ${color}`}><Icon size={21} aria-hidden="true" /></span>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">{label}</p>
              <p className="truncate text-lg font-bold text-ink">{value}</p>
              <p className="text-xs text-muted">{detail}</p>
            </div>
          </article>
        ))}
      </section>
      {demoAccountError && <p role="status" className="text-sm text-muted">{demoAccountError}</p>}

      <section className="overflow-hidden rounded-xl bg-gradient-to-r from-sky-500 to-sky-700 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-3xl">
            <p className="text-sm font-bold text-white/80">DEMO CARD AREA</p>
            <h3 className="mt-2 text-2xl font-bold">Virtual Cards Made Easy</h3>
            <p className="mt-2 text-sm leading-6 text-white/90">Preview the card experience. This site does not connect to a card issuer, create payment credentials, or process purchases.</p>
            <ul className="mt-5 grid gap-3 text-sm sm:grid-cols-2 xl:grid-cols-4">
              {[
                [ShieldCheck, 'Secure', 'No card details stored'],
                [Globe2, 'Global', 'Illustrative only'],
                [SlidersHorizontal, 'Control', 'No spending controls'],
                [Zap, 'Staff reviewed', 'Display simulation only'],
              ].map(([Icon, title, detail]) => (
                <li key={title} className="flex items-center gap-2">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/20"><Icon size={16} aria-hidden="true" /></span>
                  <span><strong className="block">{title}</strong><span className="text-xs text-white/80">{detail}</span></span>
                </li>
              ))}
            </ul>
          </div>
          <div aria-hidden="true" className="w-full max-w-[230px] rounded-xl border border-white/30 bg-sky-800/60 p-5 shadow-xl">
            <div className="flex items-center justify-between text-xs text-white/80"><span>DEMO CARD</span><CreditCard size={20} /></div>
            <p className="mt-7 font-mono text-lg tracking-widest">•••• •••• •••• 0000</p>
            <p className="mt-3 text-[10px] uppercase tracking-wider text-white/70">Illustration only · not a payment card</p>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-line bg-white shadow-sm" aria-labelledby="your-cards-title">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h3 id="your-cards-title" className="text-lg font-bold text-ink">Your Cards</h3>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => {
              setIsLoadingCards(true)
              setCardsRefreshKey((current) => current + 1)
            }} className="text-sm font-semibold text-sky-700 hover:underline">Refresh cards</button>
            <button type="button" onClick={() => setIsApplicationOpen(true)} className="inline-flex items-center gap-1 text-sm font-semibold text-sky-700 hover:underline"><Plus size={16} /> New application</button>
          </div>
        </div>
        {isLoadingCards ? (
          <div className="px-5 py-12 text-center"><LoadingIndicator label="Loading simulated cards…" className="text-muted" /></div>
        ) : cardsError ? (
          <p role="alert" className="p-5 text-sm text-brand">{cardsError}</p>
        ) : demoCards.length ? (
          <ul className="grid gap-4 p-5 sm:grid-cols-2">
            {demoCards.map((card) => (
              <li key={card.id} className="rounded-xl border border-sky-200 bg-gradient-to-br from-sky-600 to-sky-800 p-5 text-white shadow-md">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-white/75">Simulated virtual card</p>
                    <p className="mt-1 text-lg font-bold">Display card</p>
                  </div>
                  <CreditCard size={24} aria-hidden="true" />
                </div>
                <p className="mt-8 text-xs font-semibold uppercase tracking-wide text-white/70">Simulation reference</p>
                <p className="mt-1 break-all font-mono text-lg tracking-wide">{card.reference}</p>
                <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-white/70">Demo display number</p>
                <p className="mt-1 break-all font-mono text-lg tracking-widest">{card.display_number}</p>
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/20 pt-3 text-xs">
                  <div className="min-w-0">
                    <p className="uppercase text-white/70">Cardholder</p>
                    <p className="mt-1 truncate font-semibold">{card.cardholder_name}</p>
                  </div>
                  <div>
                    <p className="uppercase text-white/70">Expires</p>
                    <p className="mt-1 font-semibold">{card.expiry_date}</p>
                  </div>
                  <div>
                    <p className="uppercase text-white/70">Demo code</p>
                    <p className="mt-1 font-semibold">{card.display_code}</p>
                  </div>
                  <div className="text-right">
                    <p className="uppercase text-white/70">Issued</p>
                    <p className="mt-1 font-semibold">{formatCaseDate(card.created_at)}</p>
                  </div>
                  <div className="col-span-2 flex justify-end">
                    <span className="rounded-full bg-white/15 px-2 py-1 font-semibold">{labelFor(card.status)}</span>
                  </div>
                </div>
                <p className="mt-3 text-xs font-bold uppercase tracking-wide text-white/90">Invalid demo placeholders — not payment credentials</p>
                <p className="mt-1 text-xs leading-5 text-white/80">The DEMO-prefixed number and nonnumeric code are placeholders; the staff-entered expiry is display-only. No payments can be made.</p>
              </li>
            ))}
          </ul>
        ) : (
          <div className="px-5 py-12 text-center sm:py-16">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-xl bg-sky-500 text-white"><CreditCard size={27} aria-hidden="true" /></span>
            <h4 className="mt-4 text-lg font-bold text-ink">No simulated cards yet</h4>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">Submit an application for staff review. Staff may issue a display-only simulated card; it has no payment credentials and cannot make purchases.</p>
            <button type="button" onClick={() => setIsApplicationOpen(true)} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-sky-600 px-5 py-3 font-bold text-white shadow hover:bg-sky-700">
              <Plus size={18} aria-hidden="true" /> Apply for a Simulated Card
            </button>
          </div>
        )}
      </section>

      {isApplicationOpen && (
        <section className="grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
          <form onSubmit={onSubmit} className="rounded-xl border border-line bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm font-semibold text-brand">Card application inquiry</p>
            <h3 className="mt-2 text-xl font-bold text-ink">Tell us what you need.</h3>
            <label className="mt-5 grid gap-2 text-sm font-semibold text-ink">
              Inquiry details
              <textarea required minLength={10} maxLength={3000} rows={5} value={summary} onChange={(event) => setSummary(event.target.value)} className="rounded-md border border-line bg-white px-3 py-3 font-normal" placeholder="Describe your card-related question. Do not enter financial or card credentials." />
            </label>
            {error && <p role="alert" className="mt-4 text-sm font-semibold text-brand">{error}</p>}
            {success && <p role="status" className="mt-4 text-sm font-semibold text-emerald-800">{success}</p>}
            <button type="submit" disabled={isSubmitting} className="mt-5 rounded-md bg-brand px-5 py-3 font-semibold text-white disabled:opacity-60">
              {isSubmitting ? <LoadingIndicator label="Submitting…" /> : 'Submit application inquiry'}
            </button>
          </form>
          <aside className="h-fit border-l-2 border-amber-500 bg-amber-50 p-6">
            <h3 className="font-bold text-amber-950">Important</h3>
            <p className="mt-2 text-sm leading-6 text-amber-900">This sends an application to staff for review. If approved, staff can issue a simulated display card using a DEMO-prefixed number and nonnumeric code; it has no real card credentials, spendable balance, or payment capability. Never submit card numbers, security codes, passwords, or verification codes.</p>
          </aside>
        </section>
      )}

      <section aria-labelledby="card-requests-title">
        <h3 id="card-requests-title" className="text-2xl font-bold text-ink">Your card applications</h3>
        <AccountRequestList requests={requests} isLoading={isLoading} error={listError} filter={(type) => type === 'card_support'} />
      </section>
    </div>
  )
}

function AccountRequestPage({ config, requests, isLoading, listError, summary, setSummary, onSubmit, isSubmitting, error, success }) {
  if (config.type === 'grant_inquiry') {
    return (
      <GrantInquiryPage
        requests={requests}
        isLoading={isLoading}
        listError={listError}
        onSubmit={onSubmit}
        isSubmitting={isSubmitting}
        error={error}
        success={success}
      />
    )
  }

  if (config.type === 'tax_refund_inquiry') {
    return (
      <TaxRefundInquiryPage
        requests={requests}
        isLoading={isLoading}
        listError={listError}
        onSubmit={onSubmit}
        isSubmitting={isSubmitting}
        error={error}
        success={success}
      />
    )
  }

  if (config.type === 'loan_inquiry') {
    return (
      <LoanInquiryPage
        requests={requests}
        isLoading={isLoading}
        listError={listError}
        onSubmit={onSubmit}
        isSubmitting={isSubmitting}
        error={error}
        success={success}
      />
    )
  }

  if (config.type === 'currency_swap') {
    return (
      <CurrencySwapPage
        requests={requests}
        isLoading={isLoading}
        listError={listError}
        onSubmit={onSubmit}
        isSubmitting={isSubmitting}
        error={error}
        success={success}
      />
    )
  }

  if (config.type === 'crypto_withdrawal') {
    return (
      <CryptoWithdrawalPage
        requests={requests}
        isLoading={isLoading}
        listError={listError}
        onSubmit={onSubmit}
        isSubmitting={isSubmitting}
        error={error}
        success={success}
      />
    )
  }

  if (config.type === 'international_transfer') {
    return (
      <InternationalTransferPage
        requests={requests}
        isLoading={isLoading}
        listError={listError}
        onSubmit={onSubmit}
        isSubmitting={isSubmitting}
        error={error}
        success={success}
      />
    )
  }

  if (config.type === 'local_transfer') {
    return (
      <LocalTransferPage
        requests={requests}
        isLoading={isLoading}
        listError={listError}
        onSubmit={onSubmit}
        isSubmitting={isSubmitting}
        error={error}
        success={success}
      />
    )
  }

  if (config.type === 'card_support') {
    return (
      <VirtualCardsPage
        requests={requests}
        isLoading={isLoading}
        listError={listError}
        summary={summary}
        setSummary={setSummary}
        onSubmit={onSubmit}
        isSubmitting={isSubmitting}
        error={error}
        success={success}
      />
    )
  }

  const isFinancialRequest = transactionRequestTypes.has(config.type) || config.type === 'card_support'

  return (
    <>
      <section className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_.8fr]">
        <form onSubmit={onSubmit} className="border-y border-line bg-surface p-6 sm:p-8">
          <p className="text-sm font-semibold text-brand">{config.section} request</p>
          <h2 className="mt-2 text-2xl text-ink">Describe what you need.</h2>
          <label className="mt-6 grid gap-2 text-sm font-semibold text-ink">
            Request details
            <textarea
              required
              minLength={10}
              maxLength={3000}
              rows={6}
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              className="rounded-md border border-line bg-white px-3 py-3 font-normal"
              placeholder="Explain what you would like the support team to review."
            />
          </label>
          {error && <p role="alert" className="mt-4 text-sm font-semibold text-brand">{error}</p>}
          {success && <p role="status" className="mt-4 text-sm font-semibold text-emerald-800">{success}</p>}
          <button type="submit" disabled={isSubmitting} className="mt-6 rounded-md bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-strong disabled:opacity-60">
            {isSubmitting ? <LoadingIndicator label="Submitting…" /> : 'Submit request'}
          </button>
        </form>

        <aside className="h-fit border-l-2 border-brand bg-paper-deep p-6 sm:p-8">
          <p className="text-sm font-semibold text-brand">Important</p>
          <h2 className="mt-2 text-2xl text-ink">This records a request only.</h2>
          <p className="mt-4 leading-7 text-muted">
            {isFinancialRequest
              ? 'No money is moved, exchanged, deposited, or withdrawn, and no card is issued through this website.'
              : 'Submitting this inquiry does not create an offer, approval, tax filing, refund, or grant.'}
            {' '}Do not include passwords, verification codes, full account or card numbers, or wallet recovery phrases.
          </p>
          <p className="mt-4 border-t border-line pt-4 text-sm leading-6 text-muted">
            The request reference and status will appear below. For urgent payment issues, contact your bank or provider through its official channel.
          </p>
        </aside>
      </section>

      <section className="mt-12" aria-labelledby="account-requests-title">
        <h2 id="account-requests-title" className="text-3xl text-ink">Your {accountRequestTypes[config.type].toLowerCase()} requests</h2>
        <AccountRequestList
          requests={requests}
          isLoading={isLoading}
          error={listError}
          filter={(type) => type === config.type}
        />
      </section>
    </>
  )
}

function PostKycDashboard({ profile, kycSubmission, cases, requests, areCasesLoading, areRequestsLoading }) {
  const [demoLedger, setDemoLedger] = useState(null)
  const [isLoadingDemoLedger, setIsLoadingDemoLedger] = useState(true)
  const [demoLedgerError, setDemoLedgerError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    fetch(apiPath('demo-account'), { signal: controller.signal })
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'We could not load demo account details.')
        setDemoLedger(result)
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setDemoLedgerError(requestError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingDemoLedger(false)
      })
    return () => controller.abort()
  }, [])

  const verificationStatus = kycSubmission.deletion_requested_at
    ? 'Deletion request pending'
    : kycStatusLabels[kycSubmission.status] || 'Submitted'
  const openCaseCount = cases.filter((record) => record.status !== 'resolved').length
  const openRequestCount = requests.filter((record) => record.status !== 'resolved').length
  const demoAccount = demoLedger?.account
  const demoStatistics = demoLedger?.statistics
  const demoTransactions = demoLedger?.transactions ?? []
  const formatUsd = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(amount || 0))
  const formatBtc = (amount) => `${Number(amount || 0).toFixed(8)} BTC`
  const recentActivity = [
    ...cases.map((record) => ({
      id: `case-${record.id}`,
      title: record.title,
      type: 'Case record',
      status: caseStatusLabels[record.status] || 'Submitted',
      date: record.created_at,
      to: '/dashboard#your-cases',
    })),
    ...requests.map((record) => ({
      id: `request-${record.id}`,
      title: accountRequestTypes[record.request_type] || 'Service request',
      type: 'Service request',
      status: caseStatusLabels[record.status] || 'Submitted',
      date: record.created_at,
      to: '/dashboard/transactions',
    })),
    {
      id: 'kyc-submission',
      title: 'Identity documents submitted',
      type: 'KYC review',
      status: verificationStatus,
      date: kycSubmission.created_at,
      to: '/dashboard/kyc',
    },
  ]
    .sort((left, right) => new Date(right.date).getTime() - new Date(left.date).getTime())
    .slice(0, 5)

  const summaryCards = [
    ['Verification', verificationStatus, 'Staff review status', ShieldCheck],
    ['Case records', cases.length, 'Submitted to support', FileText],
    ['Service requests', requests.length, 'Inquiries only', Mail],
    ['Open items', openCaseCount + openRequestCount, 'Awaiting an update', Clock],
    ['Demo USD balance', isLoadingDemoLedger ? '…' : demoLedgerError ? 'Unavailable' : formatUsd(demoAccount?.usd_balance), 'Simulated only · not funds', FileText],
    ['Demo BTC balance', isLoadingDemoLedger ? '…' : demoLedgerError ? 'Unavailable' : formatBtc(demoAccount?.btc_balance), 'Simulated only · not funds', FileText],
  ]
  const quickActions = [
    ['Submit a case', 'Record an issue for support', '/dashboard#new-case', FileText],
    ['Transaction inquiries', 'View requests; no funds move', '/dashboard/transactions', ArrowRight],
    ['Verification status', 'See your staff review status', '/dashboard/kyc', ShieldCheck],
    ['Contact support', 'Get help with your account', '/dashboard/support', Mail],
  ]

  return (
    <div className="space-y-5">
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-label="Account overview">
        {summaryCards.map(([label, value, detail, Icon], index) => (
          <article key={label} className="rounded-lg border border-line bg-white p-4 shadow-sm">
            <div className={`mb-3 grid h-9 w-9 place-items-center rounded-lg text-white ${['bg-blue-500', 'bg-emerald-500', 'bg-pink-500', 'bg-amber-500'][index]}`}>
              <Icon size={18} aria-hidden="true" />
            </div>
            <p className="text-sm font-semibold text-ink">{label}</p>
            <p className="mt-1 truncate text-lg font-bold text-ink">{value}</p>
            <p className="mt-1 text-xs text-muted">{detail}</p>
          </article>
        ))}
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(250px,.8fr)]">
        <div className="space-y-5">
          <section className="relative overflow-hidden rounded-xl bg-gradient-to-br from-sky-500 via-sky-600 to-sky-700 p-6 text-white shadow-lg sm:p-8" aria-labelledby="post-kyc-account-title">
            <div className="pointer-events-none absolute -right-8 -top-10 h-40 w-40 rounded-full bg-white/10" />
            <div className="relative">
              <p className="text-sm font-semibold text-white/80">Customer dashboard</p>
              <h2 id="post-kyc-account-title" className="mt-2 text-2xl font-bold">Account overview</h2>
              <p className="mt-1 text-sm text-white/80">Your support and verification overview</p>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-white/70">Account holder</p>
                  <p className="mt-1 font-semibold">{`${profile.firstName} ${profile.lastName}`.trim() || profile.username}</p>
                  <p className="mt-1 break-all text-sm text-white/80">{profile.email}</p>
                </div>
                <div className="sm:text-right">
                  <p className="text-xs font-semibold uppercase tracking-wide text-white/70">Identity verification</p>
                  <p className="mt-1 inline-flex items-center gap-2 font-semibold">
                    <span className={`h-2.5 w-2.5 rounded-full ${kycSubmission.status === 'verified' ? 'bg-emerald-300' : 'bg-amber-300'}`} />
                    {verificationStatus}
                  </p>
                  <p className="mt-1 text-sm text-white/80">
                    {kycSubmission.deletion_requested_at
                      ? 'Authorized staff are reviewing your request to delete your KYC details.'
                      : kycSubmission.status === 'pending_review'
                        ? 'Authorized staff are reviewing your documents.'
                        : 'Your status was set by authorized staff.'}
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3 border-t border-white/20 pt-5">
                <Link to="/dashboard/transactions" className="inline-flex min-h-11 items-center justify-center rounded-md bg-white/15 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/25">
                  View service requests
                </Link>
                <Link to="/dashboard#new-case" className="inline-flex min-h-11 items-center justify-center rounded-md bg-white px-4 py-2 text-sm font-semibold text-sky-700 transition-colors hover:bg-sky-50">
                  Submit a case
                </Link>
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-amber-300 bg-amber-50 p-5 shadow-sm" aria-labelledby="demo-ledger-panel-title">
            <div className="border-b border-amber-200 pb-4">
              <h2 id="demo-ledger-panel-title" className="text-lg font-bold text-amber-950">Demo account · simulated data only</h2>
              <p className="mt-1 text-sm leading-6 text-amber-900">
                These sample balances and records are not real funds, do not represent money owed, and cannot send, receive, or move money.
              </p>
              {demoLedger?.demo && demoAccount?.reference && (
                <p className="mt-2 text-xs text-amber-900">Demo reference {demoAccount.reference} · Display limit {formatUsd(demoAccount.account_limit)} · {demoAccount.status}</p>
              )}
            </div>
            {isLoadingDemoLedger ? (
              <LoadingIndicator label="Loading simulated account data…" className="mt-4 text-amber-900" />
            ) : demoLedgerError ? (
              <p role="status" className="mt-4 text-sm text-amber-900">{demoLedgerError}</p>
            ) : (
              <>
                <dl className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    ['Demo monthly deposits', formatUsd(demoStatistics?.monthly_deposits), 'USD sample records only'],
                    ['Demo monthly expenses', formatUsd(demoStatistics?.monthly_expenses), 'USD sample records only'],
                    ['Demo completed volume', formatUsd(demoStatistics?.total_volume), 'Not payment volume'],
                    ['Pending demo items', demoStatistics?.pending_transactions ?? 0, 'Simulated records only'],
                  ].map(([label, value, detail]) => (
                    <div key={label} className="rounded-md border border-amber-200 bg-white/70 p-3">
                      <dt className="text-xs font-semibold text-amber-900">{label}</dt>
                      <dd className="mt-1 text-lg font-bold text-amber-950">{value}</dd>
                      <p className="mt-1 text-xs text-amber-900">{detail}</p>
                    </div>
                  ))}
                </dl>
                <div className="mt-5 border-t border-amber-200 pt-4">
                  <h3 className="font-semibold text-amber-950">Recent demo transactions</h3>
                  {demoTransactions.length ? (
                    <ul className="mt-2 divide-y divide-amber-200">
                      {demoTransactions.slice(0, 5).map((transaction) => (
                        <li key={transaction.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                          <span className="min-w-0">
                            <span className="block break-words text-sm font-semibold text-amber-950">
                              {transaction.transaction_type.replaceAll('_', ' ')} · {transaction.amount} {transaction.asset}
                            </span>
                            <span className="mt-1 block text-xs text-amber-900">{transaction.description} · {formatCaseDate(transaction.created_at)}</span>
                          </span>
                          <span className="rounded-full bg-white px-2 py-1 text-xs font-semibold capitalize text-amber-950">{transaction.status.replaceAll('_', ' ')} · demo</span>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="mt-2 text-sm text-amber-900">No simulated transactions have been recorded.</p>}
                </div>
              </>
            )}
          </section>

          <section className="rounded-lg border border-line bg-white p-5 shadow-sm" aria-labelledby="post-kyc-quick-actions">
            <h2 id="post-kyc-quick-actions" className="text-lg font-bold text-ink">Quick actions</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {quickActions.map(([label, detail, to, Icon]) => (
                <Link key={label} to={to} className="flex min-h-20 items-center gap-3 rounded-md border border-line p-3 transition-colors hover:border-brand hover:bg-paper-deep">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-sky-50 text-brand">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold text-ink">{label}</span>
                    <span className="mt-1 block text-xs text-muted">{detail}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-lg border border-line bg-white p-5 shadow-sm" aria-labelledby="post-kyc-activity">
            <div className="flex items-center justify-between gap-3">
              <h2 id="post-kyc-activity" className="text-lg font-bold text-ink">Recent activity</h2>
              <Link to="/dashboard/transactions" className="text-sm font-semibold text-brand hover:underline">View requests</Link>
            </div>
            {areCasesLoading || areRequestsLoading ? (
              <LoadingIndicator label="Loading recent activity…" className="mt-5 text-muted" />
            ) : recentActivity.length ? (
              <ul className="mt-4 divide-y divide-line">
                {recentActivity.map((activity) => (
                  <li key={activity.id}>
                    <Link to={activity.to} className="flex items-start justify-between gap-3 py-3 hover:text-brand">
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-ink">{activity.title}</span>
                        <span className="mt-1 block text-xs text-muted">{activity.type} · {formatCaseDate(activity.date)}</span>
                      </span>
                      <span className="shrink-0 rounded-full bg-paper-deep px-2 py-1 text-xs font-semibold text-ink">{activity.status}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-5 text-sm text-muted">No recent activity.</p>}
          </section>

          <section className="rounded-lg border border-line bg-white p-5 shadow-sm" aria-labelledby="post-kyc-statistics">
            <h2 id="post-kyc-statistics" className="text-lg font-bold text-ink">Account statistics</h2>
            <dl className="mt-4 divide-y divide-line">
              <div className="flex items-center justify-between gap-3 py-3">
                <dt className="text-sm text-muted">Verification</dt>
                <dd className="text-sm font-semibold text-ink">{verificationStatus}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <dt className="text-sm text-muted">Open case records</dt>
                <dd className="text-sm font-semibold text-ink">{areCasesLoading ? '…' : openCaseCount}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <dt className="text-sm text-muted">Open service requests</dt>
                <dd className="text-sm font-semibold text-ink">{areRequestsLoading ? '…' : openRequestCount}</dd>
              </div>
            </dl>
            <p className="mt-3 border-t border-line pt-3 text-xs leading-5 text-muted">This dashboard shows support records and clearly labeled simulated values only. It does not show real bank balances or move money.</p>
          </section>
        </div>
      </div>
    </div>
  )
}

function DashboardPage({ path }) {
  const navigate = useNavigate()
  const requestPage = requestPageConfigs[path]
  const isTransactionsHub = path === '/dashboard/transactions'
  const isSettingsPage = path === '/dashboard/settings'
  const isKycPage = path === '/dashboard/kyc'
  const isSupportPage = path === '/dashboard/support'
  const hasDashboardContent = path === '/dashboard' || Boolean(requestPage) || isTransactionsHub || isSettingsPage || isKycPage || isSupportPage
  const sidebarRef = useRef(null)
  const menuButtonRef = useRef(null)
  const closeButtonRef = useRef(null)
  const kycFrontImageInputRef = useRef(null)
  const kycBackImageInputRef = useRef(null)
  const kycSelfieInputRef = useRef(null)
  const kycPassportPhotoInputRef = useRef(null)
  const sidebarWasOpen = useRef(false)
  const [profile, setProfile] = useState(null)
  const [cases, setCases] = useState([])
  const [requests, setRequests] = useState([])
  const [kycSubmission, setKycSubmission] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [areCasesLoading, setAreCasesLoading] = useState(true)
  const [areRequestsLoading, setAreRequestsLoading] = useState(true)
  const [isKycLoading, setIsKycLoading] = useState(true)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [isSubmittingCase, setIsSubmittingCase] = useState(false)
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false)
  const [isSubmittingKyc, setIsSubmittingKyc] = useState(false)
  const [kycUploadProgress, setKycUploadProgress] = useState('')
  const [isDeletingKyc, setIsDeletingKyc] = useState(false)
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [error, setError] = useState('')
  const [casesError, setCasesError] = useState('')
  const [caseError, setCaseError] = useState('')
  const [caseSuccess, setCaseSuccess] = useState('')
  const [requestsError, setRequestsError] = useState('')
  const [requestError, setRequestError] = useState('')
  const [requestSuccess, setRequestSuccess] = useState('')
  const [kycError, setKycError] = useState('')
  const [kycSuccess, setKycSuccess] = useState('')
  const [kycValidationAttempted, setKycValidationAttempted] = useState(false)
  const [kycInvalidFields, setKycInvalidFields] = useState([])
  const [profileError, setProfileError] = useState('')
  const [profileSuccess, setProfileSuccess] = useState('')
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    username: '',
    phone: '',
  })
  const [kycImages, setKycImages] = useState({
    front: null,
    back: null,
    selfie: null,
    passport_photo: null,
  })
  const [kycImagePreviews, setKycImagePreviews] = useState({
    front: null,
    back: null,
    selfie: null,
    passport_photo: null,
  })
  const kycPreviewUrlsRef = useRef({
    front: null,
    back: null,
    selfie: null,
    passport_photo: null,
  })
  const [caseForm, setCaseForm] = useState({
    title: '',
    category: 'other',
    incidentDate: '',
    summary: '',
  })
  const [requestSummary, setRequestSummary] = useState('')
  const [kycForm, setKycForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    title: '',
    gender: '',
    addressLine: '',
    city: '',
    state: '',
    nationality: '',
    postalCode: '',
    dateOfBirth: '',
    nextOfKinLegalName: '',
    nextOfKinAddress: '',
    nextOfKinRelationship: '',
    nextOfKinAge: '',
    governmentIdDocumentType: 'passport',
    governmentId: '',
    accountType: '',
    employmentType: '',
    annualIncomeRange: '',
    consent: false,
  })

  useEffect(() => () => {
    Object.values(kycPreviewUrlsRef.current).forEach((previewUrl) => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    })
  }, [])

  useEffect(() => {
    if (!isMobileSidebarOpen) {
      if (sidebarWasOpen.current) menuButtonRef.current?.focus()
      sidebarWasOpen.current = false
      return
    }

    sidebarWasOpen.current = true
    closeButtonRef.current?.focus()
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMobileSidebarOpen(false)
        return
      }

      if (event.key !== 'Tab') return
      const focusable = sidebarRef.current?.querySelectorAll('a[href], button:not([disabled])')
      if (!focusable?.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMobileSidebarOpen])

  useEffect(() => {
    let active = true

    async function loadDashboard() {
      try {
        const response = await fetch(apiPath('auth/me'))
        if (response.status === 401) {
          navigate('/login', { replace: true })
          return
        }
        const result = await response.json()
        if (!response.ok) {
          if (active) setError(result.error || 'We could not load your dashboard.')
          return
        }
        if (active) {
          setProfile(result.user)
          setProfileForm({
            firstName: result.user.firstName || '',
            lastName: result.user.lastName || '',
            username: result.user.username || '',
            phone: result.user.phone || '',
          })
        }
        if (active) {
          setKycForm((currentForm) => ({
            ...currentForm,
            fullName: `${result.user.firstName} ${result.user.lastName}`.trim(),
            email: result.user.email || '',
          }))
        }

        const loadCases = async () => {
          try {
            const casesResponse = await fetch(apiPath('cases'))
            const casesResult = await casesResponse.json()
            if (!casesResponse.ok) {
              throw new Error(casesResult.error || 'We could not load your cases.')
            }
            if (active) setCases(casesResult.cases)
          } catch {
            if (active) setCasesError('We could not load your cases. Please try again later.')
          } finally {
            if (active) setAreCasesLoading(false)
          }
        }

        const loadRequests = async () => {
          try {
            const requestsResponse = await fetch(apiPath('requests'))
            const requestsResult = await requestsResponse.json()
            if (!requestsResponse.ok) {
              throw new Error(requestsResult.error || 'We could not load your requests.')
            }
            if (active) setRequests(requestsResult.requests)
          } catch {
            if (active) setRequestsError('We could not load your requests. Please try again later.')
          } finally {
            if (active) setAreRequestsLoading(false)
          }
        }

        const loadKyc = async () => {
          try {
            const kycResponse = await fetch(apiPath('kyc'))
            const kycResult = await kycResponse.json()
            if (!kycResponse.ok) {
              throw new Error(kycResult.error || 'We could not load verification status.')
            }
            if (active) setKycSubmission(kycResult.submission)
          } catch {
            if (active) setKycError('We could not load KYC status. Please try again later.')
          } finally {
            if (active) setIsKycLoading(false)
          }
        }

        await Promise.all([loadCases(), loadRequests(), loadKyc()])
      } catch {
        if (active) setError('We could not reach the account service. Please try again.')
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadDashboard()

    return () => {
      active = false
    }
  }, [navigate])

  const handleSignOut = async () => {
    setIsSigningOut(true)
    setError('')
    try {
      const response = await fetch(apiPath('auth/logout'), { method: 'POST' })
      if (!response.ok) {
        const result = await response.json()
        setError(result.error || 'We could not sign you out. Please try again.')
        return
      }
      navigate('/login', { replace: true })
    } catch {
      setError('We could not reach the account service. Please try again.')
    } finally {
      setIsSigningOut(false)
    }
  }

  const handleProfileChange = (event) => {
    const { name, value } = event.target
    setProfileForm((currentForm) => ({ ...currentForm, [name]: value }))
    setProfileError('')
    setProfileSuccess('')
  }

  const handleProfileSubmit = async (event) => {
    event.preventDefault()
    setIsSavingProfile(true)
    setProfileError('')
    setProfileSuccess('')

    try {
      const response = await fetch(apiPath('auth/profile'), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileForm),
      })
      const result = await response.json()
      if (!response.ok) {
        setProfileError(result.error || 'We could not save your profile. Please try again.')
        return
      }

      setProfile(result.user)
      setProfileForm({
        firstName: result.user.firstName || '',
        lastName: result.user.lastName || '',
        username: result.user.username || '',
        phone: result.user.phone || '',
      })
      setProfileSuccess('Your profile was updated.')
      window.dispatchEvent(new CustomEvent('account-session-updated', { detail: result.user }))
    } catch {
      setProfileError('We could not reach the account service. Please try again.')
    } finally {
      setIsSavingProfile(false)
    }
  }

  const handleCaseSubmit = async (event) => {
    event.preventDefault()
    setIsSubmittingCase(true)
    setCaseError('')
    setCaseSuccess('')

    try {
      const response = await fetch(apiPath('cases'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(caseForm),
      })
      const result = await response.json()
      if (!response.ok) {
        setCaseError(result.error || 'We could not save your case. Please try again.')
        return
      }

      setCases((currentCases) => [result.case, ...currentCases])
      setCaseForm({ title: '', category: 'other', incidentDate: '', summary: '' })
      setCaseSuccess(`Case ${result.case.reference} was submitted.`)
    } catch {
      setCaseError('We could not reach the case service. Please try again.')
    } finally {
      setIsSubmittingCase(false)
    }
  }

  const handleAccountRequestSubmit = async (event, summaryOverride) => {
    event.preventDefault()
    if (!requestPage) return

    setIsSubmittingRequest(true)
    setRequestError('')
    setRequestSuccess('')

    try {
      const response = await fetch(apiPath('requests'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestType: requestPage.type,
          summary: summaryOverride ?? requestSummary,
        }),
      })
      const result = await response.json()
      if (!response.ok) {
        setRequestError(result.error || 'We could not save your request. Please try again.')
        return
      }

      setRequests((currentRequests) => [result.request, ...currentRequests])
      setRequestSummary('')
      setRequestSuccess(`Request ${result.request.reference} was submitted for review.`)
    } catch {
      setRequestError('We could not reach the request service. Please try again.')
    } finally {
      setIsSubmittingRequest(false)
    }
  }

  const setKycImagePreview = (side, image) => {
    const previousUrl = kycPreviewUrlsRef.current[side]
    if (previousUrl) URL.revokeObjectURL(previousUrl)
    const previewUrl = image ? URL.createObjectURL(image) : null
    kycPreviewUrlsRef.current = { ...kycPreviewUrlsRef.current, [side]: previewUrl }
    setKycImagePreviews((current) => ({ ...current, [side]: previewUrl }))
  }

  const clearKycImages = () => {
    const imageInputRefs = [
      kycFrontImageInputRef,
      kycBackImageInputRef,
      kycSelfieInputRef,
      kycPassportPhotoInputRef,
    ]
    Object.values(kycPreviewUrlsRef.current).forEach((previewUrl) => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    })
    kycPreviewUrlsRef.current = { front: null, back: null, selfie: null, passport_photo: null }
    setKycImagePreviews({ front: null, back: null, selfie: null, passport_photo: null })
    setKycImages({ front: null, back: null, selfie: null, passport_photo: null })
    if (kycFrontImageInputRef.current) kycFrontImageInputRef.current.value = ''
    if (kycBackImageInputRef.current) kycBackImageInputRef.current.value = ''
    if (kycSelfieInputRef.current) kycSelfieInputRef.current.value = ''
    if (kycPassportPhotoInputRef.current) kycPassportPhotoInputRef.current.value = ''
    imageInputRefs.forEach((inputRef) => inputRef.current?.setCustomValidity(''))
    setKycValidationAttempted(false)
    setKycInvalidFields([])
  }

  const handleKycImageChange = (side, event) => {
    const imageInputRefs = [
      kycFrontImageInputRef,
      kycBackImageInputRef,
      kycSelfieInputRef,
      kycPassportPhotoInputRef,
    ]
    imageInputRefs.forEach((inputRef) => inputRef.current?.setCustomValidity(''))
    const image = event.target.files?.[0] ?? null
    if (image && !kycImageMimeTypes.includes(image.type)) {
      setKycError('Choose a JPEG, PNG, WebP, GIF, or BMP image.')
      event.target.setCustomValidity('Choose a JPEG, PNG, WebP, GIF, or BMP image.')
      setKycValidationAttempted(true)
      event.target.value = ''
      setKycImagePreview(side, null)
      setKycImages((current) => ({ ...current, [side]: null }))
      return
    }
    if (image && image.size > maxKycImageSize) {
      setKycError('Each document image must be 10 MB or smaller.')
      event.target.setCustomValidity('Each document image must be 10 MB or smaller.')
      setKycValidationAttempted(true)
      event.target.value = ''
      setKycImagePreview(side, null)
      setKycImages((current) => ({ ...current, [side]: null }))
      return
    }
    setKycError('')
    setKycImagePreview(side, image)
    setKycImages((current) => ({ ...current, [side]: image }))
  }

  const handleKycSubmit = async (event) => {
    event.preventDefault()
    const totalImageSize = Object.values(kycImages).reduce((total, image) => total + (image?.size ?? 0), 0)
    if (totalImageSize > maxKycTotalImageSize) {
      setKycError('The combined KYC image upload must be 40 MB or smaller.')
      setKycValidationAttempted(true)
      const imageInputRefs = [
        kycFrontImageInputRef,
        kycBackImageInputRef,
        kycSelfieInputRef,
        kycPassportPhotoInputRef,
      ]
      imageInputRefs.forEach((inputRef) => inputRef.current?.setCustomValidity('The combined image size must be 40 MB or smaller.'))
      kycFrontImageInputRef.current?.reportValidity()
      return
    }
    setIsSubmittingKyc(true)
    setKycError('')
    setKycSuccess('')
    setKycUploadProgress('')

    let uploadSessionId = null
    try {
      const selectedImages = Object.entries(kycImages)
      const encryptedImages = []
      for (const [index, [side, image]] of selectedImages.entries()) {
        if (!image) throw new Error('Upload all four required images before submitting.')
        setKycUploadProgress(`Encrypting image ${index + 1} of 4…`)
        const dataKey = window.crypto.getRandomValues(new Uint8Array(32))
        const imageIv = window.crypto.getRandomValues(new Uint8Array(12))
        const importedKey = await window.crypto.subtle.importKey('raw', dataKey, 'AES-GCM', false, ['encrypt'])
        const encryptedWithTag = new Uint8Array(await window.crypto.subtle.encrypt(
          { name: 'AES-GCM', iv: imageIv, tagLength: 128 },
          importedKey,
          await image.arrayBuffer(),
        ))
        const ciphertext = encryptedWithTag.subarray(0, encryptedWithTag.length - 16)
        const tag = encryptedWithTag.subarray(encryptedWithTag.length - 16)
        encryptedImages.push({
          side,
          image,
          dataKey: encodeBase64(dataKey),
          imageIv: encodeBase64(imageIv),
          imageTag: encodeBase64(tag),
          ciphertext: new Blob([ciphertext], { type: 'application/octet-stream' }),
        })
      }

      setKycUploadProgress('Preparing secure uploads…')
      const prepareResponse = await fetch(apiPath('kyc/uploads'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uploads: encryptedImages.map(({ side, image, dataKey, imageIv, imageTag }) => ({
            side,
            mimeType: image.type,
            size: image.size,
            dataKey,
            imageIv,
            imageTag,
          })),
        }),
      })
      const prepareResult = await prepareResponse.json()
      if (!prepareResponse.ok) throw new Error(prepareResult.error || 'We could not prepare secure image uploads.')
      uploadSessionId = prepareResult.uploadSessionId

      for (const [index, signedUpload] of prepareResult.uploads.entries()) {
        const encryptedImage = encryptedImages.find((item) => item.side === signedUpload.side)
        if (!encryptedImage) throw new Error('A secure upload could not be matched to its image.')
        setKycUploadProgress(`Uploading encrypted image ${index + 1} of 4…`)
        const storageResponse = await fetch(signedUpload.signedUrl, {
          method: 'PUT',
          headers: {
            apikey: prepareResult.anonKey,
            Authorization: `Bearer ${prepareResult.anonKey}`,
            'cache-control': 'max-age=3600',
            'content-type': 'application/octet-stream',
            'x-upsert': 'false',
          },
          body: encryptedImage.ciphertext,
        })
        if (!storageResponse.ok) throw new Error('We could not upload an encrypted image. Please try again.')
      }

      setKycUploadProgress('Submitting your verification details…')
      const response = await fetch(apiPath('kyc/submit'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...kycForm, uploadSessionId }),
      })
      const result = await response.json()
      if (!response.ok) {
        if (response.status === 400 && Array.isArray(result.invalidFields) && result.invalidFields.length > 0) {
          setKycInvalidFields(result.invalidFields)
          setKycValidationAttempted(true)
          window.setTimeout(() => focusKycField(result.invalidFields[0]), 0)
        }
        throw new Error(result.error || 'We could not submit your verification details.')
      }

      setKycSubmission(result.submission)
      uploadSessionId = null
      clearKycImages()
      setKycInvalidFields([])
      setKycForm({
        fullName: '',
        email: '',
        phone: '',
        title: '',
        gender: '',
        addressLine: '',
        city: '',
        state: '',
        nationality: '',
        postalCode: '',
        dateOfBirth: '',
        nextOfKinLegalName: '',
        nextOfKinAddress: '',
        nextOfKinRelationship: '',
        nextOfKinAge: '',
        governmentIdDocumentType: 'passport',
        governmentId: '',
        accountType: '',
        employmentType: '',
        annualIncomeRange: '',
        consent: false,
      })
      setKycSuccess('Your details and document images were securely submitted for staff review.')
    } catch (error) {
      if (uploadSessionId) {
        try {
          const cleanupResponse = await fetch(apiPath('kyc/uploads'), {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ uploadSessionId }),
          })
          if (!cleanupResponse.ok) throw new Error()
        } catch {
          setKycError(`${error.message || 'We could not reach the verification service. Please try again.'} Incomplete uploads could not be cleaned up.`)
          return
        }
      }
      setKycError(error.message || 'We could not reach the verification service. Please try again.')
    } finally {
      setIsSubmittingKyc(false)
      setKycUploadProgress('')
    }
  }

  const handleKycInvalid = (event) => {
    setKycValidationAttempted(true)
    const form = event.currentTarget
    const invalidNames = Array.from(form.querySelectorAll(':invalid'))
      .map((field) => field.name)
      .filter(Boolean)
    setKycInvalidFields((currentFields) => [...new Set([...currentFields, ...invalidNames])])
  }

  const focusKycField = (fieldName) => {
    const form = document.getElementById('kyc-submission-form')
    const field = form?.querySelector(`[name="${fieldName}"]`)
    const focusTarget = field?.type === 'file' ? field.closest('label') : field
    focusTarget?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    focusTarget?.focus({ preventScroll: true })
  }

  const handleKycDelete = async () => {
    if (!window.confirm('Request staff approval to delete your KYC submission? Your details will remain stored until the request is reviewed.')) return

    setIsDeletingKyc(true)
    setKycError('')
    setKycSuccess('')
    try {
      const response = await fetch(apiPath('kyc'), { method: 'DELETE' })
      const result = await response.json()
      if (!response.ok) {
        setKycError(result.error || 'We could not delete your verification details.')
        return
      }
      setKycSubmission((current) => current
        ? { ...current, deletion_requested_at: result.deletion_requested_at }
        : current)
      setKycSuccess('Your deletion request was sent. Your KYC details will remain stored until authorized staff reviews it.')
    } catch {
      setKycError('We could not reach the verification service. Please try again.')
    } finally {
      setIsDeletingKyc(false)
    }
  }

  if (isLoading) return <FullScreenLoader label="Loading your account…" />

  return (
    <section className={pageClass}>
      <PageIntro
        eyebrow={requestPage?.section || (isTransactionsHub ? 'Transactions' : isSettingsPage ? 'Account settings' : isKycPage ? 'Account verification' : isSupportPage ? 'Support' : 'Your dashboard')}
        title={path === '/dashboard'
          ? profile ? `Welcome back, ${profile.firstName || profile.username}.` : 'Your account dashboard.'
          : requestPage?.title || (isTransactionsHub ? 'Transaction requests' : isSettingsPage ? 'Your account settings.' : isKycPage ? 'KYC verification status' : isSupportPage ? 'How can we help?' : 'Your account dashboard.')}
        lead={path === '/dashboard'
          ? 'Manage your account and find practical next steps.'
          : requestPage?.description || (isTransactionsHub
            ? 'Review your transfer, deposit, and currency inquiry records. Requests here do not move funds.'
            : isSettingsPage
              ? 'Review the account details associated with your profile.'
              : isKycPage
                ? 'Submit your details and required encrypted images for review by authorized staff.'
              : isSupportPage
                ? 'Contact the support team or review practical guidance.'
                : 'Manage your account and find practical next steps.')}
      />
      {error ? (
        <div role="alert" className="mt-10 border-l-2 border-brand bg-paper-deep p-6 text-muted">
          {error}
          <p className="mt-4"><Link className="font-semibold text-brand underline underline-offset-4" to="/login">Return to sign in</Link></p>
        </div>
      ) : profile ? (
        <>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            aria-controls="dashboard-sidebar"
            aria-expanded={isMobileSidebarOpen}
            className="mb-5 inline-flex items-center gap-2 rounded-md border border-line bg-surface px-4 py-3 font-semibold text-ink transition-colors hover:border-brand lg:hidden"
          >
            <Menu size={18} aria-hidden="true" /> Dashboard menu
          </button>
          <div className="mt-10 grid items-start gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
            {isMobileSidebarOpen && (
              <button
                type="button"
                onClick={() => setIsMobileSidebarOpen(false)}
                className="fixed inset-0 z-[55] bg-ink/40 lg:hidden"
                aria-label="Close dashboard menu"
              />
            )}
            <aside
              ref={sidebarRef}
              id="dashboard-sidebar"
              role={isMobileSidebarOpen ? 'dialog' : undefined}
              aria-modal={isMobileSidebarOpen || undefined}
              aria-label="Dashboard sidebar"
              className={`invisible fixed inset-y-0 left-0 z-[60] w-80 max-w-[85vw] overflow-y-auto border-r border-line bg-paper-deep p-6 shadow-xl transition-transform duration-300 lg:visible lg:sticky lg:top-24 lg:z-auto lg:h-fit lg:w-auto lg:max-w-none lg:translate-x-0 lg:overflow-visible lg:border-y lg:border-r-0 lg:shadow-none ${isMobileSidebarOpen ? 'visible translate-x-0' : '-translate-x-full'}`}
            >
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm font-semibold text-brand">Account profile</p>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setIsMobileSidebarOpen(false)}
                  aria-label="Close dashboard menu"
                  className="grid h-10 w-10 place-items-center rounded-md border border-line text-ink hover:border-brand lg:hidden"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              <h2 className="mt-3 text-xl text-ink">{profile.firstName} {profile.lastName}</h2>
              <dl className="mt-5 divide-y divide-line border-y border-line">
                <div className="py-3">
                  <dt className="text-sm text-muted">Email</dt>
                  <dd className="mt-1 break-words font-semibold text-ink">{profile.email}</dd>
                </div>
                <div className="py-3">
                  <dt className="text-sm text-muted">Username</dt>
                  <dd className="mt-1 font-semibold text-ink">{profile.username}</dd>
                </div>
              </dl>
              <p className="mt-5 flex items-center justify-between text-sm text-muted">
                <span>Case records</span>
                <span className="font-semibold text-ink">{areCasesLoading ? '…' : cases.length}</span>
              </p>
              <nav className="mt-5 border-t border-line pt-4" aria-label="Dashboard navigation">
                {dashboardMenuSections.map((section) => (
                  <div key={section.title} className="mt-5 first:mt-0">
                    <h3 className="mb-2 px-3 text-xs font-bold uppercase tracking-wider text-muted">{section.title}</h3>
                    <ul className="space-y-1">
                      {section.items.map((item) => (
                        <li key={item.to}>
                          <Link
                            to={item.to}
                            onClick={() => setIsMobileSidebarOpen(false)}
                            aria-current={path === item.to ? 'page' : undefined}
                            className={`block rounded-sm px-3 py-2 text-sm transition-colors hover:bg-white hover:text-brand ${path === item.to ? 'bg-white font-semibold text-brand' : 'font-medium text-ink'}`}
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <div className="mt-5 border-t border-line pt-4">
                  <Link to="/dashboard#your-cases" onClick={() => setIsMobileSidebarOpen(false)} className="block rounded-sm px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-white hover:text-brand">Your cases</Link>
                  <Link to="/dashboard#new-case" onClick={() => setIsMobileSidebarOpen(false)} className="mt-1 block rounded-sm px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-white hover:text-brand">Submit a case</Link>
                  <Link to="/how-it-works" onClick={() => setIsMobileSidebarOpen(false)} className="mt-1 block rounded-sm px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-white hover:text-brand">Safe next steps</Link>
                </div>
              </nav>
              {error && <p role="alert" className="mt-4 text-sm font-semibold text-brand">{error}</p>}
              <button type="button" onClick={handleSignOut} disabled={isSigningOut} className="mt-5 w-full rounded-md border border-line px-4 py-3 font-semibold text-ink transition-colors hover:border-brand disabled:opacity-60">
                {isSigningOut ? <LoadingIndicator label="Signing out…" /> : 'Sign out'}
              </button>
            </aside>

            <div className="min-w-0">
            {path === '/dashboard' && (
              <>
                {kycSubmission ? (
                  <PostKycDashboard
                    profile={profile}
                    kycSubmission={kycSubmission}
                    cases={cases}
                    requests={requests}
                    areCasesLoading={areCasesLoading}
                    areRequestsLoading={areRequestsLoading}
                  />
                ) : (
                  <>
                    <section className="border-l-2 border-brand bg-paper-deep p-6 sm:p-8" aria-labelledby="dashboard-cases-title">
                      <p className="text-sm font-semibold text-brand">Case tracking</p>
                      <h2 id="dashboard-cases-title" className="mt-3 text-2xl text-ink">Submit and follow your case records.</h2>
                      <p className="mt-3 leading-7 text-muted">Your cases are private to your account. Status updates appear here when the support team updates them. For urgent payment issues, contact your bank or payment provider through its official channel.</p>
                      <Link to="/how-it-works" className="mt-5 inline-flex items-center gap-2 font-semibold text-brand underline underline-offset-4">
                        Review safe next steps <ArrowRight size={17} />
                      </Link>
                    </section>

                    <section className="mt-8 border-y border-line bg-surface p-6 sm:p-8" aria-labelledby="dashboard-kyc-title">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold text-brand">KYC Verification</p>
                          <h2 id="dashboard-kyc-title" className="mt-2 text-2xl text-ink">Submit your identity details.</h2>
                        </div>
                        <span className="rounded-full bg-paper-deep px-3 py-1 text-sm font-semibold text-ink">
                          {isKycLoading ? 'Loading status…' : kycError ? 'Status unavailable' : 'Not submitted'}
                        </span>
                      </div>
                      <p className="mt-4 leading-7 text-muted">Registration does not verify your identity. Authorized staff review KYC details and documents and update your verification status. Submissions are retained for up to 365 days and can be deleted sooner.</p>
                      <Link to="/dashboard/kyc" className="mt-5 inline-flex items-center gap-2 font-semibold text-brand underline underline-offset-4">
                        Complete KYC details <ArrowRight size={17} />
                      </Link>
                    </section>
                  </>
                )}

          <section id="your-cases" className="mt-12 scroll-mt-24" aria-labelledby="your-cases-title">
            <p className="text-sm font-semibold text-brand">Your account</p>
            <h2 id="your-cases-title" className="mt-2 text-3xl text-ink">Your cases</h2>
            {casesError && <p role="alert" className="mt-4 border-l-2 border-brand bg-paper-deep p-4 text-muted">{casesError}</p>}
            {areCasesLoading ? (
              <LoadingIndicator label="Loading your cases…" className="mt-5 text-muted" />
            ) : cases.length ? (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {cases.map((caseRecord) => (
                  <article key={caseRecord.id} className="border-y border-line bg-surface p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-brand">{caseRecord.reference}</p>
                        <h3 className="mt-2 text-xl text-ink">{caseRecord.title}</h3>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-sm font-semibold ${caseStatusClasses[caseRecord.status] || caseStatusClasses.submitted}`}>
                        {caseStatusLabels[caseRecord.status] || 'Submitted'}
                      </span>
                    </div>
                    <p className="mt-3 text-sm text-muted">
                      {caseCategoryLabels[caseRecord.category] || 'Other'}
                      {' · '}Submitted {formatCaseDate(caseRecord.created_at)}
                      {caseRecord.incident_date && ` · Incident ${formatCaseDate(caseRecord.incident_date)}`}
                    </p>
                    <p className="mt-4 whitespace-pre-wrap break-words leading-7 text-muted">{caseRecord.summary}</p>
                  </article>
                ))}
              </div>
            ) : !casesError ? (
              <p className="mt-5 border-l-2 border-line bg-surface p-5 text-muted">You have not submitted a case yet.</p>
            ) : null}
          </section>

          <section id="new-case" className="mt-12 scroll-mt-24 grid gap-8 lg:grid-cols-[1.2fr_.8fr]">
            <form onSubmit={handleCaseSubmit} className="border-y border-line bg-surface p-6 sm:p-8">
              <p className="text-sm font-semibold text-brand">New case record</p>
              <h2 className="mt-2 text-2xl text-ink">Tell us what happened.</h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <label className="grid gap-2 text-sm font-semibold text-ink">
                  Case title
                  <input
                    required
                    maxLength={120}
                    value={caseForm.title}
                    onChange={(event) => setCaseForm({ ...caseForm, title: event.target.value })}
                    className="min-h-12 rounded-md border border-line bg-white px-3 font-normal"
                    placeholder="A short description"
                  />
                </label>
                <label className="grid gap-2 text-sm font-semibold text-ink">
                  Type of incident
                  <select
                    required
                    value={caseForm.category}
                    onChange={(event) => setCaseForm({ ...caseForm, category: event.target.value })}
                    className="min-h-12 rounded-md border border-line bg-white px-3 font-normal"
                  >
                    {Object.entries(caseCategoryLabels).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-2 text-sm font-semibold text-ink sm:col-span-2">
                  Approximate incident date (optional)
                  <input
                    type="date"
                    value={caseForm.incidentDate}
                    onChange={(event) => setCaseForm({ ...caseForm, incidentDate: event.target.value })}
                    className="min-h-12 rounded-md border border-line bg-white px-3 font-normal"
                  />
                </label>
                <label className="grid gap-2 text-sm font-semibold text-ink sm:col-span-2">
                  What happened?
                  <textarea
                    required
                    minLength={10}
                    maxLength={3000}
                    rows={5}
                    value={caseForm.summary}
                    onChange={(event) => setCaseForm({ ...caseForm, summary: event.target.value })}
                    className="rounded-md border border-line bg-white px-3 py-3 font-normal"
                    placeholder="Share a brief description. Do not include passwords or sensitive account details."
                  />
                </label>
              </div>
              {caseError && <p role="alert" className="mt-4 text-sm font-semibold text-brand">{caseError}</p>}
              {caseSuccess && <p role="status" className="mt-4 text-sm font-semibold text-emerald-800">{caseSuccess}</p>}
              <button type="submit" disabled={isSubmittingCase} className="mt-6 rounded-md bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-strong disabled:opacity-60">
                {isSubmittingCase ? <LoadingIndicator label="Submitting…" /> : 'Submit case'}
              </button>
            </form>

            <aside className="h-fit border-l-2 border-brand bg-paper-deep p-6 sm:p-8">
              <p className="text-sm font-semibold text-brand">Protect your information</p>
              <h2 className="mt-2 text-2xl text-ink">Keep sensitive details out.</h2>
              <p className="mt-4 leading-7 text-muted">Do not include passwords, one-time codes, full card or account numbers, or wallet recovery phrases. This form is not an emergency service and submitting a case does not guarantee a recovery.</p>
              <Link to="/contact" className="mt-5 inline-flex items-center gap-2 font-semibold text-brand underline underline-offset-4">
                Contact support <ArrowRight size={17} />
              </Link>
            </aside>
          </section>

          <div className="mt-8 border-y border-line py-5">
            <Link to="/contact" className="inline-flex items-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-strong">
              Contact support <ArrowRight size={17} />
            </Link>
          </div>
              </>
            )}

            {requestPage && (
              <AccountRequestPage
                config={requestPage}
                requests={requests}
                isLoading={areRequestsLoading}
                listError={requestsError}
                summary={requestSummary}
                setSummary={setRequestSummary}
                onSubmit={handleAccountRequestSubmit}
                isSubmitting={isSubmittingRequest}
                error={requestError}
                success={requestSuccess}
              />
            )}

            {isTransactionsHub && (
              <>
                <section className="grid gap-4 sm:grid-cols-2" aria-label="Transaction request types">
                  {dashboardMenuSections[1].items.map((item) => (
                    <Link key={item.to} to={item.to} onClick={() => setIsMobileSidebarOpen(false)} className="border-y border-line bg-surface p-5 transition-colors hover:border-brand">
                      <h2 className="text-xl font-semibold text-ink">{item.label}</h2>
                      <p className="mt-2 text-sm leading-6 text-muted">Open a request record. This does not move funds.</p>
                    </Link>
                  ))}
                </section>
                <section className="mt-12" aria-labelledby="transaction-records-title">
                  <h2 id="transaction-records-title" className="text-3xl text-ink">Your transaction requests</h2>
                  <AccountRequestList
                    requests={requests}
                    isLoading={areRequestsLoading}
                    error={requestsError}
                    filter={(type) => transactionRequestTypes.has(type)}
                  />
                </section>
              </>
            )}

            {isSettingsPage && profile && (
              <section className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(260px,.8fr)]" aria-labelledby="account-settings-title">
                <div className="border-y border-line bg-surface p-6 sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
                    <div>
                      <p className="text-sm font-semibold text-brand">Account profile</p>
                      <h2 id="account-settings-title" className="mt-2 text-2xl text-ink">Personal information</h2>
                      <p className="mt-2 leading-6 text-muted">Update the details associated with your account.</p>
                    </div>
                    <span className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm font-medium text-muted">
                      <UserRound size={16} aria-hidden="true" />
                      Profile on file
                    </span>
                  </div>
                  <form onSubmit={handleProfileSubmit} className="mt-6 space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <label className="block text-sm font-medium text-ink">
                        First name
                        <input
                          type="text"
                          name="firstName"
                          value={profileForm.firstName}
                          onChange={handleProfileChange}
                          required
                          maxLength={100}
                          autoComplete="given-name"
                          className="mt-2 h-12 w-full rounded-sm border border-line bg-white px-4 font-normal outline-none focus:border-brand"
                        />
                      </label>
                      <label className="block text-sm font-medium text-ink">
                        Last name
                        <input
                          type="text"
                          name="lastName"
                          value={profileForm.lastName}
                          onChange={handleProfileChange}
                          required
                          maxLength={100}
                          autoComplete="family-name"
                          className="mt-2 h-12 w-full rounded-sm border border-line bg-white px-4 font-normal outline-none focus:border-brand"
                        />
                      </label>
                      <label className="block text-sm font-medium text-ink">
                        Username
                        <input
                          type="text"
                          name="username"
                          value={profileForm.username}
                          onChange={handleProfileChange}
                          required
                          minLength={3}
                          maxLength={30}
                          pattern="[A-Za-z0-9_]{3,30}"
                          autoComplete="username"
                          aria-describedby="settings-username-help"
                          className="mt-2 h-12 w-full rounded-sm border border-line bg-white px-4 font-normal outline-none focus:border-brand"
                        />
                        <span id="settings-username-help" className="mt-1 block font-normal text-muted">3–30 letters, numbers, or underscores.</span>
                      </label>
                      <label className="block text-sm font-medium text-ink">
                        Phone (optional)
                        <input
                          type="tel"
                          name="phone"
                          value={profileForm.phone}
                          onChange={handleProfileChange}
                          maxLength={30}
                          autoComplete="tel"
                          className="mt-2 h-12 w-full rounded-sm border border-line bg-white px-4 font-normal outline-none focus:border-brand"
                        />
                      </label>
                      <div className="sm:col-span-2">
                        <p className="text-sm font-medium text-ink">Email address</p>
                        <p className="mt-2 break-words border border-line bg-paper-deep px-4 py-3 font-semibold text-ink">{profile.email || 'Not provided'}</p>
                        <p className="mt-1 text-sm text-muted">Email changes aren’t available in this settings form.</p>
                      </div>
                    </div>
                    {profileError && <p role="alert" className="text-sm font-semibold text-brand">{profileError}</p>}
                    {profileSuccess && <p role="status" className="text-sm font-semibold text-emerald-800">{profileSuccess}</p>}
                    <button
                      type="submit"
                      disabled={isSavingProfile}
                      className="rounded-md bg-brand px-5 py-3 font-semibold text-white transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSavingProfile ? 'Saving…' : 'Save changes'}
                    </button>
                  </form>
                </div>
                <aside className="flex flex-col border-y border-line bg-surface p-6 sm:p-8" aria-labelledby="account-security-title">
                  <p className="text-sm font-semibold text-brand">Account access</p>
                  <h2 id="account-security-title" className="mt-2 text-2xl text-ink">Sign-in &amp; security</h2>
                  <p className="mt-3 leading-7 text-muted">This settings page supports profile updates. Password changes and multi-factor authentication aren’t currently available here.</p>
                  <div className="mt-6 border-t border-line pt-5">
                    <p className="font-semibold text-ink">Need sign-in help?</p>
                    <p className="mt-2 leading-6 text-muted">Contact support if you can’t access your account.</p>
                    <Link to="/dashboard/support" className="mt-5 inline-flex items-center gap-2 font-semibold text-brand underline underline-offset-4">
                      Go to support <ArrowRight size={17} />
                    </Link>
                  </div>
                </aside>
              </section>
            )}

            {isKycPage && (
              <div className="mt-8">
                {isKycLoading ? (
                  <LoadingIndicator label="Loading KYC status…" className="text-muted" />
                ) : kycSubmission ? (
                  <section className="border-l-2 border-brand bg-paper-deep p-6 sm:p-8" aria-labelledby="kyc-status-title">
                    <p className="text-sm font-semibold text-brand">Submission status</p>
                    <h2 id="kyc-status-title" className="mt-2 text-2xl text-ink">{kycStatusLabels[kycSubmission.status] || 'Submitted'}</h2>
                    <p className="mt-3 leading-7 text-muted">Your submission has been saved for staff review. Government IDs and uploaded images are encrypted and are not shown in the dashboard. Authorized staff will review your documents and update your verification status.</p>
                    <dl className="mt-5 grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
                      <div>
                        <dt className="text-sm text-muted">Submitted</dt>
                        <dd className="mt-1 font-semibold text-ink">{formatCaseDate(kycSubmission.created_at)}</dd>
                      </div>
                      <div>
                        <dt className="text-sm text-muted">Scheduled deletion</dt>
                        <dd className="mt-1 font-semibold text-ink">{formatCaseDate(kycSubmission.expires_at)}</dd>
                      </div>
                    </dl>
                    {kycSubmission.deletion_requested_at && (
                      <p role="status" className="mt-5 border-l-2 border-amber-600 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
                        Your deletion request was submitted on {formatCaseDate(kycSubmission.deletion_requested_at)}. Your details remain stored until authorized staff approves or denies the request.
                      </p>
                    )}
                    {kycSuccess && <p role="status" className="mt-4 text-sm font-semibold text-emerald-800">{kycSuccess}</p>}
                    {kycError && <p role="alert" className="mt-4 text-sm font-semibold text-brand">{kycError}</p>}
                    <button type="button" onClick={handleKycDelete} disabled={isDeletingKyc || Boolean(kycSubmission.deletion_requested_at)} className="mt-6 rounded-md border border-line px-5 py-3 font-semibold text-ink transition-colors hover:border-brand disabled:opacity-60">
                      {isDeletingKyc ? <LoadingIndicator label="Requesting approval…" /> : kycSubmission.deletion_requested_at ? 'Deletion request pending staff review' : 'Request deletion of my KYC details'}
                    </button>
                  </section>
                ) : (
                  <form
                    id="kyc-submission-form"
                    onSubmit={handleKycSubmit}
                    onInvalidCapture={handleKycInvalid}
                    onChangeCapture={(event) => {
                      setKycError('')
                      if (event.target.name) {
                        const changedField = event.target
                        window.setTimeout(() => {
                          if (changedField.checkValidity()) {
                            setKycInvalidFields((currentFields) => currentFields.filter((field) => field !== changedField.name))
                          }
                        }, 0)
                      }
                    }}
                    className={`border-y border-line bg-surface p-6 sm:p-8 ${kycValidationAttempted ? 'kyc-validation-attempted' : ''}`}
                  >
                    <div className="border-b border-line pb-5">
                      <p className="text-sm font-semibold text-brand">Account information</p>
                      <h2 id="kyc-status-title" className="mt-2 text-2xl text-ink">KYC information</h2>
                      <p className="mt-2 leading-7 text-muted">These details and documents are securely stored for manual review by authorized staff, who determine and update your verification status.</p>
                    </div>
                    {kycValidationAttempted && (
                      <div role="status" className="mt-5 border-l-2 border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">
                        <p>Please complete the fields outlined in red and correct any format errors.</p>
                        {kycInvalidFields.length > 0 && (
                          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                            {kycInvalidFields.map((fieldName) => (
                              <li key={fieldName}>
                                <button
                                  type="button"
                                  onClick={() => focusKycField(fieldName)}
                                  className="font-semibold underline underline-offset-2"
                                >
                                  {kycFieldLabels[fieldName] || fieldName}
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                    <fieldset className="mt-6">
                      <legend className="text-lg font-semibold text-ink">Personal details</legend>
                      <div className="mt-4 grid gap-5 sm:grid-cols-2">
                        <label className="grid gap-2 text-sm font-semibold text-ink">
                          Full name
                          <input name="fullName" aria-invalid={kycInvalidFields.includes('fullName') || undefined} required maxLength={160} pattern=".*\S.*" autoComplete="name" value={kycForm.fullName} onChange={(event) => setKycForm({ ...kycForm, fullName: event.target.value })} className="min-h-12 rounded-md border border-line bg-white px-3 font-normal" />
                        </label>
                        <label className="grid gap-2 text-sm font-semibold text-ink">
                          Email
                          <input name="email" aria-invalid={kycInvalidFields.includes('email') || undefined} required type="email" maxLength={254} autoComplete="email" value={kycForm.email} onChange={(event) => setKycForm({ ...kycForm, email: event.target.value })} className="min-h-12 rounded-md border border-line bg-white px-3 font-normal" />
                        </label>
                        <label className="grid gap-2 text-sm font-semibold text-ink">
                          Phone
                          <input name="phone" aria-invalid={kycInvalidFields.includes('phone') || undefined} required type="tel" maxLength={30} pattern="(?=(?:[^0-9]*[0-9]){7,15}[^0-9]*$)[+]?[0-9 ()-]{7,30}" autoComplete="tel" value={kycForm.phone} onChange={(event) => setKycForm({ ...kycForm, phone: event.target.value })} className="min-h-12 rounded-md border border-line bg-white px-3 font-normal" placeholder="+1 555 555 5555" />
                        </label>
                        <label className="grid gap-2 text-sm font-semibold text-ink">
                          Title
                          <select name="title" aria-invalid={kycInvalidFields.includes('title') || undefined} required value={kycForm.title} onChange={(event) => setKycForm({ ...kycForm, title: event.target.value })} className="min-h-12 rounded-md border border-line bg-white px-3 font-normal">
                            <option value="">Select a title</option>
                            {kycTitleOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                          </select>
                        </label>
                        <label className="grid gap-2 text-sm font-semibold text-ink">
                          Gender
                          <select name="gender" aria-invalid={kycInvalidFields.includes('gender') || undefined} required value={kycForm.gender} onChange={(event) => setKycForm({ ...kycForm, gender: event.target.value })} className="min-h-12 rounded-md border border-line bg-white px-3 font-normal">
                            <option value="">Select gender</option>
                            {kycGenderOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                          </select>
                        </label>
                        <label className="grid gap-2 text-sm font-semibold text-ink sm:col-span-2">
                          Date of birth
                          <input name="dateOfBirth" aria-invalid={kycInvalidFields.includes('dateOfBirth') || undefined} required type="date" max={latestAllowedKycBirthDate} autoComplete="bday" value={kycForm.dateOfBirth} onChange={(event) => setKycForm({ ...kycForm, dateOfBirth: event.target.value })} className="min-h-12 rounded-md border border-line bg-white px-3 font-normal" />
                        </label>
                      </div>
                    </fieldset>

                    <fieldset className="mt-8 border-t border-line pt-6">
                      <legend className="text-lg font-semibold text-ink">Your address</legend>
                      <p className="mt-2 text-sm leading-6 text-muted">Your location information is required for identification.</p>
                      <div className="mt-4 grid gap-5 sm:grid-cols-2">
                        <label className="grid gap-2 text-sm font-semibold text-ink">
                          Address line
                          <input name="addressLine" aria-invalid={kycInvalidFields.includes('addressLine') || undefined} required maxLength={200} pattern=".*\S.*" autoComplete="street-address" value={kycForm.addressLine} onChange={(event) => setKycForm({ ...kycForm, addressLine: event.target.value })} className="min-h-12 rounded-md border border-line bg-white px-3 font-normal" />
                        </label>
                        <label className="grid gap-2 text-sm font-semibold text-ink">
                          City
                          <input name="city" aria-invalid={kycInvalidFields.includes('city') || undefined} required maxLength={100} pattern=".*\S.*" autoComplete="address-level2" value={kycForm.city} onChange={(event) => setKycForm({ ...kycForm, city: event.target.value })} className="min-h-12 rounded-md border border-line bg-white px-3 font-normal" />
                        </label>
                        <label className="grid gap-2 text-sm font-semibold text-ink">
                          State / province / region
                          <input name="state" aria-invalid={kycInvalidFields.includes('state') || undefined} required maxLength={100} pattern=".*\S.*" autoComplete="address-level1" value={kycForm.state} onChange={(event) => setKycForm({ ...kycForm, state: event.target.value })} className="min-h-12 rounded-md border border-line bg-white px-3 font-normal" />
                        </label>
                        <label className="grid gap-2 text-sm font-semibold text-ink">
                          Nationality
                          <input name="nationality" aria-invalid={kycInvalidFields.includes('nationality') || undefined} required maxLength={100} pattern=".*\S.*" autoComplete="country-name" value={kycForm.nationality} onChange={(event) => setKycForm({ ...kycForm, nationality: event.target.value })} className="min-h-12 rounded-md border border-line bg-white px-3 font-normal" placeholder="Country of nationality" />
                        </label>
                        <label className="grid gap-2 text-sm font-semibold text-ink sm:col-span-2">
                          ZIP / postal code
                          <input name="postalCode" aria-invalid={kycInvalidFields.includes('postalCode') || undefined} required minLength={2} maxLength={16} pattern="[A-Za-z0-9][A-Za-z0-9 -]{1,15}" autoComplete="postal-code" value={kycForm.postalCode} onChange={(event) => setKycForm({ ...kycForm, postalCode: event.target.value })} className="min-h-12 rounded-md border border-line bg-white px-3 font-normal" />
                        </label>
                      </div>
                    </fieldset>

                    <fieldset className="mt-8 border-t border-line pt-6">
                      <legend className="text-lg font-semibold text-ink">Registered Next of Kin</legend>
                      <p className="mt-2 text-sm leading-6 text-muted">Information about your beneficiary.</p>
                      <div className="mt-4 grid gap-5 sm:grid-cols-2">
                        <label className="grid gap-2 text-sm font-semibold text-ink">
                          Beneficiary legal name
                          <input name="nextOfKinLegalName" aria-invalid={kycInvalidFields.includes('nextOfKinLegalName') || undefined} required maxLength={160} pattern=".*\S.*" autoComplete="off" value={kycForm.nextOfKinLegalName} onChange={(event) => setKycForm({ ...kycForm, nextOfKinLegalName: event.target.value })} className="min-h-12 rounded-md border border-line bg-white px-3 font-normal" />
                        </label>
                        <label className="grid gap-2 text-sm font-semibold text-ink">
                          Next of kin address
                          <input name="nextOfKinAddress" aria-invalid={kycInvalidFields.includes('nextOfKinAddress') || undefined} required maxLength={200} pattern=".*\S.*" autoComplete="off" value={kycForm.nextOfKinAddress} onChange={(event) => setKycForm({ ...kycForm, nextOfKinAddress: event.target.value })} className="min-h-12 rounded-md border border-line bg-white px-3 font-normal" />
                        </label>
                        <label className="grid gap-2 text-sm font-semibold text-ink">
                          Relationship
                          <input name="nextOfKinRelationship" aria-invalid={kycInvalidFields.includes('nextOfKinRelationship') || undefined} required maxLength={100} pattern=".*\S.*" autoComplete="off" value={kycForm.nextOfKinRelationship} onChange={(event) => setKycForm({ ...kycForm, nextOfKinRelationship: event.target.value })} className="min-h-12 rounded-md border border-line bg-white px-3 font-normal" />
                        </label>
                        <label className="grid gap-2 text-sm font-semibold text-ink">
                          Age
                          <input name="nextOfKinAge" aria-invalid={kycInvalidFields.includes('nextOfKinAge') || undefined} required type="number" min={0} max={120} step={1} value={kycForm.nextOfKinAge} onChange={(event) => setKycForm({ ...kycForm, nextOfKinAge: event.target.value })} className="min-h-12 rounded-md border border-line bg-white px-3 font-normal" placeholder="e.g. 35" />
                        </label>
                      </div>
                    </fieldset>

                    <fieldset className="mt-8 border-t border-line pt-6">
                      <legend className="text-lg font-semibold text-ink">Document Upload</legend>
                      <p className="mt-2 text-sm leading-6 text-muted">Select the government-issued document you are providing. Upload clear images of both sides, a selfie holding the same document, and a passport photograph.</p>
                      <div className="mt-4 grid gap-3 sm:grid-cols-3">
                        {kycDocumentTypes.map(([value, label, Icon]) => (
                          <button
                            key={value}
                            type="button"
                            aria-pressed={kycForm.governmentIdDocumentType === value}
                            onClick={() => setKycForm({ ...kycForm, governmentIdDocumentType: value })}
                            className={`flex min-h-20 flex-col items-center justify-center gap-2 rounded-md border px-3 py-4 text-sm font-semibold transition-colors ${kycForm.governmentIdDocumentType === value ? 'border-brand bg-brand/5 text-brand ring-1 ring-brand' : 'border-line bg-white text-ink hover:border-brand'}`}
                          >
                            <Icon size={20} aria-hidden="true" />
                            {label}
                          </button>
                        ))}
                      </div>
                      <div className="mt-5 rounded-md border border-line bg-paper-deep p-4">
                        <p className="flex items-center gap-2 text-sm font-semibold text-ink"><Info size={17} className="text-brand" aria-hidden="true" /> To avoid delays during review</p>
                        <ul className="mt-3 grid gap-2 text-sm leading-6 text-muted">
                          {[
                            'Your chosen document must not be expired.',
                            'Make sure the document is in good condition and clearly visible.',
                            'Use even lighting and avoid glare or reflections.',
                            'Include the full document in each image.',
                          ].map((guidance) => (
                            <li key={guidance} className="flex items-start gap-2">
                              <CheckCircle2 size={16} className="mt-1 shrink-0 text-brand" aria-hidden="true" />
                              <span>{guidance}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="mt-5 grid gap-5 md:grid-cols-2">
                        {[
                          ['front', 'Upload front side', kycFrontImageInputRef, kycImages.front],
                          ['back', 'Upload back side', kycBackImageInputRef, kycImages.back],
                        ].map(([side, label, inputRef, image]) => (
                          <div key={side}>
                            <label htmlFor={`kyc-document-${side}`} className="mb-2 block text-sm font-semibold text-ink">
                              {label} <span className="text-red-600" aria-hidden="true">*</span>
                            </label>
                            <label htmlFor={`kyc-document-${side}`} tabIndex={-1} className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-line bg-white px-4 py-5 text-center transition-colors hover:border-brand focus-within:border-brand">
                              <input
                                ref={inputRef}
                                id={`kyc-document-${side}`}
                                name={`${side}Image`}
                                aria-invalid={kycInvalidFields.includes(`${side}Image`) || undefined}
                                type="file"
                                required
                                accept="image/jpeg,image/png,image/webp,image/gif,image/bmp"
                                onChange={(event) => handleKycImageChange(side, event)}
                                className="sr-only"
                              />
                              {kycImagePreviews[side]
                                ? <img src={kycImagePreviews[side]} alt={`${label} preview`} className="mb-2 h-36 max-w-full object-contain" />
                                : <UploadCloud size={28} className="text-muted" aria-hidden="true" />}
                              <span className="mt-2 text-sm font-semibold text-ink">{image?.name || 'Click to upload or drag and drop'}</span>
                              <span className="mt-1 text-xs text-muted">JPEG, PNG, WebP, GIF, or BMP (max. 10 MB)</span>
                            </label>
                          </div>
                        ))}
                      </div>
                      <div className="mt-5 grid gap-5 md:grid-cols-2">
                        <div>
                          <label htmlFor="kyc-document-selfie" className="mb-2 block text-sm font-semibold text-ink">
                            Upload selfie holding your document <span className="text-red-600" aria-hidden="true">*</span>
                          </label>
                          <p className="mb-2 min-h-12 text-xs leading-5 text-muted">Take a clear photo holding the same document selected above. Your face and the document must both be fully visible.</p>
                          <label htmlFor="kyc-document-selfie" tabIndex={-1} className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-line bg-white px-4 py-5 text-center transition-colors hover:border-brand focus-within:border-brand">
                            <input
                              ref={kycSelfieInputRef}
                              id="kyc-document-selfie"
                              name="selfieImage"
                              aria-invalid={kycInvalidFields.includes('selfieImage') || undefined}
                              type="file"
                              required
                              accept="image/jpeg,image/png,image/webp,image/gif,image/bmp"
                              onChange={(event) => handleKycImageChange('selfie', event)}
                              className="sr-only"
                            />
                            {kycImagePreviews.selfie
                              ? <img src={kycImagePreviews.selfie} alt="Selfie preview" className="mb-2 h-36 max-w-full object-contain" />
                              : <Contact size={28} className="text-muted" aria-hidden="true" />}
                            <span className="mt-2 text-sm font-semibold text-ink">{kycImages.selfie?.name || 'Click to upload or drag and drop'}</span>
                            <span className="mt-1 text-xs text-muted">JPEG, PNG, WebP, GIF, or BMP (max. 10 MB)</span>
                          </label>
                        </div>
                        <div>
                          <label htmlFor="kyc-passport-photo" className="mb-2 block text-sm font-semibold text-ink">
                            Upload Passport Photograph <span className="text-red-600" aria-hidden="true">*</span>
                          </label>
                          <p className="mb-2 min-h-12 text-xs leading-5 text-muted">Use a recent, front-facing photo with your face clearly visible.</p>
                          <label htmlFor="kyc-passport-photo" tabIndex={-1} className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-line bg-white px-4 py-5 text-center transition-colors hover:border-brand focus-within:border-brand">
                            <input
                              ref={kycPassportPhotoInputRef}
                              id="kyc-passport-photo"
                              name="passportPhotoImage"
                              aria-invalid={kycInvalidFields.includes('passportPhotoImage') || undefined}
                              type="file"
                              required
                              accept="image/jpeg,image/png,image/webp,image/gif,image/bmp"
                              onChange={(event) => handleKycImageChange('passport_photo', event)}
                              className="sr-only"
                            />
                            {kycImagePreviews.passport_photo
                              ? <img src={kycImagePreviews.passport_photo} alt="Passport photograph preview" className="mb-2 h-36 max-w-full object-contain" />
                              : <User size={28} className="text-muted" aria-hidden="true" />}
                            <span className="mt-2 text-sm font-semibold text-ink">{kycImages.passport_photo?.name || 'Click to upload or drag and drop'}</span>
                            <span className="mt-1 text-xs text-muted">JPEG, PNG, WebP, GIF, or BMP (max. 10 MB)</span>
                          </label>
                        </div>
                      </div>
                      <p className="mt-3 text-xs leading-5 text-muted">Each image may be up to 10 MB; the four images may total up to 40 MB. Images are encrypted in your browser and uploaded directly to secure storage.</p>
                      <label className="mt-5 grid gap-2 text-sm font-semibold text-ink">
                        Government ID number
                        <input name="governmentId" aria-invalid={kycInvalidFields.includes('governmentId') || undefined} required type="text" minLength={4} maxLength={32} pattern="[A-Za-z0-9 -]{4,32}" autoComplete="off" value={kycForm.governmentId} onChange={(event) => setKycForm({ ...kycForm, governmentId: event.target.value })} className="min-h-12 rounded-md border border-line bg-white px-3 font-normal" />
                      </label>
                      <p className="mt-2 text-xs leading-5 text-muted">Document images and ID numbers are encrypted before storage and are only available to authorized staff.</p>
                    </fieldset>

                    <fieldset className="mt-8 border-t border-line pt-6">
                      <legend className="text-lg font-semibold text-ink">Employment information</legend>
                      <p className="mt-2 text-sm leading-6 text-muted">Requested for account and facility inquiries.</p>
                      <div className="mt-4 grid gap-5 sm:grid-cols-2">
                        <label className="grid gap-2 text-sm font-semibold text-ink">
                          Account type
                          <select name="accountType" aria-invalid={kycInvalidFields.includes('accountType') || undefined} required value={kycForm.accountType} onChange={(event) => setKycForm({ ...kycForm, accountType: event.target.value })} className="min-h-12 rounded-md border border-line bg-white px-3 font-normal">
                            <option value="">Select account type</option>
                            {kycAccountTypeOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                          </select>
                        </label>
                        <label className="grid gap-2 text-sm font-semibold text-ink">
                          Type of employment
                          <select name="employmentType" aria-invalid={kycInvalidFields.includes('employmentType') || undefined} required value={kycForm.employmentType} onChange={(event) => setKycForm({ ...kycForm, employmentType: event.target.value })} className="min-h-12 rounded-md border border-line bg-white px-3 font-normal">
                            <option value="">Select employment type</option>
                            {kycEmploymentOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                          </select>
                        </label>
                        <label className="grid gap-2 text-sm font-semibold text-ink">
                          Annual income range
                          <select name="annualIncomeRange" aria-invalid={kycInvalidFields.includes('annualIncomeRange') || undefined} required value={kycForm.annualIncomeRange} onChange={(event) => setKycForm({ ...kycForm, annualIncomeRange: event.target.value })} className="min-h-12 rounded-md border border-line bg-white px-3 font-normal">
                            <option value="">Select income range</option>
                            {kycIncomeOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                          </select>
                        </label>
                      </div>
                    </fieldset>
                    <label className="mt-6 flex items-start gap-3 border-t border-line pt-5 text-sm leading-6 text-muted">
                      <input name="consent" aria-invalid={kycInvalidFields.includes('consent') || undefined} required type="checkbox" checked={kycForm.consent} onChange={(event) => setKycForm({ ...kycForm, consent: event.target.checked })} className="mt-1 h-4 w-4 accent-brand" />
                      <span>I consent to storing these details, my encrypted ID number, document images, selfie, and passport photograph for up to 365 days and to having them reviewed by authorized staff. I can request earlier deletion, subject to staff approval.</span>
                    </label>
                    {kycError && <p role="alert" className="mt-4 text-sm font-semibold text-brand">{kycError}</p>}
                    {kycSuccess && <p role="status" className="mt-4 text-sm font-semibold text-emerald-800">{kycSuccess}</p>}
                    <div className="mt-5 border-l-2 border-brand bg-paper-deep p-4 text-sm leading-6 text-muted">
                      Enter your government ID only in the encrypted field above. Do not include passwords, one-time codes, or card/account numbers in other fields. Uploaded images and ID numbers are encrypted before storage and can only be viewed by authorized staff. Staff review is manual; no external identity verification provider is connected.
                    </div>
                    <button type="submit" disabled={isSubmittingKyc} className="mt-6 rounded-md bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-strong disabled:opacity-60">
                      {isSubmittingKyc ? <LoadingIndicator label={kycUploadProgress || 'Submitting details…'} /> : 'Submit details'}
                    </button>
                  </form>
                )}
              </div>
            )}

            {isSupportPage && (
              <section className="mt-8 border-l-2 border-brand bg-paper-deep p-6 sm:p-8" aria-labelledby="dashboard-support-title">
                <p className="text-sm font-semibold text-brand">Support</p>
                <h2 id="dashboard-support-title" className="mt-2 text-2xl text-ink">Contact the support team</h2>
                <p className="mt-3 leading-7 text-muted">Send a general support message or review safe next steps. Never include passwords, one-time codes, complete card or account numbers, or wallet recovery phrases.</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to="/contact" className="inline-flex items-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-strong">Open contact form <ArrowRight size={17} /></Link>
                  <Link to="/how-it-works" className="inline-flex items-center gap-2 rounded-md border border-line px-5 py-3 font-semibold text-ink transition-colors hover:border-brand">Safe next steps <ArrowRight size={17} /></Link>
                </div>
              </section>
            )}

            {!hasDashboardContent && (
              <p role="alert" className="mt-8 border-l-2 border-brand bg-paper-deep p-6 text-muted">This dashboard section is not available.</p>
            )}
            </div>
          </div>
        </>
      ) : null}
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
  if (path === '/reviews') return <ReviewsPage />
  if (path === '/faq') return <FaqPage />
  if (path === '/contact') return <ContactPage />
  if (path === '/register') return <AccountPage mode="register" />
  if (path === '/login') return <AccountPage mode="login" />
  if (path === '/dashboard' || path.startsWith('/dashboard/')) {
    return <DashboardPage key={path} path={path} />
  }

  return (
    <section className={pageClass}>
      <PageIntro eyebrow="Page not found" title="This page took a wrong turn." lead="The page you’re looking for doesn’t exist, but there’s plenty to explore." />
      <Link to="/" className="mt-8 inline-flex items-center gap-2 rounded-md bg-brand px-5 py-3 font-semibold text-white">
        Back to home <ArrowRight size={17} />
      </Link>
    </section>
  )
}
