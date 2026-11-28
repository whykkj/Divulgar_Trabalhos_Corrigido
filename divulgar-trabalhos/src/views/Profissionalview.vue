<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import MapaProfissional from '../components/MapaProfissional.vue'
import { srcsetRetrato } from '../utils/retratos'

defineOptions({ name: 'ProfissionalView' })

const route = useRoute()
const router = useRouter()

const profissional = ref(null)
const foto = computed(() => profissional.value?.imagem || profissional.value?.foto)
const srcset = computed(() => srcsetRetrato(foto.value))
const carregando = ref(true)
const erro = ref('')
const turnos = { manha: 'Manhã', tarde: 'Tarde', noite: 'Noite', flexivel: 'Horário flexível' }
const endereco = computed(() => {
  const perfil = profissional.value
  if (!perfil?.logradouro) return ''
  const cidade = [perfil.cidade, perfil.uf].filter(Boolean).join(' – ')
  return [perfil.logradouro, perfil.numero, perfil.bairro, cidade, perfil.cep]
    .filter(Boolean)
    .join(', ')
})

async function carregarProfissional() {
  carregando.value = true
  erro.value = ''

  try {
    const id = route.params.id

    const resposta = await fetch(`/api/profissionais/${id}`)

    if (resposta.status === 404) {
      erro.value = 'Este profissional não está disponível. Volte à listagem e escolha outro perfil.'
      return
    }

    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`)
    }

    profissional.value = await resposta.json()
  } catch (error) {
    console.error('Erro ao carregar profissional:', error)
    erro.value = 'Verifique sua conexão e tente carregar o perfil novamente.'
  } finally {
    carregando.value = false
  }
}

function voltar() {
  if (router.options.history.state.back) router.back()
  else router.push('/')
}

function solicitarTrabalho() {
  router.push({
    name: 'agendamento',
    params: {
      id: profissional.value.id,
    },
  })
}

onMounted(() => {
  carregarProfissional()
})
</script>

<template>
  <div class="min-h-screen bg-slate-100 text-slate-800">
    <!-- CABEÇALHO -->
    <header
      class="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm"
    >
      <div class="max-w-5xl mx-auto px-4 sm:px-6 h-[72px] flex items-center">
        <button
          type="button"
          @click="voltar"
          class="flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-[#A63612] transition-colors"
        >
          ← Voltar
        </button>
      </div>
    </header>

    <!-- CARREGANDO -->
    <main
      id="conteudo-principal"
      tabindex="-1"
      v-if="carregando"
      class="max-w-5xl mx-auto px-4 py-10"
    >
      <div class="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 text-center">
        <p role="status" class="text-sm font-semibold text-slate-600">Carregando perfil...</p>
      </div>
    </main>

    <!-- ERRO -->
    <main
      id="conteudo-principal"
      tabindex="-1"
      v-else-if="erro"
      class="max-w-5xl mx-auto px-4 py-10"
    >
      <div class="bg-white rounded-3xl shadow-sm border border-red-200 p-8 text-center">
        <div class="text-4xl mb-4">⚠️</div>

        <h1 class="text-xl font-extrabold text-slate-800">Não foi possível carregar o perfil</h1>

        <p role="alert" class="text-sm text-slate-600 mt-2">
          {{ erro }}
        </p>

        <button
          type="button"
          @click="voltar"
          class="mt-6 px-5 py-3 rounded-xl bg-[#A63612] text-white text-sm font-bold hover:opacity-90 transition"
        >
          Voltar
        </button>
        <button
          type="button"
          class="mx-2 mt-4 font-bold text-[#A63612]"
          @click="carregarProfissional"
        >
          Tentar novamente
        </button>
      </div>
    </main>

    <!-- PERFIL -->
    <main
      id="conteudo-principal"
      tabindex="-1"
      v-else-if="profissional"
      class="max-w-5xl mx-auto px-4 sm:px-6 py-8"
    >
      <!-- CARD PRINCIPAL -->
      <section class="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <!-- TOPO -->
        <div class="bg-[#A63612] px-6 sm:px-8 py-8 text-white">
          <div class="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <!-- FOTO -->
            <div
              class="w-32 h-32 rounded-3xl bg-white/20 overflow-hidden shrink-0 border-4 border-white/30"
            >
              <picture v-if="foto" class="block w-full h-full">
                <source v-if="srcset" type="image/webp" :srcset="srcset" sizes="128px" />
                <img
                  :src="foto"
                  :alt="
                    profissional.referencia_mapa
                      ? `Retrato ilustrativo de ${profissional.nome}`
                      : `Foto de ${profissional.nome}`
                  "
                  width="128"
                  height="128"
                  class="w-full h-full object-cover"
                />
              </picture>

              <div
                v-else
                aria-hidden="true"
                class="w-full h-full flex items-center justify-center text-5xl"
              >
                👤
              </div>
            </div>

            <!-- INFORMAÇÕES -->
            <div class="text-center sm:text-left">
              <p class="text-xs uppercase tracking-wider font-bold text-white">
                Perfil profissional
              </p>

              <h1 class="text-3xl font-extrabold mt-1">
                {{ profissional.nome }}
              </h1>

              <p class="text-white mt-2">
                {{ profissional.profissao || 'Profissão não informada' }}
              </p>

              <div
                v-if="profissional.categoria"
                class="inline-flex mt-4 bg-[#702307] px-3 py-1.5 rounded-full text-xs font-bold"
              >
                {{ profissional.categoria }}
              </div>
            </div>
          </div>
        </div>

        <!-- CONTEÚDO -->
        <div class="p-6 sm:p-8">
          <!-- DESCRIÇÃO -->
          <div v-if="profissional.descricao" class="mb-8">
            <h2 class="text-lg font-extrabold text-slate-800">Sobre o profissional</h2>

            <p class="text-sm text-slate-600 mt-2 leading-relaxed">
              {{ profissional.descricao }}
            </p>
          </div>

          <div v-if="profissional.servicos" class="mb-8">
            <h2 class="text-lg font-extrabold text-slate-800">Serviços oferecidos</h2>
            <p class="mt-2 whitespace-pre-line text-sm text-slate-700">
              {{ profissional.servicos }}
            </p>
          </div>

          <!-- INFORMAÇÕES -->
          <div
            v-if="
              turnos[profissional.disponibilidade] ||
              profissional.telefone ||
              profissional.avaliacao ||
              (!endereco && (profissional.bairro || profissional.cidade || profissional.uf))
            "
          >
            <h2 class="text-lg font-extrabold text-slate-800 mb-4">Informações</h2>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div v-if="turnos[profissional.disponibilidade]" class="rounded-2xl bg-slate-50 p-4">
                <p class="text-xs font-bold uppercase text-slate-600">Disponibilidade</p>
                <p class="mt-1 text-sm font-semibold text-slate-700">
                  {{ turnos[profissional.disponibilidade] }}
                </p>
              </div>

              <div v-if="profissional.bairro && !endereco" class="rounded-2xl bg-slate-50 p-4">
                <p class="text-xs font-bold text-slate-600 uppercase">Localização</p>

                <p class="text-sm font-semibold text-slate-700 mt-1">
                  📍 {{ profissional.bairro }}
                </p>
              </div>

              <div
                v-if="(profissional.cidade || profissional.uf) && !endereco"
                class="rounded-2xl bg-slate-50 p-4"
              >
                <p class="text-xs font-bold text-slate-600 uppercase">Cidade</p>

                <p class="text-sm font-semibold text-slate-700 mt-1">
                  {{ profissional.cidade || '' }}
                  {{ profissional.uf ? '- ' + profissional.uf : '' }}
                </p>
              </div>

              <div v-if="profissional.telefone" class="rounded-2xl bg-slate-50 p-4">
                <p class="text-xs font-bold text-slate-600 uppercase">Telefone</p>

                <p class="text-sm font-semibold text-slate-700 mt-1">
                  📞 {{ profissional.telefone }}
                </p>
              </div>

              <div v-if="profissional.avaliacao" class="rounded-2xl bg-slate-50 p-4">
                <p class="text-xs font-bold text-slate-600 uppercase">Avaliação</p>

                <p class="text-sm font-semibold text-slate-700 mt-1">
                  ⭐ {{ profissional.avaliacao }}
                  <span v-if="profissional.avaliacoes" class="text-slate-600">
                    ({{ profissional.avaliacoes }} avaliações)
                  </span>
                </p>
              </div>
            </div>
          </div>

          <MapaProfissional
            v-if="endereco"
            :endereco="endereco"
            :referencia="profissional.referencia_mapa || ''"
          />

          <button
            type="button"
            @click="solicitarTrabalho"
            class="w-full mt-8 bg-[#A63612] text-white py-4 rounded-2xl text-sm font-bold hover:opacity-90 transition"
          >
            Solicitar trabalho
          </button>
        </div>
      </section>
    </main>
  </div>
</template>
