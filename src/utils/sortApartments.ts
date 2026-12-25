import type { Apartment } from '../types/apartment'
import type { ApartmentSort } from '../constants/apartmentSort'

export const sortApartments = (
  apartments: readonly Apartment[],
  sort: ApartmentSort = 'default'
): Apartment[] => {
  const apartmentsToSort = [...apartments]

  switch (sort) {
    case 'price-asc':
      return apartmentsToSort.sort((a, b) => a.price - b.price)

    case 'price-desc':
      return apartmentsToSort.sort((a, b) => b.price - a.price)

    case 'area-asc':
      return apartmentsToSort.sort((a, b) => a.area - b.area)

    case 'area-desc':
      return apartmentsToSort.sort((a, b) => b.area - a.area)

    case 'price-per-meter-asc':
      return apartmentsToSort.sort(
        (a, b) => a.price / a.area - b.price / b.area
      )

    default:
      return apartmentsToSort.sort((a, b) => {
        const investmentComparison = a.investment.localeCompare(
          b.investment,
          'pl',
          {
            sensitivity: 'base'
          }
        )

        if (investmentComparison !== 0) {
          return investmentComparison
        }

        return a.number.localeCompare(b.number, 'pl', {
          numeric: true,
          sensitivity: 'base'
        })
      })
  }
}
