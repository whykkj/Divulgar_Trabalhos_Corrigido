<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

defineProps({ tituloId: { type: String, required: true } })
const emit = defineEmits(['fechar'])
const dialogo = ref(null)
let focoAnterior

onMounted(() => {
  focoAnterior = document.activeElement
  dialogo.value.showModal()
})

onBeforeUnmount(() => {
  dialogo.value?.close()
  if (focoAnterior?.isConnected) focoAnterior.focus({ preventScroll: true })
})
</script>

<template>
  <dialog
    ref="dialogo"
    :aria-labelledby="tituloId"
    class="dialogo-acessivel rounded-2xl bg-white p-5 text-slate-800 shadow-xl"
    @cancel.prevent="emit('fechar')"
    @click.self="emit('fechar')"
  >
    <div><slot /></div>
  </dialog>
</template>
