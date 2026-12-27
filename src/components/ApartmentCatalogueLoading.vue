<template>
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

      <p
        role="status"
        class="mb-0 text-[17px] text-white/68"
      >
        Pobieranie mieszkań…
      </p>
    </div>
  </section>

  <section
    class="py-[clamp(60px,8vw,110px)]"
    aria-hidden="true"
  >
    <div
      class="container grid grid-cols-1 items-start gap-6 md:grid-cols-[270px_minmax(0,1fr)]"
    >
      <div class="hidden rounded-sm bg-panel p-7 md:block">
        <div
          v-for="index in 8"
          :key="index"
          class="mb-5 h-5 rounded bg-page motion-safe:animate-pulse"
        />
      </div>

      <div class="min-w-0">
        <div class="mb-6 h-[62px] rounded bg-panel motion-safe:animate-pulse" />

        <div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <div
            v-for="index in 6"
            :key="index"
            class="overflow-hidden rounded-sm bg-panel motion-safe:animate-pulse"
          >
            <div class="h-[200px] bg-page" />

            <div class="space-y-4 p-5">
              <div class="h-5 w-2/3 rounded bg-page" />
              <div class="h-4 w-1/2 rounded bg-page" />
              <div class="h-4 w-full rounded bg-page" />
              <div class="h-11 w-full rounded bg-page" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
