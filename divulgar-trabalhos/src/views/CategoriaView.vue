<script setup>
import { computed, onMounted, ref, shallowRef, watch } from 'vue'
import CartaoProfissional from '../components/CartaoProfissional.vue'
import { normalizarTexto } from '../utils/interface'

const props = defineProps({ categoria: { type: String, required: true } })
const profissionais = shallowRef([])
const carregando = ref(true)
const erro = ref('')
const busca = ref('')
const profissao = ref('')
const campoBusca = ref(null)
const termoBusca = ref('')
const TAMANHO_PAGINA = 12
const limiteExibicao = ref(TAMANHO_PAGINA)

watch(busca, (texto, _, aoInvalidar) => {
  const termo = normalizarTexto(texto)
  if (!termo) {
    termoBusca.value = ''
    return
  }
  const timer = setTimeout(() => {
    termoBusca.value = termo
  }, 150)
  aoInvalidar(() => clearTimeout(timer))
})

watch([termoBusca, profissao], () => {
  limiteExibicao.value = TAMANHO_PAGINA
})

const profissoes = computed(() =>
  [...new Set(profissionais.value.map((item) => item.profissao))].sort((a, b) =>
    a.localeCompare(b, 'pt-BR'),
  ),
)

const indice = computed(() =>
  profissionais.value.map((perfil) => ({
    perfil,
    texto: normalizarTexto([perfil.nome, perfil.profissao, perfil.bairro, perfil.cidade].join(' ')),
  })),
)

const resultados = computed(() =>
  indice.value
    .filter(
      ({ perfil, texto }) =>
        (!profissao.value || perfil.profissao === profissao.value) &&
        texto.includes(termoBusca.value),
    )
    .map(({ perfil }) => perfil),
)

const resultadosVisiveis = computed(() => resultados.value.slice(0, limiteExibicao.value))

async function carregar() {
  carregando.value = true
  erro.value = ''
  try {
    const resposta = await fetch(
      `/api/profissionais?${new URLSearchParams({ categoria: props.categoria })}`,
    )
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`)
    profissionais.value = await resposta.json()
  } catch {
    erro.value =
      'Não foi possível carregar esta categoria. Verifique sua conexão e tente novamente.'
  } finally {
    carregando.value = false
  }
}

function limpar() {
  busca.value = ''
  profissao.value = ''
  campoBusca.value?.focus()
}

onMounted(carregar)
</script>

<template>
  <div class="min-h-screen bg-slate-100 text-slate-900">
    <nav aria-label="Localização da página" class="border-b border-slate-200 bg-white">
      <div class="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 py-4 text-sm">
        <RouterLink to="/#categorias" class="font-bold text-[#A63612] underline"
          >Categorias</RouterLink
        >
        <span aria-hidden="true">/</span>
        <span aria-current="page">{{ categoria }}</span>
      </div>
    </nav>

    <main id="conteudo-principal" tabindex="-1" class="mx-auto max-w-5xl px-4 py-8">
      <h1 class="text-3xl font-extrabold">{{ categoria }}</h1>
      <p v-if="carregando" role="status" class="mt-6">Carregando profissionais…</p>
      <div v-else-if="erro" class="mt-6 rounded-2xl bg-white p-5">
        <p role="alert">{{ erro }}</p>
        <button
          type="button"
          class="mt-4 rounded-xl bg-[#A63612] px-4 py-2 font-bold text-white"
          @click="carregar"
        >
          Tentar novamente
        </button>
      </div>
      <div v-else-if="!profissionais.length" class="mt-6 rounded-2xl bg-white p-5">
        <p role="status">Ainda não há profissionais cadastrados nesta categoria.</p>
        <RouterLink to="/#categorias" class="mt-3 inline-block font-bold text-[#A63612] underline"
          >Explorar outras categorias</RouterLink
        >
      </div>
      <template v-else>
        <div class="mt-6 grid gap-4 rounded-2xl bg-white p-4 sm:grid-cols-2">
          <div class="min-w-0">
            <label for="busca-categoria" class="mb-1 block text-sm font-bold"
              >Buscar profissional</label
            >
            <input
              id="busca-categoria"
              ref="campoBusca"
              v-model="busca"
              type="search"
              class="w-full rounded-lg border border-slate-500 px-3 py-2"
            />
          </div>
          <div class="min-w-0">
            <label for="filtro-profissao" class="mb-1 block text-sm font-bold">Profissão</label>
            <select
              id="filtro-profissao"
              v-model="profissao"
              class="w-full rounded-lg border border-slate-500 px-3 py-2"
            >
              <option value="">Todas as profissões</option>
              <option v-for="item in profissoes" :key="item">{{ item }}</option>
            </select>
          </div>
        </div>
        <p role="status" class="mt-5 text-sm text-slate-700">
          {{
            resultados.length === 1
              ? '1 profissional encontrado'
              : `${resultados.length} profissionais encontrados`
          }}
        </p>
        <div v-if="resultados.length" class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <CartaoProfissional
            v-for="item in resultadosVisiveis"
            :key="item.id"
            :profissional="item"
          />
        </div>
        <div v-else class="mt-4 rounded-2xl bg-white p-5">
          <p>Experimente outro termo ou limpe os filtros para ver todos os profissionais.</p>
          <button type="button" class="mt-3 font-bold text-[#A63612] underline" @click="limpar">
            Limpar filtros
          </button>
        </div>
        <button
          v-if="resultadosVisiveis.length < resultados.length"
          type="button"
          class="mt-4 rounded-xl border border-[#A63612] px-4 py-2 text-sm font-bold text-[#A63612]"
          @click="limiteExibicao += TAMANHO_PAGINA"
        >
          Carregar mais profissionais
        </button>
      </template>
    </main>
  </div>
</template>
