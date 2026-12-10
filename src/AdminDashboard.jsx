import { useEffect, useState } from 'react'
import LoadingIndicator, { FullScreenLoader } from './LoadingIndicator.jsx'

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')
const apiPath = (path) => `${apiBaseUrl}/api/${path}`
const pageSize = 25
const demoTransactionStatuses = ['pending', 'completed', 'failed']

const recordTypes = [
  ['kyc', 'KYC submissions'],
  ['cases', 'Case records'],
  ['requests', 'Account requests'],
  ['messages', 'Contact messages'],
]

const recordStatuses = {
  kyc: ['pending_review', 'in_review', 'action_required', 'verified', 'rejected'],
  cases: ['submitted', 'in_review', 'action_required', 'resolved'],
  requests: ['submitted', 'in_review', 'action_required', 'resolved'],
  messages: ['new', 'in_review', 'responded', 'closed'],
}

function labelFor(value) {
  return value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function displayTitle(type, record) {
  if (type === 'kyc') return record.full_name
  if (type === 'cases') return record.title
  if (type === 'requests') return record.reference || labelFor(record.request_type)
  return record.name
}

function AdminDashboard() {
  const [access, setAccess] = useState('loading')
  const [recordType, setRecordType] = useState('kyc')
  const [records, setRecords] = useState([])
  const [recordCount, setRecordCount] = useState(0)
  const [offset, setOffset] = useState(0)
  const [selectedId, setSelectedId] = useState('')
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [notes, setNotes] = useState([])
  const [demoAccount, setDemoAccount] = useState(null)
  const [demoTransactions, setDemoTransactions] = useState([])
  const [demoAccountDraft, setDemoAccountDraft] = useState({
    accountLimit: '0',
    usdBalance: '0',
    btcBalance: '0',
    status: 'active',
  })
  const [demoTransactionDraft, setDemoTransactionDraft] = useState({
    transactionType: 'deposit',
    asset: 'USD',
    amount: '',
    description: '',
    status: 'pending',
  })
  const [demoCardDraft, setDemoCardDraft] = useState({
    displayNumber: 'DEMO-0000-0000-0000',
    displayCode: 'N/A',
    expiryDate: '',
  })
  const [noteDraft, setNoteDraft] = useState('')
  const [statusDraft, setStatusDraft] = useState('')
  const [staffLoginEmail, setStaffLoginEmail] = useState('')
  const [staffLoginPassword, setStaffLoginPassword] = useState('')
  const [imageUrls, setImageUrls] = useState({ front: '', back: '' })
  const [isLoadingRecords, setIsLoadingRecords] = useState(true)
  const [isLoadingDetail, setIsLoadingDetail] = useState(false)
  const [isSigningIn, setIsSigningIn] = useState(false)
  const [savingAction, setSavingAction] = useState('')
  const [demoSavingAction, setDemoSavingAction] = useState('')
  const [statusSaved, setStatusSaved] = useState(false)
  const [demoAccountSaved, setDemoAccountSaved] = useState(false)
  const [demoTransactionAdded, setDemoTransactionAdded] = useState(false)
  const [kycDeletionDecision, setKycDeletionDecision] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [signInError, setSignInError] = useState('')

  useEffect(() => {
    let active = true
    fetch(apiPath('admin'))
      .then(async (response) => {
        const result = await response.json()
        if (!active) return
        if (response.status === 401) {
          setAccess('signed_out')
          return
        }
        if (response.status === 403) {
          setAccess('forbidden')
          return
        }
        if (!response.ok) {
          setError(result.error || 'Staff access is unavailable.')
          setAccess('error')
          return
        }
        setAccess('allowed')
      })
      .catch(() => {
        if (!active) return
        setError('We could not reach the staff service.')
        setAccess('error')
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (access !== 'allowed') return undefined
    const controller = new AbortController()
    fetch(apiPath(`admin/records?type=${recordType}&limit=${pageSize}&offset=${offset}`), {
      signal: controller.signal,
    })
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'We could not load staff records.')
        setRecords(result.records)
        setRecordCount(result.count)
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })
      .finally(() => setIsLoadingRecords(false))
    return () => controller.abort()
  }, [access, recordType, offset])

  useEffect(() => {
    if (!selectedId || access !== 'allowed') return undefined

    const controller = new AbortController()
    const objectUrls = []
    Promise.all([
      fetch(apiPath(`admin/records/${recordType}/${selectedId}`), { signal: controller.signal }),
      fetch(apiPath(`admin/records/${recordType}/${selectedId}/notes`), { signal: controller.signal }),
    ])
      .then(async ([recordResponse, notesResponse]) => {
        const recordResult = await recordResponse.json()
        const notesResult = await notesResponse.json()
        if (!recordResponse.ok) throw new Error(recordResult.error || 'We could not load this record.')
        if (!notesResponse.ok) throw new Error(notesResult.error || 'We could not load staff notes.')
        setSelectedRecord(recordResult.record)
        setStatusDraft(recordResult.record.status)
        setNotes(notesResult.notes)
        if (recordType === 'kyc') {
          try {
            const demoResponse = await fetch(apiPath(`admin/demo-accounts/${recordResult.record.user_id}`), {
              signal: controller.signal,
            })
            const demoResult = await demoResponse.json()
            if (!demoResponse.ok) throw new Error(demoResult.error || 'We could not load this demo ledger.')
            setDemoAccount(demoResult.account)
            setDemoTransactions(demoResult.transactions)
            setDemoAccountDraft({
              accountLimit: demoResult.account?.account_limit ?? '0',
              usdBalance: demoResult.account?.usd_balance ?? '0',
              btcBalance: demoResult.account?.btc_balance ?? '0',
              status: demoResult.account?.status ?? 'active',
            })
          } catch (demoError) {
            if (demoError.name === 'AbortError') throw demoError
            setError(demoError.message || 'We could not load this demo ledger.')
          }
        }
        return recordResult.record
      })
      .then(async (record) => {
        if (recordType !== 'kyc') return
        const sides = [
          ['front', record.has_government_id_image],
          ['back', record.has_government_id_back_image],
          ['selfie', record.has_selfie_image],
          ['passport_photo', record.has_passport_photo_image],
        ].filter(([, hasImage]) => hasImage)
        const responses = await Promise.all(sides.map(([side]) => fetch(
          apiPath(`admin/records/kyc/${selectedId}/image?side=${side}`),
          { signal: controller.signal },
        )))
        const failedResponse = responses.find((response) => !response.ok)
        if (failedResponse) throw new Error('We could not load the encrypted ID images.')
        const entries = await Promise.all(responses.map(async (response, index) => {
          const objectUrl = URL.createObjectURL(await response.blob())
          objectUrls.push(objectUrl)
          return [sides[index][0], objectUrl]
        }))
        setImageUrls(Object.fromEntries(entries))
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })
      .finally(() => setIsLoadingDetail(false))

    return () => {
      controller.abort()
      objectUrls.forEach((objectUrl) => URL.revokeObjectURL(objectUrl))
    }
  }, [access, recordType, selectedId])

  const handleStatusSave = async (event) => {
    event.preventDefault()
    if (!selectedId || !statusDraft) return
    setSavingAction('status')
    setStatusSaved(false)
    setError('')
    setSuccess('')
    try {
      const response = await fetch(apiPath(`admin/records/${recordType}/${selectedId}`), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: statusDraft }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'We could not update this status.')
      setRecords((current) => current.map((record) => record.id === selectedId
        ? { ...record, status: result.record.status }
        : record))
      setSelectedRecord((current) => ({ ...current, status: result.record.status }))
      setStatusSaved(true)
      setSuccess('Review status updated.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSavingAction('')
    }
  }

  const handleNoteSubmit = async (event) => {
    event.preventDefault()
    if (!selectedId || !noteDraft.trim()) return
    setSavingAction('note')
    setError('')
    setSuccess('')
    try {
      const response = await fetch(apiPath(`admin/records/${recordType}/${selectedId}/notes`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note: noteDraft }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'We could not save this staff note.')
      setNotes((current) => [...current, result.note])
      setNoteDraft('')
      setSuccess('Internal note added.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSavingAction('')
    }
  }

  const handleDemoCardIssue = async (event) => {
    event.preventDefault()
    if (recordType !== 'requests' || selectedRecord?.request_type !== 'card_support' || selectedRecord.status !== 'in_review') return
    setSavingAction('issueDemoCard')
    setError('')
    setSuccess('')
    try {
      const response = await fetch(apiPath(`admin/records/requests/${selectedId}/issue-demo-card`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(demoCardDraft),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'We could not issue the simulated card.')
      setSelectedRecord((current) => ({ ...current, status: 'resolved' }))
      setStatusDraft('resolved')
      setRecords((current) => current.map((record) => record.id === selectedId ? { ...record, status: 'resolved' } : record))
      setSuccess(result.alreadyIssued
        ? `A simulated card was already issued (${result.card.reference}).`
        : `Simulated card issued (${result.card.reference}).`)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSavingAction('')
    }
  }

  const handleDemoAccountSave = async (event) => {
    event.preventDefault()
    if (!selectedRecord?.user_id) return
    setDemoSavingAction('account')
    setDemoAccountSaved(false)
    setError('')
    setSuccess('')
    try {
      const response = await fetch(apiPath(`admin/demo-accounts/${selectedRecord.user_id}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(demoAccountDraft),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'We could not save the demo account.')
      setDemoAccount(result.account)
      setDemoAccountSaved(true)
      setSuccess('Demo account updated. These values are simulated.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setDemoSavingAction('')
    }
  }

  const handleDemoTransactionSubmit = async (event) => {
    event.preventDefault()
    if (!selectedRecord?.user_id) return
    setDemoSavingAction('transaction')
    setDemoTransactionAdded(false)
    setError('')
    setSuccess('')
    try {
      const response = await fetch(apiPath(`admin/demo-accounts/${selectedRecord.user_id}/transactions`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(demoTransactionDraft),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'We could not save the demo transaction.')
      setDemoTransactions((current) => [result.transaction, ...current])
      setDemoTransactionDraft({
        transactionType: 'deposit',
        asset: 'USD',
        amount: '',
        description: '',
        status: 'pending',
      })
      setDemoTransactionAdded(true)
      setSuccess('Simulated transaction added.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setDemoSavingAction('')
    }
  }

  const handleDemoTransactionStatusChange = async (transaction, status) => {
    if (!demoTransactionStatuses.includes(status)) return
    setDemoSavingAction('transactionStatus')
    setError('')
    setSuccess('')
    try {
      const response = await fetch(apiPath(`admin/demo-transactions/${transaction.id}`), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'We could not update the demo transaction.')
      setDemoTransactions((current) => current.map((item) => item.id === transaction.id ? result.transaction : item))
      setSuccess('Simulated transaction status updated.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setDemoSavingAction('')
    }
  }

  const handleKycDeletionDecision = async (decision) => {
    if (!selectedId || !selectedRecord?.deletion_requested_at) return
    const confirmation = decision === 'approve'
      ? 'Approve deletion and permanently remove this KYC submission and its images?'
      : 'Deny this KYC deletion request? The submission and images will remain available for review.'
    if (!window.confirm(confirmation)) return

    setKycDeletionDecision(decision)
    setError('')
    setSuccess('')
    try {
      const response = await fetch(apiPath(`admin/records/kyc/${selectedId}/deletion`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'We could not process this KYC deletion request.')
      if (decision === 'approve') {
        setRecords((current) => current.filter((record) => record.id !== selectedId))
        setRecordCount((current) => Math.max(0, current - 1))
        setSelectedId('')
        setSelectedRecord(null)
        setSuccess('Deletion approved. The KYC submission and its images were removed.')
      } else {
        setSelectedRecord((current) => current
          ? { ...current, deletion_requested_at: null }
          : current)
        setRecords((current) => current.map((record) => record.id === selectedId
          ? { ...record, deletion_requested_at: null }
          : record))
        setSuccess('Deletion request denied. The KYC submission and its images remain available for review.')
      }
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setKycDeletionDecision('')
    }
  }

  const changeRecordType = (type) => {
    setRecordType(type)
    setOffset(0)
    setSelectedId('')
    setSelectedRecord(null)
    setNotes([])
    setDemoAccount(null)
    setDemoTransactions([])
    setImageUrls({ front: '', back: '' })
    setStatusSaved(false)
    setDemoAccountSaved(false)
    setDemoTransactionAdded(false)
    setKycDeletionDecision('')
    setIsLoadingRecords(true)
    setIsLoadingDetail(false)
    setSuccess('')
    setError('')
  }

  const handleSelectRecord = (id) => {
    setSelectedId(id)
    setSelectedRecord(null)
    setNotes([])
    setDemoAccount(null)
    setDemoTransactions([])
    setImageUrls({ front: '', back: '' })
    setStatusSaved(false)
    setDemoAccountSaved(false)
    setDemoTransactionAdded(false)
    setKycDeletionDecision('')
    setIsLoadingDetail(true)
    setError('')
  }

  const handlePageChange = (nextOffset) => {
    setOffset(nextOffset)
    setSelectedId('')
    setSelectedRecord(null)
    setNotes([])
    setDemoAccount(null)
    setDemoTransactions([])
    setImageUrls({ front: '', back: '' })
    setIsLoadingRecords(true)
    setIsLoadingDetail(false)
    setError('')
  }

  const handleStaffSignIn = async (event) => {
    event.preventDefault()
    setIsSigningIn(true)
    setSignInError('')

    try {
      const loginResponse = await fetch(apiPath('auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: staffLoginEmail, password: staffLoginPassword }),
      })
      const loginResult = await loginResponse.json()
      if (!loginResponse.ok) {
        setSignInError(loginResult.error || 'We could not sign you in. Check your details and try again.')
        return
      }

      const accessResponse = await fetch(apiPath('admin'))
      const accessResult = await accessResponse.json()
      window.dispatchEvent(new CustomEvent('account-session-updated', { detail: loginResult.user }))
      if (accessResponse.ok) {
        setAccess('allowed')
        setError('')
        setStaffLoginPassword('')
        return
      }
      if (accessResponse.status === 403) {
        setAccess('forbidden')
        return
      }

      setSignInError(accessResult.error || 'We could not verify staff access. Please try again.')
    } catch {
      setSignInError('We could not reach the staff service. Please try again.')
    } finally {
      setIsSigningIn(false)
    }
  }

  if (
    access === 'loading'
    || (access === 'allowed' && isLoadingRecords && records.length === 0 && offset === 0)
  ) {
    return <FullScreenLoader label={access === 'loading' ? 'Checking staff access…' : 'Loading staff records…'} />
  }

  if (access !== 'allowed') {
    if (access === 'signed_out') {
      return (
        <section className="mx-auto flex min-h-[calc(100vh-180px)] max-w-[1180px] items-center justify-center px-5 py-14 md:px-8" aria-labelledby="staff-signin-title">
          <div className="w-full max-w-[460px] border-y border-line bg-surface p-6 sm:p-9">
            <div className="mb-7 flex items-center gap-3 border-b border-line pb-6">
              <img src="/logo-mark.png" alt="" className="h-12 w-14 object-contain" />
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Private staff portal</p>
                <p className="mt-1 text-sm text-muted">ChargeBack review console</p>
              </div>
            </div>
            <h1 id="staff-signin-title" className="font-display text-3xl text-ink">Staff sign in</h1>
            <p className="mt-3 leading-6 text-muted">Sign in with an authorized staff account. Access is verified before private review records are loaded.</p>
            <form onSubmit={handleStaffSignIn} className="mt-7 space-y-5">
              <label className="block text-sm font-medium text-ink">
                Staff email
                <input
                  type="email"
                  name="email"
                  value={staffLoginEmail}
                  onChange={(event) => setStaffLoginEmail(event.target.value)}
                  autoComplete="username"
                  required
                  maxLength={254}
                  className="mt-2 h-12 w-full rounded-sm border border-line bg-white px-4 outline-none focus:border-brand"
                />
              </label>
              <label className="block text-sm font-medium text-ink">
                Password
                <input
                  type="password"
                  name="password"
                  value={staffLoginPassword}
                  onChange={(event) => setStaffLoginPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                  maxLength={128}
                  className="mt-2 h-12 w-full rounded-sm border border-line bg-white px-4 outline-none focus:border-brand"
                />
              </label>
              {signInError && <p role="alert" className="text-sm font-semibold text-brand">{signInError}</p>}
              <button
                type="submit"
                disabled={isSigningIn}
                className="w-full rounded-md bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-strong disabled:cursor-wait disabled:opacity-60"
              >
                {isSigningIn ? 'Verifying staff access…' : 'Sign in to staff console'}
              </button>
            </form>
            <p className="mt-6 border-t border-line pt-5 text-sm leading-6 text-muted">Staff permissions are managed separately from customer accounts. Signing in does not grant staff access by itself.</p>
          </div>
        </section>
      )
    }

    const message = access === 'forbidden'
      ? 'This account is not authorized to access the staff console.'
      : error || 'Staff access is unavailable.'
    return (
      <section className="mx-auto max-w-[900px] px-5 py-16" aria-labelledby="staff-access-title">
        <p className="text-sm font-semibold text-brand">Staff console</p>
        <h1 id="staff-access-title" className="mt-3 text-4xl text-ink">Access unavailable</h1>
        <p role="alert" className="mt-5 border-l-2 border-brand bg-paper-deep p-4 leading-7 text-muted">{message}</p>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-[1400px] px-5 py-12 md:px-8" aria-labelledby="staff-dashboard-title">
      <div className="border-b border-line pb-6">
        <p className="text-sm font-semibold text-brand">Private staff panel</p>
        <h1 id="staff-dashboard-title" className="mt-2 text-4xl text-ink">Submission review</h1>
        <p className="mt-3 max-w-3xl leading-7 text-muted">Review submitted records, update their workflow status, process KYC deletion requests, and add internal notes. KYC identity details and images are decrypted only for allowlisted staff; access is audited.</p>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
        <aside className="border-y border-line bg-paper-deep p-5 lg:sticky lg:top-24" aria-label="Staff side panel">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">Staff panel</p>
          <h2 className="mt-2 text-xl font-semibold text-ink">Review queues</h2>
          <nav className="mt-4" aria-label="Staff review sections">
            <p className="mb-2 px-3 text-xs font-bold uppercase tracking-wider text-muted">Submissions</p>
            <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
              {recordTypes.map(([type, label]) => (
                <li key={type}>
                  <button
                    type="button"
                    aria-current={recordType === type ? 'page' : undefined}
                    onClick={() => changeRecordType(type)}
                    className={`w-full rounded-sm px-3 py-3 text-left text-sm font-semibold transition-colors ${recordType === type ? 'bg-white text-brand' : 'text-ink hover:bg-white hover:text-brand'}`}
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <p className="mt-5 border-t border-line pt-4 text-xs leading-5 text-muted">
            Select a queue to review its submissions and update their status.
          </p>
        </aside>

        <div className="min-w-0">
          {error && <p role="alert" className="mb-5 border-l-2 border-brand bg-paper-deep p-4 text-sm text-muted">{error}</p>}
          {success && <p role="status" className="mb-5 border-l-2 border-emerald-700 bg-emerald-50 p-4 text-sm text-emerald-900">{success}</p>}

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(320px,.75fr)_minmax(0,1.25fr)]">
        <section className="border-y border-line bg-surface p-5" aria-label="Submissions">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-ink">{recordTypes.find(([type]) => type === recordType)?.[1]}</h2>
            <span className="text-sm text-muted">{recordCount} total</span>
          </div>
          {isLoadingRecords ? (
            <LoadingIndicator label="Loading submissions…" className="mt-5 text-muted" />
          ) : records.length === 0 ? (
            <p className="mt-5 text-sm text-muted">No records found.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {records.map((record) => (
                <li key={record.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectRecord(record.id)}
                    aria-current={selectedId === record.id ? 'true' : undefined}
                    className={`w-full px-3 py-4 text-left hover:bg-paper-deep ${selectedId === record.id ? 'bg-paper-deep' : ''}`}
                  >
                    <span className="flex items-start justify-between gap-3">
                      <span>
                        <span className="block font-semibold text-ink">{displayTitle(recordType, record) || 'Submission'}</span>
                        <span className="mt-1 block text-xs text-muted">{record.reference || record.email || record.id}</span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-1">
                        <span className="rounded-full bg-white px-2 py-1 text-xs font-semibold text-ink">{labelFor(record.status)}</span>
                        {recordType === 'kyc' && record.deletion_requested_at && (
                          <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-950">Deletion requested</span>
                        )}
                      </span>
                    </span>
                    <span className="mt-2 block line-clamp-2 whitespace-pre-wrap text-sm text-muted">
                      {record.summary || record.message || record.created_at}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex items-center justify-between gap-3">
            <button type="button" disabled={offset === 0 || isLoadingRecords} onClick={() => handlePageChange(Math.max(0, offset - pageSize))} className="rounded border border-line px-3 py-2 text-sm font-semibold disabled:opacity-50">Previous</button>
            <span className="text-xs text-muted">{recordCount ? `${offset + 1}–${Math.min(offset + pageSize, recordCount)} of ${recordCount}` : '0 records'}</span>
            <button type="button" disabled={offset + pageSize >= recordCount || isLoadingRecords} onClick={() => handlePageChange(offset + pageSize)} className="rounded border border-line px-3 py-2 text-sm font-semibold disabled:opacity-50">Next</button>
          </div>
        </section>

        <section className="min-w-0 border-y border-line bg-surface p-5 sm:p-7" aria-label="Selected record details">
          {!selectedId ? (
            <p className="text-muted">Select a submission to review its details.</p>
          ) : isLoadingDetail || !selectedRecord ? (
            <LoadingIndicator label="Loading record and staff notes…" className="text-muted" />
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-brand">{recordTypes.find(([type]) => type === recordType)?.[1]}</p>
                  <h2 className="mt-2 break-words text-2xl text-ink">{displayTitle(recordType, selectedRecord) || 'Submission details'}</h2>
                  <p className="mt-2 break-all text-xs text-muted">{selectedRecord.reference || selectedRecord.id}</p>
                </div>
                <form onSubmit={handleStatusSave} className="flex flex-wrap items-center gap-2">
                  <label className="sr-only" htmlFor="staff-status">Review status</label>
                  <select id="staff-status" value={statusDraft} onChange={(event) => {
                    setStatusDraft(event.target.value)
                    setStatusSaved(false)
                  }} className="min-h-10 rounded border border-line bg-white px-3 text-sm">
                    {recordStatuses[recordType].map((status) => <option key={status} value={status}>{labelFor(status)}</option>)}
                  </select>
                  <button type="submit" disabled={Boolean(savingAction) || statusDraft === selectedRecord.status} className="rounded bg-brand px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">
                    {savingAction === 'status' ? 'Updating…' : statusSaved ? 'Status updated' : 'Update status'}
                  </button>
                </form>
              </div>

              {recordType === 'requests' && selectedRecord.request_type === 'card_support' && (
                <section className="mt-5 border-l-4 border-sky-500 bg-sky-50 p-4" aria-labelledby="demo-card-issuance-title">
                  <h3 id="demo-card-issuance-title" className="font-semibold text-sky-950">Simulated virtual card</h3>
                  <p className="mt-1 text-sm leading-6 text-sky-900">Enter display-only values for the simulation. The number must start with DEMO- and the code must be DEMO or N/A; real card numbers and security codes are rejected.</p>
                  {selectedRecord.status === 'in_review' ? (
                    <form onSubmit={handleDemoCardIssue} className="mt-3 grid gap-3 sm:grid-cols-2">
                      <label className="grid gap-1 text-sm font-semibold text-sky-950">
                        Simulated card number
                        <input
                          required
                          maxLength={29}
                          pattern="DEMO-[A-Za-z0-9-]{4,24}"
                          value={demoCardDraft.displayNumber}
                          onChange={(event) => setDemoCardDraft((current) => ({ ...current, displayNumber: event.target.value }))}
                          className="min-h-10 rounded border border-sky-300 bg-white px-3 font-mono font-normal"
                          aria-describedby="demo-card-placeholder-note"
                        />
                      </label>
                      <label className="grid gap-1 text-sm font-semibold text-sky-950">
                        Simulated security code
                        <input
                          required
                          maxLength={4}
                          pattern="DEMO|N/A"
                          value={demoCardDraft.displayCode}
                          onChange={(event) => setDemoCardDraft((current) => ({ ...current, displayCode: event.target.value }))}
                          className="min-h-10 rounded border border-sky-300 bg-white px-3 font-mono font-normal"
                        />
                      </label>
                      <label className="grid gap-1 text-sm font-semibold text-sky-950">
                        Simulated expiry date (MM/YY)
                        <input
                          required
                          maxLength={5}
                          pattern="(0[1-9]|1[0-2])/[0-9]{2}"
                          placeholder="MM/YY"
                          value={demoCardDraft.expiryDate}
                          onChange={(event) => setDemoCardDraft((current) => ({ ...current, expiryDate: event.target.value }))}
                          className="min-h-10 rounded border border-sky-300 bg-white px-3 font-mono font-normal"
                        />
                      </label>
                      <p id="demo-card-placeholder-note" className="text-xs leading-5 text-sky-900 sm:col-span-2">The cardholder name comes from the user profile. These are display-only simulated values; no payments can be made.</p>
                      <button
                        type="submit"
                        disabled={Boolean(savingAction)}
                        className="justify-self-start rounded bg-sky-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50 sm:col-span-2"
                      >
                        {savingAction === 'issueDemoCard' ? 'Issuing…' : 'Issue simulated card'}
                      </button>
                    </form>
                  ) : (
                    <p className="mt-3 text-sm font-semibold text-sky-950">Set application status to In review to enable simulated issuance.</p>
                  )}
                </section>
              )}

              {recordType === 'kyc' && selectedRecord.deletion_requested_at && (
                <section className="mt-5 border-l-4 border-amber-500 bg-amber-50 p-4" aria-labelledby="kyc-deletion-request-title">
                  <h3 id="kyc-deletion-request-title" className="font-semibold text-amber-950">KYC deletion request pending</h3>
                  <p className="mt-1 text-sm leading-6 text-amber-900">
                    Requested {new Date(selectedRecord.deletion_requested_at).toLocaleString()}. Approving permanently removes the submission and its stored images.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={Boolean(kycDeletionDecision)}
                      onClick={() => handleKycDeletionDecision('approve')}
                      className="rounded bg-brand px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      {kycDeletionDecision === 'approve' ? 'Approving…' : 'Approve deletion'}
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(kycDeletionDecision)}
                      onClick={() => handleKycDeletionDecision('deny')}
                      className="rounded border border-line bg-white px-3 py-2 text-sm font-semibold text-ink disabled:opacity-50"
                    >
                      {kycDeletionDecision === 'deny' ? 'Denying…' : 'Deny request'}
                    </button>
                  </div>
                </section>
              )}

              {recordType === 'kyc' ? (
                <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                  {[
                    ['Full name', selectedRecord.full_name],
                    ['Email', selectedRecord.email],
                    ['Phone', selectedRecord.phone],
                    ['Government ID', selectedRecord.government_id],
                    ['Identity document type', labelFor(selectedRecord.government_id_document_type || 'unknown')],
                    ['Date of birth', selectedRecord.date_of_birth],
                    ['Address line', selectedRecord.address_line],
                    ['City', selectedRecord.city],
                    ['State / province / region', selectedRecord.state],
                    ['Nationality', selectedRecord.nationality],
                    ['Postal code', selectedRecord.postal_code],
                    ['Beneficiary legal name', selectedRecord.next_of_kin_legal_name],
                    ['Next of kin address', selectedRecord.next_of_kin_address],
                    ['Next of kin relationship', selectedRecord.next_of_kin_relationship],
                    ['Next of kin age', selectedRecord.next_of_kin_age],
                    ['Account type', labelFor(selectedRecord.account_type)],
                    ['Employment', labelFor(selectedRecord.employment_type)],
                    ['Income range', labelFor(selectedRecord.annual_income_range)],
                    ['Consent time', selectedRecord.consented_at],
                  ].map(([label, value]) => (
                    <div key={label} className="min-w-0 border-b border-line pb-3">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</dt>
                      <dd className="mt-1 break-words text-sm text-ink">{value ?? '—'}</dd>
                    </div>
                  ))}
                  {[
                    ['front', 'Front side', selectedRecord.has_government_id_image],
                    ['back', 'Back side', selectedRecord.has_government_id_back_image],
                    ['selfie', 'Selfie holding document', selectedRecord.has_selfie_image],
                    ['passport_photo', 'Passport photograph', selectedRecord.has_passport_photo_image],
                  ].filter(([, hasImage]) => hasImage).map(([side, label]) => (
                    <div key={side} className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted">Document {label.toLowerCase()}</p>
                      {imageUrls[side] ? (
                        <img src={imageUrls[side]} alt={`Uploaded identity document ${label.toLowerCase()}`} className="mt-2 max-h-[560px] max-w-full border border-line object-contain" />
                      ) : <LoadingIndicator label={`Loading decrypted ${label.toLowerCase()} image…`} className="mt-3 text-muted" />}
                    </div>
                  ))}
                </dl>
              ) : (
                <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                  {Object.entries(selectedRecord)
                    .filter(([key]) => !['id', 'status', 'updated_at', 'created_at'].includes(key))
                    .map(([key, value]) => (
                      <div key={key} className="min-w-0 border-b border-line pb-3">
                        <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{labelFor(key)}</dt>
                        <dd className="mt-1 whitespace-pre-wrap break-words text-sm text-ink">{value || '—'}</dd>
                      </div>
                    ))}
                </dl>
              )}

              {recordType === 'kyc' && (
                <section className="mt-8 border-t border-line pt-5" aria-labelledby="demo-ledger-title">
                  <div className="border-l-4 border-amber-500 bg-amber-50 p-4">
                    <h3 id="demo-ledger-title" className="font-semibold text-amber-950">Simulated demo ledger</h3>
                    <p className="mt-1 text-sm leading-6 text-amber-900">
                      This is sample data for display only. It is not a real account, does not represent funds, and cannot move money.
                    </p>
                    {demoAccount?.reference && <p className="mt-2 text-xs text-amber-900">Demo reference: {demoAccount.reference}</p>}
                  </div>

                  <form onSubmit={handleDemoAccountSave} className="mt-5">
                    <h4 className="font-semibold text-ink">Demo account values</h4>
                    <div className="mt-3 grid gap-4 sm:grid-cols-2">
                      {[
                        ['accountLimit', 'Display limit (USD)', '0.01'],
                        ['usdBalance', 'Sample USD balance', '0.01'],
                        ['btcBalance', 'Sample BTC balance', '0.00000001'],
                      ].map(([field, label, step]) => (
                        <label key={field} className="text-sm font-semibold text-ink">
                          {label}
                          <input
                            type="number"
                            min="0"
                            step={step}
                            value={demoAccountDraft[field]}
                            onChange={(event) => {
                              setDemoAccountDraft((current) => ({ ...current, [field]: event.target.value }))
                              setDemoAccountSaved(false)
                            }}
                            className="mt-1 w-full rounded border border-line bg-white px-3 py-2 font-normal"
                          />
                        </label>
                      ))}
                      <label className="text-sm font-semibold text-ink">
                        Demo account status
                        <select
                          value={demoAccountDraft.status}
                          onChange={(event) => {
                            setDemoAccountDraft((current) => ({ ...current, status: event.target.value }))
                            setDemoAccountSaved(false)
                          }}
                          className="mt-1 w-full rounded border border-line bg-white px-3 py-2 font-normal"
                        >
                          <option value="active">Active</option>
                          <option value="suspended">Suspended</option>
                        </select>
                      </label>
                    </div>
                    <button type="submit" disabled={Boolean(demoSavingAction)} className="mt-3 rounded bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                      {demoSavingAction === 'account' ? 'Saving…' : demoAccountSaved ? 'Demo account saved' : 'Save demo account'}
                    </button>
                  </form>

                  <form onSubmit={handleDemoTransactionSubmit} className="mt-7 border-t border-line pt-5">
                    <h4 className="font-semibold text-ink">Add simulated transaction</h4>
                    <div className="mt-3 grid gap-4 sm:grid-cols-2">
                      <label className="text-sm font-semibold text-ink">
                        Type
                        <select value={demoTransactionDraft.transactionType} onChange={(event) => {
                          setDemoTransactionDraft((current) => ({ ...current, transactionType: event.target.value }))
                          setDemoTransactionAdded(false)
                        }} className="mt-1 w-full rounded border border-line bg-white px-3 py-2 font-normal">
                          <option value="deposit">Deposit</option>
                          <option value="expense">Expense</option>
                          <option value="transfer">Transfer</option>
                        </select>
                      </label>
                      <label className="text-sm font-semibold text-ink">
                        Asset
                        <select value={demoTransactionDraft.asset} onChange={(event) => {
                          setDemoTransactionDraft((current) => ({ ...current, asset: event.target.value }))
                          setDemoTransactionAdded(false)
                        }} className="mt-1 w-full rounded border border-line bg-white px-3 py-2 font-normal">
                          <option value="USD">USD</option>
                          <option value="BTC">BTC</option>
                        </select>
                      </label>
                      <label className="text-sm font-semibold text-ink">
                        Amount
                        <input type="number" min="0" step={demoTransactionDraft.asset === 'USD' ? '0.01' : '0.00000001'} value={demoTransactionDraft.amount} onChange={(event) => {
                          setDemoTransactionDraft((current) => ({ ...current, amount: event.target.value }))
                          setDemoTransactionAdded(false)
                        }} className="mt-1 w-full rounded border border-line bg-white px-3 py-2 font-normal" required />
                      </label>
                      <label className="text-sm font-semibold text-ink">
                        Initial status
                        <select value={demoTransactionDraft.status} onChange={(event) => {
                          setDemoTransactionDraft((current) => ({ ...current, status: event.target.value }))
                          setDemoTransactionAdded(false)
                        }} className="mt-1 w-full rounded border border-line bg-white px-3 py-2 font-normal">
                          {demoTransactionStatuses.map((status) => <option key={status} value={status}>{labelFor(status)}</option>)}
                        </select>
                      </label>
                      <label className="text-sm font-semibold text-ink sm:col-span-2">
                        Description
                        <input maxLength={200} value={demoTransactionDraft.description} onChange={(event) => {
                          setDemoTransactionDraft((current) => ({ ...current, description: event.target.value }))
                          setDemoTransactionAdded(false)
                        }} className="mt-1 w-full rounded border border-line bg-white px-3 py-2 font-normal" required />
                      </label>
                    </div>
                    <button type="submit" disabled={Boolean(demoSavingAction)} className="mt-3 rounded bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                      {demoSavingAction === 'transaction' ? 'Adding…' : demoTransactionAdded ? 'Transaction added' : 'Add simulated transaction'}
                    </button>
                  </form>

                  <div className="mt-7 border-t border-line pt-5">
                    <h4 className="font-semibold text-ink">Demo transaction history</h4>
                    {demoTransactions.length ? (
                      <ul className="mt-3 divide-y divide-line border-y border-line">
                        {demoTransactions.map((transaction) => (
                          <li key={transaction.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                            <div className="min-w-0">
                              <p className="font-semibold text-ink">{labelFor(transaction.transaction_type)} · {transaction.amount} {transaction.asset}</p>
                              <p className="break-words text-sm text-muted">{transaction.description} · {transaction.reference}</p>
                            </div>
                            <label className="text-xs font-semibold text-muted">
                              Status
                              <select
                                aria-label={`Status for ${transaction.reference}`}
                                value={transaction.status}
                                disabled={Boolean(demoSavingAction)}
                                onChange={(event) => handleDemoTransactionStatusChange(transaction, event.target.value)}
                                className="ml-2 rounded border border-line bg-white px-2 py-1 text-sm text-ink disabled:opacity-50"
                              >
                                {demoTransactionStatuses.map((status) => <option key={status} value={status}>{labelFor(status)}</option>)}
                              </select>
                            </label>
                          </li>
                        ))}
                      </ul>
                    ) : <p className="mt-3 text-sm text-muted">No demo transactions recorded.</p>}
                  </div>
                </section>
              )}

              <section className="mt-8 border-t border-line pt-5" aria-labelledby="staff-notes-title">
                <h3 id="staff-notes-title" className="text-lg font-semibold text-ink">Internal notes</h3>
                {notes.length ? (
                  <ol className="mt-3 space-y-3">
                    {notes.map((note) => (
                      <li key={note.id} className="border-l-2 border-line bg-paper-deep p-3">
                        <p className="whitespace-pre-wrap text-sm leading-6 text-ink">{note.note}</p>
                        <p className="mt-2 text-xs text-muted">{new Date(note.created_at).toLocaleString()} · Staff {note.admin_user_id}</p>
                      </li>
                    ))}
                  </ol>
                ) : <p className="mt-3 text-sm text-muted">No internal notes yet.</p>}
                <form onSubmit={handleNoteSubmit} className="mt-4">
                  <label htmlFor="staff-note" className="text-sm font-semibold text-ink">Add a note (visible to staff only)</label>
                  <textarea id="staff-note" rows={3} maxLength={2000} value={noteDraft} onChange={(event) => setNoteDraft(event.target.value)} className="mt-2 w-full rounded border border-line bg-white p-3 text-sm" />
                  <button type="submit" disabled={Boolean(savingAction) || !noteDraft.trim()} className="mt-3 rounded bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                    {savingAction === 'note' ? 'Adding note…' : 'Add internal note'}
                  </button>
                </form>
              </section>
            </>
          )}
        </section>
      </div>
        </div>
      </div>
    </section>
  )
}

export default AdminDashboard
