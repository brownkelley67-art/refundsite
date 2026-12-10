import { createCipheriv, createDecipheriv, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'
import cors from 'cors'
import express from 'express'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'
import multer from 'multer'

const MAX_NAME_LENGTH = 100
const MAX_EMAIL_LENGTH = 254
const MAX_MESSAGE_LENGTH = 5000
const MAX_PASSWORD_LENGTH = 128
const CASE_CATEGORIES = new Set([
  'crypto_scam',
  'investment_fraud',
  'payment_fraud',
  'identity_theft',
  'other',
])
const CASE_COLUMNS = 'id, reference, title, category, summary, incident_date, status, created_at, updated_at'
const ACCOUNT_REQUEST_TYPES = new Set([
  'local_transfer',
  'international_transfer',
  'deposit',
  'crypto_withdrawal',
  'currency_swap',
  'card_support',
  'loan_inquiry',
  'tax_refund_inquiry',
  'grant_inquiry',
])
const ACCOUNT_REQUEST_COLUMNS = 'id, reference, request_type, summary, status, created_at, updated_at'
const DEMO_ACCOUNT_COLUMNS = 'user_id, reference, account_limit, usd_balance, btc_balance, status, created_at, updated_at'
const DEMO_TRANSACTION_COLUMNS = 'id, reference, transaction_type, asset, amount, description, status, created_at, updated_at'
const DEMO_VIRTUAL_CARD_COLUMNS = 'id, reference, display_number, display_code, expiry_date, request_id, status, created_at'
const KYC_STATUS_COLUMNS = 'id, status, created_at, expires_at, deletion_requested_at'
const KYC_IMAGE_BUCKET = 'kyc-id-images'
const MAX_KYC_IMAGE_SIZE = 5 * 1024 * 1024
const MAX_KYC_TOTAL_IMAGE_SIZE = 4 * 1024 * 1024
const MAX_KYC_DIRECT_IMAGE_SIZE = 10 * 1024 * 1024
const MAX_KYC_DIRECT_TOTAL_IMAGE_SIZE = 40 * 1024 * 1024
const KYC_IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp'])
const KYC_DOCUMENT_TYPES = new Set(['passport', 'national_id', 'drivers_license'])
const KYC_IMAGE_COLUMNS = {
  front: 'government_id_image',
  back: 'government_id_back_image',
  selfie: 'government_id_selfie_image',
  passport_photo: 'government_id_passport_photo_image',
}
const DEMO_TRANSACTION_TYPES = new Set(['deposit', 'expense', 'transfer'])
const DEMO_TRANSACTION_ASSETS = new Set(['USD', 'BTC'])
const DEMO_TRANSACTION_STATUSES = new Set(['pending', 'completed', 'failed'])
const DEMO_ACCOUNT_STATUSES = new Set(['active', 'suspended'])
const ADMIN_RECORDS = {
  kyc: {
    table: 'kyc_submissions',
    listColumns: 'id, status, created_at, expires_at, deletion_requested_at',
    detailColumns: 'id, user_id, full_name, email, phone, title, gender, address_line, city, state, nationality, postal_code, date_of_birth, next_of_kin_legal_name, next_of_kin_address, next_of_kin_relationship, next_of_kin_age, government_id_document_type, government_id_ciphertext, government_id_iv, government_id_tag, government_id_image_path, government_id_image_iv, government_id_image_tag, government_id_image_key_ciphertext, government_id_image_key_iv, government_id_image_key_tag, government_id_image_mime_type, government_id_back_image_path, government_id_back_image_iv, government_id_back_image_tag, government_id_back_image_key_ciphertext, government_id_back_image_key_iv, government_id_back_image_key_tag, government_id_back_image_mime_type, government_id_selfie_image_path, government_id_selfie_image_iv, government_id_selfie_image_tag, government_id_selfie_image_key_ciphertext, government_id_selfie_image_key_iv, government_id_selfie_image_key_tag, government_id_selfie_image_mime_type, government_id_passport_photo_image_path, government_id_passport_photo_image_iv, government_id_passport_photo_image_tag, government_id_passport_photo_image_key_ciphertext, government_id_passport_photo_image_key_iv, government_id_passport_photo_image_key_tag, government_id_passport_photo_image_mime_type, account_type, employment_type, annual_income_range, status, consented_at, created_at, updated_at, expires_at, deletion_requested_at',
    statuses: new Set(['pending_review', 'in_review', 'action_required', 'verified', 'rejected']),
  },
  cases: {
    table: 'case_records',
    listColumns: 'id, reference, title, category, status, created_at',
    detailColumns: 'id, reference, user_id, title, category, summary, incident_date, status, created_at, updated_at',
    statuses: new Set(['submitted', 'in_review', 'action_required', 'resolved']),
  },
  requests: {
    table: 'account_requests',
    listColumns: 'id, reference, request_type, status, created_at',
    detailColumns: 'id, reference, user_id, request_type, summary, status, created_at, updated_at',
    statuses: new Set(['submitted', 'in_review', 'action_required', 'resolved']),
  },
  messages: {
    table: 'contact_messages',
    listColumns: 'id, status, created_at',
    detailColumns: 'id, name, email, message, status, created_at',
    statuses: new Set(['new', 'in_review', 'responded', 'closed']),
  },
}
const KYC_TITLES = new Set(['mr', 'mrs', 'ms', 'miss', 'mx', 'dr', 'prefer_not_to_say'])
const KYC_GENDERS = new Set(['female', 'male', 'non_binary', 'other', 'prefer_not_to_say'])
const KYC_ACCOUNT_TYPES = new Set(['personal', 'business', 'joint', 'other'])
const KYC_EMPLOYMENT_TYPES = new Set([
  'full_time',
  'part_time',
  'self_employed',
  'unemployed',
  'retired',
  'student',
  'other',
])
const KYC_INCOME_RANGES = new Set([
  'under_25000',
  '25000_49999',
  '50000_99999',
  '100000_249999',
  '250000_plus',
  'prefer_not_to_say',
])

export function parseKycEncryptionKey(value) {
  if (typeof value !== 'string') return null
  if (/^[0-9a-f]{64}$/i.test(value)) return Buffer.from(value, 'hex')
  const key = Buffer.from(value, 'base64')
  return key.length === 32 && key.toString('base64') === value ? key : null
}

function decryptGovernmentId(ciphertext, iv, tag, key) {
  return decryptKycPayload(
    Buffer.from(ciphertext, 'base64'),
    Buffer.from(iv, 'base64'),
    Buffer.from(tag, 'base64'),
    key,
  ).toString('utf8')
}

function decryptKycPayload(ciphertext, iv, tag, key) {
  const decipher = createDecipheriv('aes-256-gcm', key, iv)
  decipher.setAuthTag(tag)
  return Buffer.concat([decipher.update(ciphertext), decipher.final()])
}

function parseAdminUserIds(value) {
  return new Set(
    typeof value === 'string'
      ? value.split(',').map((userId) => userId.trim()).filter(Boolean)
      : [],
  )
}

function getAdminRecordConfig(type) {
  return typeof type === 'string' && Object.hasOwn(ADMIN_RECORDS, type)
    ? ADMIN_RECORDS[type]
    : null
}

async function writeAdminAudit(supabase, userId, action, recordType, recordId, metadata = {}) {
  const { error } = await supabase
    .from('admin_audit_log')
    .insert({
      admin_user_id: userId,
      action,
      record_type: recordType,
      record_id: recordId,
      metadata,
    })
  if (error) {
    console.error('Admin audit write failed:', error.code ?? 'unknown')
    return false
  }
  return true
}

function encryptGovernmentId(value, key) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const ciphertext = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()])
  return {
    government_id_ciphertext: ciphertext.toString('base64'),
    government_id_iv: iv.toString('base64'),
    government_id_tag: cipher.getAuthTag().toString('base64'),
  }
}

function encryptKycImage(value, key) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const ciphertext = Buffer.concat([cipher.update(value), cipher.final()])
  return {
    ciphertext,
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
  }
}

function isValidKycImage(file) {
  const { buffer, mimetype } = file
  if (mimetype === 'image/jpeg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
  }
  if (mimetype === 'image/png') {
    return buffer.length >= 8
      && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  }
  if (mimetype === 'image/webp') {
    return buffer.length >= 12
      && buffer.toString('ascii', 0, 4) === 'RIFF'
      && buffer.toString('ascii', 8, 12) === 'WEBP'
  }
  if (mimetype === 'image/gif') {
    const signature = buffer.toString('ascii', 0, 6)
    return signature === 'GIF87a' || signature === 'GIF89a'
  }
  if (mimetype === 'image/bmp') {
    return buffer.length >= 2 && buffer.toString('ascii', 0, 2) === 'BM'
  }
  return false
}

function parseBase64Bytes(value, expectedLength) {
  if (typeof value !== 'string') return null
  const bytes = Buffer.from(value, 'base64')
  return bytes.length === expectedLength && bytes.toString('base64') === value ? bytes : null
}

function createKycImageUpload() {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_KYC_IMAGE_SIZE, files: 4, fields: 24, parts: 28 },
    fileFilter: (_request, file, callback) => {
      if (!KYC_IMAGE_MIME_TYPES.has(file.mimetype)) {
        callback(new Error('Unsupported KYC image type.'))
        return
      }
      callback(null, true)
    },
  })

  return (request, response, next) => {
    upload.fields([
      { name: 'governmentIdFrontImage', maxCount: 1 },
      { name: 'governmentIdBackImage', maxCount: 1 },
      { name: 'governmentIdSelfieImage', maxCount: 1 },
      { name: 'governmentIdPassportPhotoImage', maxCount: 1 },
    ])(request, response, (error) => {
      if (!error) return next()
      if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
        return response.status(413).json({ error: 'The ID image must be 5 MB or smaller.' })
      }
      return response.status(400).json({ error: 'Upload all required JPEG, PNG, WebP, GIF, or BMP KYC images.' })
    })
  }
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function validateProfileUpdate(body) {
  const { firstName, lastName, username, phone = '' } = body ?? {}
  if (
    typeof firstName !== 'string'
    || typeof lastName !== 'string'
    || typeof username !== 'string'
    || typeof phone !== 'string'
  ) {
    return { error: 'Please complete the profile fields and try again.' }
  }

  const data = {
    first_name: firstName.trim(),
    last_name: lastName.trim(),
    username: username.trim().toLowerCase(),
    phone: phone.trim() || null,
  }

  if (
    data.first_name.length < 1
    || data.first_name.length > MAX_NAME_LENGTH
    || hasControlCharacters(data.first_name)
    || data.last_name.length < 1
    || data.last_name.length > MAX_NAME_LENGTH
    || hasControlCharacters(data.last_name)
    || !/^[a-z0-9_]{3,30}$/.test(data.username)
    || (data.phone !== null && (data.phone.length > 30 || hasControlCharacters(data.phone)))
  ) {
    return { error: 'Please check the profile fields and try again.' }
  }

  return { data }
}

function hasControlCharacters(value) {
  return value.split('').some((character) => {
    const code = character.charCodeAt(0)
    return code < 32 || code === 127
  })
}

function validateRegistration(body) {
  const { firstName, lastName, email, phone = '', username, password } = body ?? {}
  if (
    typeof firstName !== 'string'
    || typeof lastName !== 'string'
    || typeof email !== 'string'
    || typeof phone !== 'string'
    || typeof username !== 'string'
    || typeof password !== 'string'
  ) {
    return { error: 'Please complete all required fields.' }
  }

  const data = {
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    username: username.trim().toLowerCase(),
    password,
  }

  if (
    data.firstName.length < 1
    || data.firstName.length > MAX_NAME_LENGTH
    || data.lastName.length < 1
    || data.lastName.length > MAX_NAME_LENGTH
    || data.email.length > MAX_EMAIL_LENGTH
    || !isValidEmail(data.email)
    || data.phone.length > 30
    || !/^[a-z0-9_]{3,30}$/.test(data.username)
    || data.password.length < 8
    || data.password.length > MAX_PASSWORD_LENGTH
  ) {
    return { error: 'Please check the registration details and try again.' }
  }

  return { data }
}

function validateLogin(body) {
  const { email, password } = body ?? {}
  if (typeof email !== 'string' || typeof password !== 'string') {
    return { error: 'Email and password are required.' }
  }

  const data = { email: email.trim().toLowerCase(), password }
  if (
    data.email.length > MAX_EMAIL_LENGTH
    || !isValidEmail(data.email)
    || data.password.length < 1
    || data.password.length > MAX_PASSWORD_LENGTH
  ) {
    return { error: 'Please check your email and password.' }
  }

  return { data }
}

function validateCase(body) {
  const { title, category, summary, incidentDate = '' } = body ?? {}
  if (
    typeof title !== 'string'
    || typeof category !== 'string'
    || typeof summary !== 'string'
    || typeof incidentDate !== 'string'
  ) {
    return { error: 'Please complete the required case fields.' }
  }

  const data = {
    title: title.trim(),
    category,
    summary: summary.trim(),
    incident_date: incidentDate || null,
  }
  const parsedIncidentDate = incidentDate
    ? new Date(`${incidentDate}T00:00:00.000Z`)
    : null
  const validIncidentDate = !incidentDate
    || (/^\d{4}-\d{2}-\d{2}$/.test(incidentDate)
      && !Number.isNaN(parsedIncidentDate.getTime())
      && parsedIncidentDate.toISOString().slice(0, 10) === incidentDate)

  if (
    data.title.length < 1
    || data.title.length > 120
    || !CASE_CATEGORIES.has(data.category)
    || data.summary.length < 10
    || data.summary.length > 3000
    || !validIncidentDate
  ) {
    return { error: 'Please check the case details and try again.' }
  }

  return { data }
}

function validateAccountRequest(body) {
  const { requestType, summary } = body ?? {}
  if (typeof requestType !== 'string' || typeof summary !== 'string') {
    return { error: 'Please complete the request details.' }
  }

  const data = { request_type: requestType, summary: summary.trim() }
  if (
    !ACCOUNT_REQUEST_TYPES.has(data.request_type)
    || data.summary.length < 10
    || data.summary.length > 3000
  ) {
    return { error: 'Please check the request details and try again.' }
  }

  return { data }
}

function parseDemoAmount(value, maximumDecimals, maximumIntegerDigits) {
  const amount = typeof value === 'string' || typeof value === 'number' ? String(value).trim() : ''
  const decimalPart = maximumDecimals ? `(?:\\.\\d{1,${maximumDecimals}})?` : ''
  const pattern = new RegExp(`^(?:0|[1-9]\\d{0,${maximumIntegerDigits - 1}})${decimalPart}$`)
  return pattern.test(amount) && Number.isFinite(Number(amount)) ? amount : null
}

function validateDemoAccount(body) {
  const accountLimit = parseDemoAmount(body?.accountLimit, 2, 16)
  const usdBalance = parseDemoAmount(body?.usdBalance, 2, 16)
  const btcBalance = parseDemoAmount(body?.btcBalance, 8, 12)
  const status = body?.status
  if (
    accountLimit === null
    || usdBalance === null
    || btcBalance === null
    || typeof status !== 'string'
    || !DEMO_ACCOUNT_STATUSES.has(status)
  ) {
    return { error: 'Enter valid non-negative demo balances, limit, and account status.' }
  }
  return {
    data: {
      account_limit: accountLimit,
      usd_balance: usdBalance,
      btc_balance: btcBalance,
      status,
    },
  }
}

function validateDemoTransaction(body) {
  const transactionType = body?.transactionType
  const asset = body?.asset
  const amount = parseDemoAmount(body?.amount, asset === 'USD' ? 2 : 8, asset === 'USD' ? 16 : 12)
  const description = typeof body?.description === 'string' ? body.description.trim() : ''
  const status = body?.status
  if (
    typeof transactionType !== 'string'
    || !DEMO_TRANSACTION_TYPES.has(transactionType)
    || typeof asset !== 'string'
    || !DEMO_TRANSACTION_ASSETS.has(asset)
    || amount === null
    || Number(amount) <= 0
    || description.length < 1
    || description.length > 200
    || hasControlCharacters(description)
    || typeof status !== 'string'
    || !DEMO_TRANSACTION_STATUSES.has(status)
  ) {
    return { error: 'Enter a valid demo transaction type, amount, asset, description, and status.' }
  }
  return {
    data: {
      transaction_type: transactionType,
      asset,
      amount,
      description,
      status,
    },
  }
}

function validateDemoCardDisplay(body) {
  const displayNumber = typeof body?.displayNumber === 'string' ? body.displayNumber.trim().toUpperCase() : ''
  const displayCode = typeof body?.displayCode === 'string' ? body.displayCode.trim().toUpperCase() : ''
  const expiryDate = typeof body?.expiryDate === 'string' ? body.expiryDate.trim() : ''
  if (
    !/^DEMO-[A-Z0-9-]{4,24}$/.test(displayNumber)
    || !['DEMO', 'N/A'].includes(displayCode)
    || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiryDate)
  ) {
    return { error: 'Use a display number starting with DEMO-, a demo code of DEMO or N/A, and an expiry in MM/YY format.' }
  }
  return {
    data: {
      display_number: displayNumber,
      display_code: displayCode,
      expiry_date: expiryDate,
    },
  }
}

function summarizeDemoTransactions(transactions) {
  const monthStart = new Date()
  monthStart.setUTCDate(1)
  monthStart.setUTCHours(0, 0, 0, 0)
  const currentMonthTransactions = transactions.filter((transaction) => (
    transaction.status === 'completed'
    && transaction.asset === 'USD'
    && transaction.created_at >= monthStart.toISOString()
  ))
  const sumAmount = (items) => items.reduce((total, transaction) => total + Number(transaction.amount), 0).toFixed(2)
  const completedUsdTransactions = transactions.filter((transaction) => (
    transaction.status === 'completed' && transaction.asset === 'USD'
  ))
  return {
    monthly_deposits: sumAmount(currentMonthTransactions.filter((transaction) => transaction.transaction_type === 'deposit')),
    monthly_expenses: sumAmount(currentMonthTransactions.filter((transaction) => transaction.transaction_type === 'expense')),
    total_volume: sumAmount(completedUsdTransactions),
    pending_transactions: transactions.filter((transaction) => transaction.status === 'pending').length,
  }
}

function validateKycSubmission(body) {
  const {
    fullName,
    email,
    phone,
    title,
    gender,
    addressLine,
    city,
    state,
    nationality,
    postalCode,
    dateOfBirth,
    nextOfKinLegalName,
    nextOfKinAddress,
    nextOfKinRelationship,
    nextOfKinAge,
    governmentIdDocumentType,
    governmentId,
    accountType,
    employmentType,
    annualIncomeRange,
    consent,
  } = body ?? {}
  const fieldNames = [
    'fullName',
    'email',
    'phone',
    'title',
    'gender',
    'addressLine',
    'city',
    'state',
    'nationality',
    'postalCode',
    'dateOfBirth',
    'nextOfKinLegalName',
    'nextOfKinAddress',
    'nextOfKinRelationship',
    'governmentIdDocumentType',
    'governmentId',
    'accountType',
    'employmentType',
    'annualIncomeRange',
  ]
  const invalidFields = fieldNames.filter((field) => typeof body?.[field] !== 'string')
  if (typeof nextOfKinAge !== 'number' && typeof nextOfKinAge !== 'string') {
    invalidFields.push('nextOfKinAge')
  }
  if (consent !== true) invalidFields.push('consent')
  if (
    invalidFields.length > 0
  ) {
    return {
      error: 'Complete the required fields and consent to KYC data handling.',
      invalidFields,
    }
  }

  const parsedNextOfKinAge = typeof nextOfKinAge === 'number'
    ? nextOfKinAge
    : typeof nextOfKinAge === 'string' && /^\d{1,3}$/.test(nextOfKinAge)
      ? Number(nextOfKinAge)
      : Number.NaN
  const data = {
    full_name: fullName.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    title,
    gender,
    address_line: addressLine.trim(),
    city: city.trim(),
    state: state.trim(),
    nationality: nationality.trim(),
    postal_code: postalCode.trim(),
    date_of_birth: dateOfBirth,
    next_of_kin_legal_name: nextOfKinLegalName.trim(),
    next_of_kin_address: nextOfKinAddress.trim(),
    next_of_kin_relationship: nextOfKinRelationship.trim(),
    next_of_kin_age: parsedNextOfKinAge,
    government_id_document_type: governmentIdDocumentType,
    government_id: governmentId.trim(),
    account_type: accountType,
    employment_type: employmentType,
    annual_income_range: annualIncomeRange,
    consented_at: new Date().toISOString(),
  }
  const parsedDateOfBirth = /^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)
    ? new Date(`${dateOfBirth}T00:00:00.000Z`)
    : null
  const phoneDigitCount = (data.phone.match(/\d/g) ?? []).length
  const validDateOfBirth = parsedDateOfBirth
    && !Number.isNaN(parsedDateOfBirth.getTime())
    && parsedDateOfBirth.toISOString().slice(0, 10) === dateOfBirth
    && dateOfBirth < new Date().toISOString().slice(0, 10)

  const invalidValueFields = [
    ['fullName', data.full_name.length < 1 || data.full_name.length > 160],
    ['email', data.email.length > MAX_EMAIL_LENGTH || !isValidEmail(data.email)],
    ['phone', !/^\+?[0-9 ()-]{7,30}$/.test(data.phone) || phoneDigitCount < 7 || phoneDigitCount > 15],
    ['title', !KYC_TITLES.has(data.title)],
    ['gender', !KYC_GENDERS.has(data.gender)],
    ['addressLine', data.address_line.length < 1 || data.address_line.length > 200 || hasControlCharacters(data.address_line)],
    ['city', data.city.length < 1 || data.city.length > 100 || hasControlCharacters(data.city)],
    ['state', data.state.length < 1 || data.state.length > 100 || hasControlCharacters(data.state)],
    ['nationality', data.nationality.length < 1 || data.nationality.length > 100 || hasControlCharacters(data.nationality)],
    ['governmentId', data.government_id.length < 4 || data.government_id.length > 32 || !/^[a-zA-Z0-9 -]+$/.test(data.government_id)],
    ['accountType', !KYC_ACCOUNT_TYPES.has(data.account_type)],
    ['employmentType', !KYC_EMPLOYMENT_TYPES.has(data.employment_type)],
    ['annualIncomeRange', !KYC_INCOME_RANGES.has(data.annual_income_range)],
    ['postalCode', data.postal_code.length < 2 || data.postal_code.length > 16 || !/^[a-zA-Z0-9][a-zA-Z0-9 -]*$/.test(data.postal_code)],
    ['nextOfKinLegalName', data.next_of_kin_legal_name.length < 1 || data.next_of_kin_legal_name.length > 160 || hasControlCharacters(data.next_of_kin_legal_name)],
    ['nextOfKinAddress', data.next_of_kin_address.length < 1 || data.next_of_kin_address.length > 200 || hasControlCharacters(data.next_of_kin_address)],
    ['nextOfKinRelationship', data.next_of_kin_relationship.length < 1 || data.next_of_kin_relationship.length > 100 || hasControlCharacters(data.next_of_kin_relationship)],
    ['governmentIdDocumentType', !KYC_DOCUMENT_TYPES.has(data.government_id_document_type)],
    ['nextOfKinAge', !Number.isInteger(data.next_of_kin_age) || data.next_of_kin_age < 0 || data.next_of_kin_age > 120],
    ['dateOfBirth', !validDateOfBirth],
  ].filter(([, invalid]) => invalid).map(([field]) => field)

  if (invalidValueFields.length > 0) {
    return { error: 'Please check the KYC information and try again.', invalidFields: invalidValueFields }
  }

  return { data }
}

async function getAuthenticatedUser(request, response, authClientFactory) {
  const { data, error } = await authClientFactory(request, response).auth.getUser()
  if (error || !data?.user) {
    response.status(401).json({ error: 'Please sign in to access your account.' })
    return null
  }
  return data.user
}

function toPublicUser(user, profile = user.user_metadata ?? {}) {
  return {
    id: user.id,
    email: user.email,
    firstName: profile.first_name ?? profile.firstName ?? '',
    lastName: profile.last_name ?? profile.lastName ?? '',
    username: profile.username ?? '',
  }
}

function createAuthRateLimit(limit) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_request, response) => {
      response.status(429).json({ error: 'Too many attempts. Please wait and try again.' })
    },
  })
}

function validateContact(body) {
  const { name, email, message } = body ?? {}
  if (
    typeof name !== 'string'
    || typeof email !== 'string'
    || typeof message !== 'string'
  ) {
    return { error: 'Name, email, and message are required.' }
  }

  const normalized = {
    name: name.trim(),
    email: email.trim(),
    message: message.trim(),
  }
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized.email)

  if (
    normalized.name.length < 1
    || normalized.name.length > MAX_NAME_LENGTH
    || normalized.email.length > MAX_EMAIL_LENGTH
    || !validEmail
    || normalized.message.length < 1
    || normalized.message.length > MAX_MESSAGE_LENGTH
  ) {
    return { error: 'Please check the form fields and try again.' }
  }

  return { data: normalized }
}

export function createApp({
  supabase,
  authClientFactory,
  clientOrigin = process.env.CLIENT_ORIGIN,
  supabaseAnonKey = process.env.SUPABASE_ANON_KEY,
  cronSecret = process.env.CRON_SECRET,
  kycEncryptionKey = process.env.KYC_ENCRYPTION_KEY,
  adminUserIds = process.env.ADMIN_USER_IDS,
} = {}) {
  if (!supabase || typeof authClientFactory !== 'function') {
    throw new Error('Supabase database and auth clients are required to create the API.')
  }

  const app = express()
  const parseKycImage = createKycImageUpload()
  const allowedAdminUserIds = parseAdminUserIds(adminUserIds)
  app.use(helmet())
  app.use(cors({
    origin: (origin, callback) => {
      callback(null, !origin || origin === clientOrigin)
    },
  }))
  app.use(express.json({ limit: '10kb' }))
  app.use((request, _response, next) => {
    if (request.url.startsWith('/api/')) {
      request.url = request.url.slice(4)
    }
    next()
  })
  app.use('/admin', async (request, response, next) => {
    response.setHeader('Cache-Control', 'private, no-store')
    if (allowedAdminUserIds.size === 0) {
      return response.status(503).json({ error: 'Staff access is not configured.' })
    }

    const user = await getAuthenticatedUser(request, response, authClientFactory)
    if (!user) return
    if (!allowedAdminUserIds.has(user.id)) {
      return response.status(403).json({ error: 'Staff access is not authorized.' })
    }

    request.adminUser = user
    return next()
  })

  app.get('/health', (_request, response) => {
    response.json({ status: 'ok' })
  })

  app.post('/auth/register', createAuthRateLimit(5), async (request, response) => {
    const validation = validateRegistration(request.body)
    if (validation.error) {
      return response.status(400).json({ error: validation.error })
    }

    const { data: registration, error } = await supabase.auth.admin.createUser({
      email: validation.data.email,
      password: validation.data.password,
      email_confirm: true,
      user_metadata: {
        first_name: validation.data.firstName,
        last_name: validation.data.lastName,
        phone: validation.data.phone || null,
        username: validation.data.username,
      },
    })

    if (error || !registration.user) {
      console.error('Account registration failed:', error?.code ?? 'unknown')
      return response.status(400).json({ error: 'We could not create the account. Check the details or try signing in.' })
    }

    const { data: login, error: loginError } = await authClientFactory(request, response).auth.signInWithPassword({
      email: validation.data.email,
      password: validation.data.password,
    })
    if (loginError || !login.user) {
      console.error('New account sign-in failed:', loginError?.code ?? 'unknown')
      return response.status(503).json({
        error: 'Your account was created, but we could not sign you in. Please use the sign-in form.',
      })
    }

    response.setHeader('Cache-Control', 'private, no-store')
    return response.status(201).json({
      user: toPublicUser(login.user),
      message: 'Your account was created and you are signed in. Your email address has not been verified.',
    })
  })

  app.post('/auth/login', createAuthRateLimit(10), async (request, response) => {
    const validation = validateLogin(request.body)
    if (validation.error) {
      return response.status(400).json({ error: validation.error })
    }

    const { data: login, error } = await authClientFactory(request, response).auth.signInWithPassword(validation.data)
    if (error || !login.user) {
      return response.status(401).json({ error: 'Email or password is incorrect.' })
    }

    response.setHeader('Cache-Control', 'private, no-store')
    return response.json({ user: toPublicUser(login.user), message: 'You are signed in.' })
  })

  app.get('/auth/me', async (request, response) => {
    response.setHeader('Cache-Control', 'private, no-store')
    const { data, error } = await authClientFactory(request, response).auth.getUser()
    if (error || !data.user) {
      return response.status(401).json({ error: 'You are not signed in.' })
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('first_name, last_name, username, phone')
      .eq('id', data.user.id)
      .single()

    if (profileError) {
      console.error('Account profile lookup failed:', profileError.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not load your account. Please try again later.' })
    }

    return response.json({ user: { ...toPublicUser(data.user, profile), phone: profile.phone ?? '' } })
  })

  app.patch('/auth/profile', async (request, response) => {
    response.setHeader('Cache-Control', 'private, no-store')
    const user = await getAuthenticatedUser(request, response, authClientFactory)
    if (!user) return

    const validation = validateProfileUpdate(request.body)
    if (validation.error) {
      return response.status(400).json({ error: validation.error })
    }

    const { data: profile, error } = await supabase
      .from('profiles')
      .update(validation.data)
      .eq('id', user.id)
      .select('first_name, last_name, username, phone')
      .maybeSingle()

    if (error?.code === '23505') {
      return response.status(409).json({ error: 'That username is already in use.' })
    }
    if (error) {
      console.error('Account profile update failed:', error.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not save your profile. Please try again later.' })
    }
    if (!profile) {
      return response.status(404).json({ error: 'We could not find your account profile.' })
    }

    return response.json({ user: { ...toPublicUser(user, profile), phone: profile.phone ?? '' } })
  })

  app.post('/auth/logout', async (request, response) => {
    response.setHeader('Cache-Control', 'private, no-store')
    const { error } = await authClientFactory(request, response).auth.signOut({ scope: 'local' })
    if (error) {
      return response.status(503).json({ error: 'We could not sign you out. Please try again.' })
    }

    return response.status(204).end()
  })

  app.get('/cases', async (request, response) => {
    response.setHeader('Cache-Control', 'private, no-store')
    const user = await getAuthenticatedUser(request, response, authClientFactory)
    if (!user) return

    const { data, error } = await supabase
      .from('case_records')
      .select(CASE_COLUMNS)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Case list lookup failed:', error.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not load your cases. Please try again later.' })
    }

    return response.json({ cases: data })
  })

  app.post('/cases', createAuthRateLimit(5), async (request, response) => {
    response.setHeader('Cache-Control', 'private, no-store')
    const user = await getAuthenticatedUser(request, response, authClientFactory)
    if (!user) return

    const validation = validateCase(request.body)
    if (validation.error) {
      return response.status(400).json({ error: validation.error })
    }

    const { data: caseRecord, error } = await supabase
      .from('case_records')
      .insert({ ...validation.data, user_id: user.id })
      .select(CASE_COLUMNS)
      .single()

    if (error) {
      console.error('Case creation failed:', error.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not save your case. Please try again later.' })
    }

    return response.status(201).json({ case: caseRecord })
  })

  app.get('/requests', async (request, response) => {
    response.setHeader('Cache-Control', 'private, no-store')
    const user = await getAuthenticatedUser(request, response, authClientFactory)
    if (!user) return

    const { data, error } = await supabase
      .from('account_requests')
      .select(ACCOUNT_REQUEST_COLUMNS)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Account request list lookup failed:', error.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not load your requests. Please try again later.' })
    }

    return response.json({ requests: data })
  })

  app.post('/requests', createAuthRateLimit(5), async (request, response) => {
    response.setHeader('Cache-Control', 'private, no-store')
    const user = await getAuthenticatedUser(request, response, authClientFactory)
    if (!user) return

    const validation = validateAccountRequest(request.body)
    if (validation.error) {
      return response.status(400).json({ error: validation.error })
    }

    const { data: accountRequest, error } = await supabase
      .from('account_requests')
      .insert({ ...validation.data, user_id: user.id })
      .select(ACCOUNT_REQUEST_COLUMNS)
      .single()

    if (error) {
      console.error('Account request creation failed:', error.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not save your request. Please try again later.' })
    }

    return response.status(201).json({ request: accountRequest })
  })

  app.get('/demo-account', async (request, response) => {
    response.setHeader('Cache-Control', 'private, no-store')
    const user = await getAuthenticatedUser(request, response, authClientFactory)
    if (!user) return

    const { data: account, error: accountError } = await supabase
      .from('demo_accounts')
      .select(DEMO_ACCOUNT_COLUMNS)
      .eq('user_id', user.id)
      .maybeSingle()
    if (accountError) {
      console.error('Demo account lookup failed:', accountError.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not load your demo account.' })
    }

    const { data: transactions, error: transactionError } = await supabase
      .from('demo_transactions')
      .select(DEMO_TRANSACTION_COLUMNS)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1000)
    if (transactionError) {
      console.error('Demo transaction lookup failed:', transactionError.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not load your demo activity.' })
    }

    return response.json({
      demo: true,
      account,
      transactions,
      statistics: summarizeDemoTransactions(transactions ?? []),
    })
  })

  app.get('/demo-cards', async (request, response) => {
    response.setHeader('Cache-Control', 'private, no-store')
    const user = await getAuthenticatedUser(request, response, authClientFactory)
    if (!user) return

    const { data: cards, error } = await supabase
      .from('demo_virtual_cards')
      .select(DEMO_VIRTUAL_CARD_COLUMNS)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    if (error) {
      console.error('Demo virtual card lookup failed:', error.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not load your simulated cards.' })
    }
    if (!cards?.length) return response.json({ demo: true, cards: [] })

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('first_name, last_name')
      .eq('id', user.id)
      .single()
    if (profileError || !profile) {
      console.error('Demo cardholder profile lookup failed:', profileError?.code ?? 'not_found')
      return response.status(503).json({ error: 'We could not load your cardholder name.' })
    }

    const cardholderName = `${profile.first_name} ${profile.last_name}`.trim()
    const displayCards = (cards ?? []).map((card) => ({ ...card, cardholder_name: cardholderName }))
    return response.json({ demo: true, cards: displayCards })
  })

  app.get('/kyc', async (request, response) => {
    response.setHeader('Cache-Control', 'private, no-store')
    const user = await getAuthenticatedUser(request, response, authClientFactory)
    if (!user) return

    const { data, error } = await supabase
      .from('kyc_submissions')
      .select(KYC_STATUS_COLUMNS)
      .eq('user_id', user.id)
      .maybeSingle()

    if (error) {
      console.error('KYC status lookup failed:', error.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not load verification status. Please try again later.' })
    }

    return response.json({ submission: data })
  })

  app.post('/kyc/uploads', createAuthRateLimit(5), async (request, response) => {
    response.setHeader('Cache-Control', 'private, no-store')
    const user = await getAuthenticatedUser(request, response, authClientFactory)
    if (!user) return

    const encryptionKey = parseKycEncryptionKey(kycEncryptionKey)
    if (!encryptionKey || !supabaseAnonKey) {
      return response.status(503).json({ error: 'Secure KYC upload is not configured.' })
    }

    const requestedUploads = request.body?.uploads
    const validSides = new Set(Object.keys(KYC_IMAGE_COLUMNS))
    if (!Array.isArray(requestedUploads) || requestedUploads.length !== validSides.size) {
      return response.status(400).json({ error: 'Prepare all four KYC images for upload.' })
    }

    const seenSides = new Set()
    let totalSize = 0
    const normalizedUploads = []
    for (const upload of requestedUploads) {
      if (
        !upload
        || typeof upload.side !== 'string'
        || !validSides.has(upload.side)
        || seenSides.has(upload.side)
        || !KYC_IMAGE_MIME_TYPES.has(upload.mimeType)
        || !Number.isInteger(upload.size)
        || upload.size < 1
        || upload.size > MAX_KYC_DIRECT_IMAGE_SIZE
      ) {
        return response.status(400).json({ error: 'Check the image types and size limits, then try again.' })
      }

      const dataKey = parseBase64Bytes(upload.dataKey, 32)
      const imageIv = parseBase64Bytes(upload.imageIv, 12)
      const imageTag = parseBase64Bytes(upload.imageTag, 16)
      if (!dataKey || !imageIv || !imageTag) {
        return response.status(400).json({ error: 'The encrypted image data is invalid. Please select the images again.' })
      }

      seenSides.add(upload.side)
      totalSize += upload.size
      normalizedUploads.push({
        side: upload.side,
        mime_type: upload.mimeType,
        plain_size: upload.size,
        image_iv: imageIv.toString('base64'),
        image_tag: imageTag.toString('base64'),
        wrapped_key: encryptKycImage(dataKey, encryptionKey),
      })
    }

    if (totalSize > MAX_KYC_DIRECT_TOTAL_IMAGE_SIZE) {
      return response.status(413).json({ error: 'The combined KYC image size must be 40 MB or smaller.' })
    }

    const uploadSessionId = randomUUID()
    const signedUploads = []
    for (const upload of normalizedUploads) {
      const path = `${user.id}/${randomUUID()}.enc`
      const { data, error } = await supabase.storage
        .from(KYC_IMAGE_BUCKET)
        .createSignedUploadUrl(path, { upsert: false })
      if (error || !data) {
        console.error('KYC signed upload creation failed:', error?.name ?? 'unknown')
        return response.status(503).json({ error: 'We could not prepare secure image uploads. Please try again.' })
      }
      signedUploads.push({ side: upload.side, path, signedUrl: data.signedUrl })
      upload.path = path
    }

    const stagingRows = normalizedUploads.map((upload) => ({
      upload_session_id: uploadSessionId,
      user_id: user.id,
      side: upload.side,
      path: upload.path,
      mime_type: upload.mime_type,
      plain_size: upload.plain_size,
      image_iv: upload.image_iv,
      image_tag: upload.image_tag,
      key_ciphertext: upload.wrapped_key.ciphertext.toString('base64'),
      key_iv: upload.wrapped_key.iv,
      key_tag: upload.wrapped_key.tag,
    }))
    const { error: stagingError } = await supabase
      .from('kyc_image_uploads')
      .insert(stagingRows)

    if (stagingError) {
      console.error('KYC upload staging failed:', stagingError.code ?? 'unknown')
      const { error: cleanupError } = await supabase.storage
        .from(KYC_IMAGE_BUCKET)
        .remove(signedUploads.map((upload) => upload.path))
      if (cleanupError) console.error('KYC untracked upload cleanup failed:', cleanupError.name ?? 'unknown')
      return response.status(503).json({ error: 'We could not prepare secure image uploads. Please try again.' })
    }

    return response.json({
      uploadSessionId,
      uploads: signedUploads,
      anonKey: supabaseAnonKey,
    })
  })

  app.delete('/kyc/uploads', async (request, response) => {
    response.setHeader('Cache-Control', 'private, no-store')
    const user = await getAuthenticatedUser(request, response, authClientFactory)
    if (!user) return

    const { uploadSessionId } = request.body ?? {}
    if (typeof uploadSessionId !== 'string' || !/^[0-9a-f-]{36}$/i.test(uploadSessionId)) {
      return response.status(400).json({ error: 'Choose a valid upload session.' })
    }

    const { data: uploads, error: lookupError } = await supabase
      .from('kyc_image_uploads')
      .select('path')
      .eq('user_id', user.id)
      .eq('upload_session_id', uploadSessionId)

    if (lookupError) {
      console.error('KYC upload cleanup lookup failed:', lookupError.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not clean up incomplete uploads.' })
    }

    const paths = (uploads ?? []).map((upload) => upload.path)
    if (paths.length) {
      const { error: storageError } = await supabase.storage.from(KYC_IMAGE_BUCKET).remove(paths)
      if (storageError) {
        console.error('KYC upload cleanup failed:', storageError.name ?? 'unknown')
        return response.status(503).json({ error: 'We could not clean up incomplete uploads.' })
      }
    }

    const { error: deleteError } = await supabase
      .from('kyc_image_uploads')
      .delete()
      .eq('user_id', user.id)
      .eq('upload_session_id', uploadSessionId)
    if (deleteError) {
      console.error('KYC upload staging cleanup failed:', deleteError.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not clean up incomplete uploads.' })
    }

    return response.status(204).end()
  })

  app.post('/kyc/submit', createAuthRateLimit(5), async (request, response) => {
    response.setHeader('Cache-Control', 'private, no-store')
    const user = await getAuthenticatedUser(request, response, authClientFactory)
    if (!user) return

    const encryptionKey = parseKycEncryptionKey(kycEncryptionKey)
    if (!encryptionKey) {
      return response.status(503).json({ error: 'Secure KYC storage is not configured. Please try again later.' })
    }

    const { uploadSessionId, ...body } = request.body ?? {}
    if (typeof uploadSessionId !== 'string' || !/^[0-9a-f-]{36}$/i.test(uploadSessionId)) {
      return response.status(400).json({ error: 'Please upload all four KYC images before submitting.' })
    }
    body.consent = body.consent === true || body.consent === 'true'
    const validation = validateKycSubmission(body)
    if (validation.error) {
      return response.status(400).json({ error: validation.error, invalidFields: validation.invalidFields })
    }

    const { data: uploads, error: uploadLookupError } = await supabase
      .from('kyc_image_uploads')
      .select('upload_session_id, user_id, side, path, mime_type, plain_size, image_iv, image_tag, key_ciphertext, key_iv, key_tag')
      .eq('user_id', user.id)
      .eq('upload_session_id', uploadSessionId)
      .gt('expires_at', new Date().toISOString())

    if (uploadLookupError) {
      console.error('KYC upload lookup failed:', uploadLookupError.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not verify the uploaded images.' })
    }
    const validSides = new Set(Object.keys(KYC_IMAGE_COLUMNS))
    if (
      !Array.isArray(uploads)
      || uploads.length !== validSides.size
      || new Set(uploads.map((upload) => upload.side)).size !== validSides.size
      || uploads.some((upload) => !validSides.has(upload.side) || !upload.path.startsWith(`${user.id}/`))
      || uploads.reduce((total, upload) => total + upload.plain_size, 0) > MAX_KYC_DIRECT_TOTAL_IMAGE_SIZE
    ) {
      const receivedSides = new Set((uploads ?? []).map((upload) => upload.side))
      const imageFieldNames = {
        front: 'frontImage',
        back: 'backImage',
        selfie: 'selfieImage',
        passport_photo: 'passportPhotoImage',
      }
      const invalidFields = [...validSides]
        .filter((side) => !receivedSides.has(side))
        .map((side) => imageFieldNames[side])
      return response.status(400).json({
        error: 'Upload all four images again before submitting your KYC details.',
        invalidFields: invalidFields.length ? invalidFields : Object.values(imageFieldNames),
      })
    }

    const verifiedUploads = []
    let failedSide = null
    try {
      for (const upload of uploads) {
        failedSide = upload.side
        const imageFieldName = {
          front: 'frontImage',
          back: 'backImage',
          selfie: 'selfieImage',
          passport_photo: 'passportPhotoImage',
        }[upload.side]
        const { data: encryptedObject, error: downloadError } = await supabase.storage
          .from(KYC_IMAGE_BUCKET)
          .download(upload.path)
        if (downloadError || !encryptedObject) {
          return response.status(400).json({
            error: 'One or more image uploads are missing. Please upload the images again.',
            invalidFields: [imageFieldName],
          })
        }

        const wrappedKey = decryptKycPayload(
          Buffer.from(upload.key_ciphertext, 'base64'),
          Buffer.from(upload.key_iv, 'base64'),
          Buffer.from(upload.key_tag, 'base64'),
          encryptionKey,
        )
        if (wrappedKey.length !== 32) {
          return response.status(400).json({
            error: 'An image upload could not be verified. Please select the images again.',
            invalidFields: [imageFieldName],
          })
        }
        const imageBuffer = decryptKycPayload(
          Buffer.from(await encryptedObject.arrayBuffer()),
          Buffer.from(upload.image_iv, 'base64'),
          Buffer.from(upload.image_tag, 'base64'),
          wrappedKey,
        )
        if (
          imageBuffer.length !== upload.plain_size
          || imageBuffer.length > MAX_KYC_DIRECT_IMAGE_SIZE
          || !KYC_IMAGE_MIME_TYPES.has(upload.mime_type)
          || !isValidKycImage({ buffer: imageBuffer, mimetype: upload.mime_type })
        ) {
          return response.status(400).json({
            error: 'An uploaded file is not a supported image or does not match its declared type.',
            invalidFields: [imageFieldName],
          })
        }
        verifiedUploads.push({ ...upload, wrappedKey })
      }
    } catch (error) {
      console.error('KYC uploaded image verification failed:', error.code ?? 'unknown')
      const imageFieldNames = {
        front: 'frontImage',
        back: 'backImage',
        selfie: 'selfieImage',
        passport_photo: 'passportPhotoImage',
      }
      return response.status(400).json({
        error: 'An image upload could not be verified. Please upload the images again.',
        invalidFields: failedSide ? [imageFieldNames[failedSide]] : Object.values(imageFieldNames),
      })
    }

    const imageInsert = {}
    for (const upload of verifiedUploads) {
      const column = KYC_IMAGE_COLUMNS[upload.side]
      imageInsert[`${column}_path`] = upload.path
      imageInsert[`${column}_iv`] = upload.image_iv
      imageInsert[`${column}_tag`] = upload.image_tag
      imageInsert[`${column}_key_ciphertext`] = upload.key_ciphertext
      imageInsert[`${column}_key_iv`] = upload.key_iv
      imageInsert[`${column}_key_tag`] = upload.key_tag
      imageInsert[`${column}_mime_type`] = upload.mime_type
    }

    const { government_id, ...kycData } = validation.data
    const { data: submission, error: insertError } = await supabase
      .from('kyc_submissions')
      .insert({
        ...kycData,
        ...encryptGovernmentId(government_id, encryptionKey),
        ...imageInsert,
        user_id: user.id,
      })
      .select(KYC_STATUS_COLUMNS)
      .single()

    if (insertError?.code === '23505') {
      return response.status(409).json({ error: 'A KYC submission already exists. Delete it before submitting updated details.' })
    }
    if (insertError) {
      console.error('KYC submission failed:', insertError.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not save your verification details. Please try again later.' })
    }

    const { error: stagingDeleteError } = await supabase
      .from('kyc_image_uploads')
      .delete()
      .eq('user_id', user.id)
      .eq('upload_session_id', uploadSessionId)
    if (stagingDeleteError) console.error('KYC upload staging cleanup failed:', stagingDeleteError.code ?? 'unknown')

    return response.status(201).json({ submission })
  })

  app.post('/kyc', createAuthRateLimit(5), async (request, response, next) => {
    response.setHeader('Cache-Control', 'private, no-store')
    const user = await getAuthenticatedUser(request, response, authClientFactory)
    if (!user) return
    request.kycUser = user
    return next()
  }, parseKycImage, async (request, response) => {
    const user = request.kycUser

    const encryptionKey = parseKycEncryptionKey(kycEncryptionKey)
    if (!encryptionKey) {
      return response.status(503).json({ error: 'Secure KYC storage is not configured. Please try again later.' })
    }

    const imageFiles = {
      front: request.files?.governmentIdFrontImage?.[0],
      back: request.files?.governmentIdBackImage?.[0],
      selfie: request.files?.governmentIdSelfieImage?.[0],
      passport_photo: request.files?.governmentIdPassportPhotoImage?.[0],
    }
    if (Object.values(imageFiles).some((file) => !file)) {
      return response.status(400).json({ error: 'Upload all required document, selfie, and passport photograph images.' })
    }
    if (Object.values(imageFiles).reduce((total, file) => total + file.size, 0) > MAX_KYC_TOTAL_IMAGE_SIZE) {
      return response.status(413).json({ error: 'The combined KYC image upload must be 4 MB or smaller.' })
    }
    if (!Object.values(imageFiles).every(isValidKycImage)) {
      return response.status(400).json({ error: 'The uploaded files must be valid JPEG, PNG, WebP, GIF, or BMP images.' })
    }

    const body = {
      ...request.body,
      consent: request.body?.consent === true || request.body?.consent === 'true',
    }
    const validation = validateKycSubmission(body)
    if (validation.error) {
      return response.status(400).json({ error: validation.error, invalidFields: validation.invalidFields })
    }

    const { government_id, ...kycData } = validation.data
    const uploadedImages = {}
    for (const [side, file] of Object.entries(imageFiles)) {
      const imagePath = `${user.id}/${randomUUID()}.enc`
      const encryptedImage = encryptKycImage(file.buffer, encryptionKey)
      const { error: imageError } = await supabase.storage
        .from(KYC_IMAGE_BUCKET)
        .upload(imagePath, encryptedImage.ciphertext, {
          contentType: 'application/octet-stream',
          upsert: false,
        })
      if (imageError) {
        console.error('KYC image upload failed:', imageError.name ?? 'unknown')
        const uploadedPaths = Object.values(uploadedImages).map((image) => image.path)
        if (uploadedPaths.length) {
          const { error: cleanupError } = await supabase.storage.from(KYC_IMAGE_BUCKET).remove(uploadedPaths)
          if (cleanupError) console.error('KYC image cleanup failed:', cleanupError.name ?? 'unknown')
        }
        return response.status(503).json({ error: 'We could not securely save the ID image. Please try again later.' })
      }
      uploadedImages[side] = { path: imagePath, encrypted: encryptedImage, mimeType: file.mimetype }
    }

    const imageData = Object.fromEntries(
      Object.entries(uploadedImages).map(([side, image]) => [KYC_IMAGE_COLUMNS[side], image]),
    )
    const imageInsert = {}
    for (const [column, image] of Object.entries(imageData)) {
      imageInsert[`${column}_path`] = image.path
      imageInsert[`${column}_iv`] = image.encrypted.iv
      imageInsert[`${column}_tag`] = image.encrypted.tag
      imageInsert[`${column}_mime_type`] = image.mimeType
    }
    const uploadedPaths = Object.values(uploadedImages).map((image) => image.path)
    const { data: submission, error } = await supabase
      .from('kyc_submissions')
      .insert({
        ...kycData,
        ...encryptGovernmentId(government_id, encryptionKey),
        ...imageInsert,
        user_id: user.id,
      })
      .select(KYC_STATUS_COLUMNS)
      .single()

    if (error?.code === '23505') {
      const { error: cleanupError } = await supabase.storage.from(KYC_IMAGE_BUCKET).remove(uploadedPaths)
      if (cleanupError) console.error('KYC image cleanup failed:', cleanupError.name ?? 'unknown')
      return response.status(409).json({ error: 'A KYC submission already exists. Delete it before submitting updated details.' })
    }
    if (error) {
      console.error('KYC submission failed:', error.code ?? 'unknown')
      const { error: cleanupError } = await supabase.storage.from(KYC_IMAGE_BUCKET).remove(uploadedPaths)
      if (cleanupError) console.error('KYC image cleanup failed:', cleanupError.name ?? 'unknown')
      return response.status(503).json({ error: 'We could not save your verification details. Please try again later.' })
    }

    return response.status(201).json({ submission })
  })

  app.delete('/kyc', async (request, response) => {
    response.setHeader('Cache-Control', 'private, no-store')
    const user = await getAuthenticatedUser(request, response, authClientFactory)
    if (!user) return

    const { data: existingSubmission, error: lookupError } = await supabase
      .from('kyc_submissions')
      .select('id, deletion_requested_at')
      .eq('user_id', user.id)
      .maybeSingle()

    if (lookupError) {
      console.error('KYC deletion request lookup failed:', lookupError.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not request deletion of your verification details. Please try again later.' })
    }
    if (!existingSubmission) return response.status(404).json({ error: 'No KYC submission was found to delete.' })
    if (existingSubmission.deletion_requested_at) {
      return response.status(202).json({ deletion_requested_at: existingSubmission.deletion_requested_at })
    }

    const deletionRequestedAt = new Date().toISOString()
    const { data: submission, error: updateError } = await supabase
      .from('kyc_submissions')
      .update({ deletion_requested_at: deletionRequestedAt })
      .eq('user_id', user.id)
      .select('id, deletion_requested_at')
      .maybeSingle()

    if (updateError || !submission) {
      console.error('KYC deletion request update failed:', updateError?.code ?? 'record_not_updated')
      return response.status(503).json({ error: 'We could not request deletion of your verification details. Please try again later.' })
    }

    return response.status(202).json({ deletion_requested_at: submission.deletion_requested_at })
  })

  app.get('/maintenance/expire-kyc', async (request, response) => {
    if (!cronSecret) {
      return response.status(503).json({ error: 'The KYC retention cleanup is not configured.' })
    }

    const expected = Buffer.from(`Bearer ${cronSecret}`)
    const provided = Buffer.from(request.get('authorization') ?? '')
    if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) {
      return response.status(401).json({ error: 'Unauthorized.' })
    }

    const expiredBefore = new Date().toISOString()
    const imagePathColumns = Object.values(KYC_IMAGE_COLUMNS).map((column) => `${column}_path`)
    const { data: expiredSubmissions, error: lookupError } = await supabase
      .from('kyc_submissions')
      .select(imagePathColumns.join(', '))
      .lte('expires_at', expiredBefore)

    if (lookupError) {
      console.error('KYC retention lookup failed:', lookupError.code ?? 'unknown')
      return response.status(503).json({ error: 'The KYC retention cleanup failed.' })
    }

    const { data: expiredUploads, error: uploadLookupError } = await supabase
      .from('kyc_image_uploads')
      .select('path')
      .lte('expires_at', expiredBefore)
    if (uploadLookupError) {
      console.error('KYC staged retention lookup failed:', uploadLookupError.code ?? 'unknown')
      return response.status(503).json({ error: 'The KYC retention cleanup failed.' })
    }

    const imagePaths = [
      ...(expiredSubmissions ?? [])
      .flatMap((submission) => imagePathColumns.map((column) => submission[column]))
      .filter(Boolean),
      ...(expiredUploads ?? []).map((upload) => upload.path),
    ]
    if (imagePaths.length > 0) {
      const { error: imageError } = await supabase.storage.from(KYC_IMAGE_BUCKET).remove(imagePaths)
      if (imageError) {
        console.error('KYC retention image cleanup failed:', imageError.name ?? 'unknown')
        return response.status(503).json({ error: 'The KYC retention cleanup failed.' })
      }
    }

    const { count, error } = await supabase
      .from('kyc_submissions')
      .delete({ count: 'exact' })
      .lte('expires_at', expiredBefore)

    if (error) {
      console.error('KYC retention cleanup failed:', error.code ?? 'unknown')
      return response.status(503).json({ error: 'The KYC retention cleanup failed.' })
    }

    const { error: stagedDeleteError } = await supabase
      .from('kyc_image_uploads')
      .delete()
      .lte('expires_at', expiredBefore)
    if (stagedDeleteError) {
      console.error('KYC staged retention cleanup failed:', stagedDeleteError.code ?? 'unknown')
      return response.status(503).json({ error: 'The KYC retention cleanup failed.' })
    }

    return response.json({ deleted: count ?? 0 })
  })

  app.get('/admin', (request, response) => {
    return response.json({ userId: request.adminUser.id })
  })

  app.get('/admin/demo-accounts/:userId', async (request, response) => {
    const { userId } = request.params
    const { data: account, error: accountError } = await supabase
      .from('demo_accounts')
      .select(DEMO_ACCOUNT_COLUMNS)
      .eq('user_id', userId)
      .maybeSingle()
    if (accountError) {
      console.error('Staff demo account lookup failed:', accountError.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not load this demo account.' })
    }

    const { data: transactions, error: transactionError } = await supabase
      .from('demo_transactions')
      .select(DEMO_TRANSACTION_COLUMNS)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1000)
    if (transactionError) {
      console.error('Staff demo transactions lookup failed:', transactionError.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not load this demo account activity.' })
    }

    if (!await writeAdminAudit(supabase, request.adminUser.id, 'view_demo_account', 'demo_accounts', userId)) {
      return response.status(503).json({ error: 'We could not record staff access.' })
    }
    return response.json({
      demo: true,
      account,
      transactions,
      statistics: summarizeDemoTransactions(transactions ?? []),
    })
  })

  app.put('/admin/demo-accounts/:userId', async (request, response) => {
    const { userId } = request.params
    const validation = validateDemoAccount(request.body)
    if (validation.error) return response.status(400).json({ error: validation.error })

    if (!await writeAdminAudit(
      supabase,
      request.adminUser.id,
      'update_demo_account',
      'demo_accounts',
      userId,
      validation.data,
    )) {
      return response.status(503).json({ error: 'We could not record this staff change.' })
    }

    const { data, error } = await supabase
      .from('demo_accounts')
      .upsert({ user_id: userId, ...validation.data })
      .select(DEMO_ACCOUNT_COLUMNS)
      .single()
    if (error) {
      console.error('Staff demo account update failed:', error.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not save this demo account.' })
    }
    return response.json({ demo: true, account: data })
  })

  app.post('/admin/demo-accounts/:userId/transactions', async (request, response) => {
    const { userId } = request.params
    const validation = validateDemoTransaction(request.body)
    if (validation.error) return response.status(400).json({ error: validation.error })

    const { data: account, error: accountError } = await supabase
      .from('demo_accounts')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle()
    if (accountError) {
      console.error('Staff demo account lookup failed:', accountError.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not load this demo account.' })
    }
    if (!account) return response.status(404).json({ error: 'Create the demo account before adding activity.' })

    if (!await writeAdminAudit(
      supabase,
      request.adminUser.id,
      'create_demo_transaction',
      'demo_transactions',
      userId,
      validation.data,
    )) {
      return response.status(503).json({ error: 'We could not record this staff change.' })
    }

    const { data, error } = await supabase
      .from('demo_transactions')
      .insert({
        ...validation.data,
        user_id: userId,
        created_by: request.adminUser.id,
      })
      .select(DEMO_TRANSACTION_COLUMNS)
      .single()
    if (error) {
      console.error('Staff demo transaction creation failed:', error.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not save this demo transaction.' })
    }
    return response.status(201).json({ demo: true, transaction: data })
  })

  app.post('/admin/records/requests/:id/issue-demo-card', async (request, response) => {
    const { id } = request.params
    const { data: application, error: applicationError } = await supabase
      .from('account_requests')
      .select('id, user_id, request_type, status')
      .eq('id', id)
      .maybeSingle()
    if (applicationError) {
      console.error('Demo card application lookup failed:', applicationError.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not load this card application.' })
    }
    if (!application) return response.status(404).json({ error: 'Card application not found.' })
    if (application.request_type !== 'card_support') {
      return response.status(400).json({ error: 'Simulated cards can only be issued for card applications.' })
    }

    const { data: existingCard, error: cardLookupError } = await supabase
      .from('demo_virtual_cards')
      .select(DEMO_VIRTUAL_CARD_COLUMNS)
      .eq('request_id', id)
      .maybeSingle()
    if (cardLookupError) {
      console.error('Demo card issuance lookup failed:', cardLookupError.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not verify whether a simulated card was already issued.' })
    }
    if (existingCard) {
      if (application.status !== 'resolved') {
        const { error: requestUpdateError } = await supabase
          .from('account_requests')
          .update({ status: 'resolved', updated_at: new Date().toISOString() })
          .eq('id', id)
          .select('id')
          .maybeSingle()
        if (requestUpdateError) {
          console.error('Demo card application status update failed:', requestUpdateError.code ?? 'unknown')
          return response.status(503).json({ error: 'The simulated card exists, but the application could not be marked resolved.' })
        }
      }
      return response.json({ demo: true, alreadyIssued: true, card: existingCard })
    }
    if (application.status !== 'in_review') {
      return response.status(409).json({ error: 'Move this application to In review before issuing a simulated card.' })
    }

    const validation = validateDemoCardDisplay(request.body)
    if (validation.error) return response.status(400).json({ error: validation.error })

    const reference = `DEMO-CARD-${randomUUID().slice(0, 8).toUpperCase()}`
    if (!await writeAdminAudit(
      supabase,
      request.adminUser.id,
      'issue_demo_virtual_card',
      'requests',
      id,
      { reference, user_id: application.user_id, ...validation.data },
    )) {
      return response.status(503).json({ error: 'We could not record this staff action.' })
    }

    const { data: card, error: insertError } = await supabase
      .from('demo_virtual_cards')
      .insert({
        reference,
        ...validation.data,
        request_id: id,
        user_id: application.user_id,
        issued_by: request.adminUser.id,
      })
      .select(DEMO_VIRTUAL_CARD_COLUMNS)
      .single()
    if (insertError) {
      console.error('Demo virtual card issuance failed:', insertError.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not issue this simulated card.' })
    }

    const { error: requestUpdateError } = await supabase
      .from('account_requests')
      .update({ status: 'resolved', updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('id')
      .maybeSingle()
    if (requestUpdateError) {
      console.error('Demo card application status update failed:', requestUpdateError.code ?? 'unknown')
      return response.status(503).json({ error: 'The simulated card was issued, but the application could not be marked resolved.' })
    }

    return response.status(201).json({ demo: true, card })
  })

  app.patch('/admin/demo-transactions/:id', async (request, response) => {
    const { id } = request.params
    const { status } = request.body ?? {}
    if (typeof status !== 'string' || !DEMO_TRANSACTION_STATUSES.has(status)) {
      return response.status(400).json({ error: 'Choose a valid demo transaction status.' })
    }

    const { data: existing, error: lookupError } = await supabase
      .from('demo_transactions')
      .select('id, user_id')
      .eq('id', id)
      .maybeSingle()
    if (lookupError) {
      console.error('Staff demo transaction lookup failed:', lookupError.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not update this demo transaction.' })
    }
    if (!existing) return response.status(404).json({ error: 'Demo transaction not found.' })

    if (!await writeAdminAudit(
      supabase,
      request.adminUser.id,
      'update_demo_transaction',
      'demo_transactions',
      id,
      { status },
    )) {
      return response.status(503).json({ error: 'We could not record this staff change.' })
    }

    const { data, error } = await supabase
      .from('demo_transactions')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select(DEMO_TRANSACTION_COLUMNS)
      .maybeSingle()
    if (error) {
      console.error('Staff demo transaction update failed:', error.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not update this demo transaction.' })
    }
    return response.json({ demo: true, transaction: data })
  })

  app.get('/admin/records', async (request, response) => {
    const { type } = request.query
    const config = getAdminRecordConfig(type)
    if (!config) {
      return response.status(400).json({ error: 'Choose a supported record type.' })
    }

    const limit = Number.parseInt(request.query.limit ?? '25', 10)
    const offset = Number.parseInt(request.query.offset ?? '0', 10)
    if (!Number.isInteger(limit) || limit < 1 || limit > 50 || !Number.isInteger(offset) || offset < 0 || offset > 100000) {
      return response.status(400).json({ error: 'The requested page is invalid.' })
    }

    const { data, count, error } = await supabase
      .from(config.table)
      .select(config.listColumns, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      console.error('Admin record list failed:', error.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not load staff records. Please try again later.' })
    }

    return response.json({ records: data, count: count ?? 0 })
  })

  app.get('/admin/records/:type/:id', async (request, response) => {
    const { type, id } = request.params
    const config = getAdminRecordConfig(type)
    if (!config) {
      return response.status(400).json({ error: 'Choose a supported record type.' })
    }

    const { data, error } = await supabase
      .from(config.table)
      .select(config.detailColumns)
      .eq('id', id)
      .maybeSingle()

    if (error) {
      console.error('Admin record lookup failed:', error.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not load this staff record. Please try again later.' })
    }
    if (!data) return response.status(404).json({ error: 'Record not found.' })

    if (!await writeAdminAudit(supabase, request.adminUser.id, 'view_record', type, id)) {
      return response.status(503).json({ error: 'We could not record staff access. Please try again later.' })
    }

    if (type !== 'kyc') {
      if (type === 'cases' || type === 'requests') {
        const { data: authRecord, error: authError } = await supabase.auth.admin.getUserById(data.user_id)
        if (authError) {
          console.error('Admin record owner lookup failed:', authError.code ?? 'unknown')
          return response.status(503).json({ error: 'We could not load this record owner.' })
        }
        data.user_email = authRecord?.user?.email ?? null
      }
      return response.json({ record: data })
    }

    const encryptionKey = parseKycEncryptionKey(kycEncryptionKey)
    if (!encryptionKey) {
      return response.status(503).json({ error: 'Secure KYC access is not configured.' })
    }

    try {
      const {
        government_id_ciphertext,
        government_id_iv,
        government_id_tag,
        ...record
      } = data
      const imageFlags = {
        front: 'has_government_id_image',
        back: 'has_government_id_back_image',
        selfie: 'has_selfie_image',
        passport_photo: 'has_passport_photo_image',
      }
      const imageDetails = {}
      for (const [side, column] of Object.entries(KYC_IMAGE_COLUMNS)) {
        const pathColumn = `${column}_path`
        imageDetails[imageFlags[side]] = Boolean(record[pathColumn])
        for (const suffix of ['path', 'iv', 'tag', 'key_ciphertext', 'key_iv', 'key_tag', 'mime_type']) {
          delete record[`${column}_${suffix}`]
        }
      }
      return response.json({
        record: {
          ...record,
          government_id: decryptGovernmentId(
            government_id_ciphertext,
            government_id_iv,
            government_id_tag,
            encryptionKey,
          ),
          ...imageDetails,
        },
      })
    } catch (error) {
      console.error('Admin KYC decryption failed:', error.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not securely load KYC details.' })
    }
  })

  app.get('/admin/records/kyc/:id/image', async (request, response) => {
    const { id } = request.params
    const side = request.query.side ?? 'front'
    if (typeof side !== 'string' || !Object.hasOwn(KYC_IMAGE_COLUMNS, side)) {
      return response.status(400).json({ error: 'Choose a valid ID image side.' })
    }
    const column = KYC_IMAGE_COLUMNS[side]
    const columns = ['path', 'iv', 'tag', 'key_ciphertext', 'key_iv', 'key_tag', 'mime_type']
      .map((suffix) => `${column}_${suffix}`)
      .join(', ')
    const { data, error } = await supabase
      .from('kyc_submissions')
      .select(columns)
      .eq('id', id)
      .maybeSingle()

    if (error) {
      console.error('Admin KYC image lookup failed:', error.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not load this ID image.' })
    }
    const image = {
      path: data?.[`${column}_path`],
      iv: data?.[`${column}_iv`],
      tag: data?.[`${column}_tag`],
      keyCiphertext: data?.[`${column}_key_ciphertext`],
      keyIv: data?.[`${column}_key_iv`],
      keyTag: data?.[`${column}_key_tag`],
      mimeType: data?.[`${column}_mime_type`],
    }
    if (!image.path) return response.status(404).json({ error: 'No ID image was submitted.' })

    const encryptionKey = parseKycEncryptionKey(kycEncryptionKey)
    if (!encryptionKey || !KYC_IMAGE_MIME_TYPES.has(image.mimeType)) {
      return response.status(503).json({ error: 'Secure KYC image access is not configured.' })
    }
    if (!await writeAdminAudit(supabase, request.adminUser.id, 'view_kyc_image', 'kyc', id, { side })) {
      return response.status(503).json({ error: 'We could not record staff access. Please try again later.' })
    }

    const { data: encryptedImage, error: imageError } = await supabase.storage
      .from(KYC_IMAGE_BUCKET)
      .download(image.path)
    if (imageError || !encryptedImage) {
      console.error('Admin KYC image download failed:', imageError?.name ?? 'unknown')
      return response.status(503).json({ error: 'We could not load this ID image.' })
    }

    try {
      let imageKey = encryptionKey
      if (image.keyCiphertext || image.keyIv || image.keyTag) {
        if (!image.keyCiphertext || !image.keyIv || !image.keyTag) {
          throw new Error('Incomplete wrapped image key.')
        }
        imageKey = decryptKycPayload(
          Buffer.from(image.keyCiphertext, 'base64'),
          Buffer.from(image.keyIv, 'base64'),
          Buffer.from(image.keyTag, 'base64'),
          encryptionKey,
        )
        if (imageKey.length !== 32) throw new Error('Invalid wrapped image key.')
      }
      const decipher = createDecipheriv(
        'aes-256-gcm',
        imageKey,
        Buffer.from(image.iv, 'base64'),
      )
      decipher.setAuthTag(Buffer.from(image.tag, 'base64'))
      const decryptedImage = Buffer.concat([
        decipher.update(Buffer.from(await encryptedImage.arrayBuffer())),
        decipher.final(),
      ])
      response.setHeader('Content-Type', image.mimeType)
      response.setHeader('Content-Disposition', `inline; filename="government-id-${side}-image"`)
      response.setHeader('X-Content-Type-Options', 'nosniff')
      return response.send(decryptedImage)
    } catch (error) {
      console.error('Admin KYC image decryption failed:', error.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not securely load this ID image.' })
    }
  })

  app.post('/admin/records/kyc/:id/deletion', async (request, response) => {
    const { id } = request.params
    const { decision } = request.body ?? {}
    if (decision !== 'approve' && decision !== 'deny') {
      return response.status(400).json({ error: 'Choose whether to approve or deny this deletion request.' })
    }

    const { data: submission, error: lookupError } = await supabase
      .from('kyc_submissions')
      .select('id, user_id, deletion_requested_at')
      .eq('id', id)
      .maybeSingle()
    if (lookupError) {
      console.error('KYC deletion decision lookup failed:', lookupError.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not load this deletion request.' })
    }
    if (!submission) return response.status(404).json({ error: 'KYC submission not found.' })
    if (!submission.deletion_requested_at) {
      return response.status(409).json({ error: 'This KYC submission has no pending deletion request.' })
    }

    const imagePathColumns = Object.values(KYC_IMAGE_COLUMNS).map((column) => `${column}_path`)
    const action = decision === 'approve' ? 'approve_kyc_deletion' : 'deny_kyc_deletion'
    if (decision === 'deny') {
      if (!await writeAdminAudit(
        supabase,
        request.adminUser.id,
        action,
        'kyc',
        id,
        { deletion_requested_at: submission.deletion_requested_at },
      )) {
        return response.status(503).json({ error: 'We could not record this staff decision.' })
      }

      const { error: updateError } = await supabase
        .from('kyc_submissions')
        .update({ deletion_requested_at: null })
        .eq('id', id)
      if (updateError) {
        console.error('KYC deletion request denial failed:', updateError.code ?? 'unknown')
        return response.status(503).json({ error: 'We could not deny this deletion request.' })
      }
      return response.json({ decision: 'denied' })
    }

    const { data: stagedUploads, error: stagedLookupError } = await supabase
      .from('kyc_image_uploads')
      .select('path')
      .eq('user_id', submission.user_id)
    if (stagedLookupError) {
      console.error('KYC staged deletion lookup failed:', stagedLookupError.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not prepare this KYC deletion.' })
    }

    const { data: imagePathsRecord, error: imageLookupError } = await supabase
      .from('kyc_submissions')
      .select(imagePathColumns.join(', '))
      .eq('id', id)
      .maybeSingle()
    if (imageLookupError || !imagePathsRecord) {
      console.error('KYC deletion image lookup failed:', imageLookupError?.code ?? 'record_not_found')
      return response.status(503).json({ error: 'We could not prepare this KYC deletion.' })
    }

    if (!await writeAdminAudit(
      supabase,
      request.adminUser.id,
      action,
      'kyc',
      id,
      { deletion_requested_at: submission.deletion_requested_at },
    )) {
      return response.status(503).json({ error: 'We could not record this staff decision.' })
    }

    const imagePaths = [
      ...imagePathColumns.map((column) => imagePathsRecord[column]),
      ...(stagedUploads ?? []).map((upload) => upload.path),
    ].filter(Boolean)
    if (imagePaths.length) {
      const { error: imageError } = await supabase.storage
        .from(KYC_IMAGE_BUCKET)
        .remove(imagePaths)
      if (imageError) {
        console.error('Staff KYC deletion image cleanup failed:', imageError.name ?? 'unknown')
        return response.status(503).json({ error: 'We could not delete all KYC images. The submission was not removed.' })
      }
    }

    const { error: deleteError } = await supabase
      .from('kyc_submissions')
      .delete()
      .eq('id', id)
    if (deleteError) {
      console.error('Staff KYC deletion failed:', deleteError.code ?? 'unknown')
      return response.status(503).json({ error: 'Images were removed, but the KYC record could not be deleted.' })
    }

    const { error: stagedDeleteError } = await supabase
      .from('kyc_image_uploads')
      .delete()
      .eq('user_id', submission.user_id)
    if (stagedDeleteError) {
      console.error('Staff staged KYC deletion failed:', stagedDeleteError.code ?? 'unknown')
      return response.status(503).json({ error: 'The KYC record was deleted, but incomplete uploads could not be removed.' })
    }

    return response.json({ decision: 'approved' })
  })

  app.patch('/admin/records/:type/:id', async (request, response) => {
    const { type, id } = request.params
    const config = getAdminRecordConfig(type)
    const { status } = request.body ?? {}
    if (!config || typeof status !== 'string' || !config.statuses.has(status)) {
      return response.status(400).json({ error: 'Choose a valid review status.' })
    }

    const { data: existing, error: lookupError } = await supabase
      .from(config.table)
      .select('id')
      .eq('id', id)
      .maybeSingle()
    if (lookupError) {
      console.error('Admin status lookup failed:', lookupError.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not update this review status.' })
    }
    if (!existing) return response.status(404).json({ error: 'Record not found.' })

    if (!await writeAdminAudit(supabase, request.adminUser.id, 'update_status', type, id, { status })) {
      return response.status(503).json({ error: 'We could not record this staff update.' })
    }

    const { data, error } = await supabase
      .from(config.table)
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('id, status, updated_at')
      .maybeSingle()
    if (error) {
      console.error('Admin status update failed:', error.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not update this review status.' })
    }
    if (!data) return response.status(404).json({ error: 'Record not found.' })

    return response.json({ record: data })
  })

  app.get('/admin/records/:type/:id/notes', async (request, response) => {
    const { type, id } = request.params
    const config = getAdminRecordConfig(type)
    if (!config) return response.status(400).json({ error: 'Choose a supported record type.' })

    const { data: notes, error } = await supabase
      .from('admin_notes')
      .select('id, admin_user_id, note, created_at')
      .eq('record_type', type)
      .eq('record_id', id)
      .order('created_at', { ascending: true })
    if (error) {
      console.error('Admin notes lookup failed:', error.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not load staff notes.' })
    }
    return response.json({ notes })
  })

  app.post('/admin/records/:type/:id/notes', async (request, response) => {
    const { type, id } = request.params
    const config = getAdminRecordConfig(type)
    const note = request.body?.note
    if (!config) return response.status(400).json({ error: 'Choose a supported record type.' })
    if (typeof note !== 'string' || note.trim().length < 1 || note.trim().length > 2000) {
      return response.status(400).json({ error: 'Staff notes must be between 1 and 2000 characters.' })
    }

    const { data: record, error: lookupError } = await supabase
      .from(config.table)
      .select('id')
      .eq('id', id)
      .maybeSingle()
    if (lookupError) {
      console.error('Admin note record lookup failed:', lookupError.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not save this staff note.' })
    }
    if (!record) return response.status(404).json({ error: 'Record not found.' })

    if (!await writeAdminAudit(supabase, request.adminUser.id, 'add_note', type, id)) {
      return response.status(503).json({ error: 'We could not record this staff action.' })
    }

    const { data, error } = await supabase
      .from('admin_notes')
      .insert({
        admin_user_id: request.adminUser.id,
        record_type: type,
        record_id: id,
        note: note.trim(),
      })
      .select('id, admin_user_id, note, created_at')
      .single()
    if (error) {
      console.error('Admin note save failed:', error.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not save this staff note.' })
    }

    return response.status(201).json({ note: data })
  })

  app.post('/contact', rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
  }), async (request, response) => {
    const validation = validateContact(request.body)
    if (validation.error) {
      return response.status(400).json({ error: validation.error })
    }

    const { error } = await supabase
      .from('contact_messages')
      .insert(validation.data)

    if (error) {
      console.error('Contact submission storage failed:', error.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not save your message. Please try again later.' })
    }

    return response.status(201).json({ message: 'Your message was sent.' })
  })

  app.use((error, _request, response, _next) => {
    if (error instanceof SyntaxError && 'body' in error) {
      return response.status(400).json({ error: 'The request body must be valid JSON.' })
    }
    if (error?.type === 'entity.too.large') {
      return response.status(413).json({ error: 'The request is too large.' })
    }

    console.error('API request failed:', error)
    return response.status(500).json({ error: 'The service encountered an error.' })
  })

  return app
}

export {
  validateAccountRequest,
  validateCase,
  validateContact,
  validateKycSubmission,
  validateLogin,
  validateRegistration,
}
