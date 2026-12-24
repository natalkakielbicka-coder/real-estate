import { getPublicAssetPath } from '../utils/assetPaths'

import type {
  Apartment,
  ApartmentSeed,
  InvestmentId,
  PriceHistoryEntry,
  ZieloneTarasyApartmentInput
} from '../types/apartment'

const apartmentsData: ApartmentSeed[] = [
  {
    id: 1,
    slug: 'zielone-tarasy-a-01',
    number: 'A.01',
    investmentId: 'zielone-tarasy',
    investment: 'Zielone Tarasy',
    city: 'Kraków',
    district: 'Prądnik Biały',
    address: 'ul. Zielona 18',
    building: 'A',
    floor: 0,
    rooms: 2,
    area: 46.8,
    price: 639000,
    priceHistory: [
      {
        date: '2025-11-03',
        price: 619000
      },
      {
        date: '2026-03-12',
        price: 629000
      },
      {
        date: '2026-08-20',
        price: 639000
      }
    ],
    status: 'available',
    exposure: ['south', 'west'],
    outdoorSpace: {
      type: 'garden',
      area: 31.5
    },
    parkingSpace: true,
    storageRoom: true,
    completionDate: '2027-06-30',
    featured: true,
    features: ['Ogródek', 'Duże przeszklenia', 'Cicha okolica']
  },
  {
    id: 2,
    slug: 'zielone-tarasy-a-02',
    number: 'A.02',
    investmentId: 'zielone-tarasy',
    investment: 'Zielone Tarasy',
    city: 'Kraków',
    district: 'Prądnik Biały',
    address: 'ul. Zielona 18',
    building: 'A',
    floor: 0,
    rooms: 3,
    area: 61.4,
    price: 789000,
    status: 'reserved',
    exposure: ['east', 'south'],
    outdoorSpace: {
      type: 'garden',
      area: 42.7
    },
    parkingSpace: true,
    storageRoom: true,
    completionDate: '2027-06-30',
    featured: false,
    features: ['Ogródek', 'Narożne mieszkanie', 'Osobna garderoba']
  },
  {
    id: 3,
    slug: 'zielone-tarasy-a-08',
    number: 'A.08',
    investmentId: 'zielone-tarasy',
    investment: 'Zielone Tarasy',
    city: 'Kraków',
    district: 'Prądnik Biały',
    address: 'ul. Zielona 18',
    building: 'A',
    floor: 1,
    rooms: 2,
    area: 49.2,
    price: 679000,
    status: 'available',
    exposure: ['west'],
    outdoorSpace: {
      type: 'balcony',
      area: 7.8
    },
    parkingSpace: false,
    storageRoom: true,
    completionDate: '2027-06-30',
    featured: false,
    features: ['Balkon', 'Widok na zieleń', 'Winda']
  },
  {
    id: 4,
    slug: 'zielone-tarasy-a-12',
    number: 'A.12',
    investmentId: 'zielone-tarasy',
    investment: 'Zielone Tarasy',
    city: 'Kraków',
    district: 'Prądnik Biały',
    address: 'ul. Zielona 18',
    building: 'A',
    floor: 2,
    rooms: 3,
    area: 62.4,
    price: 819000,
    status: 'available',
    exposure: ['south', 'west'],
    outdoorSpace: {
      type: 'balcony',
      area: 8.2
    },
    parkingSpace: true,
    storageRoom: true,
    completionDate: '2027-06-30',
    featured: true,
    features: ['Balkon', 'Salon narożny', 'Dwie sypialnie']
  },
  {
    id: 5,
    slug: 'zielone-tarasy-a-18',
    number: 'A.18',
    investmentId: 'zielone-tarasy',
    investment: 'Zielone Tarasy',
    city: 'Kraków',
    district: 'Prądnik Biały',
    address: 'ul. Zielona 18',
    building: 'A',
    floor: 4,
    rooms: 4,
    area: 79.6,
    price: 1059000,
    status: 'sold',
    exposure: ['east', 'south', 'west'],
    outdoorSpace: {
      type: 'terrace',
      area: 18.6
    },
    parkingSpace: true,
    storageRoom: true,
    completionDate: '2027-06-30',
    featured: false,
    features: ['Taras', 'Trzy sypialnie', 'Dwie łazienki']
  },
  {
    id: 6,
    slug: 'zielone-tarasy-b-03',
    number: 'B.03',
    investmentId: 'zielone-tarasy',
    investment: 'Zielone Tarasy',
    city: 'Kraków',
    district: 'Prądnik Biały',
    address: 'ul. Zielona 20',
    building: 'B',
    floor: 0,
    rooms: 1,
    area: 31.8,
    price: 459000,
    status: 'available',
    exposure: ['east'],
    outdoorSpace: {
      type: 'garden',
      area: 18.4
    },
    parkingSpace: false,
    storageRoom: false,
    completionDate: '2027-09-30',
    featured: false,
    features: ['Ogródek', 'Kompaktowy układ', 'Dobra inwestycja']
  },
  {
    id: 7,
    slug: 'zielone-tarasy-b-08',
    number: 'B.08',
    investmentId: 'zielone-tarasy',
    investment: 'Zielone Tarasy',
    city: 'Kraków',
    district: 'Prądnik Biały',
    address: 'ul. Zielona 20',
    building: 'B',
    floor: 1,
    rooms: 2,
    area: 51.2,
    price: 699000,
    status: 'reserved',
    exposure: ['south'],
    outdoorSpace: {
      type: 'balcony',
      area: 6.8
    },
    parkingSpace: true,
    storageRoom: false,
    completionDate: '2027-09-30',
    featured: false,
    features: ['Balkon', 'Jasny salon', 'Winda']
  },
  {
    id: 8,
    slug: 'miejski-park-a-04',
    number: 'A.04',
    investmentId: 'miejski-park',
    investment: 'Miejski Park',
    city: 'Warszawa',
    district: 'Mokotów',
    address: 'ul. Parkowa 7',
    building: 'A',
    floor: 0,
    rooms: 2,
    area: 44.5,
    price: 749000,
    status: 'available',
    exposure: ['south'],
    outdoorSpace: {
      type: 'garden',
      area: 25.3
    },
    parkingSpace: true,
    storageRoom: true,
    completionDate: '2028-03-31',
    featured: true,
    features: ['Ogródek', 'Blisko parku', 'Ogrzewanie podłogowe']
  },
  {
    id: 9,
    slug: 'miejski-park-a-10',
    number: 'A.10',
    investmentId: 'miejski-park',
    investment: 'Miejski Park',
    city: 'Warszawa',
    district: 'Mokotów',
    address: 'ul. Parkowa 7',
    building: 'A',
    floor: 2,
    rooms: 3,
    area: 66.3,
    price: 999000,
    status: 'available',
    exposure: ['east', 'south'],
    outdoorSpace: {
      type: 'balcony',
      area: 9.1
    },
    parkingSpace: true,
    storageRoom: true,
    completionDate: '2028-03-31',
    featured: false,
    features: ['Balkon', 'Garderoba', 'Widok na park']
  },
  {
    id: 10,
    slug: 'miejski-park-a-17',
    number: 'A.17',
    investmentId: 'miejski-park',
    investment: 'Miejski Park',
    city: 'Warszawa',
    district: 'Mokotów',
    address: 'ul. Parkowa 7',
    building: 'A',
    floor: 3,
    rooms: 2,
    area: 53.7,
    price: 879000,
    status: 'reserved',
    exposure: ['west'],
    outdoorSpace: {
      type: 'balcony',
      area: 7.6
    },
    parkingSpace: true,
    storageRoom: false,
    completionDate: '2028-03-31',
    featured: false,
    features: ['Balkon', 'Zachodnia ekspozycja', 'Duża łazienka']
  },
  {
    id: 11,
    slug: 'miejski-park-a-21',
    number: 'A.21',
    investmentId: 'miejski-park',
    investment: 'Miejski Park',
    city: 'Warszawa',
    district: 'Mokotów',
    address: 'ul. Parkowa 7',
    building: 'A',
    floor: 4,
    rooms: 4,
    area: 84.7,
    price: 1299000,
    status: 'available',
    exposure: ['south', 'west'],
    outdoorSpace: {
      type: 'terrace',
      area: 18.4
    },
    parkingSpace: true,
    storageRoom: true,
    completionDate: '2028-03-31',
    featured: true,
    features: ['Taras', 'Panoramiczne okna', 'Dwie łazienki']
  },
  {
    id: 12,
    slug: 'miejski-park-b-06',
    number: 'B.06',
    investmentId: 'miejski-park',
    investment: 'Miejski Park',
    city: 'Warszawa',
    district: 'Mokotów',
    address: 'ul. Parkowa 9',
    building: 'B',
    floor: 1,
    rooms: 1,
    area: 34.2,
    price: 589000,
    status: 'sold',
    exposure: ['east'],
    outdoorSpace: {
      type: 'balcony',
      area: 4.9
    },
    parkingSpace: false,
    storageRoom: false,
    completionDate: '2028-03-31',
    featured: false,
    features: ['Balkon', 'Funkcjonalny układ', 'Blisko metra']
  },
  {
    id: 13,
    slug: 'miejski-park-b-15',
    number: 'B.15',
    investmentId: 'miejski-park',
    investment: 'Miejski Park',
    city: 'Warszawa',
    district: 'Mokotów',
    address: 'ul. Parkowa 9',
    building: 'B',
    floor: 3,
    rooms: 3,
    area: 67.1,
    price: 989000,
    status: 'sold',
    exposure: ['north', 'west'],
    outdoorSpace: {
      type: 'balcony',
      area: 7.4
    },
    parkingSpace: true,
    storageRoom: true,
    completionDate: '2028-03-31',
    featured: false,
    features: ['Balkon', 'Duża kuchnia', 'Garderoba']
  },
  {
    id: 14,
    slug: 'nad-odra-c-01',
    number: 'C.01',
    investmentId: 'nad-odra',
    investment: 'Nad Odrą',
    city: 'Wrocław',
    district: 'Śródmieście',
    address: 'ul. Nadbrzeżna 12',
    building: 'C',
    floor: 0,
    rooms: 2,
    area: 47.9,
    price: 659000,
    status: 'available',
    exposure: ['south'],
    outdoorSpace: {
      type: 'garden',
      area: 36.2
    },
    parkingSpace: true,
    storageRoom: false,
    completionDate: '2027-12-31',
    featured: false,
    features: ['Ogródek', 'Blisko rzeki', 'Duże okna']
  },
  {
    id: 15,
    slug: 'nad-odra-c-04',
    number: 'C.04',
    investmentId: 'nad-odra',
    investment: 'Nad Odrą',
    city: 'Wrocław',
    district: 'Śródmieście',
    address: 'ul. Nadbrzeżna 12',
    building: 'C',
    floor: 0,
    rooms: 3,
    area: 71.6,
    price: 899000,
    status: 'available',
    exposure: ['east', 'south'],
    outdoorSpace: {
      type: 'garden',
      area: 42.1
    },
    parkingSpace: true,
    storageRoom: true,
    completionDate: '2027-12-31',
    featured: true,
    features: ['Duży ogródek', 'Narożny salon', 'Dwie łazienki']
  },
  {
    id: 16,
    slug: 'nad-odra-c-09',
    number: 'C.09',
    investmentId: 'nad-odra',
    investment: 'Nad Odrą',
    city: 'Wrocław',
    district: 'Śródmieście',
    address: 'ul. Nadbrzeżna 12',
    building: 'C',
    floor: 2,
    rooms: 2,
    area: 50.4,
    price: 719000,
    status: 'reserved',
    exposure: ['west'],
    outdoorSpace: {
      type: 'balcony',
      area: 8.8
    },
    parkingSpace: false,
    storageRoom: true,
    completionDate: '2027-12-31',
    featured: false,
    features: ['Balkon', 'Widok na rzekę', 'Przestronny salon']
  },
  {
    id: 17,
    slug: 'nad-odra-c-14',
    number: 'C.14',
    investmentId: 'nad-odra',
    investment: 'Nad Odrą',
    city: 'Wrocław',
    district: 'Śródmieście',
    address: 'ul. Nadbrzeżna 12',
    building: 'C',
    floor: 3,
    rooms: 3,
    area: 68.9,
    price: 949000,
    status: 'available',
    exposure: ['south', 'west'],
    outdoorSpace: {
      type: 'balcony',
      area: 10.4
    },
    parkingSpace: true,
    storageRoom: true,
    completionDate: '2027-12-31',
    featured: false,
    features: ['Duży balkon', 'Widok na rzekę', 'Garderoba']
  },
  {
    id: 18,
    slug: 'nad-odra-c-20',
    number: 'C.20',
    investmentId: 'nad-odra',
    investment: 'Nad Odrą',
    city: 'Wrocław',
    district: 'Śródmieście',
    address: 'ul. Nadbrzeżna 12',
    building: 'C',
    floor: 5,
    rooms: 4,
    area: 91.3,
    price: 1399000,
    status: 'available',
    exposure: ['east', 'south', 'west'],
    outdoorSpace: {
      type: 'terrace',
      area: 27.5
    },
    parkingSpace: true,
    storageRoom: true,
    completionDate: '2027-12-31',
    featured: true,
    features: ['Taras', 'Widok panoramiczny', 'Apartament narożny']
  },
  {
    id: 19,
    slug: 'nad-odra-d-05',
    number: 'D.05',
    investmentId: 'nad-odra',
    investment: 'Nad Odrą',
    city: 'Wrocław',
    district: 'Śródmieście',
    address: 'ul. Nadbrzeżna 14',
    building: 'D',
    floor: 1,
    rooms: 1,
    area: 29.7,
    price: 449000,
    status: 'available',
    exposure: ['east'],
    outdoorSpace: {
      type: 'balcony',
      area: 4.2
    },
    parkingSpace: false,
    storageRoom: false,
    completionDate: '2028-03-31',
    featured: false,
    features: ['Balkon', 'Kompaktowe studio', 'Blisko centrum']
  },
  {
    id: 20,
    slug: 'nad-odra-d-11',
    number: 'D.11',
    investmentId: 'nad-odra',
    investment: 'Nad Odrą',
    city: 'Wrocław',
    district: 'Śródmieście',
    address: 'ul. Nadbrzeżna 14',
    building: 'D',
    floor: 2,
    rooms: 3,
    area: 64.8,
    price: 859000,
    status: 'available',
    exposure: ['north', 'west'],
    outdoorSpace: {
      type: 'loggia',
      area: 7.9
    },
    parkingSpace: true,
    storageRoom: true,
    completionDate: '2028-03-31',
    featured: false,
    features: ['Loggia', 'Dwie sypialnie', 'Osobna garderoba']
  }
]

const apartmentPlanByRooms = {
  1: getPublicAssetPath('/images/apartments/plans/zielone-tarasy-b-03.jpg'),
  2: getPublicAssetPath('/images/apartments/plans/zielone-tarasy-a-08.jpg'),
  3: getPublicAssetPath('/images/apartments/plans/zielone-tarasy-a-12.jpg'),
  4: getPublicAssetPath('/images/apartments/plans/zielone-tarasy-a-18.jpg')
}

const createZieloneTarasyApartment = ({
  id,
  number,
  floor,
  rooms,
  area,
  price,
  status,
  exposure,
  outdoorSpace,
  parkingSpace,
  storageRoom,
  features
}: ZieloneTarasyApartmentInput): ApartmentSeed => ({
  id,
  slug: `zielone-tarasy-${number.toLowerCase().replace('.', '-')}`,
  number,
  investmentId: 'zielone-tarasy',
  investment: 'Zielone Tarasy',
  city: 'Kraków',
  district: 'Prądnik Biały',
  address: 'ul. Zielona 18',
  building: 'A',
  floor,
  rooms,
  area,
  price,
  status,
  exposure,
  outdoorSpace,
  parkingSpace,
  storageRoom,
  completionDate: '2027-06-30',
  featured: false,
  features,
  floorPlan: apartmentPlanByRooms[rooms]
})

const additionalZieloneTarasyApartments: ApartmentSeed[] = [
  createZieloneTarasyApartment({
    id: 21,
    number: 'A.03',
    floor: 0,
    rooms: 1,
    area: 33.8,
    price: 479000,
    status: 'available',
    exposure: ['east'],
    outdoorSpace: { type: 'garden', area: 18.2 },
    parkingSpace: false,
    storageRoom: false,
    features: ['Ogródek', 'Kompaktowy układ', 'Duże przeszklenia']
  }),
  createZieloneTarasyApartment({
    id: 22,
    number: 'A.04',
    floor: 0,
    rooms: 3,
    area: 65.1,
    price: 829000,
    status: 'sold',
    exposure: ['north', 'west'],
    outdoorSpace: { type: 'garden', area: 36.4 },
    parkingSpace: true,
    storageRoom: true,
    features: ['Ogródek', 'Narożny salon', 'Dwie sypialnie']
  }),
  createZieloneTarasyApartment({
    id: 23,
    number: 'A.05',
    floor: 1,
    rooms: 2,
    area: 45.7,
    price: 629000,
    status: 'available',
    exposure: ['south', 'west'],
    outdoorSpace: { type: 'balcony', area: 6.4 },
    parkingSpace: true,
    storageRoom: false,
    features: ['Balkon', 'Jasny salon', 'Winda']
  }),
  createZieloneTarasyApartment({
    id: 24,
    number: 'A.06',
    floor: 1,
    rooms: 3,
    area: 63.2,
    price: 799000,
    status: 'reserved',
    exposure: ['east', 'south'],
    outdoorSpace: { type: 'balcony', area: 8.1 },
    parkingSpace: true,
    storageRoom: true,
    features: ['Balkon', 'Garderoba', 'Dwie sypialnie']
  }),
  createZieloneTarasyApartment({
    id: 25,
    number: 'A.07',
    floor: 1,
    rooms: 1,
    area: 35.4,
    price: 509000,
    status: 'available',
    exposure: ['north'],
    outdoorSpace: { type: 'balcony', area: 4.6 },
    parkingSpace: false,
    storageRoom: true,
    features: ['Balkon', 'Kompaktowy układ', 'Winda']
  }),
  createZieloneTarasyApartment({
    id: 26,
    number: 'A.09',
    floor: 2,
    rooms: 2,
    area: 47.6,
    price: 659000,
    status: 'sold',
    exposure: ['east'],
    outdoorSpace: { type: 'balcony', area: 6.1 },
    parkingSpace: false,
    storageRoom: true,
    features: ['Balkon', 'Funkcjonalny układ', 'Winda']
  }),
  createZieloneTarasyApartment({
    id: 27,
    number: 'A.10',
    floor: 2,
    rooms: 3,
    area: 64.8,
    price: 839000,
    status: 'available',
    exposure: ['south', 'west'],
    outdoorSpace: { type: 'loggia', area: 7.9 },
    parkingSpace: true,
    storageRoom: true,
    features: ['Loggia', 'Garderoba', 'Widok na zieleń']
  }),
  createZieloneTarasyApartment({
    id: 28,
    number: 'A.11',
    floor: 2,
    rooms: 1,
    area: 36.2,
    price: 529000,
    status: 'reserved',
    exposure: ['north'],
    outdoorSpace: { type: 'balcony', area: 4.8 },
    parkingSpace: false,
    storageRoom: false,
    features: ['Balkon', 'Otwarta kuchnia', 'Winda']
  }),
  createZieloneTarasyApartment({
    id: 29,
    number: 'A.13',
    floor: 3,
    rooms: 2,
    area: 48.9,
    price: 689000,
    status: 'available',
    exposure: ['west'],
    outdoorSpace: { type: 'balcony', area: 6.7 },
    parkingSpace: true,
    storageRoom: true,
    features: ['Balkon', 'Widok na zieleń', 'Winda']
  }),
  createZieloneTarasyApartment({
    id: 30,
    number: 'A.14',
    floor: 3,
    rooms: 3,
    area: 66.5,
    price: 879000,
    status: 'available',
    exposure: ['east', 'south'],
    outdoorSpace: { type: 'balcony', area: 9.2 },
    parkingSpace: true,
    storageRoom: true,
    features: ['Duży balkon', 'Narożny salon', 'Garderoba']
  }),
  createZieloneTarasyApartment({
    id: 31,
    number: 'A.15',
    floor: 3,
    rooms: 1,
    area: 36.9,
    price: 549000,
    status: 'sold',
    exposure: ['north'],
    outdoorSpace: { type: 'balcony', area: 4.5 },
    parkingSpace: false,
    storageRoom: false,
    features: ['Balkon', 'Kompaktowy układ', 'Winda']
  }),
  createZieloneTarasyApartment({
    id: 32,
    number: 'A.16',
    floor: 3,
    rooms: 4,
    area: 81.3,
    price: 1099000,
    status: 'reserved',
    exposure: ['south', 'west'],
    outdoorSpace: { type: 'terrace', area: 14.8 },
    parkingSpace: true,
    storageRoom: true,
    features: ['Taras', 'Trzy sypialnie', 'Dwie łazienki']
  }),
  createZieloneTarasyApartment({
    id: 33,
    number: 'A.17',
    floor: 4,
    rooms: 3,
    area: 68.1,
    price: 929000,
    status: 'available',
    exposure: ['east', 'south'],
    outdoorSpace: { type: 'terrace', area: 12.6 },
    parkingSpace: true,
    storageRoom: true,
    features: ['Taras', 'Panoramiczne okna', 'Garderoba']
  }),
  createZieloneTarasyApartment({
    id: 34,
    number: 'A.19',
    floor: 4,
    rooms: 2,
    area: 51.7,
    price: 749000,
    status: 'available',
    exposure: ['west'],
    outdoorSpace: { type: 'terrace', area: 10.2 },
    parkingSpace: true,
    storageRoom: false,
    features: ['Taras', 'Widok na zieleń', 'Ostatnie piętro']
  }),
  createZieloneTarasyApartment({
    id: 35,
    number: 'A.20',
    floor: 4,
    rooms: 3,
    area: 70.4,
    price: 969000,
    status: 'sold',
    exposure: ['north', 'west'],
    outdoorSpace: { type: 'terrace', area: 13.5 },
    parkingSpace: true,
    storageRoom: true,
    features: ['Taras', 'Ostatnie piętro', 'Dwie łazienki']
  })
]

const investmentGalleries: Record<InvestmentId, string[]> = {
  'zielone-tarasy': [
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=85',
    'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1400&q=85',
    'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1400&q=85'
  ],
  'miejski-park': [
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85',
    'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=85',
    'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85'
  ],
  'nad-odra': [
    'https://images.unsplash.com/photo-1600566753051-f0b89df2dd90?auto=format&fit=crop&w=1400&q=85',
    'https://images.unsplash.com/photo-1600585152915-d208bec867a1?auto=format&fit=crop&w=1400&q=85',
    'https://images.unsplash.com/photo-1721396185451-ff45e7440c30?auto=format&fit=crop&w=1400&q=85'
  ]
}

const PRICE_HISTORY_DATES = ['2025-11-03', '2026-03-12', '2026-08-20']

const PRICE_HISTORY_PATTERNS = [
  [0.94, 0.97, 1],
  [1.04, 1.02, 1],
  [0.98, 0.95, 1]
]

const createPriceHistory = (
  currentPrice: number,
  apartmentId: number
): PriceHistoryEntry[] => {
  const pattern =
    PRICE_HISTORY_PATTERNS[apartmentId % PRICE_HISTORY_PATTERNS.length]

  return PRICE_HISTORY_DATES.map((date, index) => ({
    date,
    price: Math.round((currentPrice * pattern[index]) / 1000) * 1000
  }))
}

export const apartments: Apartment[] = [
  ...apartmentsData,
  ...additionalZieloneTarasyApartments
].map((apartment) => ({
  ...apartment,
  priceHistory:
    apartment.priceHistory ?? createPriceHistory(apartment.price, apartment.id),
  floorPlan:
    apartment.floorPlan ??
    getPublicAssetPath(`/images/apartments/plans/${apartment.slug}.jpg`),
  gallery: investmentGalleries[apartment.investmentId]
}))
