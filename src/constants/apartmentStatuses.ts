import type { ApartmentStatus } from '../types/apartment'

export const apartmentStatusLabels: Record<ApartmentStatus, string> = {
  available: 'Dostępne',
  reserved: 'Rezerwacja',
  sold: 'Sprzedane'
}

export const apartmentStatusClasses: Record<ApartmentStatus, string> = {
  available: 'bg-available',
  reserved: 'bg-reserved',
  sold: 'bg-sold'
}
