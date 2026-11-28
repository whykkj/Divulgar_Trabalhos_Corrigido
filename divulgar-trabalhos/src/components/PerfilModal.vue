<script setup>
import DialogoAcessivel from './DialogoAcessivel.vue'

defineProps({ profissional: { type: Object, required: true } })
defineEmits(['fechar'])
</script>
<template>
  <DialogoAcessivel titulo-id="nome-profissional" @fechar="$emit('fechar')">
    <img
      :src="profissional.imagem"
      :alt="profissional.nome"
      class="w-24 h-24 object-cover rounded-2xl mb-4"
    />
    <h2 id="nome-profissional" class="text-lg font-extrabold text-slate-800">
      {{ profissional.nome }}
    </h2>
    <p class="text-sm text-slate-600 mt-1">{{ profissional.profissao }}</p>
    <p class="text-sm mt-4">
      ⭐ {{ profissional.avaliacao }} ({{ profissional.avaliacoes }} avaliações)
    </p>
    <p class="text-sm mt-2">📍 {{ profissional.bairro }}</p>
    <p class="text-sm mt-2">{{ profissional.disponibilidade }}</p>
    <p class="text-sm mt-2">{{ profissional.especialidades?.join(' • ') }}</p>
    <p class="text-xs text-slate-600 mt-4">
      Perfil demonstrativo. Não realiza contratação ou agendamento.
    </p>
    <button
      autofocus
      type="button"
      class="w-full mt-5 rounded-xl bg-[#A63612] p-3 font-bold text-white"
      @click="$emit('fechar')"
    >
      Fechar perfil
    </button>
  </DialogoAcessivel>
</template>
