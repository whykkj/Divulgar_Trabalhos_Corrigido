<script setup>
import { computed } from 'vue'
import { srcsetRetrato } from '../utils/retratos'

const props = defineProps({ profissional: { type: Object, required: true } })
const srcset = computed(() => srcsetRetrato(props.profissional.imagem))
</script>

<template>
  <article class="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div class="flex items-center gap-3">
      <picture v-if="profissional.imagem" class="size-16 shrink-0">
        <source v-if="srcset" type="image/webp" :srcset="srcset" sizes="64px" />
        <img
          :src="profissional.imagem"
          alt=""
          loading="lazy"
          decoding="async"
          width="64"
          height="64"
          class="size-16 rounded-xl bg-slate-100 object-cover"
        />
      </picture>
      <div class="min-w-0">
        <p class="text-xs font-bold text-[#A63612]">{{ profissional.categoria }}</p>
        <h2 class="mt-1 text-lg font-extrabold text-slate-900">{{ profissional.nome }}</h2>
        <p class="text-sm text-slate-700">{{ profissional.profissao }}</p>
      </div>
    </div>
    <p v-if="profissional.descricao" class="mt-3 text-sm leading-relaxed text-slate-700">
      {{ profissional.descricao }}
    </p>
    <p v-if="profissional.bairro || profissional.cidade" class="mt-2 text-sm text-slate-700">
      <span v-if="profissional.referencia_mapa">Referência de demonstração · </span>
      {{ [profissional.bairro, profissional.cidade].filter(Boolean).join(', ') }}
    </p>
    <p v-if="profissional.distancia != null" class="mt-2 text-sm text-slate-700">
      {{ Number(profissional.distancia).toLocaleString('pt-BR') }} km
      {{ profissional.referencia_mapa ? 'aprox. até a referência' : 'de distância' }}
    </p>
    <RouterLink
      :to="{ name: 'profissional', params: { id: profissional.id } }"
      :aria-label="`Ver perfil de ${profissional.nome}`"
      class="mt-5 inline-block rounded-xl border border-[#A63612] px-4 py-2 text-sm font-bold text-[#A63612] hover:bg-[#A63612] hover:text-white"
    >
      Ver perfil
    </RouterLink>
  </article>
</template>
