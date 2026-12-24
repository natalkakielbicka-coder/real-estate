<script setup lang="ts">
import type { Apartment } from '../types/apartment'

import {
  apartmentStatusClasses,
  apartmentStatusLabels
} from '../constants/apartmentStatuses'

import {
  getFloorLabel,
  formatPrice,
  formatPricePerMeter
} from '../utils/apartmentFormatters'

import FavoriteButton from './FavoriteButton.vue'
import { useFavoritesStore } from '../stores/favorites'
import { useComparisonStore } from '../stores/comparison'

const { isFavorite, toggleFavorite } = useFavoritesStore()
const { isInComparison, toggleComparison } = useComparisonStore()

const getApartmentActionName = ({
  number,
  building
}: Pick<Apartment, 'number' | 'building'>): string =>
  building ? `${number} (budynek ${building})` : number

defineProps<{
  apartments: readonly Apartment[]
}>()
</script>

<template>
  <div
    class="overflow-x-auto bg-panel shadow-[0_14px_45px_rgba(23,63,53,0.08)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
    tabindex="0"
    role="region"
    aria-label="Tabela mieszkań"
  >
    <table class="w-full min-w-[950px] border-collapse">
      <caption class="sr-only">
        Wyniki wyszukiwania mieszkań
      </caption>

      <thead>
        <tr>
          <th scope="col">Lokal</th>
          <th scope="col">Inwestycja</th>
          <th scope="col">Pokoje</th>
          <th scope="col">Metraż</th>
          <th scope="col">Piętro</th>
          <th
            scope="col"
            class="apartment-table__price"
          >
            Cena za m²
          </th>
          <th
            scope="col"
            class="apartment-table__price"
          >
            Cena
          </th>
          <th scope="col">Status</th>
          <th scope="col">
            <span class="sr-only">Ulubione</span>
          </th>
          <th scope="col">
            <span class="sr-only">Porównanie</span>
          </th>
          <th scope="col">
            <span class="sr-only">Szczegóły</span>
          </th>
        </tr>
      </thead>

      <tbody>
        <tr
          v-for="apartment in apartments"
          :key="apartment.id"
        >
          <th scope="row">
            <strong class="block font-display text-xl font-normal text-brand">
              {{ apartment.number }}
            </strong>

            <small>Budynek {{ apartment.building }}</small>
          </th>

          <td>
            <strong>{{ apartment.investment }}</strong>
            <small>{{ apartment.city }}</small>
          </td>

          <td>{{ apartment.rooms }}</td>
          <td>{{ apartment.area }} m²</td>
          <td>{{ getFloorLabel(apartment.floor) }}</td>
          <td class="apartment-table__price">
            {{ formatPricePerMeter(apartment.price, apartment.area) }}&nbsp;zł
          </td>

          <td class="apartment-table__price">
            <strong class="block text-xs text-brand">
              {{ formatPrice(apartment.price) }}&nbsp;zł
            </strong>
          </td>

          <td>
            <span
              class="inline-flex px-[9px] py-1.5 text-[8px] font-bold tracking-[0.05em] text-white uppercase"
              :class="apartmentStatusClasses[apartment.status]"
            >
              {{ apartmentStatusLabels[apartment.status] }}
            </span>
          </td>

          <td>
            <FavoriteButton
              :is-favorite="isFavorite(apartment.id)"
              :apartment-number="getApartmentActionName(apartment)"
              @toggle="toggleFavorite(apartment.id)"
            />
          </td>

          <td class="px-3 py-4 text-center">
            <button
              class="rounded-[2px] text-lg leading-none transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              :class="
                isInComparison(apartment.id)
                  ? 'text-gold'
                  : 'text-muted hover:text-brand'
              "
              type="button"
              :aria-pressed="isInComparison(apartment.id)"
              :aria-label="
                isInComparison(apartment.id)
                  ? `Usuń mieszkanie ${getApartmentActionName(apartment)} z porównania`
                  : `Dodaj mieszkanie ${getApartmentActionName(apartment)} do porównania`
              "
              :title="
                isInComparison(apartment.id)
                  ? 'Usuń z porównania'
                  : 'Dodaj do porównania'
              "
              @click="toggleComparison(apartment.id)"
            >
              ⇄
            </button>
          </td>

          <td>
            <RouterLink
              class="grid size-9 place-items-center bg-brand text-white transition-colors hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              :to="`/mieszkania/${apartment.slug}`"
              :aria-label="`Zobacz mieszkanie ${getApartmentActionName(apartment)}`"
            >
              →
            </RouterLink>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
thead th {
  padding: 17px 14px;
  color: var(--color-text-muted);
  background-color: var(--color-background);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-align: left;
  text-transform: uppercase;
  white-space: nowrap;
}

td,
tbody th[scope='row'] {
  padding: 18px 14px;
  color: var(--color-text-muted);
  border-bottom: 1px solid var(--color-border);
  font-size: 11px;
  white-space: nowrap;
}

tbody tr {
  transition: background-color 0.2s ease;
}

tbody tr:hover,
tbody tr:focus-within {
  background-color: rgba(23, 63, 53, 0.035);
}

tbody tr:focus-within > th[scope='row'] {
  background-color: color-mix(in srgb, var(--color-background) 96%, #173f35);
}

tbody tr:last-child > * {
  border-bottom: 0;
}

tbody strong,
tbody small {
  display: block;
}

tbody small {
  margin-top: 4px;
  color: var(--color-text-muted);
  font-size: 9px;
}

thead th:first-child,
tbody th[scope='row'] {
  position: sticky;
  inset-inline-start: 0;
  z-index: 1;
  box-shadow: inset -1px 0 0 var(--color-border);
}

tbody th[scope='row'] {
  background-color: var(--color-background);
  font-weight: normal;
  text-align: start;
}

.apartment-table__price {
  text-align: end;
  font-variant-numeric: tabular-nums;
}
</style>
