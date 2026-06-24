import type { AvailabilitySlot } from '../types'
import { VETS } from './mockData'

// Clinic hours and granularity for the mock availability model.
const OPEN_HOUR = 9
const CLOSE_HOUR = 17
const CLOSE_MIN = 30
const STEP_MINS = 15

// Deterministic pseudo-random in [0,1) from a string seed, so a given
// (date, time, vet) always resolves to the same free/booked state.
function hash01(seed: string): number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  // map to [0,1)
  return ((h >>> 0) % 100000) / 100000
}

function dayKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

function isVetFree(date: Date, vet: string): boolean {
  const seed = `${dayKey(date)}-${date.getHours()}:${date.getMinutes()}-${vet}`
  return hash01(seed) > 0.4
}

// Compute the free vets for a specific slot time. Returns [] when the whole
// slot is booked out — that happens for a deliberate ~30% of times (weekends
// busier) so the "requested time unavailable → nearest options" flow is common.
function vetsFreeAt(slotDate: Date): string[] {
  const weekend = slotDate.getDay() === 0 || slotDate.getDay() === 6
  const busyThreshold = weekend ? 0.45 : 0.3
  if (hash01(`busy-${dayKey(slotDate)}-${slotDate.getHours()}:${slotDate.getMinutes()}`) < busyThreshold) return []
  const free = VETS.filter(v => isVetFree(slotDate, v))
  // Slot isn't fully booked, so guarantee at least one vet deterministically.
  if (free.length === 0) return [VETS[slotDate.getHours() % VETS.length]]
  return free
}

// All offered slots for a single day: a slot is offered if ≥1 vet is free and
// the appointment duration fits before closing.
export function getDayAvailability(date: Date, durationMins: number): AvailabilitySlot[] {
  const slots: AvailabilitySlot[] = []
  const closeMinutes = CLOSE_HOUR * 60 + CLOSE_MIN
  for (let h = OPEN_HOUR; h <= CLOSE_HOUR; h++) {
    for (let m = 0; m < 60; m += STEP_MINS) {
      const startMinutes = h * 60 + m
      if (startMinutes + Math.max(durationMins, STEP_MINS) > closeMinutes) continue
      const slotDate = new Date(date)
      slotDate.setHours(h, m, 0, 0)
      // Don't offer slots in the past.
      if (slotDate.getTime() < Date.now()) continue
      const availableVets = vetsFreeAt(slotDate)
      if (availableVets.length > 0) slots.push({ datetime: slotDate, availableVets })
    }
  }
  return slots
}

// Is the exact requested time available? Returns the matching slot or null.
export function slotAt(target: Date, durationMins: number): AvailabilitySlot | null {
  const day = getDayAvailability(target, durationMins)
  return day.find(s => s.datetime.getHours() === target.getHours() && s.datetime.getMinutes() === target.getMinutes()) ?? null
}

// Nearest available slots to `target`, searching the target day then ±2 days,
// sorted by absolute time distance from the requested moment.
export function findNearestAvailable(target: Date, durationMins: number, count: number): AvailabilitySlot[] {
  const pool: AvailabilitySlot[] = []
  for (let offset = 0; offset <= 2; offset++) {
    const fwd = new Date(target); fwd.setDate(fwd.getDate() + offset)
    pool.push(...getDayAvailability(fwd, durationMins))
    if (offset > 0) {
      const back = new Date(target); back.setDate(back.getDate() - offset)
      pool.push(...getDayAvailability(back, durationMins))
    }
  }
  return pool
    .sort((a, b) => Math.abs(a.datetime.getTime() - target.getTime()) - Math.abs(b.datetime.getTime() - target.getTime()))
    .slice(0, count)
}

// Nearest slots where a specific vet is free, sorted by proximity to target.
export function findNearestForVet(target: Date, durationMins: number, vet: string, count: number): AvailabilitySlot[] {
  const pool: AvailabilitySlot[] = []
  for (let offset = 0; offset <= 2; offset++) {
    const fwd = new Date(target); fwd.setDate(fwd.getDate() + offset)
    pool.push(...getDayAvailability(fwd, durationMins))
    if (offset > 0) {
      const back = new Date(target); back.setDate(back.getDate() - offset)
      pool.push(...getDayAvailability(back, durationMins))
    }
  }
  return pool
    .filter(s => s.availableVets.includes(vet))
    .sort((a, b) => Math.abs(a.datetime.getTime() - target.getTime()) - Math.abs(b.datetime.getTime() - target.getTime()))
    .slice(0, count)
}

// Earliest upcoming slots for one vet — for the no-time-typed case.
export function nextAvailableForVet(durationMins: number, vet: string, count: number): AvailabilitySlot[] {
  const out: AvailabilitySlot[] = []
  const cursor = new Date()
  for (let offset = 0; offset < 14 && out.length < count * 3; offset++) {
    const day = new Date(cursor); day.setDate(day.getDate() + offset)
    out.push(...getDayAvailability(day, durationMins))
  }
  return out
    .filter(s => s.availableVets.includes(vet))
    .sort((a, b) => a.datetime.getTime() - b.datetime.getTime())
    .slice(0, count)
}

// Earliest N upcoming slots from now — powers the default "next available" chips.
export function nextAvailable(durationMins: number, count: number): AvailabilitySlot[] {
  const out: AvailabilitySlot[] = []
  const cursor = new Date()
  for (let offset = 0; offset < 14 && out.length < count; offset++) {
    const day = new Date(cursor); day.setDate(day.getDate() + offset)
    out.push(...getDayAvailability(day, durationMins))
  }
  return out
    .sort((a, b) => a.datetime.getTime() - b.datetime.getTime())
    .slice(0, count)
}
