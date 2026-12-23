<script setup>
import { computed, ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { Flip } from 'gsap/Flip'
import gsap from 'gsap'
import { useRoute, useRouter } from 'vue-router'
import ApartmentGrid from '../components/ApartmentGrid.vue'
import ApartmentList from '../components/ApartmentList.vue'
import ApartmentTable from '../components/ApartmentTable.vue'
import FloorPlanSelector from '../components/FloorPlanSelector.vue'
import InvestmentsMap from '../components/InvestmentsMap.vue'
import { floorPlans } from '../data/floorPlans'
import { apartments } from '../data/apartments'
import { apartmentStatusClasses } from '../constants/apartmentStatuses'
import { getApartmentsLabel, getFloorLabel } from '../utils/apartmentFormatters'
gsap.registerPlugin(Flip)
import { useSavedSearches } from '../composables/useSavedSearches'
import { downloadApartmentCsv } from '../utils/downloadApartmentCsv'

import { useToastStore } from '../stores/toast'
const { showToast } = useToastStore()
const { savedSearches, saveSearch, removeSearch } = useSavedSearches()

const searchName = ref('')
const searchNameError = ref('')

const searchNameInput = ref(null)
const savedSearchLinks = new Map()

const setSavedSearchLink = (id, element) => {
  if (element) {
    savedSearchLinks.set(id, element)
  } else {
    savedSearchLinks.delete(id)
  }
}

const selectedStatuses = ref([])
const selectedOutdoorSpaces = ref([])
const onlyWithParking = ref(false)
const onlyWithStorage = ref(false)
const selectedSort = ref('default')
const priceRangeError = ref('')

const route = useRoute()
const router = useRouter()

const getQueryValues = (value) => {
  if (!value) {
    return []
  }

  const queryValue = Array.isArray(value) ? value[0] : value

  return queryValue.split(',')
}

const getQueryValue = (value) => {
  return Array.isArray(value) ? value[0] : value
}

const getQueryNumber = (value) => {
  if (value === undefined || value === '') {
    return null
  }

  const queryValue = getQueryValue(value)
  const numberValue = Number(queryValue)

  return Number.isFinite(numberValue) && numberValue >= 0 ? numberValue : null
}

const ITEMS_PER_PAGE = 9

const pageFromQuery = getQueryNumber(route.query.page)

const currentPage = ref(Math.max(1, Math.floor(pageFromQuery ?? 1)))

let isSyncingFiltersFromQuery = false

const availableSortValues = [
  'default',
  'price-asc',
  'price-desc',
  'area-asc',
  'area-desc',
  'price-per-meter-asc'
]

const sortQueryValue = getQueryValue(route.query.sort)

if (availableSortValues.includes(sortQueryValue)) {
  selectedSort.value = sortQueryValue
}

const cities = [...new Set(apartments.map((apartment) => apartment.city))]

const rooms = [...new Set(apartments.map((apartment) => apartment.rooms))].sort(
  (a, b) => a - b
)

const floors = [
  ...new Set(apartments.map((apartment) => apartment.floor))
].sort((a, b) => a - b)

const selectedCities = ref(
  getQueryValues(route.query.city).filter((city) => {
    return cities.includes(city)
  })
)

const selectedRooms = ref(
  getQueryValues(route.query.rooms)
    .map(Number)
    .filter((room) => {
      return Number.isFinite(room) && rooms.includes(room)
    })
)

const selectedFloors = ref(
  getQueryValues(route.query.floors)
    .map(Number)
    .filter((floor) => {
      return Number.isFinite(floor) && floors.includes(floor)
    })
)

const availableStatusValues = ['available', 'reserved', 'sold']

const availableOutdoorSpaceValues = ['balcony', 'terrace', 'garden', 'loggia']

selectedStatuses.value = getQueryValues(route.query.status).filter((status) => {
  return availableStatusValues.includes(status)
})

selectedOutdoorSpaces.value = getQueryValues(route.query.outdoorSpace).filter(
  (outdoorSpace) => {
    return availableOutdoorSpaceValues.includes(outdoorSpace)
  }
)

onlyWithParking.value = route.query.parking === '1'
onlyWithStorage.value = route.query.storage === '1'

const availableViewModes = ['grid', 'list', 'table', 'plan', 'map']

const isFiltersOpen = ref(false)
const filtersPanel = ref(null)
const isFiltersAnimating = ref(false)

const animateFilterGroups = () => {
  const groups = filtersPanel.value?.querySelectorAll('fieldset')

  if (!groups?.length) return

  gsap.fromTo(
    groups,
    {
      y: 20,
      opacity: 0
    },
    {
      y: 0,
      opacity: 1,
      duration: 0.45,
      stagger: 0.18,
      ease: 'power2.out',
      overwrite: 'auto',
      onComplete: () => {
        gsap.set(groups, {
          clearProps: 'transform,opacity'
        })
      }
    }
  )
}

const resetFilterGroups = () => {
  const groups = filtersPanel.value?.querySelectorAll('fieldset')

  if (!groups?.length) return

  gsap.killTweensOf(groups)

  gsap.set(groups, {
    clearProps: 'transform,opacity'
  })
}

const toggleFilters = async () => {
  if (isFiltersAnimating.value) return

  isFiltersAnimating.value = true

  const panel = filtersPanel.value

  if (!panel) {
    isFiltersAnimating.value = false
    return
  }

  const shouldOpen = !isFiltersOpen.value

  gsap.killTweensOf(panel)

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    resetFilterGroups()

    isFiltersOpen.value = shouldOpen

    gsap.set(panel, {
      clearProps: 'height,opacity,overflow'
    })

    isFiltersAnimating.value = false

    return
  }

  if (shouldOpen) {
    isFiltersOpen.value = true

    await nextTick()

    animateFilterGroups()

    gsap.fromTo(
      panel,
      {
        height: 0,
        opacity: 0,
        overflow: 'hidden'
      },
      {
        height: 'auto',
        opacity: 1,
        duration: 0.4,
        ease: 'power2.out',
        onComplete: () => {
          isFiltersAnimating.value = false

          gsap.set(panel, {
            clearProps: 'height,opacity,overflow'
          })
        }
      }
    )
  } else {
    resetFilterGroups()

    gsap.to(panel, {
      height: 0,
      opacity: 0,
      overflow: 'hidden',
      duration: 0.3,
      ease: 'power2.in',
      onComplete: () => {
        isFiltersAnimating.value = false
        isFiltersOpen.value = false

        gsap.set(panel, {
          clearProps: 'height,opacity,overflow'
        })
      }
    })
  }
}

let desktopMedia

const resetFiltersAnimation = () => {
  const panel = filtersPanel.value

  if (!panel) return

  gsap.killTweensOf(panel)

  gsap.set(panel, {
    clearProps: 'height,opacity,overflow'
  })

  isFiltersAnimating.value = false

  resetFilterGroups()
}

const handleBreakpointChange = (event) => {
  if (!event.matches) return

  resetFiltersAnimation()
  isFiltersOpen.value = false
}

onMounted(() => {
  desktopMedia = window.matchMedia('(min-width: 768px)')

  desktopMedia.addEventListener('change', handleBreakpointChange)
})

onUnmounted(() => {
  desktopMedia?.removeEventListener('change', handleBreakpointChange)

  resetFiltersAnimation()
})

const resultsContainer = ref(null)
const apartmentGridContainer = ref(null)
const viewTransitionContainer = ref(null)

const initialViewMode = getQueryValue(route.query.view)

const viewMode = ref(
  availableViewModes.includes(initialViewMode) ? initialViewMode : 'grid'
)

watch(
  viewMode,
  async (newView, oldView, onCleanup) => {
    if (newView === oldView) return

    let cancelled = false
    let animation

    onCleanup(() => {
      cancelled = true
      animation?.kill()
    })

    await nextTick()

    if (cancelled) return

    const container = viewTransitionContainer.value

    if (!container) return

    gsap.killTweensOf(container)

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(container, {
        clearProps: 'opacity,transform'
      })
      return
    }

    animation = gsap.fromTo(
      container,
      {
        opacity: 0,
        y: 12
      },
      {
        opacity: 1,
        y: 0,
        duration: 0.3,
        ease: 'power2.out',
        overwrite: 'auto',
        onComplete: () => {
          gsap.set(container, {
            clearProps: 'opacity,transform'
          })
        }
      }
    )
  },
  { flush: 'post' }
)

const floorFromQuery = getQueryNumber(route.query.floor)

const selectedFloorNumber = ref(
  floorPlans.some((floorPlan) => floorPlan.floor === floorFromQuery)
    ? floorFromQuery
    : floorPlans[0].floor
)

const selectedFloorPlan = computed(() => {
  return floorPlans.find((floorPlan) => {
    return floorPlan.floor === selectedFloorNumber.value
  })
})

const selectFloorPlan = (floorPlan) => {
  selectedFloorNumber.value = floorPlan.floor
}

const outdoorSpaces = [
  {
    value: 'balcony',
    label: 'Balkon'
  },
  {
    value: 'terrace',
    label: 'Taras'
  },
  {
    value: 'garden',
    label: 'Ogródek'
  },
  {
    value: 'loggia',
    label: 'Loggia'
  }
]

const minPriceFromQuery = getQueryNumber(route.query.minPrice)
const maxPriceFromQuery = getQueryNumber(route.query.maxPrice)

const priceFromInput = ref(minPriceFromQuery ?? '')
const priceToInput = ref(maxPriceFromQuery ?? '')

const priceFromField = ref(null)
const viewSwitcher = ref(null)

const minPrice = ref(minPriceFromQuery)
const maxPrice = ref(maxPriceFromQuery)

const clearPriceRange = async () => {
  minPrice.value = null
  maxPrice.value = null
  priceFromInput.value = ''
  priceToInput.value = ''

  await nextTick()

  const priceField = priceFromField.value

  if (priceField?.getClientRects().length) {
    priceField.focus()
    return
  }

  viewSwitcher.value?.querySelector('button[aria-pressed="true"]')?.focus()
}

const formatPrice = (price) => {
  return new Intl.NumberFormat('pl-PL').format(price)
}

const removeArrayFilter = (selectedFilters, valueToRemove) => {
  selectedFilters.value = selectedFilters.value.filter(
    (value) => value !== valueToRemove
  )
}

const activeFilters = computed(() => {
  const filters = []

  selectedCities.value.forEach((city) => {
    filters.push({
      id: `city-${city}`,
      label: city,
      remove: () => removeArrayFilter(selectedCities, city)
    })
  })

  selectedRooms.value.forEach((room) => {
    filters.push({
      id: `rooms-${room}`,
      label: room === 1 ? '1 pokój' : `${room} pokoje`,
      remove: () => removeArrayFilter(selectedRooms, room)
    })
  })

  selectedFloors.value.forEach((floor) => {
    filters.push({
      id: `floor-${floor}`,
      label: getFloorLabel(floor),
      remove: () => removeArrayFilter(selectedFloors, floor)
    })
  })

  selectedStatuses.value.forEach((statusValue) => {
    const status = statuses.find((item) => item.value === statusValue)

    filters.push({
      id: `status-${statusValue}`,
      label: status.label,
      remove: () => removeArrayFilter(selectedStatuses, statusValue)
    })
  })

  selectedOutdoorSpaces.value.forEach((spaceValue) => {
    const space = outdoorSpaces.find((item) => item.value === spaceValue)

    filters.push({
      id: `outdoor-space-${spaceValue}`,
      label: space.label,
      remove: () => removeArrayFilter(selectedOutdoorSpaces, spaceValue)
    })
  })

  if (onlyWithParking.value) {
    filters.push({
      id: 'parking',
      label: 'Miejsce parkingowe',
      remove: () => {
        onlyWithParking.value = false
      }
    })
  }

  if (onlyWithStorage.value) {
    filters.push({
      id: 'storage',
      label: 'Komórka lokatorska',
      remove: () => {
        onlyWithStorage.value = false
      }
    })
  }

  if (minPrice.value !== null) {
    filters.push({
      id: 'min-price',
      label: `od ${formatPrice(minPrice.value)} zł`,
      remove: () => {
        minPrice.value = null
        priceFromInput.value = ''
      }
    })
  }

  if (maxPrice.value !== null) {
    filters.push({
      id: 'max-price',
      label: `do ${formatPrice(maxPrice.value)} zł`,
      remove: () => {
        maxPrice.value = null
        priceToInput.value = ''
      }
    })
  }

  return filters
})

const syncFiltersFromQuery = (query) => {
  isSyncingFiltersFromQuery = true

  selectedCities.value = getQueryValues(query.city).filter((city) => {
    return cities.includes(city)
  })

  selectedRooms.value = getQueryValues(query.rooms)
    .map(Number)
    .filter((room) => {
      return Number.isFinite(room) && rooms.includes(room)
    })

  selectedFloors.value = getQueryValues(query.floors)
    .map(Number)
    .filter((floor) => {
      return Number.isFinite(floor) && floors.includes(floor)
    })

  selectedStatuses.value = getQueryValues(query.status).filter((status) => {
    return availableStatusValues.includes(status)
  })

  selectedOutdoorSpaces.value = getQueryValues(query.outdoorSpace).filter(
    (outdoorSpace) => {
      return availableOutdoorSpaceValues.includes(outdoorSpace)
    }
  )

  onlyWithParking.value = getQueryValue(query.parking) === '1'
  onlyWithStorage.value = getQueryValue(query.storage) === '1'

  const queryMinPrice = getQueryNumber(query.minPrice)
  const queryMaxPrice = getQueryNumber(query.maxPrice)

  minPrice.value = queryMinPrice
  maxPrice.value = queryMaxPrice

  priceFromInput.value = queryMinPrice ?? ''
  priceToInput.value = queryMaxPrice ?? ''
  priceRangeError.value = ''

  const querySort = getQueryValue(query.sort)

  selectedSort.value = availableSortValues.includes(querySort)
    ? querySort
    : 'default'

  const queryView = getQueryValue(query.view)

  viewMode.value = availableViewModes.includes(queryView) ? queryView : 'grid'

  const queryPage = getQueryNumber(query.page)

  currentPage.value = Math.max(1, Math.floor(queryPage ?? 1))

  const queryFloor = getQueryNumber(query.floor)

  if (
    viewMode.value === 'plan' &&
    floorPlans.some((floorPlan) => floorPlan.floor === queryFloor)
  ) {
    selectedFloorNumber.value = queryFloor
  }

  isSyncingFiltersFromQuery = false
}

watch(
  () => route.query,
  (query) => {
    syncFiltersFromQuery(query)
  },
  {
    deep: true
  }
)

watch(
  [
    selectedCities,
    selectedRooms,
    selectedFloors,
    selectedStatuses,
    selectedOutdoorSpaces,
    onlyWithParking,
    onlyWithStorage,
    minPrice,
    maxPrice,
    selectedSort
  ],
  () => {
    if (isSyncingFiltersFromQuery) {
      return
    }

    currentPage.value = 1
  },
  {
    deep: true,
    flush: 'sync'
  }
)

const usesPagination = computed(() => {
  return ['grid', 'list', 'table'].includes(viewMode.value)
})

const filtersQuery = computed(() => {
  return {
    city:
      selectedCities.value.length > 0
        ? selectedCities.value.join(',')
        : undefined,

    rooms:
      selectedRooms.value.length > 0
        ? selectedRooms.value.join(',')
        : undefined,

    floors:
      selectedFloors.value.length > 0
        ? selectedFloors.value.join(',')
        : undefined,

    status:
      selectedStatuses.value.length > 0
        ? selectedStatuses.value.join(',')
        : undefined,

    outdoorSpace:
      selectedOutdoorSpaces.value.length > 0
        ? selectedOutdoorSpaces.value.join(',')
        : undefined,

    parking: onlyWithParking.value ? '1' : undefined,

    storage: onlyWithStorage.value ? '1' : undefined,

    minPrice: minPrice.value ?? undefined,

    maxPrice: maxPrice.value ?? undefined,

    floor: viewMode.value === 'plan' ? selectedFloorNumber.value : undefined,

    sort: selectedSort.value !== 'default' ? selectedSort.value : undefined,

    view: viewMode.value !== 'grid' ? viewMode.value : undefined,

    page:
      usesPagination.value && currentPage.value > 1
        ? currentPage.value
        : undefined
  }
})

const handleSaveSearch = () => {
  if (priceRangeError.value) {
    searchNameError.value = 'Popraw zakres ceny przed zapisaniem.'
    return
  }

  const result = saveSearch(searchName.value, filtersQuery.value)

  if (!result.success) {
    searchNameError.value = result.message
    return
  }

  searchName.value = ''
  searchNameError.value = ''

  showToast('Wyszukiwanie zostało zapisane', 'success')
}

const handleRemoveSearch = async (search) => {
  const removedIndex = savedSearches.value.findIndex((item) => {
    return item.id === search.id
  })

  const result = removeSearch(search.id)

  if (!result.success) {
    showToast(result.message, 'error')
    return
  }

  await nextTick()

  const nextSearch =
    savedSearches.value[removedIndex] ?? savedSearches.value[removedIndex - 1]

  if (nextSearch) {
    savedSearchLinks.get(nextSearch.id)?.focus()
  } else {
    searchNameInput.value?.focus()
  }

  showToast('Wyszukiwanie zostało usunięte', 'success')
}

watch(filtersQuery, (newQuery) => {
  router.replace({
    query: newQuery
  })
})

const applyPriceFilter = () => {
  const priceFrom =
    priceFromInput.value === '' ? null : Number(priceFromInput.value)

  const priceTo = priceToInput.value === '' ? null : Number(priceToInput.value)

  if (priceFrom !== null && priceTo !== null && priceFrom > priceTo) {
    priceRangeError.value =
      'Cena minimalna nie może być wyższa niż cena maksymalna.'

    return
  }

  priceRangeError.value = ''

  minPrice.value = priceFrom
  maxPrice.value = priceTo
}

const resetFilters = () => {
  selectedCities.value = []
  selectedRooms.value = []
  selectedFloors.value = []
  selectedStatuses.value = []
  selectedOutdoorSpaces.value = []

  onlyWithParking.value = false
  onlyWithStorage.value = false

  priceFromInput.value = ''
  priceToInput.value = ''

  minPrice.value = null
  maxPrice.value = null
  selectedSort.value = 'default'
  priceRangeError.value = ''

  showToast('Filtry zostały wyczyszczone', 'success')
}

const showInvestmentApartments = (city) => {
  resetFilters()

  selectedCities.value = [city]
  viewMode.value = 'grid'
}

const statuses = [
  {
    value: 'available',
    label: 'Dostępne'
  },
  {
    value: 'reserved',
    label: 'Zarezerwowane'
  },
  {
    value: 'sold',
    label: 'Sprzedane'
  }
]

const apartmentMatchesFilters = (apartment, ignoredFilter = null) => {
  const matchesCity =
    ignoredFilter === 'city' ||
    selectedCities.value.length === 0 ||
    selectedCities.value.includes(apartment.city)

  const matchesRooms =
    ignoredFilter === 'rooms' ||
    selectedRooms.value.length === 0 ||
    selectedRooms.value.includes(apartment.rooms)

  const matchesStatus =
    ignoredFilter === 'status' ||
    selectedStatuses.value.length === 0 ||
    selectedStatuses.value.includes(apartment.status)

  const matchesMinPrice =
    ignoredFilter === 'price' ||
    minPrice.value === null ||
    apartment.price >= minPrice.value

  const matchesMaxPrice =
    ignoredFilter === 'price' ||
    maxPrice.value === null ||
    apartment.price <= maxPrice.value

  const matchesOutdoorSpace =
    ignoredFilter === 'outdoorSpace' ||
    selectedOutdoorSpaces.value.length === 0 ||
    selectedOutdoorSpaces.value.includes(apartment.outdoorSpace.type)

  const matchesParking =
    ignoredFilter === 'parking' ||
    !onlyWithParking.value ||
    apartment.parkingSpace

  const matchesStorage =
    ignoredFilter === 'storage' ||
    !onlyWithStorage.value ||
    apartment.storageRoom

  const matchesPlanFloor =
    ignoredFilter === 'floor' ||
    viewMode.value !== 'plan' ||
    (apartment.investmentId === selectedFloorPlan.value.investmentId &&
      apartment.building === selectedFloorPlan.value.building &&
      Number(apartment.floor) === Number(selectedFloorNumber.value))

  const matchesSelectedFloors =
    ignoredFilter === 'floors' ||
    selectedFloors.value.length === 0 ||
    selectedFloors.value.includes(apartment.floor)

  return (
    matchesCity &&
    matchesRooms &&
    matchesStatus &&
    matchesMinPrice &&
    matchesMaxPrice &&
    matchesOutdoorSpace &&
    matchesParking &&
    matchesStorage &&
    matchesPlanFloor &&
    matchesSelectedFloors
  )
}

const filteredApartments = computed(() => {
  return apartments.filter((apartment) => {
    return apartmentMatchesFilters(apartment)
  })
})

const animatedResultsCount = ref(filteredApartments.value.length)

const counterState = {
  value: filteredApartments.value.length
}

const updateResultsCounter = (newCount) => {
  gsap.killTweensOf(counterState)

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    counterState.value = newCount
    animatedResultsCount.value = newCount
    return
  }

  gsap.to(counterState, {
    value: newCount,
    duration: 0.6,
    ease: 'power2.out',
    overwrite: true,
    onUpdate: () => {
      animatedResultsCount.value = Math.round(counterState.value)
    },
    onComplete: () => {
      animatedResultsCount.value = newCount
    }
  })
}

watch(
  () => filteredApartments.value.length,
  (newCount) => {
    updateResultsCounter(newCount)
  }
)

onUnmounted(() => {
  gsap.killTweensOf(counterState)
})

const roomCounts = computed(() => {
  return Object.fromEntries(
    rooms.map((room) => {
      const count = apartments.filter((apartment) => {
        return (
          apartmentMatchesFilters(apartment, 'rooms') &&
          apartment.rooms === room
        )
      }).length

      return [room, count]
    })
  )
})

const floorCounts = computed(() => {
  return Object.fromEntries(
    floors.map((floor) => {
      const count = apartments.filter((apartment) => {
        return (
          apartmentMatchesFilters(apartment, 'floors') &&
          apartment.floor === floor
        )
      }).length

      return [floor, count]
    })
  )
})

const cityCounts = computed(() => {
  return Object.fromEntries(
    cities.map((city) => {
      const count = apartments.filter((apartment) => {
        return (
          apartmentMatchesFilters(apartment, 'city') && apartment.city === city
        )
      }).length

      return [city, count]
    })
  )
})

const statusCounts = computed(() => {
  return Object.fromEntries(
    statuses.map((status) => {
      const count = apartments.filter((apartment) => {
        return (
          apartmentMatchesFilters(apartment, 'status') &&
          apartment.status === status.value
        )
      }).length

      return [status.value, count]
    })
  )
})

const outdoorSpaceCounts = computed(() => {
  return Object.fromEntries(
    outdoorSpaces.map((space) => {
      const count = apartments.filter((apartment) => {
        return (
          apartmentMatchesFilters(apartment, 'outdoorSpace') &&
          apartment.outdoorSpace.type === space.value
        )
      }).length

      return [space.value, count]
    })
  )
})

const amenityCounts = computed(() => {
  const parking = apartments.filter((apartment) => {
    return (
      apartmentMatchesFilters(apartment, 'parking') && apartment.parkingSpace
    )
  }).length

  const storage = apartments.filter((apartment) => {
    return (
      apartmentMatchesFilters(apartment, 'storage') && apartment.storageRoom
    )
  }).length

  return {
    parking,
    storage
  }
})

const sortedApartments = computed(() => {
  const apartmentsToSort = [...filteredApartments.value]

  if (selectedSort.value === 'price-asc') {
    return apartmentsToSort.sort((a, b) => a.price - b.price)
  }

  if (selectedSort.value === 'price-desc') {
    return apartmentsToSort.sort((a, b) => b.price - a.price)
  }

  if (selectedSort.value === 'area-asc') {
    return apartmentsToSort.sort((a, b) => a.area - b.area)
  }

  if (selectedSort.value === 'area-desc') {
    return apartmentsToSort.sort((a, b) => b.area - a.area)
  }

  if (selectedSort.value === 'price-per-meter-asc') {
    return apartmentsToSort.sort((a, b) => {
      const firstPricePerMeter = a.price / a.area
      const secondPricePerMeter = b.price / b.area

      return firstPricePerMeter - secondPricePerMeter
    })
  }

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
})

const changeSortWithFlip = async (newSort) => {
  if (selectedSort.value === newSort) return

  const container = apartmentGridContainer.value

  const shouldAnimate =
    viewMode.value === 'grid' &&
    currentPage.value === 1 &&
    container &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (!shouldAnimate) {
    selectedSort.value = newSort
    return
  }

  const cards = container.querySelectorAll('article')

  const state = Flip.getState(cards)

  selectedSort.value = newSort

  await nextTick()

  Flip.from(state, {
    targets: container.querySelectorAll('article'),
    duration: 0.6,
    ease: 'power2.inOut'
  })
}

const animatedSort = computed({
  get: () => selectedSort.value,
  set: (value) => {
    changeSortWithFlip(value)
  }
})

const totalPages = computed(() => {
  if (!usesPagination.value) {
    return 1
  }

  return Math.max(1, Math.ceil(sortedApartments.value.length / ITEMS_PER_PAGE))
})

const paginatedApartments = computed(() => {
  if (!usesPagination.value) {
    return sortedApartments.value
  }

  const startIndex = (currentPage.value - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE

  return sortedApartments.value.slice(startIndex, endIndex)
})

watch(
  () => paginatedApartments.value.map((apartment) => apartment.id),
  async (newIds, oldIds, onCleanup) => {
    let animation
    let cancelled = false
    let animatedCards = []

    const previousIds = new Set((oldIds ?? []).map(String))

    const addedIds = new Set(
      newIds.map(String).filter((id) => !previousIds.has(id))
    )

    onCleanup(() => {
      cancelled = true
      animation?.kill()

      if (animatedCards.length) {
        gsap.set(animatedCards, {
          clearProps: 'transform,opacity'
        })
      }
    })

    await nextTick()

    if (cancelled || !addedIds.size) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      isFiltersAnimating.value = false
      return
    }

    const cards = apartmentGridContainer.value?.querySelectorAll(
      'article[data-apartment-id]'
    )

    if (!cards?.length) return

    animatedCards = Array.from(cards).filter((card) =>
      addedIds.has(card.dataset.apartmentId)
    )

    if (!animatedCards.length) return

    animation = gsap.fromTo(
      animatedCards,
      {
        y: 40,
        opacity: 0
      },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power2.out',
        overwrite: 'auto'
      }
    )
  },
  { flush: 'post' }
)

const paginationRange = computed(() => {
  if (sortedApartments.value.length === 0) {
    return {
      start: 0,
      end: 0
    }
  }

  const start = (currentPage.value - 1) * ITEMS_PER_PAGE + 1

  const end = Math.min(
    currentPage.value * ITEMS_PER_PAGE,
    sortedApartments.value.length
  )

  return {
    start,
    end
  }
})

watch(
  totalPages,
  (newTotalPages) => {
    if (currentPage.value > newTotalPages) {
      currentPage.value = newTotalPages
    }

    if (currentPage.value < 1) {
      currentPage.value = 1
    }
  },
  {
    immediate: true
  }
)

const isPageAnimating = ref(false)

const changePage = async (page) => {
  if (
    page < 1 ||
    page > totalPages.value ||
    page === currentPage.value ||
    isPageAnimating.value
  ) {
    return
  }

  const container = viewTransitionContainer.value

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches

  isPageAnimating.value = true

  try {
    if (container && !reducedMotion) {
      gsap.killTweensOf(container)

      await gsap
        .to(container, {
          opacity: 0,
          y: -10,
          duration: 0.2,
          ease: 'power2.in'
        })
        .then()
    }

    currentPage.value = page

    await nextTick()

    resultsContainer.value?.scrollIntoView({
      behavior: reducedMotion ? 'instant' : 'smooth',
      block: 'start'
    })

    if (container && !reducedMotion) {
      await gsap
        .fromTo(
          container,
          {
            opacity: 0,
            y: 15
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.35,
            ease: 'power2.out'
          }
        )
        .then()
    }
  } finally {
    if (container) {
      gsap.set(container, {
        clearProps: 'opacity,transform'
      })
    }

    isPageAnimating.value = false
  }
}

const availableApartmentsCount = computed(() => {
  return apartments.filter((apartment) => {
    return apartment.status === 'available'
  }).length
})

const getAvailableLabel = (count) => {
  const offersLabel = getOffersLabel(count)

  if (offersLabel === 'oferta') {
    return 'dostępna'
  }

  if (offersLabel === 'oferty') {
    return 'dostępne'
  }

  return 'dostępnych'
}

const getOffersLabel = (count) => {
  if (count === 1) {
    return 'oferta'
  }

  const lastDigit = count % 10
  const lastTwoDigits = count % 100

  if (
    lastDigit >= 2 &&
    lastDigit <= 4 &&
    (lastTwoDigits < 12 || lastTwoDigits > 14)
  ) {
    return 'oferty'
  }

  return 'ofert'
}
</script>

<template>
  <main class="pt-[88px]">
    <section class="bg-brand py-[clamp(70px,9vw,130px)] text-white">
      <div class="container">
        <p
          class="mb-5 text-[11px] font-bold tracking-[0.16em] text-gold uppercase"
        >
          Oferta mieszkań
        </p>

        <h1
          class="mb-[30px] max-w-[780px] text-[clamp(48px,6vw,76px)] text-white"
        >
          Znajdź swoje mieszkanie
        </h1>

        <div
          class="flex items-end justify-between gap-10 max-sm:flex-col max-sm:items-start"
        >
          <p class="mb-0 max-w-[580px] text-[17px] text-white/68">
            Porównaj dostępne lokale i wybierz przestrzeń dopasowaną do Twoich
            potrzeb.
          </p>

          <div class="flex items-center gap-[13px]">
            <strong
              class="font-display text-[46px] leading-none font-normal text-gold"
            >
              {{ availableApartmentsCount }}
            </strong>
            <span
              class="max-w-[75px] text-[10px] leading-[1.4] font-bold tracking-[0.08em] uppercase"
            >
              {{ getAvailableLabel(availableApartmentsCount) }}
              {{ getOffersLabel(availableApartmentsCount) }}
            </span>
          </div>
        </div>
      </div>
    </section>

    <section class="py-[clamp(60px,8vw,110px)]">
      <div
        class="container grid grid-cols-1 items-start gap-6 xs:gap-8 md:grid-cols-[270px_minmax(0,1fr)]"
      >
        <button
          class="flex min-h-12 w-full items-center justify-between gap-4 bg-brand px-5 text-[11px] font-bold text-white md:hidden"
          type="button"
          aria-controls="apartments-filters"
          :aria-expanded="isFiltersOpen"
          @click="toggleFilters"
        >
          <span>
            {{ isFiltersOpen ? 'Ukryj filtry' : 'Pokaż filtry' }}
          </span>

          <span
            v-if="activeFilters.length > 0"
            class="grid h-6 min-w-6 place-items-center rounded-full bg-white px-1.5 text-[9px] text-brand"
          >
            {{ activeFilters.length }}
          </span>
        </button>

        <aside
          id="apartments-filters"
          ref="filtersPanel"
          class="min-h-[150px] bg-panel px-[18px] py-[22px] shadow-[0_14px_45px_rgba(23,63,53,0.08)] xs:p-7 md:sticky md:top-[118px] md:block md:min-h-[400px]"
          :class="isFiltersOpen ? 'block' : 'hidden'"
        >
          <div class="mb-7 flex items-start justify-between gap-[15px]">
            <p class="mb-0 text-lg font-bold text-brand">Filtry mieszkań</p>
            <span
              class="shrink-0 bg-page px-2 py-[5px] text-[9px] font-bold text-brand uppercase"
            >
              {{ animatedResultsCount }}
              {{ getOffersLabel(filteredApartments.length) }}
            </span>
          </div>

          <button
            v-if="activeFilters.length > 0"
            class="border-0 border-b border-line bg-transparent py-[3px] text-[10px] font-bold text-muted transition-colors hover:border-brand hover:text-brand"
            type="button"
            @click="resetFilters"
          >
            Wyczyść wszystkie
          </button>

          <fieldset class="mt-[22px] border-0 border-t border-line pt-[22px]">
            <legend
              class="pr-[5px] text-[11px] font-bold tracking-[0.08em] text-brand uppercase"
            >
              Miasto
            </legend>
            <label
              v-for="city in cities"
              :key="city"
              class="filter-checkbox has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-40"
            >
              <input
                v-model="selectedCities"
                type="checkbox"
                :value="city"
                :disabled="
                  cityCounts[city] === 0 && !selectedCities.includes(city)
                "
              />
              <span class="filter-checkbox__mark"></span>
              <span>{{ city }}</span>

              <small class="ml-auto min-w-5 text-right text-[9px] text-muted">
                {{ cityCounts[city] }}
              </small>
            </label>
          </fieldset>

          <fieldset class="mt-[22px] border-0 border-t border-line pt-[22px]">
            <legend
              class="pr-[5px] text-[11px] font-bold tracking-[0.08em] text-brand uppercase"
            >
              Liczba pokoi
            </legend>
            <label
              v-for="room in rooms"
              :key="room"
              class="filter-checkbox has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-40"
            >
              <input
                v-model="selectedRooms"
                type="checkbox"
                :value="room"
                :disabled="
                  roomCounts[room] === 0 && !selectedRooms.includes(room)
                "
              />
              <span class="filter-checkbox__mark"></span>
              <span>{{ room }} {{ room === 1 ? 'pokój' : 'pokoje' }}</span>

              <small class="ml-auto min-w-5 text-right text-[9px] text-muted">
                {{ roomCounts[room] }}
              </small>
            </label>
          </fieldset>

          <fieldset class="mt-[22px] border-0 border-t border-line pt-[22px]">
            <legend
              class="pr-[5px] text-[11px] font-bold tracking-[0.08em] text-brand uppercase"
            >
              Piętro
            </legend>

            <label
              v-for="floor in floors"
              :key="floor"
              class="filter-checkbox has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-40"
            >
              <input
                v-model="selectedFloors"
                type="checkbox"
                :value="floor"
                :disabled="
                  floorCounts[floor] === 0 && !selectedFloors.includes(floor)
                "
              />

              <span class="filter-checkbox__mark"></span>

              <span>{{ getFloorLabel(floor) }}</span>

              <small class="ml-auto min-w-5 text-right text-[9px] text-muted">
                {{ floorCounts[floor] }}
              </small>
            </label>
          </fieldset>

          <fieldset class="mt-[22px] border-0 border-t border-line pt-[22px]">
            <legend
              class="pr-[5px] text-[11px] font-bold tracking-[0.08em] text-brand uppercase"
            >
              Status mieszkania
            </legend>
            <label
              v-for="status in statuses"
              :key="status.value"
              class="filter-checkbox has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-40"
            >
              <input
                v-model="selectedStatuses"
                type="checkbox"
                :value="status.value"
                :disabled="
                  statusCounts[status.value] === 0 &&
                  !selectedStatuses.includes(status.value)
                "
              />
              <span class="filter-checkbox__mark"></span>
              <span
                class="h-[7px] w-[7px] shrink-0 rounded-full"
                :class="apartmentStatusClasses[status.value]"
              ></span>
              <span>{{ status.label }}</span>
              <small class="ml-auto min-w-5 text-right text-[9px] text-muted">
                {{ statusCounts[status.value] }}
              </small>
            </label>
          </fieldset>

          <fieldset class="mt-[22px] border-0 border-t border-line pt-[22px]">
            <legend
              class="pr-[5px] text-[11px] font-bold tracking-[0.08em] text-brand uppercase"
            >
              Przestrzeń dodatkowa
            </legend>
            <label
              v-for="space in outdoorSpaces"
              :key="space.value"
              class="filter-checkbox has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-40"
            >
              <input
                v-model="selectedOutdoorSpaces"
                type="checkbox"
                :value="space.value"
                :disabled="
                  outdoorSpaceCounts[space.value] === 0 &&
                  !selectedOutdoorSpaces.includes(space.value)
                "
              />
              <span class="filter-checkbox__mark"></span>
              <span>{{ space.label }}</span>
              <small class="ml-auto min-w-5 text-right text-[9px] text-muted">
                {{ outdoorSpaceCounts[space.value] }}
              </small>
            </label>
          </fieldset>

          <fieldset class="mt-[22px] border-0 border-t border-line pt-[22px]">
            <legend
              class="pr-[5px] text-[11px] font-bold tracking-[0.08em] text-brand uppercase"
            >
              Dodatkowe udogodnienia
            </legend>
            <label
              class="filter-checkbox has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-40"
            >
              <input
                v-model="onlyWithParking"
                type="checkbox"
                :disabled="amenityCounts.parking === 0 && !onlyWithParking"
              />
              <span class="filter-checkbox__mark"></span>
              <span>Miejsce parkingowe</span>

              <small class="ml-auto min-w-5 text-right text-[9px] text-muted">
                {{ amenityCounts.parking }}
              </small>
            </label>
            <label
              class="filter-checkbox has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-40"
            >
              <input
                v-model="onlyWithStorage"
                type="checkbox"
                :disabled="amenityCounts.storage === 0 && !onlyWithStorage"
              />
              <span class="filter-checkbox__mark"></span>
              <span>Komórka lokatorska</span>

              <small class="ml-auto min-w-5 text-right text-[9px] text-muted">
                {{ amenityCounts.storage }}
              </small>
            </label>
          </fieldset>

          <form
            class="mt-[22px] border-0 border-t border-line pt-[22px]"
            @submit.prevent="applyPriceFilter"
          >
            <h3
              class="mb-[15px] font-copy text-[11px] font-bold tracking-[0.06em] text-brand uppercase"
            >
              Cena mieszkania
            </h3>
            <div class="grid grid-cols-2 gap-2.5">
              <label>
                <span class="mb-1.5 block text-[9px] font-semibold text-muted"
                  >Cena od</span
                >
                <div
                  class="flex h-[42px] items-center rounded-[3px] border border-transparent bg-page px-2.5 focus-within:border-gold"
                >
                  <input
                    ref="priceFromField"
                    v-model="priceFromInput"
                    class="w-full min-w-0 border-0 bg-transparent p-0 text-[11px] font-semibold text-brand outline-0"
                    :class="priceRangeError ? 'border-red-600' : 'border-line'"
                    :aria-invalid="Boolean(priceRangeError)"
                    aria-describedby="price-range-error"
                    type="number"
                    min="0"
                    step="50000"
                    placeholder="np. 500 000"
                  />
                  <span class="shrink-0 text-[9px] text-muted">zł</span>
                </div>
              </label>
              <label>
                <span class="mb-1.5 block text-[9px] font-semibold text-muted"
                  >Cena do</span
                >
                <div
                  class="flex h-[42px] items-center rounded-[3px] border border-transparent bg-page px-2.5 focus-within:border-gold"
                >
                  <input
                    v-model="priceToInput"
                    class="w-full min-w-0 border-0 bg-transparent p-0 text-[11px] font-semibold text-brand outline-0"
                    :class="priceRangeError ? 'border-red-600' : 'border-line'"
                    :aria-invalid="Boolean(priceRangeError)"
                    aria-describedby="price-range-error"
                    type="number"
                    min="0"
                    step="50000"
                    placeholder="np. 900 000"
                  />
                  <span class="shrink-0 text-[9px] text-muted">zł</span>
                </div>
              </label>
            </div>
            <p
              v-if="priceRangeError"
              id="price-range-error"
              class="mt-3 text-xs font-semibold text-red-700"
              role="alert"
            >
              {{ priceRangeError }}
            </p>
            <button
              class="mt-3 min-h-[42px] w-full rounded-[3px] border-0 bg-brand px-4 text-[11px] font-bold text-white transition-colors hover:bg-brand-light"
              type="submit"
            >
              Zastosuj cenę
            </button>
          </form>
        </aside>

        <div
          ref="resultsContainer"
          class="min-w-0 scroll-mt-[120px]"
        >
          <p
            class="sr-only"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            Liczba mieszkań spełniających kryteria:
            {{ sortedApartments.length }}.
          </p>

          <form
            class="mb-5 rounded-[3px] border border-line bg-panel p-4"
            @submit.prevent="handleSaveSearch"
          >
            <label class="block">
              <span class="mb-2 block text-xs font-bold text-brand">
                Zapisz aktualne wyszukiwanie
              </span>

              <span class="mb-3 block text-xs leading-relaxed text-muted">
                Zapisz zastosowane filtry, sortowanie i widok, aby wrócić do
                nich później. Cenę zatwierdź przyciskiem „Zastosuj cenę”.
              </span>

              <input
                ref="searchNameInput"
                v-model="searchName"
                class="min-h-11 w-full rounded-[3px] border bg-page px-3 text-sm text-brand placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                :class="searchNameError ? 'border-red-600' : 'border-line'"
                type="text"
                maxlength="60"
                placeholder="Np. Kraków — 3 pokoje"
                :aria-invalid="Boolean(searchNameError)"
                :aria-describedby="
                  searchNameError ? 'saved-search-error' : undefined
                "
                @input="searchNameError = ''"
              />
            </label>

            <p
              v-if="searchNameError"
              id="saved-search-error"
              class="mt-2 text-xs font-semibold text-red-700"
              role="alert"
            >
              {{ searchNameError }}
            </p>

            <button
              class="mt-3 inline-flex min-h-11 items-center justify-center rounded-[3px] border-0 bg-brand px-5 text-xs font-bold text-white transition-colors hover:bg-brand-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              type="submit"
            >
              Zapisz wyszukiwanie
            </button>
          </form>

          <section
            v-if="savedSearches.length > 0"
            class="mb-5 rounded-[3px] border border-line bg-panel p-4"
            aria-labelledby="saved-searches-heading"
          >
            <div class="mb-3 flex items-center justify-between gap-3">
              <h2
                id="saved-searches-heading"
                class="mb-0 font-sans text-sm font-bold text-brand"
              >
                Zapisane wyszukiwania
              </h2>

              <span class="shrink-0 text-xs text-muted">
                {{ savedSearches.length }}/10
              </span>
            </div>

            <ul class="m-0 grid list-none gap-2 p-0">
              <li
                v-for="search in savedSearches"
                :key="search.id"
                class="flex min-w-0 items-center gap-2"
              >
                <RouterLink
                  v-slot="{ href, navigate }"
                  :to="{
                    name: 'apartments',
                    query: search.query
                  }"
                  custom
                >
                  <a
                    :ref="(element) => setSavedSearchLink(search.id, element)"
                    :href="href"
                    class="flex min-h-11 min-w-0 flex-1 items-center rounded-[3px] border border-line bg-page px-3 py-2 text-xs font-semibold break-words text-brand transition-colors hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    @click="navigate"
                  >
                    {{ search.name }}
                  </a>
                </RouterLink>

                <button
                  class="grid min-h-11 min-w-11 shrink-0 place-items-center rounded-[3px] border border-line bg-page text-xl text-muted transition-colors hover:border-red-600 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  type="button"
                  :aria-label="`Usuń wyszukiwanie: ${search.name}`"
                  @click="handleRemoveSearch(search)"
                >
                  <span aria-hidden="true">×</span>
                </button>
              </li>
            </ul>

            <p class="mt-3 mb-0 text-xs leading-relaxed text-muted">
              Wyszukiwania są zapisane w tej przeglądarce. Kliknij nazwę, aby
              przywrócić kryteria.
            </p>
          </section>

          <div
            v-if="activeFilters.length > 0"
            class="mb-4 flex flex-wrap items-center gap-2"
            aria-label="Aktywne filtry"
          >
            <h2
              id="active-apartment-filters-heading"
              class="m-0 basis-full text-xs font-semibold text-muted"
            >
              Aktywne filtry
              <span
                class="tabular-nums"
                aria-hidden="true"
              >
                ({{ activeFilters.length }})
              </span>
            </h2>
            <button
              v-for="filter in activeFilters"
              :key="filter.id"
              class="group inline-flex min-h-9 items-center gap-2 rounded-full border border-line bg-panel px-3.5 text-[11px] font-semibold text-brand transition-colors hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              type="button"
              :aria-label="`Usuń filtr: ${filter.label}`"
              @click="filter.remove"
            >
              {{ filter.label }}

              <span
                class="text-base leading-none text-muted transition-colors group-hover:text-brand"
                aria-hidden="true"
              >
                ×
              </span>
            </button>
          </div>
          <div
            class="mb-6 flex min-w-0 flex-col items-stretch gap-3 bg-panel p-4 xl:min-h-[62px] xl:flex-row xl:items-center xl:justify-between xl:gap-4 xl:py-2.5 xl:pr-3 xl:pl-5"
          >
            <p class="mb-0 text-xs text-muted">
              <template v-if="usesPagination && sortedApartments.length > 0">
                {{ viewMode === 'table' ? 'Wiersze' : 'Pokazano' }}

                <strong class="text-sm text-brand">
                  {{ paginationRange.start }}–{{ paginationRange.end }}
                </strong>

                z

                <strong
                  class="inline-block min-w-[2ch] text-sm text-brand tabular-nums"
                >
                  {{ animatedResultsCount }}
                </strong>

                {{ getApartmentsLabel(sortedApartments.length) }}
              </template>

              <template v-else>
                Znaleziono

                <strong
                  class="inline-block min-w-[2ch] text-sm text-brand tabular-nums"
                >
                  {{ animatedResultsCount }}
                </strong>

                {{ getApartmentsLabel(sortedApartments.length) }}
              </template>
            </p>

            <div class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
              <button
                v-if="minPrice !== null || maxPrice !== null"
                type="button"
                class="min-h-11 self-start px-3 text-xs font-semibold text-brand underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand xl:self-center"
                @click="clearPriceRange"
              >
                Usuń filtr ceny
              </button>

              <button
                type="button"
                class="min-h-11 self-start rounded-[3px] border border-brand px-3 text-xs font-semibold text-brand hover:bg-brand hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-brand xl:self-center"
                :disabled="sortedApartments.length === 0"
                :aria-describedby="
                  sortedApartments.length
                    ? 'apartment-export-count apartment-export-scope'
                    : 'apartment-export-scope'
                "
                @click="downloadApartmentCsv(sortedApartments)"
              >
                Pobierz CSV
                <span
                  v-if="sortedApartments.length"
                  aria-hidden="true"
                >
                  ({{ sortedApartments.length }})
                </span>
              </button>

              <span
                v-if="sortedApartments.length"
                id="apartment-export-count"
                class="sr-only"
              >
                Plik zawiera {{ sortedApartments.length }}
                {{ getApartmentsLabel(sortedApartments.length) }}.
              </span>

              <p
                id="apartment-export-scope"
                class="m-0 basis-full text-xs text-muted"
              >
                <template v-if="sortedApartments.length === 0">
                  Brak mieszkań do wyeksportowania. Zmień lub wyczyść filtry.
                </template>
                <template v-else>
                  CSV obejmuje wszystkie wyniki z bieżących filtrów, także z
                  kolejnych stron.
                </template>
              </p>
            </div>

            <div
              ref="viewSwitcher"
              class="flex max-w-full flex-wrap gap-1 self-start rounded-[3px] bg-page p-1"
              aria-label="Sposób wyświetlania mieszkań"
            >
              <button
                class="min-h-[34px] rounded-[1px] border-0 px-[13px] text-[10px] font-bold uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                :class="
                  viewMode === 'grid'
                    ? 'bg-brand text-white'
                    : 'bg-transparent text-muted hover:bg-white hover:text-brand'
                "
                type="button"
                :aria-pressed="viewMode === 'grid'"
                @click="viewMode = 'grid'"
              >
                Grid
              </button>

              <button
                class="min-h-[34px] rounded-[1px] border-0 px-[13px] text-[10px] font-bold uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                :class="
                  viewMode === 'list'
                    ? 'bg-brand text-white'
                    : 'bg-transparent text-muted hover:bg-white hover:text-brand'
                "
                type="button"
                :aria-pressed="viewMode === 'list'"
                @click="viewMode = 'list'"
              >
                Lista
              </button>

              <button
                class="min-h-[34px] rounded-[1px] border-0 px-[13px] text-[10px] font-bold uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                :class="
                  viewMode === 'table'
                    ? 'bg-brand text-white'
                    : 'bg-transparent text-muted hover:bg-white hover:text-brand'
                "
                type="button"
                :aria-pressed="viewMode === 'table'"
                @click="viewMode = 'table'"
              >
                Tabela
              </button>

              <button
                class="min-h-[34px] rounded-[1px] border-0 px-[13px] text-[10px] font-bold uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                :class="
                  viewMode === 'plan'
                    ? 'bg-brand text-white'
                    : 'bg-transparent text-muted hover:bg-white hover:text-brand'
                "
                type="button"
                :aria-pressed="viewMode === 'plan'"
                @click="viewMode = 'plan'"
              >
                Rzut
              </button>

              <button
                class="min-h-[34px] rounded-[1px] border-0 px-[13px] text-[10px] font-bold uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                :class="
                  viewMode === 'map'
                    ? 'bg-brand text-white'
                    : 'bg-transparent text-muted hover:bg-white hover:text-brand'
                "
                type="button"
                :aria-pressed="viewMode === 'map'"
                @click="viewMode = 'map'"
              >
                Mapa
              </button>
            </div>

            <label
              class="flex min-w-0 flex-col items-stretch gap-1.5 sm:flex-row sm:items-center sm:gap-3 xl:shrink-0"
            >
              <span class="text-[10px] font-bold text-muted uppercase"
                >Sortuj</span
              >
              <select
                v-model="animatedSort"
                class="h-[42px] w-full rounded-[3px] border border-transparent bg-page pr-8 pl-3.5 text-[11px] font-semibold text-brand outline-none focus:border-gold xs:w-auto"
              >
                <option value="default">Inwestycja i numer</option>
                <option value="price-asc">Cena: od najniższej</option>
                <option value="price-desc">Cena: od najwyższej</option>
                <option value="area-asc">Metraż: od najmniejszego</option>
                <option value="area-desc">Metraż: od największego</option>
                <option value="price-per-meter-asc">
                  Najniższa cena za m²
                </option>
              </select>
            </label>
          </div>

          <template v-if="sortedApartments.length > 0 || viewMode === 'plan'">
            <div ref="viewTransitionContainer">
              <div
                v-if="viewMode === 'grid'"
                ref="apartmentGridContainer"
              >
                <ApartmentGrid :apartments="paginatedApartments" />
              </div>
              <ApartmentList
                v-else-if="viewMode === 'list'"
                :apartments="paginatedApartments"
              />
              <div
                v-else-if="viewMode === 'table'"
                class="min-w-0"
              >
                <p class="mb-2 text-xs text-muted md:hidden">
                  Przewiń tabelę w bok, aby zobaczyć pozostałe kolumny.
                </p>

                <ApartmentTable :apartments="paginatedApartments" />
              </div>
              <div v-else-if="viewMode === 'plan'">
                <div
                  class="mb-4 flex flex-wrap items-center gap-2 bg-panel p-3 shadow-[0_8px_24px_rgba(23,63,53,0.06)]"
                  aria-label="Wybierz piętro"
                >
                  <span
                    class="mr-2 text-[10px] font-bold tracking-[0.08em] text-muted uppercase"
                  >
                    Piętro
                  </span>

                  <button
                    v-for="floorPlan in floorPlans"
                    :key="floorPlan.id"
                    class="min-h-[38px] rounded-[3px] border px-3.5 text-[10px] font-bold transition-colors"
                    :class="
                      selectedFloorNumber === floorPlan.floor
                        ? 'border-brand bg-brand text-white'
                        : 'border-line bg-page text-brand hover:border-gold hover:text-gold'
                    "
                    type="button"
                    :aria-pressed="selectedFloorNumber === floorPlan.floor"
                    @click="selectFloorPlan(floorPlan)"
                  >
                    {{
                      floorPlan.floor === 0 ? 'Parter' : `${floorPlan.floor}.`
                    }}
                  </button>
                </div>

                <FloorPlanSelector
                  :floor-plan="selectedFloorPlan"
                  :visible-apartments="sortedApartments"
                  @reset-filters="resetFilters"
                />
              </div>
              <InvestmentsMap
                v-else
                :apartments="sortedApartments"
                @show-investment="showInvestmentApartments"
              />

              <nav
                v-if="usesPagination && totalPages > 1"
                class="mt-10 flex flex-wrap items-center justify-center gap-2"
                aria-label="Paginacja mieszkań"
              >
                <button
                  class="grid min-h-10 min-w-10 place-items-center rounded-[3px] border border-line bg-panel px-3 text-sm font-semibold text-brand transition-colors enabled:hover:border-brand enabled:hover:bg-brand enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                  type="button"
                  :disabled="currentPage === 1 || isPageAnimating"
                  aria-label="Poprzednia strona"
                  @click="changePage(currentPage - 1)"
                >
                  ←
                </button>

                <button
                  v-for="page in totalPages"
                  :key="page"
                  class="grid min-h-10 min-w-10 place-items-center rounded-[3px] border px-3 text-sm font-semibold transition-colors"
                  :class="
                    page === currentPage
                      ? 'border-brand bg-brand text-white'
                      : 'border-line bg-panel text-brand hover:border-brand'
                  "
                  type="button"
                  :disabled="isPageAnimating"
                  :aria-current="page === currentPage ? 'page' : undefined"
                  :aria-label="`Strona ${page}`"
                  @click="changePage(page)"
                >
                  {{ page }}
                </button>

                <button
                  class="grid min-h-10 min-w-10 place-items-center rounded-[3px] border border-line bg-panel px-3 text-sm font-semibold text-brand transition-colors enabled:hover:border-brand enabled:hover:bg-brand enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                  type="button"
                  :disabled="currentPage === totalPages || isPageAnimating"
                  aria-label="Następna strona"
                  @click="changePage(currentPage + 1)"
                >
                  →
                </button>
              </nav>
            </div>
          </template>

          <div
            v-else
            class="flex min-h-[480px] flex-col items-center justify-center bg-panel p-[60px] text-center max-xs:min-h-0 max-xs:px-5 max-xs:py-8"
          >
            <span
              class="mb-[25px] grid h-[100px] w-[100px] place-items-center rounded-full bg-page font-display text-[54px] text-gold"
              >0</span
            >
            <h2 class="mb-3 text-[clamp(28px,4vw,40px)]">
              {{
                activeFilters.length > 0
                  ? 'Brak mieszkań spełniających kryteria'
                  : 'Obecnie brak dostępnych mieszkań'
              }}
            </h2>

            <p class="mb-7 max-w-[490px] text-sm text-muted">
              {{
                activeFilters.length > 0
                  ? 'Spróbuj usunąć jeden z filtrów lub wyczyść wszystkie kryteria.'
                  : 'Wkrótce mogą pojawić się tutaj nowe oferty.'
              }}
            </p>
            <button
              v-if="activeFilters.length > 0"
              class="group inline-flex min-h-12 items-center gap-3.5 rounded-[3px] border-0 bg-brand px-5 text-[11px] font-bold text-white hover:bg-brand-light"
              type="button"
              @click="resetFilters"
            >
              Wyczyść wszystkie filtry
              <span
                class="text-[17px] transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
                >→</span
              >
            </button>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>
.filter-checkbox {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  margin-bottom: 12px;
  gap: 10px;
  color: var(--color-text-muted);
  font-size: 12px;
  cursor: pointer;
}

.filter-checkbox:last-child {
  margin-bottom: 0;
}

.filter-checkbox input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.filter-checkbox__mark {
  position: relative;
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  border: 1px solid #c7cbc8;
  border-radius: 3px;
}

.filter-checkbox input:checked + .filter-checkbox__mark {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
}

.filter-checkbox input:checked + .filter-checkbox__mark::after {
  position: absolute;
  top: 2px;
  left: 5px;
  width: 5px;
  height: 9px;
  content: '';
  border-right: 2px solid #ffffff;
  border-bottom: 2px solid #ffffff;
  transform: rotate(45deg);
}

.filter-checkbox input:focus-visible + .filter-checkbox__mark {
  outline: 3px solid var(--color-primary);
  outline-offset: 3px;
}

.filter-checkbox:focus-within {
  color: var(--color-primary);
}
</style>
