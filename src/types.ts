export interface Patient {
  id: string
  petName: string
  species: string
  breed: string
  ageYears: number
  ownerName: string
  ownerPhone: string
  ownerEmail: string
  postcode: string
  lastVisit?: { vet: string; date: string; reason: string }
}

export interface AppointmentType {
  id: string
  label: string
  category: 'routine' | 'sick' | 'emergency' | 'surgery' | 'euthanasia'
  defaultDurationMins: number
  keywords: string[]
}

export interface TimeSlot {
  label: string
  datetime: Date
  vetName: string
}

export interface AvailabilitySlot {
  datetime: Date
  availableVets: string[]
}

export interface NewAppointment {
  patient: Patient | null
  petId?: string
  appointmentType: AppointmentType | null
  datetime: Date | null
  durationMins: number
  vet: string
  notes: string
  notifyOwner: boolean
}
