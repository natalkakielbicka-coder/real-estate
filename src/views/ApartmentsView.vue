<script setup lang="ts">
import { onMounted } from 'vue'

import ApartmentCatalogue from '../components/ApartmentCatalogue.vue'
import ApartmentCatalogueLoading from '../components/ApartmentCatalogueLoading.vue'
import { useApartments } from '../composables/useApartments'

const { apartments, status, errorMessage, loadApartments } = useApartments()

onMounted(loadApartments)
</script>

<template>
  <main class="pt-[88px]">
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
      <p
        role="alert"
        class="text-red-700"
      >
        {{ errorMessage }}
      </p>
    </section>
  </main>
</template>
