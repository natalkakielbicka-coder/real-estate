<script setup lang="ts">
import { onMounted, ref } from 'vue'

import ApartmentCatalogue from '../components/ApartmentCatalogue.vue'
import ApartmentCatalogueLoading from '../components/ApartmentCatalogueLoading.vue'
import { useApartments } from '../composables/useApartments'

const mainContent = ref<HTMLElement | null>(null)

const { apartments, status, errorMessage, loadApartments } = useApartments()

const retry = async (): Promise<void> => {
  mainContent.value?.focus()

  await loadApartments()
}

onMounted(loadApartments)
</script>

<template>
  <main
    ref="mainContent"
    class="pt-[88px]"
    tabindex="-1"
  >
    <ApartmentCatalogue
      v-if="status === 'success'"
      :apartments="apartments"
    />

    <ApartmentCatalogueLoading
      v-else-if="status === 'idle' || status === 'loading'"
    />

    <section
      v-else
      class="container py-16"
    >
      <div
        class="mx-auto flex min-h-[420px] max-w-[720px] flex-col items-center justify-center rounded-sm bg-panel p-8 text-center"
      >
        <span
          class="mb-6 grid h-20 w-20 place-items-center rounded-full bg-page text-4xl text-gold"
          aria-hidden="true"
        >
          !
        </span>

        <div role="alert">
          <h1 class="mb-4 text-[clamp(28px,4vw,40px)]">
            Nie udało się pobrać mieszkań
          </h1>

          <p class="mb-3 text-sm text-muted">
            Sprawdź połączenie lub spróbuj ponownie.
          </p>

          <p
            v-if="errorMessage"
            class="mb-6 text-xs text-muted"
          >
            {{ errorMessage }}
          </p>
        </div>

        <button
          type="button"
          class="inline-flex min-h-12 items-center justify-center rounded-sm bg-brand px-6 text-xs font-bold text-white transition-colors hover:bg-brand-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          @click="retry"
        >
          Spróbuj ponownie
        </button>
      </div>
    </section>
  </main>
</template>
