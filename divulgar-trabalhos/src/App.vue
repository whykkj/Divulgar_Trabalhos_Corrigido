<script setup>
import { nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import DialogoAcessivel from './components/DialogoAcessivel.vue'
import { aviso, mensagemStatus } from './utils/interface'

const route = useRoute()

function focarConteudo(rolar = false) {
  const principal = document.querySelector('main')
  principal?.focus({ preventScroll: true })
  if (rolar) principal?.scrollIntoView()
}

watch(
  () => route.matched,
  async (_, anterior) => {
    if (!anterior.length) return
    await nextTick()
    focarConteudo()
  },
)
</script>

<template>
  <a href="#conteudo-principal" class="atalho-conteudo" @click.prevent="focarConteudo(true)">
    Ir para o conteúdo
  </a>
  <div role="status" class="aviso-status" :class="{ 'aviso-status-visivel': mensagemStatus }">
    {{ mensagemStatus }}
  </div>
  <RouterView :key="route.path" />
  <DialogoAcessivel v-if="aviso" titulo-id="titulo-aviso" @fechar="aviso = ''">
    <h2 id="titulo-aviso" class="text-lg font-bold text-slate-800">Divulgar Trabalhos</h2>
    <p class="mt-3 text-sm text-slate-700">{{ aviso }}</p>
    <button
      autofocus
      type="button"
      class="mt-5 w-full rounded-xl bg-[#A63612] p-3 font-bold text-white"
      @click="aviso = ''"
    >
      Entendi
    </button>
  </DialogoAcessivel>
</template>
