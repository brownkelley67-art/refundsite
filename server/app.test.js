import assert from 'node:assert/strict'
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import { after, before, test } from 'node:test'
import { createApp, parseKycEncryptionKey, validateKycSubmission } from './app.js'

let server
let apiUrl
const savedMessages = []
const savedCases = []
const savedRequests = []
const savedKycSubmissions = []
const savedKycImages = new Map()
const savedKycUploads = []
const savedDemoAccounts = []
const savedDemoTransactions = []
const savedDemoCards = []
const savedProfile = {
  id: 'user-test-id',
  first_name: 'Test',
  last_name: 'User',
  username: 'test_user',
  phone: null,
}
const profileUpdateCalls = []
const staffRecords = {
  case_records: [],
  account_requests: [],
  contact_messages: [],
}
const staffNotes = []
const staffAuditLog = []
let insertError = null
let caseInsertError = null
let caseReadError = null
let requestInsertError = null
let requestReadError = null
let kycInsertError = null
let kycReadError = null
let kycDeleteError = null
let kycCleanupError = null
const authCalls = []
const adminCreateCalls = []
const testUser = {
  id: 'user-test-id',
  email: 'test@example.com',
  user_metadata: {
    first_name: 'Test',
    last_name: 'User',
    username: 'test_user',
  },
}
let currentAuthUser = testUser
const kycEncryptionKey = Buffer.alloc(32, 7)
const kycEncryptionKeyBase64 = kycEncryptionKey.toString('base64')
const testKycImage = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB', 'base64')
const kycImageColumns = [
  'government_id_image',
  'government_id_back_image',
  'government_id_selfie_image',
  'government_id_passport_photo_image',
]
let adminCreateResult = {
  data: { user: testUser },
  error: null,
}
let loginError = null

const supabase = {
  storage: {
    from(bucket) {
      assert.equal(bucket, 'kyc-id-images')
      return {
        async upload(path, data, options) {
          savedKycImages.set(path, { data: Buffer.from(data), options })
          return { error: null }
        },
        async createSignedUploadUrl(path) {
          return {
            data: { signedUrl: `https://storage.test/${path}`, token: `signed-${path}` },
            error: null,
          }
        },
        async remove(paths) {
          paths.forEach((path) => savedKycImages.delete(path))
          return { error: null }
        },
        async download(path) {
          const image = savedKycImages.get(path)
          return image
            ? { data: new Blob([image.data]), error: null }
            : { data: null, error: { name: 'NotFound' } }
        },
      }
    },
  },
  auth: {
    admin: {
      async getUserById(id) {
        return { data: { user: { id, email: 'test@example.com' } }, error: null }
      },
      async createUser(input) {
        adminCreateCalls.push(input)
        return adminCreateResult
      },
    },
  },
  from(table) {
    if (table === 'kyc_image_uploads') {
      return {
        insert(rows) {
          savedKycUploads.push(...rows.map((row) => ({
            ...row,
            expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
          })))
          return { error: null }
        },
        select() {
          const filters = []
          const query = {
            eq(column, value) {
              filters.push((row) => row[column] === value)
              return this
            },
            gt(column, value) {
              filters.push((row) => row[column] > value)
              return this
            },
            lte(column, value) {
              filters.push((row) => row[column] <= value)
              return this
            },
            then(resolve, reject) {
              return Promise.resolve({
                data: savedKycUploads.filter((row) => filters.every((filter) => filter(row))),
                error: null,
              }).then(resolve, reject)
            },
          }
          return query
        },
        delete() {
          const filters = []
          const query = {
            eq(column, value) {
              filters.push((row) => row[column] === value)
              return this
            },
            lte(column, value) {
              filters.push((row) => row[column] <= value)
              return this
            },
            then(resolve, reject) {
              for (let index = savedKycUploads.length - 1; index >= 0; index -= 1) {
                if (filters.every((filter) => filter(savedKycUploads[index]))) {
                  savedKycUploads.splice(index, 1)
                }
              }
              return Promise.resolve({ error: null }).then(resolve, reject)
            },
          }
          return query
        },
      }
    }

    if (table === 'demo_virtual_cards') {
      return {
        select() {
          let filters = []
          const query = {
            eq(column, value) {
              filters = [...filters, [column, value]]
              return this
            },
            order() {
              return this
            },
            async maybeSingle() {
              return {
                data: savedDemoCards.find((card) => filters.every(([column, value]) => card[column] === value)) ?? null,
                error: null,
              }
            },
            async then(resolve, reject) {
              const cards = savedDemoCards.filter((card) => filters.every(([column, value]) => card[column] === value))
              return Promise.resolve({ data: cards, error: null }).then(resolve, reject)
            },
          }
          return query
        },
        insert(values) {
          const card = {
            ...values,
            id: `demo-card-${savedDemoCards.length + 1}`,
            status: 'active',
            created_at: '2026-01-15T00:00:00.000Z',
          }
          savedDemoCards.push(card)
          return {
            select() {
              return {
                async single() {
                  return { data: card, error: null }
                },
              }
            },
          }
        },
      }
    }

    if (table === 'demo_accounts') {
      return {
        select() {
          let selectedUserId
          return {
            eq(column, value) {
              if (column === 'user_id') selectedUserId = value
              return this
            },
            async maybeSingle() {
              return {
                data: savedDemoAccounts.find((account) => account.user_id === selectedUserId) ?? null,
                error: null,
              }
            },
          }
        },
        upsert(values) {
          let account = savedDemoAccounts.find((candidate) => candidate.user_id === values.user_id)
          if (account) Object.assign(account, values)
          else {
            account = {
              ...values,
              reference: `DEMO-TEST${savedDemoAccounts.length + 1}`,
              created_at: '2026-01-01T00:00:00.000Z',
              updated_at: '2026-01-01T00:00:00.000Z',
            }
            savedDemoAccounts.push(account)
          }
          return {
            select() {
              return {
                async single() {
                  return { data: account, error: null }
                },
              }
            },
          }
        },
      }
    }

    if (table === 'demo_transactions') {
      return {
        select() {
          let filters = []
          const query = {
            eq(column, value) {
              filters = [...filters, [column, value]]
              return this
            },
            order() {
              return this
            },
            async maybeSingle() {
              return {
                data: savedDemoTransactions.find((transaction) => filters.every(([column, value]) => transaction[column] === value)) ?? null,
                error: null,
              }
            },
            async limit() {
              return {
                data: savedDemoTransactions.filter((transaction) => filters.every(([column, value]) => transaction[column] === value)),
                error: null,
              }
            },
          }
          return query
        },
        insert(values) {
          const transaction = {
            ...values,
            id: `demo-transaction-${savedDemoTransactions.length + 1}`,
            reference: `DEMO-TXN-TEST${savedDemoTransactions.length + 1}`,
            created_at: '2026-01-15T00:00:00.000Z',
            updated_at: '2026-01-15T00:00:00.000Z',
          }
          savedDemoTransactions.push(transaction)
          return {
            select() {
              return {
                async single() {
                  return { data: transaction, error: null }
                },
              }
            },
          }
        },
        update(values) {
          let id
          return {
            eq(_column, value) {
              id = value
              return this
            },
            select() {
              return {
                async maybeSingle() {
                  const transaction = savedDemoTransactions.find((candidate) => candidate.id === id)
                  if (transaction) Object.assign(transaction, values)
                  return { data: transaction ?? null, error: null }
                },
              }
            },
          }
        },
      }
    }

    if (table === 'kyc_submissions') {
      return {
        select(columns) {
          return {
            eq(column, value) {
              return {
                async maybeSingle() {
                  const record = savedKycSubmissions.find((submission) => submission[column] === value)
                  const imagePathColumns = kycImageColumns.map((imageColumn) => `${imageColumn}_path`)
                  if (columns === imagePathColumns.join(', ')) {
                    return {
                      data: record
                        ? Object.fromEntries(imagePathColumns.map((imageColumn) => [imageColumn, record[imageColumn]]))
                        : null,
                      error: kycReadError,
                    }
                  }
                  if (columns === 'id') {
                    return { data: record ? { id: record.id } : null, error: kycReadError }
                  }
                  if (columns === 'id, deletion_requested_at') {
                    return {
                      data: record ? { id: record.id, deletion_requested_at: record.deletion_requested_at ?? null } : null,
                      error: kycReadError,
                    }
                  }
                  if (columns === 'id, user_id, deletion_requested_at') {
                    return {
                      data: record
                        ? { id: record.id, user_id: record.user_id, deletion_requested_at: record.deletion_requested_at ?? null }
                        : null,
                      error: kycReadError,
                    }
                  }
                  const imageColumn = kycImageColumns.find((candidate) => (
                    columns === ['path', 'iv', 'tag', 'key_ciphertext', 'key_iv', 'key_tag', 'mime_type']
                      .map((suffix) => `${candidate}_${suffix}`)
                      .join(', ')
                  ))
                  if (imageColumn) {
                    const selectedColumns = ['path', 'iv', 'tag', 'key_ciphertext', 'key_iv', 'key_tag', 'mime_type']
                      .map((suffix) => `${imageColumn}_${suffix}`)
                    return {
                      data: record
                        ? Object.fromEntries(selectedColumns.map((selectedColumn) => [selectedColumn, record[selectedColumn]]))
                        : null,
                      error: kycReadError,
                    }
                  }
                  if (columns.includes('government_id_ciphertext')) {
                    return { data: record ?? null, error: kycReadError }
                  }
                  return {
                    data: record
                      ? {
                          id: record.id,
                          status: record.status,
                          created_at: record.created_at,
                          expires_at: record.expires_at,
                          deletion_requested_at: record.deletion_requested_at ?? null,
                        }
                      : null,
                    error: kycReadError,
                  }
                },
              }
            },
            order() {
              return {
                async range(start, end) {
                  return {
                    data: savedKycSubmissions.slice(start, end + 1),
                    count: savedKycSubmissions.length,
                    error: kycReadError,
                  }
                },
              }
            },
            async lte(_column, value) {
              return {
                data: savedKycSubmissions
                  .filter((submission) => submission.expires_at <= value)
                  .map((submission) => Object.fromEntries(
                    kycImageColumns.map((imageColumn) => [
                      `${imageColumn}_path`,
                      submission[`${imageColumn}_path`],
                    ]),
                  )),
                error: kycReadError,
              }
            },
          }
        },
        insert(record) {
          const submissionId = savedKycSubmissions.length === 0
            ? 'kyc-test-id'
            : `kyc-test-id-${savedKycSubmissions.length + 1}`
          savedKycSubmissions.push({
            ...record,
            id: submissionId,
            status: 'pending_review',
            created_at: '2026-01-01T00:00:00.000Z',
            expires_at: '2027-01-01T00:00:00.000Z',
          })
          staffRecords.account_requests.push({
            id: 'card-request-admin-1',
            reference: 'CBR-CARD001',
            user_id: testUser.id,
            request_type: 'card_support',
            summary: 'Application for a simulated virtual card.',
            status: 'in_review',
            created_at: '2026-01-01T00:00:00.000Z',
            updated_at: '2026-01-01T00:00:00.000Z',
          })
          return {
            select() {
              return {
                async single() {
                  return {
                    data: {
                      id: submissionId,
                      status: 'pending_review',
                      created_at: '2026-01-01T00:00:00.000Z',
                      expires_at: '2027-01-01T00:00:00.000Z',
                    },
                    error: kycInsertError,
                  }
                },
              }
            },
          }
        },
        delete(options) {
          if (options?.count === 'exact') {
            return {
              async lte(_column, value) {
                if (kycCleanupError) return { count: null, error: kycCleanupError }
                let count = 0
                for (let index = savedKycSubmissions.length - 1; index >= 0; index -= 1) {
                  if (savedKycSubmissions[index].expires_at <= value) {
                    savedKycSubmissions.splice(index, 1)
                    count += 1
                  }
                }
                return { count, error: null }
              },
            }
          }
          const filters = []
          const query = {
            eq(column, value) {
              filters.push((record) => record[column] === value)
              return this
            },
            then(resolve, reject) {
              if (kycDeleteError) return Promise.resolve({ error: kycDeleteError }).then(resolve, reject)
              for (let index = savedKycSubmissions.length - 1; index >= 0; index -= 1) {
                if (filters.every((filter) => filter(savedKycSubmissions[index]))) {
                  savedKycSubmissions.splice(index, 1)
                }
              }
              return Promise.resolve({ error: null }).then(resolve, reject)
            },
          }
          return query
        },
        update(values) {
          const filters = []
          const findRecord = () => savedKycSubmissions.find((candidate) => filters.every((filter) => filter(candidate)))
          const query = {
            eq(column, id) {
              filters.push((record) => record[column] === id)
              return this
            },
            select() {
              return {
                async maybeSingle() {
                  const record = findRecord()
                  if (record) Object.assign(record, values)
                  return {
                    data: record
                      ? { id: record.id, status: record.status, updated_at: record.updated_at, deletion_requested_at: record.deletion_requested_at }
                      : null,
                    error: null,
                  }
                },
              }
            },
            then(resolve, reject) {
              const record = findRecord()
              if (record) Object.assign(record, values)
              return Promise.resolve({ error: null }).then(resolve, reject)
            },
          }
          return query
        },
      }
    }

    if (table === 'account_requests') {
      return {
        insert(record) {
          savedRequests.push(record)
          return {
            select() {
              return {
                async single() {
                  return {
                    data: {
                      ...record,
                      id: 'request-test-id',
                      reference: 'CBR-TEST00001',
                      status: 'submitted',
                      created_at: '2025-01-01T00:00:00.000Z',
                      updated_at: '2025-01-01T00:00:00.000Z',
                    },
                    error: requestInsertError,
                  }
                },
              }
            },
          }
        },
        select() {
          return {
            eq(column, value) {
              if (column === 'id') {
                return {
                  async maybeSingle() {
                    return { data: staffRecords.account_requests.find((record) => record.id === value) ?? null, error: requestReadError }
                  },
                }
              }
              return {
                async order() {
                  return {
                    data: savedRequests.filter((record) => record.user_id === value),
                    error: requestReadError,
                  }
                },
              }
            },
            order() {
              return {
                async range(start, end) {
                  return {
                    data: staffRecords.account_requests.slice(start, end + 1),
                    count: staffRecords.account_requests.length,
                    error: requestReadError,
                  }
                },
              }
            },
          }
        },
        update(values) {
          return {
            eq(_column, id) {
              return {
                select() {
                  return {
                    async maybeSingle() {
                      const record = staffRecords.account_requests.find((item) => item.id === id)
                      if (record) Object.assign(record, values)
                      return { data: record ? { id, status: record.status, updated_at: record.updated_at } : null, error: null }
                    },
                  }
                },
              }
            },
          }
        },
      }
    }

    if (table === 'case_records') {
      return {
        insert(record) {
          savedCases.push(record)
          return {
            select() {
              return {
                async single() {
                  return {
                    data: {
                      ...record,
                      id: 'case-test-id',
                      reference: 'CB-TEST000001',
                      status: 'submitted',
                      created_at: '2025-01-01T00:00:00.000Z',
                      updated_at: '2025-01-01T00:00:00.000Z',
                    },
                    error: caseInsertError,
                  }
                },
              }
            },
          }
        },
        select() {
          return {
            eq(column, value) {
              if (column === 'id') {
                return {
                  async maybeSingle() {
                    return { data: staffRecords.case_records.find((record) => record.id === value) ?? null, error: caseReadError }
                  },
                }
              }
              return {
                async order() {
                  return {
                    data: savedCases.filter((record) => record.user_id === value),
                    error: caseReadError,
                  }
                },
              }
            },
            order() {
              return {
                async range(start, end) {
                  return {
                    data: staffRecords.case_records.slice(start, end + 1),
                    count: staffRecords.case_records.length,
                    error: caseReadError,
                  }
                },
              }
            },
          }
        },
        update(values) {
          return {
            eq(_column, id) {
              return {
                select() {
                  return {
                    async maybeSingle() {
                      const record = staffRecords.case_records.find((item) => item.id === id)
                      if (record) Object.assign(record, values)
                      return { data: record ? { id, status: record.status, updated_at: record.updated_at } : null, error: null }
                    },
                  }
                },
              }
            },
          }
        },
      }
    }

    if (table === 'profiles') {
      return {
        select() { return this },
        eq(column, value) {
          if (column === 'id') this.userId = value
          return this
        },
        async single() {
          return Promise.resolve({
            data: savedProfile.id === this.userId ? savedProfile : null,
            error: null,
          })
        },
        update(values) {
          const query = {
            values,
            userId: null,
            eq(column, value) {
              if (column === 'id') this.userId = value
              return this
            },
            select() { return this },
            async maybeSingle() {
              profileUpdateCalls.push({ userId: this.userId, values: this.values })
              if (savedProfile.id !== this.userId) return { data: null, error: null }
              Object.assign(savedProfile, this.values)
              return { data: savedProfile, error: null }
            },
          }
          return query
        },
      }
    }

    if (table === 'admin_audit_log') {
      return {
        insert(record) {
          staffAuditLog.push(record)
          return Promise.resolve({ error: null })
        },
      }
    }

    if (table === 'admin_notes') {
      return {
        select() {
          let matchingNotes = staffNotes
          return {
            eq(column, value) {
              matchingNotes = matchingNotes.filter((note) => note[column] === value)
              return this
            },
            async order() {
              return { data: matchingNotes, error: null }
            },
          }
        },
        insert(record) {
          const note = {
            ...record,
            id: `staff-note-${staffNotes.length + 1}`,
            created_at: '2026-01-02T00:00:00.000Z',
          }
          staffNotes.push(note)
          return {
            select() {
              return {
                async single() {
                  return { data: note, error: null }
                },
              }
            },
          }
        },
      }
    }

    assert.equal(table, 'contact_messages')
    return {
      insert(message) {
        savedMessages.push(message)
        return Promise.resolve({ error: insertError })
      },
      select() {
        return {
          eq(_column, id) {
            return {
              async maybeSingle() {
                return {
                  data: staffRecords.contact_messages.find((record) => record.id === id) ?? null,
                  error: null,
                }
              },
            }
          },
          order() {
            return {
              async range(start, end) {
                return {
                  data: staffRecords.contact_messages.slice(start, end + 1),
                  count: staffRecords.contact_messages.length,
                  error: null,
                }
              },
            }
          },
        }
      },
      update(values) {
        return {
          eq(_column, id) {
            return {
              select() {
                return {
                  async maybeSingle() {
                    const record = staffRecords.contact_messages.find((item) => item.id === id)
                    if (record) Object.assign(record, values)
                    return { data: record ? { id, status: record.status, updated_at: record.updated_at } : null, error: null }
                  },
                }
              },
            }
          },
        }
      },
    }
  },
}

const authClientFactory = () => ({
  auth: {
    async signInWithPassword(input) {
      authCalls.push({ type: 'login', input })
      return { data: { user: testUser }, error: loginError }
    },
    async getUser() {
      return { data: { user: currentAuthUser }, error: null }
    },
    async signOut() {
      return { error: null }
    },
  },
})

before(async () => {
  server = createApp({
    supabase,
    authClientFactory,
    clientOrigin: 'http://localhost:5173',
    cronSecret: 'test-cron-secret',
    kycEncryptionKey: kycEncryptionKeyBase64,
    adminUserIds: testUser.id,
    supabaseAnonKey: 'test-anon-key',
  })
    .listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  apiUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve())
  })
})

test('health endpoint responds with status', async () => {
  const response = await fetch(`${apiUrl}/api/health`)
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { status: 'ok' })
})

test('KYC encryption key parser accepts canonical base64 and 32-byte hex keys', () => {
  const expectedKey = Buffer.alloc(32, 7)
  assert.deepEqual(parseKycEncryptionKey(expectedKey.toString('base64')), expectedKey)
  assert.deepEqual(parseKycEncryptionKey(expectedKey.toString('hex')), expectedKey)
  assert.equal(parseKycEncryptionKey('invalid-key'), null)
})

test('registration creates a confirmed user and signs in immediately', async () => {
  adminCreateResult = { data: { user: testUser }, error: null }
  const response = await fetch(`${apiUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      firstName: '  Test ',
      lastName: ' User ',
      email: ' TEST@example.com ',
      phone: '',
      username: ' Test_User ',
      password: 'a-safe-test-password',
    }),
  })
  const result = await response.json()

  assert.equal(response.status, 201)
  assert.match(result.message, /not been verified/i)
  assert.deepEqual(adminCreateCalls.at(-1), {
    email: 'test@example.com',
    password: 'a-safe-test-password',
    email_confirm: true,
    user_metadata: {
      first_name: 'Test',
      last_name: 'User',
      phone: null,
      username: 'test_user',
    },
  })
  assert.deepEqual(authCalls.at(-1), {
    type: 'login',
    input: {
      email: 'test@example.com',
      password: 'a-safe-test-password',
    },
  })
  assert.deepEqual(result.user, {
    id: 'user-test-id',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    username: 'test_user',
  })
})

test('registration rejects weak passwords before calling Supabase Auth', async () => {
  const callCount = adminCreateCalls.length
  const response = await fetch(`${apiUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
      username: 'test_user',
      password: 'short',
    }),
  })

  assert.equal(response.status, 400)
  assert.equal(adminCreateCalls.length, callCount)
})

test('login sends credentials to Supabase Auth and returns a safe user summary', async () => {
  loginError = null
  const response = await fetch(`${apiUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'TEST@example.com', password: 'a-safe-test-password' }),
  })
  const result = await response.json()

  assert.equal(response.status, 200)
  assert.deepEqual(result.user, {
    id: 'user-test-id',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    username: 'test_user',
  })
  assert.deepEqual(authCalls.at(-1), {
    type: 'login',
    input: { email: 'test@example.com', password: 'a-safe-test-password' },
  })
})

test('login rejects invalid credentials without exposing provider details', async () => {
  loginError = { code: 'invalid_credentials' }
  const response = await fetch(`${apiUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test@example.com', password: 'wrong-password' }),
  })

  assert.equal(response.status, 401)
  assert.deepEqual(await response.json(), { error: 'Email or password is incorrect.' })
  loginError = null
})

test('session endpoint returns the authenticated profile', async () => {
  const response = await fetch(`${apiUrl}/api/auth/me`)
  const result = await response.json()

  assert.equal(response.status, 200)
  assert.deepEqual(result.user, {
    id: 'user-test-id',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    username: 'test_user',
    phone: '',
  })
})

test('profile update normalizes fields and only updates the authenticated user profile', async () => {
  const response = await fetch(`${apiUrl}/api/auth/profile`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      firstName: '  Updated ',
      lastName: ' Person ',
      username: ' New_User ',
      phone: ' +1 555 0100 ',
      id: 'another-user-id',
    }),
  })
  const result = await response.json()

  assert.equal(response.status, 200)
  assert.deepEqual(profileUpdateCalls.at(-1), {
    userId: testUser.id,
    values: {
      first_name: 'Updated',
      last_name: 'Person',
      username: 'new_user',
      phone: '+1 555 0100',
    },
  })
  assert.deepEqual(result.user, {
    id: 'user-test-id',
    email: 'test@example.com',
    firstName: 'Updated',
    lastName: 'Person',
    username: 'new_user',
    phone: '+1 555 0100',
  })
})

test('profile update rejects invalid values without writing', async () => {
  const callsBefore = profileUpdateCalls.length
  const response = await fetch(`${apiUrl}/api/auth/profile`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      firstName: 'Valid',
      lastName: 'Person',
      username: 'has spaces',
      phone: '',
    }),
  })

  assert.equal(response.status, 400)
  assert.equal(profileUpdateCalls.length, callsBefore)
})

test('profile update requires authentication and scopes writes to the authenticated user', async () => {
  const callsBefore = profileUpdateCalls.length
  currentAuthUser = null
  const response = await fetch(`${apiUrl}/api/auth/profile`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      firstName: 'Attempt',
      lastName: 'Update',
      username: 'attempt_update',
      phone: '',
    }),
  })
  currentAuthUser = testUser

  assert.equal(response.status, 401)
  assert.equal(profileUpdateCalls.length, callsBefore)
})

test('staff APIs require an allowlisted signed-in Supabase user', async () => {
  currentAuthUser = null
  const signedOutResponse = await fetch(`${apiUrl}/api/admin`)
  currentAuthUser = { id: 'non-staff-user', email: 'other@example.com' }
  const forbiddenResponse = await fetch(`${apiUrl}/api/admin`)
  currentAuthUser = testUser
  const allowedResponse = await fetch(`${apiUrl}/api/admin`)

  assert.equal(signedOutResponse.status, 401)
  assert.equal(forbiddenResponse.status, 403)
  assert.equal(allowedResponse.status, 200)
  assert.deepEqual(await allowedResponse.json(), { userId: testUser.id })
})

test('logout endpoint signs out the local session', async () => {
  const response = await fetch(`${apiUrl}/api/auth/logout`, { method: 'POST' })
  assert.equal(response.status, 204)
})

test('contact endpoint validates and stores a normalized message', async () => {
  const response = await fetch(`${apiUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: '  Test User ',
      email: ' test@example.com ',
      message: '  Please contact me. ',
    }),
  })

  assert.equal(response.status, 201)
  assert.deepEqual(savedMessages.at(-1), {
    name: 'Test User',
    email: 'test@example.com',
    message: 'Please contact me.',
  })
})

test('contact endpoint rejects invalid email without saving', async () => {
  const messageCount = savedMessages.length
  const response = await fetch(`${apiUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test User',
      email: 'not-an-email',
      message: 'Please contact me.',
    }),
  })

  assert.equal(response.status, 400)
  assert.equal(savedMessages.length, messageCount)
})

test('contact endpoint reports database failures', async () => {
  insertError = { message: 'database unavailable' }
  const response = await fetch(`${apiUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test User',
      email: 'test@example.com',
      message: 'Please contact me.',
    }),
  })
  insertError = null

  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), {
    error: 'We could not save your message. Please try again later.',
  })
})

test('case endpoint creates a case for the signed-in user and assigns status on the server', async () => {
  const response = await fetch(`${apiUrl}/api/cases`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Investment platform fraud',
      category: 'investment_fraud',
      summary: 'The platform stopped responding after I requested a withdrawal.',
      incidentDate: '2025-01-10',
      user_id: 'attacker-chosen-user',
      status: 'resolved',
    }),
  })
  const result = await response.json()

  assert.equal(response.status, 201)
  assert.deepEqual(savedCases.at(-1), {
    title: 'Investment platform fraud',
    category: 'investment_fraud',
    summary: 'The platform stopped responding after I requested a withdrawal.',
    incident_date: '2025-01-10',
    user_id: testUser.id,
  })
  assert.equal(result.case.reference, 'CB-TEST000001')
  assert.equal(result.case.status, 'submitted')
})

test('case endpoint rejects invalid submissions without saving', async () => {
  const caseCount = savedCases.length
  const response = await fetch(`${apiUrl}/api/cases`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Invalid date',
      category: 'other',
      summary: 'This description is long enough.',
      incidentDate: '2025-02-31',
    }),
  })

  assert.equal(response.status, 400)
  assert.equal(savedCases.length, caseCount)
})

test('case endpoints reject unauthenticated access', async () => {
  currentAuthUser = null
  const listResponse = await fetch(`${apiUrl}/api/cases`)
  const createResponse = await fetch(`${apiUrl}/api/cases`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'A new case',
      category: 'other',
      summary: 'This description is long enough.',
    }),
  })
  const requestListResponse = await fetch(`${apiUrl}/api/requests`)
  const requestCreateResponse = await fetch(`${apiUrl}/api/requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      requestType: 'deposit',
      summary: 'This request description is long enough.',
    }),
  })
  const kycResponse = await fetch(`${apiUrl}/api/kyc`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Test User',
      email: 'test@example.com',
      phone: '+1 555 555 0100',
      title: 'mr',
      gender: 'prefer_not_to_say',
      addressLine: '123 Main Street',
      city: 'Springfield',
      state: 'Illinois',
      nationality: 'United States of America',
      postalCode: 'A1B 2C3',
      dateOfBirth: '1990-05-01',
      nextOfKinLegalName: 'Sam User',
      nextOfKinAddress: '456 Oak Avenue',
      nextOfKinRelationship: 'Sibling',
      nextOfKinAge: 35,
      governmentId: 'A12345678',
      accountType: 'personal',
      employmentType: 'full_time',
      annualIncomeRange: '50000_99999',
      consent: true,
    }),
  })
  currentAuthUser = testUser

  assert.equal(listResponse.status, 401)
  assert.equal(createResponse.status, 401)
  assert.equal(requestListResponse.status, 401)
  assert.equal(requestCreateResponse.status, 401)
  assert.equal(kycResponse.status, 401)
})

test('case listing returns only cases belonging to the signed-in user', async () => {
  savedCases.push({
    user_id: 'another-user',
    title: 'Private case',
  })
  const response = await fetch(`${apiUrl}/api/cases`)
  const result = await response.json()

  assert.equal(response.status, 200)
  assert.ok(result.cases.every((record) => record.title !== 'Private case'))
})

test('account request endpoint creates a user-scoped record without processing transactions', async () => {
  const response = await fetch(`${apiUrl}/api/requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      requestType: 'international_transfer',
      summary: 'Please contact me about recording an international transfer request.',
      user_id: 'attacker-chosen-user',
      status: 'resolved',
    }),
  })
  const result = await response.json()

  assert.equal(response.status, 201)
  assert.deepEqual(savedRequests.at(-1), {
    request_type: 'international_transfer',
    summary: 'Please contact me about recording an international transfer request.',
    user_id: testUser.id,
  })
  assert.equal(result.request.reference, 'CBR-TEST00001')
  assert.equal(result.request.status, 'submitted')
})

test('local transfer inquiry is saved as a request, not a financial transaction', async () => {
  const requestCount = savedRequests.length
  const transactionCount = savedDemoTransactions.length
  const summary = 'DEMO LOCAL TRANSFER INQUIRY — no money will move. Requested amount: $100.00. Recipient name/reference: Alex. Bank name: Example Bank. Request details: Please review this inquiry.'
  const response = await fetch(`${apiUrl}/api/requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requestType: 'local_transfer', summary }),
  })
  const result = await response.json()

  assert.equal(response.status, 201)
  assert.equal(savedRequests.length, requestCount + 1)
  assert.equal(savedRequests.at(-1).request_type, 'local_transfer')
  assert.equal(savedRequests.at(-1).summary, summary)
  assert.equal(savedRequests.at(-1).user_id, testUser.id)
  assert.equal(result.request.status, 'submitted')
  assert.equal(savedDemoTransactions.length, transactionCount)
})

test('crypto withdrawal inquiry is stored as a request and does not create a transaction', async () => {
  const requestCount = savedRequests.length
  const transactionCount = savedDemoTransactions.length
  const summary = 'DEMO CRYPTOCURRENCY WITHDRAWAL INQUIRY — no cryptocurrency will be sent. Requested amount: 0.01000000 BTC. Requested network: Bitcoin mainnet. Destination label/reference: cold wallet.'
  const response = await fetch(`${apiUrl}/api/requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requestType: 'crypto_withdrawal', summary }),
  })
  const result = await response.json()

  assert.equal(response.status, 201)
  assert.equal(savedRequests.length, requestCount + 1)
  assert.equal(savedRequests.at(-1).request_type, 'crypto_withdrawal')
  assert.equal(savedRequests.at(-1).summary, summary)
  assert.equal(savedRequests.at(-1).user_id, testUser.id)
  assert.equal(result.request.status, 'submitted')
  assert.equal(savedDemoTransactions.length, transactionCount)
})

test('account request endpoint rejects unsupported request types', async () => {
  const requestCount = savedRequests.length
  const response = await fetch(`${apiUrl}/api/requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      requestType: 'send_money',
      summary: 'This request type should not be accepted.',
    }),
  })

  assert.equal(response.status, 400)
  assert.equal(savedRequests.length, requestCount)
})

test('account request listing returns only records belonging to the signed-in user', async () => {
  savedRequests.push({
    user_id: 'another-user',
    request_type: 'deposit',
    summary: 'Private request',
  })
  const response = await fetch(`${apiUrl}/api/requests`)
  const result = await response.json()

  assert.equal(response.status, 200)
  assert.ok(result.requests.every((record) => record.summary !== 'Private request'))
})

test('KYC endpoint stores document type and encrypts all required images', async () => {
  const image = testKycImage
  const form = new FormData()
  form.append('fullName', 'Test User')
  form.append('email', ' TEST@example.com ')
  form.append('phone', '+1 555 555 0100')
  form.append('title', 'mr')
  form.append('gender', 'prefer_not_to_say')
  form.append('addressLine', '123 Main Street')
  form.append('city', 'Springfield')
  form.append('state', 'Illinois')
  form.append('nationality', 'United States of America')
  form.append('postalCode', 'A1B 2C3')
  form.append('dateOfBirth', '1990-05-01')
  form.append('nextOfKinLegalName', 'Sam User')
  form.append('nextOfKinAddress', '456 Oak Avenue')
  form.append('nextOfKinRelationship', 'Sibling')
  form.append('nextOfKinAge', '35')
  form.append('governmentIdDocumentType', 'national_id')
  form.append('governmentId', 'A12345678')
  form.append('accountType', 'personal')
  form.append('employmentType', 'full_time')
  form.append('annualIncomeRange', '50000_99999')
  form.append('consent', 'true')
  form.append('user_id', 'attacker-chosen-user')
  form.append('status', 'verified')
  form.append('governmentIdFrontImage', new Blob([image], { type: 'image/png' }), 'identity-front.png')
  form.append('governmentIdBackImage', new Blob([image], { type: 'image/png' }), 'identity-back.png')
  form.append('governmentIdSelfieImage', new Blob([image], { type: 'image/png' }), 'identity-selfie.png')
  form.append('governmentIdPassportPhotoImage', new Blob([image], { type: 'image/png' }), 'passport-photo.png')

  const response = await fetch(`${apiUrl}/api/kyc`, {
    method: 'POST',
    body: form,
  })
  const result = await response.json()

  assert.equal(response.status, 201)
  assert.equal(savedKycSubmissions.at(-1).user_id, testUser.id)
  assert.equal(savedKycSubmissions.at(-1).email, 'test@example.com')
  assert.equal(savedKycSubmissions.at(-1).gender, 'prefer_not_to_say')
  assert.equal(savedKycSubmissions.at(-1).address_line, '123 Main Street')
  assert.equal(savedKycSubmissions.at(-1).city, 'Springfield')
  assert.equal(savedKycSubmissions.at(-1).state, 'Illinois')
  assert.equal(savedKycSubmissions.at(-1).nationality, 'United States of America')
  assert.equal(savedKycSubmissions.at(-1).next_of_kin_legal_name, 'Sam User')
  assert.equal(savedKycSubmissions.at(-1).next_of_kin_address, '456 Oak Avenue')
  assert.equal(savedKycSubmissions.at(-1).next_of_kin_relationship, 'Sibling')
  assert.equal(savedKycSubmissions.at(-1).next_of_kin_age, 35)
  assert.equal(savedKycSubmissions.at(-1).government_id_document_type, 'national_id')
  assert.ok(savedKycSubmissions.at(-1).consented_at)
  assert.equal('government_id' in savedKycSubmissions.at(-1), false)
  assert.notEqual(savedKycSubmissions.at(-1).government_id_ciphertext, 'A12345678')
  kycImageColumns.forEach((column) => {
    assert.equal(savedKycImages.has(savedKycSubmissions.at(-1)[`${column}_path`]), true)
  })
  assert.equal(result.submission.status, 'pending_review')
  assert.equal('full_name' in result.submission, false)
  assert.equal('government_id_ciphertext' in result.submission, false)
  assert.equal('government_id_image_path' in result.submission, false)

  const savedSubmission = savedKycSubmissions.at(-1)
  const decipher = createDecipheriv(
    'aes-256-gcm',
    kycEncryptionKey,
    Buffer.from(savedSubmission.government_id_iv, 'base64'),
  )
  decipher.setAuthTag(Buffer.from(savedSubmission.government_id_tag, 'base64'))
  const decryptedGovernmentId = Buffer.concat([
    decipher.update(Buffer.from(savedSubmission.government_id_ciphertext, 'base64')),
    decipher.final(),
  ]).toString('utf8')
  assert.equal(decryptedGovernmentId, 'A12345678')

  const encryptedImage = savedKycImages.get(savedSubmission.government_id_image_path)
  const imageDecipher = createDecipheriv(
    'aes-256-gcm',
    kycEncryptionKey,
    Buffer.from(savedSubmission.government_id_image_iv, 'base64'),
  )
  imageDecipher.setAuthTag(Buffer.from(savedSubmission.government_id_image_tag, 'base64'))
  assert.deepEqual(
    Buffer.concat([imageDecipher.update(encryptedImage.data), imageDecipher.final()]),
    image,
  )
  assert.equal(encryptedImage.options.contentType, 'application/octet-stream')

  for (const column of kycImageColumns.slice(1)) {
    const encryptedKycImage = savedKycImages.get(savedSubmission[`${column}_path`])
    const imageDecipher = createDecipheriv(
      'aes-256-gcm',
      kycEncryptionKey,
      Buffer.from(savedSubmission[`${column}_iv`], 'base64'),
    )
    imageDecipher.setAuthTag(Buffer.from(savedSubmission[`${column}_tag`], 'base64'))
    assert.deepEqual(
      Buffer.concat([imageDecipher.update(encryptedKycImage.data), imageDecipher.final()]),
      image,
    )
  }
})

test('staff can decrypt KYC details and ID images through audited endpoints', async () => {
  const detailsResponse = await fetch(`${apiUrl}/api/admin/records/kyc/kyc-test-id`)
  const details = await detailsResponse.json()
  const imageResponses = await Promise.all(['front', 'back', 'selfie', 'passport_photo'].map((side) => (
    fetch(`${apiUrl}/api/admin/records/kyc/kyc-test-id/image?side=${side}`)
  )))
  const images = await Promise.all(imageResponses.map(async (response) => Buffer.from(await response.arrayBuffer())))

  assert.equal(detailsResponse.status, 200)
  assert.equal(details.record.government_id, 'A12345678')
  assert.equal(details.record.address_line, '123 Main Street')
  assert.equal(details.record.city, 'Springfield')
  assert.equal(details.record.state, 'Illinois')
  assert.equal(details.record.nationality, 'United States of America')
  assert.equal(details.record.next_of_kin_legal_name, 'Sam User')
  assert.equal(details.record.next_of_kin_address, '456 Oak Avenue')
  assert.equal(details.record.next_of_kin_relationship, 'Sibling')
  assert.equal(details.record.next_of_kin_age, 35)
  assert.equal(details.record.government_id_document_type, 'national_id')
  assert.equal(details.record.has_government_id_image, true)
  assert.equal(details.record.has_government_id_back_image, true)
  assert.equal(details.record.has_selfie_image, true)
  assert.equal(details.record.has_passport_photo_image, true)
  assert.equal('government_id_ciphertext' in details.record, false)
  assert.equal('government_id_image_path' in details.record, false)
  imageResponses.forEach((response, index) => {
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('content-type'), 'image/png')
    assert.deepEqual(images[index], testKycImage)
  })
  assert.ok(staffAuditLog.some((entry) => entry.action === 'view_record' && entry.record_type === 'kyc'))
  assert.ok(staffAuditLog.some((entry) => entry.action === 'view_kyc_image' && entry.record_type === 'kyc'))
})

test('direct KYC uploads are verified, finalized, and decryptable by staff', async () => {
  const sides = ['front', 'back', 'selfie', 'passport_photo']
  const encryptedImages = sides.map((side) => {
    const dataKey = randomBytes(32)
    const imageIv = randomBytes(12)
    const cipher = createCipheriv('aes-256-gcm', dataKey, imageIv)
    const ciphertext = Buffer.concat([cipher.update(testKycImage), cipher.final()])
    return {
      side,
      dataKey,
      imageIv,
      imageTag: cipher.getAuthTag(),
      ciphertext,
    }
  })

  const prepareResponse = await fetch(`${apiUrl}/api/kyc/uploads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      uploads: encryptedImages.map(({ side, dataKey, imageIv, imageTag }) => ({
        side,
        mimeType: 'image/png',
        size: testKycImage.length,
        dataKey: dataKey.toString('base64'),
        imageIv: imageIv.toString('base64'),
        imageTag: imageTag.toString('base64'),
      })),
    }),
  })
  const prepared = await prepareResponse.json()
  assert.equal(prepareResponse.status, 200)
  assert.equal(prepared.uploads.length, 4)
  assert.equal(prepared.anonKey, 'test-anon-key')

  for (const signedUpload of prepared.uploads) {
    const encryptedImage = encryptedImages.find((image) => image.side === signedUpload.side)
    savedKycImages.set(signedUpload.path, { data: encryptedImage.ciphertext })
  }

  const submitResponse = await fetch(`${apiUrl}/api/kyc/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      uploadSessionId: prepared.uploadSessionId,
      fullName: 'Test User',
      email: 'test@example.com',
      phone: '+1 555 555 0100',
      title: 'mr',
      gender: 'prefer_not_to_say',
      addressLine: '123 Main Street',
      city: 'Springfield',
      state: 'Illinois',
      nationality: 'United States of America',
      postalCode: 'A1B 2C3',
      dateOfBirth: '1990-05-01',
      nextOfKinLegalName: 'Sam User',
      nextOfKinAddress: '456 Oak Avenue',
      nextOfKinRelationship: 'Sibling',
      nextOfKinAge: 35,
      governmentIdDocumentType: 'national_id',
      governmentId: 'A12345678',
      accountType: 'personal',
      employmentType: 'full_time',
      annualIncomeRange: '50000_99999',
      consent: true,
    }),
  })
  const submitted = await submitResponse.json()
  assert.equal(submitResponse.status, 201)
  assert.equal(savedKycUploads.length, 0)
  assert.ok(savedKycSubmissions.at(-1).government_id_image_key_ciphertext)
  assert.equal('government_id_image_key_ciphertext' in submitted.submission, false)

  const imageResponse = await fetch(`${apiUrl}/api/admin/records/kyc/${submitted.submission.id}/image?side=front`)
  assert.equal(imageResponse.status, 200)
  assert.deepEqual(Buffer.from(await imageResponse.arrayBuffer()), testKycImage)
  const detailsResponse = await fetch(`${apiUrl}/api/admin/records/kyc/${submitted.submission.id}`)
  const details = await detailsResponse.json()
  assert.equal(detailsResponse.status, 200)
  assert.equal('government_id_image_key_ciphertext' in details.record, false)
})

test('staff can review all record types and update statuses with internal notes', async () => {
  staffRecords.case_records.push({
    id: 'case-admin-1',
    reference: 'CB-ADMIN001',
    user_id: testUser.id,
    title: 'Investment issue',
    category: 'investment_fraud',
    summary: 'A sufficiently detailed staff case record.',
    status: 'submitted',
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
  })
  staffRecords.account_requests.push({
    id: 'request-admin-1',
    reference: 'CBR-ADMIN001',
    user_id: testUser.id,
    request_type: 'deposit',
    summary: 'A sufficiently detailed account request.',
    status: 'submitted',
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
  })
  staffRecords.contact_messages.push({
    id: 'message-admin-1',
    name: 'Test User',
    email: 'test@example.com',
    message: 'A message for staff review.',
    status: 'new',
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
  })

  for (const type of ['kyc', 'cases', 'requests', 'messages']) {
    const response = await fetch(`${apiUrl}/api/admin/records?type=${type}`)
    assert.equal(response.status, 200)
    assert.ok(Array.isArray((await response.json()).records))
  }

  const updateResponse = await fetch(`${apiUrl}/api/admin/records/cases/case-admin-1`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'in_review' }),
  })
  const invalidUpdateResponse = await fetch(`${apiUrl}/api/admin/records/cases/case-admin-1`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'verified' }),
  })
  const noteResponse = await fetch(`${apiUrl}/api/admin/records/cases/case-admin-1/notes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ note: 'Follow up with the account holder.' }),
  })
  const notesResponse = await fetch(`${apiUrl}/api/admin/records/cases/case-admin-1/notes`)
  const notes = await notesResponse.json()

  assert.equal(updateResponse.status, 200)
  assert.equal((await updateResponse.json()).record.status, 'in_review')
  assert.equal(invalidUpdateResponse.status, 400)
  assert.equal(noteResponse.status, 201)
  assert.equal(notesResponse.status, 200)
  assert.equal(notes.notes[0].note, 'Follow up with the account holder.')
  assert.ok(staffAuditLog.some((entry) => entry.action === 'update_status' && entry.record_type === 'cases'))
  assert.ok(staffAuditLog.some((entry) => entry.action === 'add_note' && entry.record_type === 'cases'))
})

test('staff issuance creates one display-only card and resolves its card application', async () => {
  const application = staffRecords.account_requests.find((record) => record.id === 'card-request-admin-1')
  assert.ok(application)

  const issueUrl = `${apiUrl}/api/admin/records/requests/${application.id}/issue-demo-card`
  const invalidCardDetailsResponse = await fetch(issueUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ displayNumber: '4242 4242 4242 4242', displayCode: '123', expiryDate: '12/30' }),
  })
  assert.equal(invalidCardDetailsResponse.status, 400)

  const invalidExpiryResponse = await fetch(issueUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ displayNumber: 'DEMO-4321-TEST-1234', displayCode: 'DEMO', expiryDate: '13/30' }),
  })
  assert.equal(invalidExpiryResponse.status, 400)

  const issueResponse = await fetch(issueUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ displayNumber: 'DEMO-4321-TEST-1234', displayCode: 'DEMO', expiryDate: '12/30' }),
  })
  const issued = await issueResponse.json()
  assert.equal(issueResponse.status, 201)
  assert.equal(issued.demo, true)
  assert.equal(issued.card.request_id, application.id)
  assert.match(issued.card.reference, /^DEMO-CARD-[A-F0-9]{8}$/)
  assert.equal(issued.card.display_number, 'DEMO-4321-TEST-1234')
  assert.equal(issued.card.display_code, 'DEMO')
  assert.equal(issued.card.expiry_date, '12/30')
  assert.equal(application.status, 'resolved')

  const duplicateResponse = await fetch(`${apiUrl}/api/admin/records/requests/${application.id}/issue-demo-card`, { method: 'POST' })
  const duplicate = await duplicateResponse.json()
  assert.equal(duplicateResponse.status, 200)
  assert.equal(duplicate.alreadyIssued, true)
  assert.equal(duplicate.card.id, issued.card.id)
  assert.equal(savedDemoCards.filter((card) => card.request_id === application.id).length, 1)

  const invalidTypeResponse = await fetch(`${apiUrl}/api/admin/records/requests/request-admin-1/issue-demo-card`, { method: 'POST' })
  assert.equal(invalidTypeResponse.status, 400)

  staffRecords.account_requests.push({
    id: 'card-request-not-reviewed',
    user_id: testUser.id,
    request_type: 'card_support',
    status: 'submitted',
  })
  const notReviewedResponse = await fetch(`${apiUrl}/api/admin/records/requests/card-request-not-reviewed/issue-demo-card`, { method: 'POST' })
  assert.equal(notReviewedResponse.status, 409)
  assert.ok(staffAuditLog.some((entry) => entry.action === 'issue_demo_virtual_card' && entry.record_id === application.id))
})

test('demo account endpoint returns only the signed-in user ledger and simulated statistics', async () => {
  savedDemoAccounts.push({
    user_id: testUser.id,
    reference: 'DEMO-USER001',
    account_limit: '5000.00',
    usd_balance: '125.50',
    btc_balance: '0.00200000',
    status: 'active',
  })
  savedDemoAccounts.push({
    user_id: 'another-user-id',
    reference: 'DEMO-OTHER001',
    account_limit: '9000.00',
    usd_balance: '9000.00',
    btc_balance: '1.00000000',
    status: 'active',
  })
  savedDemoTransactions.push({
    id: 'demo-own-transaction',
    user_id: testUser.id,
    reference: 'DEMO-TXN-OWN001',
    transaction_type: 'deposit',
    asset: 'USD',
    amount: '25.00',
    description: 'Simulated deposit',
    status: 'completed',
    created_at: '2026-01-15T00:00:00.000Z',
  })
  savedDemoTransactions.push({
    id: 'demo-other-transaction',
    user_id: 'another-user-id',
    reference: 'DEMO-TXN-OTHER001',
    transaction_type: 'deposit',
    asset: 'USD',
    amount: '9000.00',
    description: 'Another user record',
    status: 'completed',
    created_at: '2026-01-15T00:00:00.000Z',
  })

  currentAuthUser = null
  const unauthenticatedResponse = await fetch(`${apiUrl}/api/demo-account`)
  currentAuthUser = testUser
  const response = await fetch(`${apiUrl}/api/demo-account`)
  const result = await response.json()

  assert.equal(unauthenticatedResponse.status, 401)
  assert.equal(response.status, 200)
  assert.equal(result.demo, true)
  assert.equal(result.account.reference, 'DEMO-USER001')
  assert.deepEqual(result.transactions.map((transaction) => transaction.id), ['demo-own-transaction'])
  assert.equal(result.statistics.total_volume, '25.00')
})

test('users can only load their own display-only simulated cards', async () => {
  savedDemoCards.push({
    id: 'demo-card-other-user',
    reference: 'DEMO-CARD-OTHER',
    request_id: 'other-user-request',
    user_id: 'another-user',
    status: 'active',
    created_at: '2026-01-16T00:00:00.000Z',
  })

  currentAuthUser = null
  const unauthenticatedResponse = await fetch(`${apiUrl}/api/demo-cards`)
  currentAuthUser = testUser
  const response = await fetch(`${apiUrl}/api/demo-cards`)
  const result = await response.json()

  assert.equal(unauthenticatedResponse.status, 401)
  assert.equal(response.status, 200)
  assert.equal(result.demo, true)
  assert.deepEqual(result.cards.map((card) => card.id), ['demo-card-1'])
  assert.equal(result.cards[0].display_number, 'DEMO-4321-TEST-1234')
  assert.equal(result.cards[0].display_code, 'DEMO')
  assert.equal(result.cards[0].expiry_date, '12/30')
  assert.equal(result.cards[0].cardholder_name, `${savedProfile.first_name} ${savedProfile.last_name}`)
})

test('staff can manage simulated demo account values and transactions with audit records', async () => {
  const accountUrl = `${apiUrl}/api/admin/demo-accounts/${testUser.id}`
  const detailResponse = await fetch(accountUrl)
  const details = await detailResponse.json()
  assert.equal(detailResponse.status, 200)
  assert.equal(details.demo, true)
  assert.equal(details.account.reference, 'DEMO-USER001')
  assert.ok(staffAuditLog.some((entry) => entry.action === 'view_demo_account'))

  const updateResponse = await fetch(accountUrl, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ accountLimit: '1500', usdBalance: '99.25', btcBalance: '0.00000020', status: 'active' }),
  })
  assert.equal(updateResponse.status, 200)
  assert.equal((await updateResponse.json()).account.usd_balance, '99.25')

  const invalidUpdateResponse = await fetch(accountUrl, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ accountLimit: '-1', usdBalance: '0', btcBalance: '0', status: 'active' }),
  })
  assert.equal(invalidUpdateResponse.status, 400)

  const createResponse = await fetch(`${accountUrl}/transactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      transactionType: 'deposit',
      asset: 'USD',
      amount: '12.50',
      description: 'Simulated test deposit',
      status: 'pending',
    }),
  })
  const created = await createResponse.json()
  assert.equal(createResponse.status, 201)
  assert.equal(created.demo, true)
  assert.equal(created.transaction.user_id, testUser.id)
  assert.equal(created.transaction.status, 'pending')

  const invalidTransactionResponse = await fetch(`${accountUrl}/transactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      transactionType: 'deposit',
      asset: 'USD',
      amount: '0',
      description: 'Invalid simulated transaction',
      status: 'completed',
    }),
  })
  assert.equal(invalidTransactionResponse.status, 400)

  const statusResponse = await fetch(`${apiUrl}/api/admin/demo-transactions/${created.transaction.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'completed' }),
  })
  assert.equal(statusResponse.status, 200)
  assert.equal((await statusResponse.json()).transaction.status, 'completed')
  assert.ok(staffAuditLog.some((entry) => entry.action === 'update_demo_account'))
  assert.ok(staffAuditLog.some((entry) => entry.action === 'create_demo_transaction'))
  assert.ok(staffAuditLog.some((entry) => entry.action === 'update_demo_transaction'))
})

test('KYC endpoint rejects invalid dates and missing consent', async () => {
  const submissionCount = savedKycSubmissions.length
  const createForm = (dateOfBirth, consent) => {
    const form = new FormData()
    Object.entries({
      fullName: 'Test User',
      email: 'test@example.com',
      phone: '+1 555 555 0100',
      title: 'mr',
      gender: 'prefer_not_to_say',
      addressLine: '123 Main Street',
      city: 'Springfield',
      state: 'Illinois',
      nationality: 'United States of America',
      postalCode: 'A1B 2C3',
      dateOfBirth,
      nextOfKinLegalName: 'Sam User',
      nextOfKinAddress: '456 Oak Avenue',
      nextOfKinRelationship: 'Sibling',
      nextOfKinAge: 35,
      governmentIdDocumentType: 'national_id',
      governmentId: 'A12345678',
      accountType: 'personal',
      employmentType: 'full_time',
      annualIncomeRange: '50000_99999',
      consent,
    }).forEach(([name, value]) => form.append(name, String(value)))
    form.append('governmentIdFrontImage', new Blob([testKycImage], { type: 'image/png' }), 'identity-front.png')
    form.append('governmentIdBackImage', new Blob([testKycImage], { type: 'image/png' }), 'identity-back.png')
    form.append('governmentIdSelfieImage', new Blob([testKycImage], { type: 'image/png' }), 'identity-selfie.png')
    form.append('governmentIdPassportPhotoImage', new Blob([testKycImage], { type: 'image/png' }), 'passport-photo.png')
    return form
  }
  const invalidDateResponse = await fetch(`${apiUrl}/api/kyc`, {
    method: 'POST',
    body: createForm('2035-02-31', true),
  })

  const missingConsentResponse = await fetch(`${apiUrl}/api/kyc`, {
    method: 'POST',
    body: createForm('1990-05-01', false),
  })

  assert.equal(invalidDateResponse.status, 400)
  assert.equal(missingConsentResponse.status, 400)
  assert.ok((await invalidDateResponse.json()).invalidFields.includes('dateOfBirth'))
  assert.ok((await missingConsentResponse.json()).invalidFields.includes('consent'))
  assert.equal(savedKycSubmissions.length, submissionCount)
})

test('KYC validation requires complete address, nationality, and next-of-kin details', () => {
  const submission = {
    fullName: 'Test User',
    email: 'test@example.com',
    phone: '+1 555 555 0100',
    title: 'mr',
    gender: 'prefer_not_to_say',
    addressLine: '123 Main Street',
    city: 'Springfield',
    state: 'Illinois',
    nationality: 'United States of America',
    postalCode: 'A1B 2C3',
    dateOfBirth: '1990-05-01',
    nextOfKinLegalName: 'Sam User',
    nextOfKinAddress: '456 Oak Avenue',
    nextOfKinRelationship: 'Sibling',
    nextOfKinAge: 35,
    governmentIdDocumentType: 'national_id',
    governmentId: 'A12345678',
    accountType: 'personal',
    employmentType: 'full_time',
    annualIncomeRange: '50000_99999',
    consent: true,
  }
  const missingAddress = validateKycSubmission({ ...submission, addressLine: ' ' })
  const invalidEmail = validateKycSubmission({ ...submission, email: 'not-an-email' })
  const invalidNextOfKinAge = validateKycSubmission({ ...submission, nextOfKinAge: 121 })
  const invalidDocumentType = validateKycSubmission({ ...submission, governmentIdDocumentType: 'other' })

  assert.match(missingAddress.error, /check the KYC information/)
  assert.ok(invalidEmail.invalidFields.includes('email'))
  assert.ok(missingAddress.invalidFields.includes('addressLine'))
  assert.match(invalidNextOfKinAge.error, /check the KYC information/)
  assert.ok(invalidNextOfKinAge.invalidFields.includes('nextOfKinAge'))
  assert.match(invalidDocumentType.error, /check the KYC information/)
})

test('KYC endpoint rejects ID images with mismatched file content', async () => {
  const form = new FormData()
  form.append('governmentIdFrontImage', new Blob(['not a PNG'], { type: 'image/png' }), 'identity-front.png')
  form.append('governmentIdBackImage', new Blob([testKycImage], { type: 'image/png' }), 'identity-back.png')
  form.append('governmentIdSelfieImage', new Blob([testKycImage], { type: 'image/png' }), 'identity-selfie.png')
  form.append('governmentIdPassportPhotoImage', new Blob([testKycImage], { type: 'image/png' }), 'passport-photo.png')
  const response = await fetch(`${apiUrl}/api/kyc`, { method: 'POST', body: form })
  const result = await response.json()

  assert.equal(response.status, 400)
  assert.match(result.error, /must be valid JPEG, PNG, WebP, GIF, or BMP/)
})

test('KYC status returns only the signed-in user’s submission metadata', async () => {
  savedKycSubmissions.push({
    user_id: 'another-user',
    status: 'verified',
    created_at: '2026-01-01T00:00:00.000Z',
    expires_at: '2027-01-01T00:00:00.000Z',
  })
  const response = await fetch(`${apiUrl}/api/kyc`)
  const result = await response.json()

  assert.equal(response.status, 200)
  assert.equal(result.submission.status, 'pending_review')
  assert.equal('full_name' in result.submission, false)
  assert.equal('email' in result.submission, false)
})

test('KYC deletion waits for staff approval before removing submitted details', async () => {
  const savedSubmission = savedKycSubmissions.find((submission) => submission.user_id === testUser.id)
  const imagePaths = kycImageColumns.map((column) => savedSubmission[`${column}_path`])
  imagePaths.forEach((imagePath) => assert.equal(savedKycImages.has(imagePath), true))
  const requestResponse = await fetch(`${apiUrl}/api/kyc`, { method: 'DELETE' })
  const requestResult = await requestResponse.json()

  assert.equal(requestResponse.status, 202)
  assert.ok(requestResult.deletion_requested_at)
  assert.equal('full_name' in requestResult, false)
  assert.equal(savedSubmission.deletion_requested_at, requestResult.deletion_requested_at)
  imagePaths.forEach((imagePath) => assert.equal(savedKycImages.has(imagePath), true))
  assert.equal(savedKycSubmissions.some((submission) => submission.id === savedSubmission.id), true)

  const duplicateRequestResponse = await fetch(`${apiUrl}/api/kyc`, { method: 'DELETE' })
  assert.equal(duplicateRequestResponse.status, 202)
  assert.equal((await duplicateRequestResponse.json()).deletion_requested_at, requestResult.deletion_requested_at)

  const denyResponse = await fetch(`${apiUrl}/api/admin/records/kyc/${savedSubmission.id}/deletion`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ decision: 'deny' }),
  })
  assert.equal(denyResponse.status, 200)
  assert.equal(savedSubmission.deletion_requested_at, null)
  assert.equal(savedKycSubmissions.some((submission) => submission.id === savedSubmission.id), true)
  const staleApprovalResponse = await fetch(`${apiUrl}/api/admin/records/kyc/${savedSubmission.id}/deletion`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ decision: 'approve' }),
  })
  assert.equal(staleApprovalResponse.status, 409)

  const secondRequestResponse = await fetch(`${apiUrl}/api/kyc`, { method: 'DELETE' })
  assert.equal(secondRequestResponse.status, 202)
  const approveResponse = await fetch(`${apiUrl}/api/admin/records/kyc/${savedSubmission.id}/deletion`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ decision: 'approve' }),
  })
  assert.equal(approveResponse.status, 200)
  assert.deepEqual(await approveResponse.json(), { decision: 'approved' })
  imagePaths.forEach((imagePath) => assert.equal(savedKycImages.has(imagePath), false))
  assert.equal(savedKycSubmissions.some((submission) => submission.id === savedSubmission.id), false)
  assert.equal(savedKycSubmissions.some((submission) => submission.user_id === 'another-user'), true)
  assert.ok(staffAuditLog.some((entry) => entry.action === 'deny_kyc_deletion' && entry.record_id === savedSubmission.id))
  assert.ok(staffAuditLog.some((entry) => entry.action === 'approve_kyc_deletion' && entry.record_id === savedSubmission.id))
})

test('KYC retention endpoint requires its secret and removes expired records', async () => {
  const imagePaths = [
    'expired-user/id-front.enc',
    'expired-user/id-back.enc',
    'expired-user/id-selfie.enc',
    'expired-user/id-passport-photo.enc',
  ]
  imagePaths.forEach((imagePath) => savedKycImages.set(imagePath, { data: Buffer.from('encrypted') }))
  const stagedImagePath = 'expired-user/staged-image.enc'
  savedKycImages.set(stagedImagePath, { data: Buffer.from('encrypted') })
  savedKycUploads.push({
    user_id: 'expired-user',
    upload_session_id: 'expired-upload-session',
    path: stagedImagePath,
    expires_at: '2000-01-01T00:00:00.000Z',
  })
  savedKycSubmissions.push({
    user_id: 'expired-user',
    government_id_image_path: imagePaths[0],
    government_id_back_image_path: imagePaths[1],
    government_id_selfie_image_path: imagePaths[2],
    government_id_passport_photo_image_path: imagePaths[3],
    expires_at: '2000-01-01T00:00:00.000Z',
  })
  const unauthorizedResponse = await fetch(`${apiUrl}/api/maintenance/expire-kyc`)
  const response = await fetch(`${apiUrl}/api/maintenance/expire-kyc`, {
    headers: { Authorization: 'Bearer test-cron-secret' },
  })
  const result = await response.json()

  assert.equal(unauthorizedResponse.status, 401)
  assert.equal(response.status, 200)
  assert.deepEqual(result, { deleted: 1 })
  imagePaths.forEach((imagePath) => assert.equal(savedKycImages.has(imagePath), false))
  assert.equal(savedKycImages.has(stagedImagePath), false)
  assert.equal(savedKycUploads.some((upload) => upload.path === stagedImagePath), false)
})
