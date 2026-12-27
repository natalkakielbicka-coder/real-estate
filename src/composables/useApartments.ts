import { computed, onScopeDispose, ref, shallowRef, shallowReadonly } from 'vue'

import { fetchApartments } from '../api/apartments'
import { apartments as localApartments } from '../data/apartments'

import type { Apartment } from '../types/apartment'
import type { ApartmentRequestStatus } from '../types/apartmentApi'

const useRemoteApi =
  import.meta.env.DEV || Boolean(import.meta.env.VITE_APARTMENTS_API_URL)

export const useApartments = () => {
  const apartments = shallowRef<Apartment[]>(
    useRemoteApi ? [] : localApartments
  )

  const status = ref<ApartmentRequestStatus>(useRemoteApi ? 'idle' : 'success')

  const errorMessage = ref<string | null>(null)

  let activeController: AbortController | null = null

  const isLoading = computed(() => status.value === 'loading')

  const loadApartments = async (): Promise<void> => {
    if (!useRemoteApi) {
      return
    }

    activeController?.abort()

    const controller = new AbortController()

    activeController = controller

    status.value = 'loading'
    errorMessage.value = null

    try {
      const result = await fetchApartments(controller.signal)

      if (activeController !== controller) {
        return
      }

      apartments.value = result
      status.value = 'success'
    } catch (error: unknown) {
      if (controller.signal.aborted || activeController !== controller) {
        return
      }

      status.value = 'error'

      errorMessage.value =
        error instanceof Error
          ? error.message
          : 'Nie udało się pobrać mieszkań.'
    } finally {
      if (activeController === controller) {
        activeController = null
      }
    }
  }

  onScopeDispose(() => {
    activeController?.abort()
    activeController = null
  })

  return {
    apartments: shallowReadonly(apartments),
    status: shallowReadonly(status),
    errorMessage: shallowReadonly(errorMessage),
    isLoading,
    loadApartments
  }
}
