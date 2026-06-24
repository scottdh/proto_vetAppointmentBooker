import type { Patient, AppointmentType } from '../types'

export const MOCK_PATIENTS: Patient[] = [
  { id: '1', petName: 'Bella', species: 'Dog', breed: 'Golden Retriever', ageYears: 4, ownerName: 'Jane Harrington', ownerPhone: '07700 123456', ownerEmail: 'jane@example.com', postcode: 'SW1A 1AA', lastVisit: { vet: 'Dr. Patel', date: '14 Mar 2026', reason: 'Annual vaccination' } },
  { id: '2', petName: 'Max', species: 'Dog', breed: 'Border Collie', ageYears: 2, ownerName: 'Jane Harrington', ownerPhone: '07700 123456', ownerEmail: 'jane@example.com', postcode: 'SW1A 1AA', lastVisit: { vet: 'Dr. Williams', date: '2 May 2026', reason: 'Lameness check' } },
  { id: '3', petName: 'Luna', species: 'Cat', breed: 'British Shorthair', ageYears: 6, ownerName: 'Tom Brennan', ownerPhone: '07811 234567', ownerEmail: 'tom@example.com', postcode: 'EC1A 2BB', lastVisit: { vet: 'Dr. Singh', date: '28 Apr 2026', reason: 'Dental review' } },
  { id: '4', petName: 'Archie', species: 'Dog', breed: 'Labrador', ageYears: 8, ownerName: 'Sarah Cole', ownerPhone: '07922 345678', ownerEmail: 'sarah@example.com', postcode: 'W1T 3CC', lastVisit: { vet: 'Dr. Chen', date: '11 Jun 2026', reason: 'Post-op recheck' } },
  { id: '5', petName: 'Milo', species: 'Cat', breed: 'Siamese', ageYears: 3, ownerName: 'Priya Sharma', ownerPhone: '07633 456789', ownerEmail: 'priya@example.com', postcode: 'N1 4DD', lastVisit: { vet: 'Dr. Patel', date: '19 Jan 2026', reason: 'Skin condition' } },
  { id: '6', petName: 'Daisy', species: 'Dog', breed: 'Cocker Spaniel', ageYears: 5, ownerName: 'James Whitfield', ownerPhone: '07544 567890', ownerEmail: 'james@example.com', postcode: 'SE1 5EE', lastVisit: { vet: 'Dr. Singh', date: '3 Jun 2026', reason: 'Ear infection' } },
  { id: '7', petName: 'Coco', species: 'Rabbit', breed: 'Lop', ageYears: 2, ownerName: 'Emma Singh', ownerPhone: '07455 678901', ownerEmail: 'emma@example.com', postcode: 'E1 6FF', lastVisit: { vet: 'Dr. Williams', date: '22 Feb 2026', reason: 'Nail trim' } },
  // Teddy is a new patient — no visit history (exercises the no-continuity path).
  { id: '8', petName: 'Teddy', species: 'Dog', breed: 'Cockapoo', ageYears: 1, ownerName: 'Oliver Nash', ownerPhone: '07366 789012', ownerEmail: 'oliver@example.com', postcode: 'NW1 7GG' },
]

export const APPOINTMENT_TYPES: AppointmentType[] = [
  { id: 'wellness', label: 'Wellness & preventive', category: 'routine', defaultDurationMins: 20, keywords: ['wellness', 'preventive', 'vaccine', 'vax', 'annual', 'check', 'booster'] },
  { id: 'followup', label: 'Follow-up', category: 'routine', defaultDurationMins: 15, keywords: ['follow', 'recheck', 'review', 'check'] },
  { id: 'technical', label: 'Technical', category: 'routine', defaultDurationMins: 20, keywords: ['technical', 'tech', 'procedure', 'nail', 'clip', 'ear', 'anal'] },
  { id: 'grooming', label: 'Grooming', category: 'routine', defaultDurationMins: 60, keywords: ['groom', 'bath', 'wash', 'cut', 'trim'] },
  { id: 'diagnostics', label: 'Diagnostics', category: 'routine', defaultDurationMins: 30, keywords: ['diagnostic', 'xray', 'x-ray', 'scan', 'blood', 'test', 'lab', 'ultrasound'] },
  { id: 'rehab', label: 'Rehab & Therapy', category: 'routine', defaultDurationMins: 45, keywords: ['rehab', 'therapy', 'physio', 'hydrotherapy', 'laser'] },
  { id: 'boarding', label: 'Boarding', category: 'routine', defaultDurationMins: 0, keywords: ['board', 'boarding', 'stay', 'kennel'] },
  { id: 'sick', label: 'Sick pet', category: 'sick', defaultDurationMins: 20, keywords: ['sick', 'ill', 'unwell', 'vomit', 'limp', 'lame', 'lethargic', 'not eating', 'diarrhea'] },
  { id: 'emergency', label: 'Emergency', category: 'emergency', defaultDurationMins: 30, keywords: ['emergency', 'urgent', 'critical', 'crash', 'trauma', 'hit', 'bleeding', 'seize', 'collapse'] },
  { id: 'surgery', label: 'Surgery', category: 'surgery', defaultDurationMins: 90, keywords: ['surgery', 'op', 'operation', 'neuter', 'spay', 'castrate', 'remove', 'repair'] },
  { id: 'euthanasia', label: 'Euthanasia', category: 'euthanasia', defaultDurationMins: 30, keywords: ['euthanasia', 'pts', 'put to sleep', 'euthanize', 'end of life'] },
]

export const VETS = ['Dr. Patel', 'Dr. Singh', 'Dr. Williams', 'Dr. Chen']
