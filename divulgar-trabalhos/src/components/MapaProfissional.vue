<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'

const props = defineProps({
  endereco: { type: String, required: true },
  referencia: { type: String, default: '' },
})

const chave = import.meta.env.VITE_GOOGLE_MAPS_EMBED_KEY
const iframe = ref(null)
const ativado = ref(typeof IntersectionObserver === 'undefined')
let observador

onMounted(() => {
  if (ativado.value) return
  observador = new IntersectionObserver(
    ([entrada]) => {
      if (entrada.isIntersecting) {
        ativado.value = true
        observador.disconnect()
      }
    },
    { rootMargin: '160px' },
  )
  observador.observe(iframe.value)
})
onUnmounted(() => observador?.disconnect())

const busca = computed(() => [props.referencia, props.endereco].filter(Boolean).join(', '))
const mapa = computed(() => {
  if (chave) {
    return (
      'https://www.google.com/maps/embed/v1/place?' +
      new URLSearchParams({ key: chave, q: busca.value, language: 'pt-BR', region: 'BR' })
    )
  }
  return (
    'https://www.google.com/maps?' +
    new URLSearchParams({ q: busca.value, output: 'embed', hl: 'pt-BR' })
  )
})
const link = computed(
  () =>
    'https://www.google.com/maps/search/?' + new URLSearchParams({ api: '1', query: busca.value }),
)
</script>

<template>
  <section aria-labelledby="titulo-mapa" class="mt-7">
    <h2 id="titulo-mapa" class="text-lg font-extrabold text-slate-800">
      {{ referencia ? 'Localização de demonstração' : 'Endereço' }}
    </h2>
    <p v-if="referencia" class="mt-2 font-semibold text-slate-800">{{ referencia }}</p>
    <p class="mt-1 text-sm text-slate-700">{{ endereco }}</p>
    <p v-if="referencia" class="mt-2 text-sm text-slate-700">
      Endereço comercial usado apenas para demonstrar o mapa. Perfil e retrato ilustrativos.
    </p>
    <iframe
      ref="iframe"
      :src="ativado ? mapa : undefined"
      :title="`Google Maps — ${referencia || endereco}`"
      :tabindex="ativado ? undefined : -1"
      loading="lazy"
      referrerpolicy="strict-origin-when-cross-origin"
      allowfullscreen
      class="mt-4 block h-64 w-full rounded-xl border border-slate-300 bg-slate-100 sm:h-80"
    ></iframe>
    <a
      :href="link"
      target="_blank"
      rel="noopener noreferrer"
      class="mt-3 inline-block rounded-sm text-sm font-bold text-[#A63612] underline"
    >
      Abrir no Google Maps (nova aba)
    </a>
  </section>
</template>
