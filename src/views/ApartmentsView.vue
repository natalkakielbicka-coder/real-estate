<script setup lang="ts">
import { onMounted } from 'vue'
import ApartmentCatalogue from '../components/ApartmentCatalogue.vue'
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

    <section
      v-else
      class="container py-16"
    >
      <p
        v-if="status === 'error'"
        role="alert"
        class="text-red-700"
      >
        {{ errorMessage }}
      </p>

      <p
        v-else
        role="status"
        class="text-muted"
      >
        Pobieranie mieszkań…
      </p>
    </section>
  </main>
</template>
