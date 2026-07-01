import { buildDeskLayoutByFloor } from './deskLayoutShared.js'

/** Directory user attributes + desk slots (mirrors mockData desksByFloor for assignments). */

export const DIRECTORY_DEPARTMENTS = [
  'Support',
  'Marketing',
  'Sales',
  'Engineering',
  'Design',
  'Product',
  'Finance',
  'Legal',
  'HR',
]

const DESK_LAYOUT_BY_FLOOR = buildDeskLayoutByFloor()

function hashString32(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Deterministic PRNG (stable shuffle across reloads). */
function createMulberry32(seed) {
  return function next() {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Fisher–Yates shuffle so desk consumption order looks random on the floor map. */
function deskIdsInRandomishOrder(entries, floorId) {
  const deskIds = entries.map((e) => e.deskId)
  const rand = createMulberry32(hashString32(`desk-shuffle:${floorId}:v2`))
  for (let i = deskIds.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[deskIds[i], deskIds[j]] = [deskIds[j], deskIds[i]]
  }
  return deskIds
}

/** Assignment order cycles floors so users are not all packed onto Floor 1 first. */
const DESK_SLOT_FLOOR_ORDER = ['floor-1', 'floor-2', 'floor-3', 'floor-4']

function buildDeskSlots() {
  const perFloor = DESK_SLOT_FLOOR_ORDER.map((floorId) => {
    const order = deskIdsInRandomishOrder(DESK_LAYOUT_BY_FLOOR[floorId] ?? [], floorId)
    return order.map((deskId) => ({ floorId, deskId }))
  })
  const maxLen = Math.max(0, ...perFloor.map((list) => list.length))
  const out = []
  for (let r = 0; r < maxLen; r++) {
    for (const list of perFloor) {
      if (r < list.length) out.push(list[r])
    }
  }
  return out
}

function isoDaysAgo(days) {
  const d = new Date()
  d.setDate(d.getDate() - days)
  d.setHours(12, 0, 0, 0)
  return d.toISOString().slice(0, 10)
}

/**
 * `daysAgo` ranges so directory date filters (7 / 15 / 30 / 60 / 90) each have a distinct slice of users:
 * bucket 0 → last 7 only, 1 → 8–15d, 2 → 16–30d, 3 → 31–60d, 4 → 61–90d.
 */
/** Assigned users: spread across windows 7 / 15 / 30 / 60 / 90 day filters. */
const DATE_SPREAD_BUCKETS = [
  { lo: 0, hi: 6 },
  { lo: 7, hi: 14 },
  { lo: 15, hi: 29 },
  { lo: 30, hi: 59 },
  { lo: 60, hi: 89 },
]

/** Deskless users after the first four: start at 8+ so they never match the “Last 7 days” filter. */
const UNASSIGNED_EXTRA_BUCKETS = [
  { lo: 8, hi: 14 },
  { lo: 15, hi: 29 },
  { lo: 30, hi: 59 },
  { lo: 60, hi: 89 },
]

function daysAgoInBucket(b, salt) {
  const span = b.hi - b.lo + 1
  return b.lo + (salt % span)
}

function daysAgoInSpreadBucket(bucketIndex, salt) {
  const b = DATE_SPREAD_BUCKETS[Math.min(Math.max(0, bucketIndex), DATE_SPREAD_BUCKETS.length - 1)]
  return daysAgoInBucket(b, salt)
}

const COLORS = [
  '#f97373',
  '#fb923c',
  '#facc15',
  '#22c55e',
  '#38bdf8',
  '#a855f7',
  '#6366f1',
  '#ec4899',
  '#0ea5e9',
  '#84cc16',
  '#f97316',
  '#06b6d4',
  '#14b8a6',
  '#8b5cf6',
  '#f43f5e',
  '#10b981',
  '#ef4444',
  '#3b82f6',
  '#22c55e',
  '#a855f7',
  '#fb7185',
  '#06b6d4',
  '#64748b',
  '#d946ef',
  '#ea580c',
  '#22d3ee',
  '#f97316',
  '#f59e0b',
  '#ec4899',
  '#14b8a6',
  '#c026d3',
]

const FIRST_NAMES = [
  'Albert',
  'Annette',
  'Arlene',
  'Brooklyn',
  'Cody',
  'Darrell',
  'Eleanor',
  'Esther',
  'Floyd',
  'Guy',
  'Jacob',
  'Jane',
  'Kristin',
  'Dianne',
  'Courtney',
  'Kathryn',
  'Theresa',
  'Marvin',
  'Ronald',
  'Bessie',
  'Savannah',
  'Jerome',
  'Ralph',
  'Cameron',
  'Devon',
  'Wade',
  'Cody',
  'Chelsea',
  'Sienna',
  'Noah',
  'Leslie',
  'Miles',
  'Nina',
  'Oscar',
  'Patricia',
  'Jenny',
  'Morgan',
  'Riley',
  'Quinn',
  'Avery',
  'Parker',
  'Skyler',
  'Drew',
  'Jamie',
  'Casey',
  'Taylor',
  'Jordan',
  'Alex',
  'Sam',
  'Reese',
  'Blake',
  'Charlie',
  'Dakota',
  'Emerson',
  'Finley',
  'Harper',
  'Hayden',
  'Logan',
  'Monroe',
]

const LAST_NAMES = [
  'Flores',
  'Black',
  'McCoy',
  'Simmons',
  'Fisher',
  'Steward',
  'Pena',
  'Howard',
  'Miles',
  'Hawkins',
  'Jones',
  'Cooper',
  'Watson',
  'Russell',
  'Henry',
  'Murphy',
  'Webb',
  'McKinney',
  'Richards',
  'Cooper',
  'Nguyen',
  'Bell',
  'Edwards',
  'Williamson',
  'Lane',
  'Warren',
  'Baxter',
  'Harper',
  'Diaz',
  'Turner',
  'Alexander',
  'Stone',
  'Ortiz',
  'Reed',
  'Chen',
  'Wilson',
  'Brooks',
  'Hayes',
  'Foster',
  'Griffin',
  'Powell',
  'Long',
  'Patel',
  'Ross',
  'Wood',
  'Watson',
  'Gray',
  'James',
  'Cole',
  'West',
  'Rivera',
  'Cook',
  'Bailey',
  'Murphy',
  'Rogers',
  'Peterson',
  'Cooper',
  'Reed',
  'Kelly',
  'Howard',
]

function buildUsers() {
  const free = buildDeskSlots()
  let freeIdx = 0
  /** Only the first four deskless users get `dateAdded` in the last 7 days (new-user alert). */
  let recentUnassignedWithoutDeskRemaining = 4

  const out = []
  for (let i = 0; i < 60; i++) {
    const id = `u${i + 1}`
    const unassigned = i % 10 < 3
    const department = DIRECTORY_DEPARTMENTS[i % DIRECTORY_DEPARTMENTS.length]
    const mgrNum = 1 + ((i + 3) % 14)
    const candidate = `u${mgrNum}`
    const managerId = candidate === id ? `u${(mgrNum % 12) + 15}` : candidate

    let floorId = null
    let deskId = null

    if (!unassigned) {
      const s = free[freeIdx++]
      if (s) {
        floorId = s.floorId
        deskId = s.deskId
      }
    }

    const hasDesk = Boolean(floorId && deskId)
    let daysAgo
    if (!hasDesk) {
      if (recentUnassignedWithoutDeskRemaining > 0) {
        daysAgo = daysAgoInSpreadBucket(0, i)
        recentUnassignedWithoutDeskRemaining--
      } else {
        const b = UNASSIGNED_EXTRA_BUCKETS[i % UNASSIGNED_EXTRA_BUCKETS.length]
        daysAgo = daysAgoInBucket(b, i)
      }
    } else {
      daysAgo = daysAgoInSpreadBucket(i % 5, i)
    }
    const dateAdded = isoDaysAgo(daysAgo)

    const name = `${FIRST_NAMES[i % FIRST_NAMES.length]} ${LAST_NAMES[i % LAST_NAMES.length]}`
    const avatarColor = COLORS[i % COLORS.length]

    out.push({
      id,
      name,
      avatarColor,
      floorId,
      deskId,
      dateAdded,
      department,
      managerId,
    })
  }
  return out
}

export const users = buildUsers()
