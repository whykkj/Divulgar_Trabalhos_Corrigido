<script setup>
import CartaoProfissional from '../components/CartaoProfissional.vue'
import DialogoAcessivel from '../components/DialogoAcessivel.vue'
import { informar, notificar } from '../utils/interface'
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const busca = ref('')
const mostrarMenuMobile = ref(false)
const mostrarConta = ref(false)
const mostrarConfiguracoes = ref(false)
const mostrarTodasCategorias = ref(false)
const mostrarTodosProfissionais = ref(false)
const buscaInput = ref(null)
const buscaPrincipalInput = ref(null)
const termoPesquisado = ref('')
const mostrarResultadosBusca = ref(false)
let requisicaoAtual = 0
let controleRequisicao
const LIMITE_DESTAQUES = 2
const TAMANHO_PAGINA = 12
const localizacaoAtiva = ref(null)
const avisoLocalizacao = ref('')
const painelMobile = ref(false)

const usuarioLogado = ref(false)
const usuarioEmpreendedor = ref(false)

function atualizarUsuarioLogado() {
  try {
    const usuario = JSON.parse(window.localStorage.getItem('usuario') || 'null')
    usuarioLogado.value =
      Boolean(usuario?.id) && window.localStorage.getItem('usuarioLogado') === 'true'
    usuarioEmpreendedor.value = usuarioLogado.value && usuario.tipo === 'empreendedor'
  } catch {
    usuarioLogado.value = false
    usuarioEmpreendedor.value = false
  }
}

function obterLocalizacao() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Seu navegador não suporta localização.'))
      return
    }

    navigator.geolocation.getCurrentPosition(
      (posicao) => {
        resolve({
          latitude: posicao.coords.latitude,
          longitude: posicao.coords.longitude,
        })
      },
      (erro) => {
        reject(erro)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      },
    )
  })
}

async function carregarProfissionais(
  termoBusca = '',
  perto = Boolean(localizacaoAtiva.value),
  anexar = false,
) {
  const requisicao = ++requisicaoAtual
  controleRequisicao?.abort()
  const controle = new AbortController()
  controleRequisicao = controle
  carregandoProfissionais.value = !anexar
  carregandoMais.value = anexar
  erroProfissionais.value = ''
  erroMais.value = ''
  if (!anexar) avisoLocalizacao.value = ''

  try {
    if (perto && !localizacaoAtiva.value) {
      try {
        const localizacao = await obterLocalizacao()
        if (requisicao !== requisicaoAtual) return
        localizacaoAtiva.value = localizacao
      } catch {
        if (requisicao !== requisicaoAtual) return
        avisoLocalizacao.value =
          'Não foi possível usar sua localização. Confira a permissão do navegador. A lista exibe todos os profissionais.'
      }
    } else if (!perto) {
      localizacaoAtiva.value = null
    }

    const limite =
      mostrarResultadosBusca.value || mostrarTodosProfissionais.value
        ? TAMANHO_PAGINA
        : LIMITE_DESTAQUES
    const params = new URLSearchParams({ limite: String(limite) })
    const offset = anexar ? proximoOffset.value : 0
    if (offset) params.set('offset', String(offset))
    if (termoBusca.trim()) params.set('busca', termoBusca.trim())
    const localizacao = localizacaoAtiva.value
    if (localizacao) {
      params.set('latitude', String(localizacao.latitude))
      params.set('longitude', String(localizacao.longitude))
      params.set('raio', '10')
    }

    const caminho = localizacao ? '/api/profissionais/proximos' : '/api/profissionais'
    const resposta = await fetch(caminho + '?' + params.toString(), { signal: controle.signal })
    if (!resposta.ok) throw new Error('HTTP ' + resposta.status)
    const dados = await resposta.json()

    if (requisicao !== requisicaoAtual) return
    const pagina = localizacao ? dados.profissionais : dados
    if (anexar) {
      const idsAtuais = new Set(profissionais.value.map((perfil) => perfil.id))
      profissionais.value = [...profissionais.value, ...pagina.filter((p) => !idsAtuais.has(p.id))]
    } else {
      profissionais.value = pagina
    }
    totalProfissionais.value = Number(
      resposta.headers.get('X-Total-Count') ?? dados.quantidade ?? profissionais.value.length,
    )
    proximoOffset.value = pagina.length ? offset + pagina.length : totalProfissionais.value
  } catch {
    if (requisicao !== requisicaoAtual) return
    if (anexar) {
      erroMais.value = 'Não foi possível carregar mais profissionais. Tente novamente.'
      return
    }
    profissionais.value = []
    totalProfissionais.value = 0
    proximoOffset.value = 0
    erroProfissionais.value =
      'Não foi possível carregar os profissionais. Verifique sua conexão e tente novamente.'
  } finally {
    if (requisicao === requisicaoAtual) {
      carregandoProfissionais.value = false
      carregandoMais.value = false
    }
  }
}

function aoPressionarTecla(evento) {
  if (evento.key === 'Escape' && !document.querySelector('dialog[open]')) {
    fecharMenus()
  }
}

onMounted(() => {
  atualizarUsuarioLogado()

  carregarProfissionais()

  document.addEventListener('click', fecharMenus)
  document.addEventListener('keydown', aoPressionarTecla)
  window.addEventListener('storage', atualizarUsuarioLogado)
  window.addEventListener('focus', atualizarUsuarioLogado)
})

onUnmounted(() => {
  requisicaoAtual++
  controleRequisicao?.abort()
  document.removeEventListener('click', fecharMenus)
  document.removeEventListener('keydown', aoPressionarTecla)
  window.removeEventListener('storage', atualizarUsuarioLogado)
  window.removeEventListener('focus', atualizarUsuarioLogado)
})

const categorias = [
  {
    nome: 'Construção',
    icone: '🔨',
    fundo: 'bg-yellow-50',
    destaque: 'hover:border-yellow-300',
  },
  {
    nome: 'Beleza',
    icone: '✂️',
    fundo: 'bg-pink-50',
    destaque: 'hover:border-pink-300',
  },
  {
    nome: 'Serv. Gerais',
    icone: '🔧',
    fundo: 'bg-sky-50',
    destaque: 'hover:border-sky-300',
  },
  {
    nome: 'Tecnologia',
    icone: '💻',
    fundo: 'bg-purple-50',
    destaque: 'hover:border-purple-300',
  },
  {
    nome: 'Fotografia',
    icone: '📷',
    fundo: 'bg-orange-50',
    destaque: 'hover:border-orange-300',
  },
  {
    nome: 'Eventos',
    icone: '🎉',
    fundo: 'bg-rose-50',
    destaque: 'hover:border-rose-300',
  },
]

const profissionais = shallowRef([])
const totalProfissionais = ref(0)
const proximoOffset = ref(0)
const carregandoMais = ref(false)
const erroMais = ref('')
const listaExpandida = computed(
  () => mostrarResultadosBusca.value || mostrarTodosProfissionais.value,
)
const profissionaisVisiveis = computed(() =>
  listaExpandida.value ? profissionais.value : profissionais.value.slice(0, LIMITE_DESTAQUES),
)

const carregandoProfissionais = ref(true)
const erroProfissionais = ref('')
async function buscar() {
  const termo = busca.value.trim()

  if (!termo) {
    limparBusca()
    return
  }

  termoPesquisado.value = termo
  fecharMenus()

  mostrarResultadosBusca.value = true
  mostrarTodosProfissionais.value = true
  carregarProfissionais(termo)

  nextTick(() => {
    const elemento = document.getElementById('resultados-profissionais')

    if (elemento) {
      elemento.focus({ preventScroll: true })
      elemento.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }
  })
}

async function focarBusca() {
  mostrarMenuMobile.value = false
  mostrarConta.value = false
  mostrarConfiguracoes.value = false

  await nextTick()

  const campo = buscaInput.value?.getClientRects().length
    ? buscaInput.value
    : buscaPrincipalInput.value

  if (campo) {
    campo.scrollIntoView({ behavior: 'smooth', block: 'center' })
    campo.focus({ preventScroll: true })
  }
}

async function limparBusca() {
  busca.value = ''
  termoPesquisado.value = ''
  mostrarResultadosBusca.value = false
  mostrarTodosProfissionais.value = false

  await carregarProfissionais()

  focarBusca()
}

function abrirCategoria(nome) {
  const rotas = {
    Construção: '/construcao',
    Beleza: '/beleza',
    'Serv. Gerais': '/servicos-gerais',
    Tecnologia: '/tecnologia',
    Fotografia: '/fotografia',
    Eventos: '/eventos',
  }

  const rota = rotas[nome]

  if (rota) {
    fecharMenus()
    router.push(rota)
  }
}

function alternarConta() {
  atualizarUsuarioLogado()
  painelMobile.value = !window.matchMedia('(min-width: 1024px)').matches
  mostrarConta.value = !mostrarConta.value
  mostrarConfiguracoes.value = false
}

function alternarConfiguracoes() {
  atualizarUsuarioLogado()
  painelMobile.value = !window.matchMedia('(min-width: 1024px)').matches
  mostrarConfiguracoes.value = !mostrarConfiguracoes.value
  mostrarConta.value = false
}

function fecharPainel() {
  mostrarConta.value = false
  mostrarConfiguracoes.value = false
}

function fecharMenus() {
  fecharPainel()
  mostrarMenuMobile.value = false
}

function alternarMenuMobile() {
  mostrarMenuMobile.value = !mostrarMenuMobile.value
  fecharPainel()
}

function abrirAvisoConfiguracao(mensagem) {
  fecharMenus()
  informar(mensagem)
}

/* SAIR DA CONTA */
function sairDaConta() {
  if (!window.confirm('Sair da conta neste dispositivo?')) return
  try {
    window.localStorage.removeItem('usuarioLogado')
    window.localStorage.removeItem('usuario')
  } catch {
    informar(
      'Não foi possível sair da conta. Verifique as permissões de armazenamento e tente novamente.',
    )
    return
  }
  atualizarUsuarioLogado()
  fecharMenus()
  notificar('Você saiu da sua conta.')
}

function irParaInicio() {
  fecharMenus()
  router.push('/')
}

function irParaCadastroEmpreendedor() {
  fecharMenus()
  router.push(
    usuarioEmpreendedor.value ? '/cadastro/empreendedor/perfil' : '/cadastro/empreendedor',
  )
}

function irParaCadastro() {
  fecharMenus()
  router.push('/cadastro')
}

function irParaLogin() {
  fecharMenus()
  router.push('/login')
}

function alternarCategorias() {
  mostrarTodasCategorias.value = !mostrarTodasCategorias.value
}

function alternarProfissionais() {
  mostrarTodosProfissionais.value = !mostrarTodosProfissionais.value
  if (mostrarTodosProfissionais.value && profissionais.value.length <= LIMITE_DESTAQUES) {
    carregarMais()
  }
}

function carregarMais() {
  if (!carregandoMais.value && proximoOffset.value < totalProfissionais.value) {
    carregarProfissionais(termoPesquisado.value, Boolean(localizacaoAtiva.value), true)
  }
}
</script>

<template>
  <div class="min-h-screen bg-slate-100 text-slate-800">
    <!-- CABEÇALHO -->
    <header
      class="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm"
    >
      <div
        class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4"
      >
        <!-- LOGO -->
        <button type="button" @click="irParaInicio" class="group flex items-center gap-3 shrink-0">
          <div
            class="w-11 h-11 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center text-xl transition-all duration-300 group-hover:scale-105"
          ></div>

          <div class="hidden sm:block text-left">
            <h1
              class="text-sm font-extrabold text-slate-800 leading-tight group-hover:text-[#A63612] transition-colors"
            >
              Divulgar Trabalhos
            </h1>

            <p class="text-[10px] text-slate-600 mt-0.5">Serviços da sua região</p>
          </div>
        </button>

        <!-- BUSCA DESKTOP -->
        <div class="hidden md:flex flex-1 max-w-xl">
          <div
            class="w-full flex items-center bg-slate-50 border border-slate-200 rounded-2xl px-3 transition-all duration-200 focus-within:bg-white focus-within:border-[#A63612] focus-within:ring-4 focus-within:ring-[#A63612]/10"
          >
            <span class="text-slate-600 text-sm mr-2"> 🔍 </span>

            <label for="buscaInput" class="sr-only"
              >Buscar por profissional, serviço ou bairro</label
            >
            <input
              id="buscaInput"
              ref="buscaInput"
              v-model="busca"
              type="text"
              placeholder="O que você está procurando?"
              class="flex-1 bg-transparent outline-none border-0 text-xs text-slate-800 placeholder-slate-600 py-3"
              @keyup.enter="buscar"
            />

            <button
              v-if="busca"
              type="button"
              @click="limparBusca"
              class="text-slate-600 hover:text-[#A63612] mr-2 transition-colors"
              aria-label="Limpar busca"
            >
              ✕
            </button>

            <button
              type="button"
              @click="buscar"
              class="bg-[#A63612] text-white text-[11px] font-bold px-4 py-2 rounded-xl transition-all duration-200 hover:bg-[#C34418] hover:-translate-y-0.5 active:scale-95 shadow-sm"
            >
              Buscar
            </button>
          </div>
        </div>

        <!-- MENU DESKTOP -->
        <nav aria-label="Navegação principal" class="hidden lg:flex items-center gap-1">
          <button
            type="button"
            @click="irParaInicio"
            class="px-3.5 py-2.5 rounded-xl text-xs font-bold text-[#A63612] bg-orange-50 transition-all hover:bg-orange-100"
          >
            Início
          </button>

          <button
            type="button"
            @click="focarBusca"
            class="px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 transition-all hover:bg-slate-50 hover:text-[#A63612]"
          >
            Buscar serviços
          </button>

          <button
            type="button"
            @click="irParaCadastroEmpreendedor"
            class="px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 transition-all hover:bg-slate-50 hover:text-[#A63612]"
          >
            Divulgar serviço
          </button>

          <!-- CONTA -->
          <div class="relative">
            <button
              type="button"
              :aria-expanded="mostrarConta"
              @click.stop="alternarConta"
              class="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 transition-all hover:bg-slate-50 hover:text-[#A63612]"
            >
              <span>👤</span>
              Minha conta

              <span class="text-[10px]">
                {{ mostrarConta ? '▲' : '▼' }}
              </span>
            </button>

            <div
              v-if="mostrarConta"
              class="absolute right-0 top-full mt-2 w-52 bg-white border border-slate-200 rounded-2xl shadow-xl p-2"
              @click.stop
            >
              <button
                v-if="usuarioEmpreendedor"
                type="button"
                @click="irParaCadastroEmpreendedor"
                class="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-orange-50"
              >
                📝 Completar perfil profissional
              </button>
              <!-- ENTRAR -->
              <button
                v-if="!usuarioLogado"
                type="button"
                @click="irParaLogin"
                class="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-orange-50 hover:text-[#A63612] transition-colors"
              >
                👤 Entrar na conta
              </button>

              <button
                type="button"
                @click="irParaCadastro"
                class="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-orange-50 hover:text-[#A63612] transition-colors"
              >
                📝 Criar conta
              </button>

              <button
                type="button"
                @click="irParaCadastroEmpreendedor"
                class="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-orange-50 hover:text-[#A63612] transition-colors"
              >
                📋 Divulgar meu serviço
              </button>

              <div class="h-px bg-slate-100 my-1"></div>

              <button
                type="button"
                @click="fecharMenus"
                class="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                ✕ Fechar menu
              </button>
            </div>
          </div>

          <!-- CONFIGURAÇÕES -->
          <div class="relative">
            <button
              type="button"
              :aria-expanded="mostrarConfiguracoes"
              @click.stop="alternarConfiguracoes"
              class="p-2.5 rounded-xl text-slate-600 transition-all hover:bg-orange-50 hover:text-[#A63612] hover:rotate-45"
              aria-label="Configurações"
            >
              ⚙️
            </button>

            <div
              v-if="mostrarConfiguracoes"
              class="absolute right-0 top-full mt-2 w-52 bg-white border border-slate-200 rounded-2xl shadow-xl p-2"
              @click.stop
            >
              <div class="px-3 py-2">
                <p class="text-[10px] font-bold uppercase text-slate-600">Configurações</p>
              </div>

              <button
                type="button"
                @click="abrirAvisoConfiguracao('Não há notificações nesta demonstração.')"
                class="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-orange-50 hover:text-[#A63612] transition-colors"
              >
                🔔 Notificações
              </button>

              <button
                type="button"
                @click="abrirAvisoConfiguracao('Esta versão utiliza o tema claro.')"
                class="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-orange-50 hover:text-[#A63612] transition-colors"
              >
                🌙 Aparência
              </button>

              <button
                type="button"
                @click="
                  abrirAvisoConfiguracao(
                    'Este protótipo usa armazenamento local no navegador para o estado de demonstração e o rascunho do perfil.',
                  )
                "
                class="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-orange-50 hover:text-[#A63612] transition-colors"
              >
                🔒 Privacidade
              </button>

              <!-- SAIR NA ENGRENAGEM -->
              <div v-if="usuarioLogado" class="h-px bg-slate-100 my-1"></div>

              <button
                v-if="usuarioLogado"
                type="button"
                @click="sairDaConta"
                class="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-red-700 hover:bg-red-50 transition-colors"
              >
                🚪 Sair da conta
              </button>
            </div>
          </div>
        </nav>

        <!-- AÇÕES MOBILE -->
        <div class="flex items-center gap-1 lg:hidden">
          <button
            type="button"
            @click="focarBusca"
            class="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 hover:bg-orange-50 hover:text-[#A63612] transition-all active:scale-90"
            aria-label="Pesquisar"
          >
            🔍
          </button>

          <button
            type="button"
            :aria-expanded="mostrarMenuMobile"
            @click.stop="alternarMenuMobile"
            class="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 hover:bg-orange-50 hover:text-[#A63612] transition-all active:scale-90"
            :aria-label="mostrarMenuMobile ? 'Fechar menu' : 'Abrir menu'"
          >
            {{ mostrarMenuMobile ? '✕' : '☰' }}
          </button>
        </div>
      </div>

      <!-- MENU MOBILE -->
      <div
        v-if="mostrarMenuMobile"
        class="lg:hidden border-t border-slate-100 bg-white px-4 py-4 shadow-lg"
      >
        <div class="max-w-7xl mx-auto space-y-2">
          <button
            type="button"
            @click="irParaInicio"
            class="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-orange-50 text-[#A63612] text-xs font-bold"
          >
            🏠 Início
          </button>

          <button
            type="button"
            @click="focarBusca"
            class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 text-xs font-semibold hover:bg-slate-50 transition-colors"
          >
            🔍 Buscar serviços
          </button>

          <button
            type="button"
            @click="irParaCadastroEmpreendedor"
            class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 text-xs font-semibold hover:bg-slate-50 transition-colors"
          >
            🔧 Divulgar meu serviço
          </button>

          <button
            type="button"
            :aria-expanded="mostrarConta"
            @click.stop="alternarConta"
            class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 text-xs font-semibold hover:bg-slate-50 transition-colors"
          >
            👤 Minha conta
          </button>

          <button
            type="button"
            :aria-expanded="mostrarConfiguracoes"
            @click.stop="alternarConfiguracoes"
            class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 text-xs font-semibold hover:bg-slate-50 transition-colors"
          >
            ⚙️ Configurações
          </button>
        </div>
      </div>
    </header>

    <!-- CONTEÚDO PRINCIPAL -->
    <main id="conteudo-principal" tabindex="-1" class="pb-24 lg:pb-10">
      <!-- HERO -->
      <section class="relative overflow-hidden bg-[#A63612] text-white">
        <div class="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-white/10"></div>

        <div
          class="absolute right-20 bottom-[-120px] w-80 h-80 rounded-full bg-orange-300/10"
        ></div>

        <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div class="grid lg:grid-cols-[1.1fr_0.9fr] gap-10 items-center">
            <div class="max-w-2xl">
              <div
                class="inline-flex items-center gap-2 bg-[#702307] border border-white/10 px-3 py-1.5 rounded-full text-[11px] font-semibold mb-5 backdrop-blur-sm"
              >
                <span class="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>

                Belém, PA
              </div>

              <h1
                class="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.08] tracking-tight mb-5"
              >
                Encontre profissionais.
                <span class="text-white"> Valorize trabalhos locais. </span>
              </h1>

              <p class="text-sm sm:text-base leading-relaxed text-white max-w-xl mb-7">
                Conectamos você a profissionais da sua região para encontrar serviços de forma
                simples, rápida e segura.
              </p>

              <div class="flex flex-col sm:flex-row gap-2.5 max-w-2xl">
                <div
                  class="flex-1 flex items-center bg-white rounded-2xl px-4 shadow-lg transition-all duration-200 focus-within:ring-4 focus-within:ring-white/20"
                >
                  <span class="text-slate-600 mr-2"> 🔍 </span>

                  <label for="buscaPrincipalInput" class="sr-only"
                    >Buscar por profissional, serviço ou bairro</label
                  >
                  <input
                    id="buscaPrincipalInput"
                    ref="buscaPrincipalInput"
                    v-model="busca"
                    type="text"
                    placeholder="O que você precisa?"
                    class="flex-1 min-w-0 py-3.5 bg-transparent outline-none border-0 text-xs sm:text-sm text-slate-800 placeholder-slate-600"
                    @keyup.enter="buscar"
                  />
                </div>

                <button
                  type="button"
                  @click="buscar"
                  class="bg-[#F6A000] text-slate-900 font-extrabold text-xs sm:text-sm px-6 py-3.5 rounded-2xl shadow-lg transition-all duration-200 hover:bg-amber-400 hover:-translate-y-1 hover:shadow-xl active:scale-[0.97]"
                >
                  Encontrar serviço
                </button>
              </div>

              <div class="flex flex-wrap gap-x-5 gap-y-2 mt-5 text-[11px] text-white">
                <span class="flex items-center gap-1.5"> ✓ Profissionais locais </span>

                <span class="flex items-center gap-1.5"> ✓ Busca por categoria </span>
              </div>
            </div>

            <div class="hidden lg:flex justify-end">
              <div
                class="w-full max-w-sm bg-[#702307] border border-white/15 rounded-3xl p-6 backdrop-blur-md shadow-2xl"
              >
                <div class="flex items-center justify-between mb-6">
                  <div>
                    <p class="text-[10px] uppercase font-bold text-white">Na sua região</p>

                    <p class="text-xl font-extrabold mt-1">Serviços perto de você</p>
                  </div>

                  <div
                    class="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center text-2xl"
                  >
                    📍
                  </div>
                </div>

                <div class="space-y-3">
                  <button
                    type="button"
                    @click="abrirCategoria('Construção')"
                    class="w-full text-left bg-white/10 rounded-2xl p-4 flex items-center gap-3 hover:bg-white/20 transition-all"
                  >
                    <div class="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                      🔨
                    </div>

                    <div class="flex-1">
                      <p class="text-xs font-bold">Construção</p>
                    </div>

                    <span aria-hidden="true" class="text-xs font-bold">→</span>
                  </button>

                  <button
                    type="button"
                    @click="abrirCategoria('Tecnologia')"
                    class="w-full text-left bg-white/10 rounded-2xl p-4 flex items-center gap-3 hover:bg-white/20 transition-all"
                  >
                    <div class="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                      💻
                    </div>

                    <div class="flex-1">
                      <p class="text-xs font-bold">Tecnologia</p>
                    </div>

                    <span aria-hidden="true" class="text-xs font-bold">→</span>
                  </button>

                  <button
                    type="button"
                    @click="abrirCategoria('Beleza')"
                    class="w-full text-left bg-white/10 rounded-2xl p-4 flex items-center gap-3 hover:bg-white/20 transition-all"
                  >
                    <div class="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                      ✂️
                    </div>

                    <div class="flex-1">
                      <p class="text-xs font-bold">Beleza</p>
                    </div>

                    <span aria-hidden="true" class="text-xs font-bold">→</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- CATEGORIAS -->
      <section id="categorias" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-9">
        <div class="flex items-end justify-between mb-5">
          <div>
            <span class="text-[10px] font-bold uppercase tracking-wider text-[#A63612]">
              Explore
            </span>

            <h2 class="text-xl sm:text-2xl font-extrabold text-slate-800 mt-1">Categorias</h2>

            <p class="text-xs text-slate-600 mt-1">Encontre profissionais pelo tipo de serviço.</p>
          </div>

          <button
            type="button"
            @click="alternarCategorias"
            class="text-xs font-bold text-[#A63612] hover:text-[#B83F17] transition-colors"
          >
            {{ mostrarTodasCategorias ? 'Mostrar menos' : 'Ver todas' }}
          </button>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <button
            v-for="(categoria, index) in categorias"
            v-show="mostrarTodasCategorias || index < 4"
            :key="categoria.nome"
            type="button"
            :class="categoria.destaque"
            class="group bg-white border border-slate-200 rounded-2xl p-4 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl active:scale-[0.97] text-left"
            @click="abrirCategoria(categoria.nome)"
          >
            <div
              :class="categoria.fundo"
              class="w-12 h-12 rounded-2xl flex items-center justify-center text-xl mb-4 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3"
            >
              {{ categoria.icone }}
            </div>

            <h3
              class="text-xs font-extrabold text-slate-800 group-hover:text-[#A63612] transition-colors"
            >
              {{ categoria.nome }}
            </h3>

            <div class="flex items-center gap-1 mt-2">
              <span class="text-[10px] text-slate-600"> Explorar </span>

              <span
                class="text-xs text-slate-600 group-hover:text-[#A63612] group-hover:translate-x-1 transition-all"
              >
                →
              </span>
            </div>
          </button>
        </div>
      </section>

      <!-- PROFISSIONAIS -->
      <section
        id="resultados-profissionais"
        tabindex="-1"
        class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8 scroll-mt-24"
      >
        <div class="flex items-end justify-between mb-5">
          <div>
            <span class="text-[10px] font-bold uppercase tracking-wider text-[#A63612]">
              Recomendados
            </span>

            <h2 class="text-xl sm:text-2xl font-extrabold text-slate-800 mt-1">
              {{ mostrarResultadosBusca ? 'Resultados da busca' : 'Profissionais em destaque' }}
            </h2>

            <p class="text-xs text-slate-600 mt-1">
              {{
                mostrarResultadosBusca
                  ? `Resultados para "${termoPesquisado}".`
                  : 'Veja alguns profissionais disponíveis na plataforma.'
              }}
            </p>
          </div>

          <button
            v-if="!mostrarResultadosBusca && totalProfissionais > LIMITE_DESTAQUES"
            type="button"
            @click="alternarProfissionais"
            class="text-xs font-bold text-[#A63612] hover:text-[#B83F17] transition-colors"
          >
            {{ mostrarTodosProfissionais ? 'Mostrar menos' : 'Ver todos' }}
          </button>

          <button
            v-else-if="mostrarResultadosBusca"
            type="button"
            @click="limparBusca"
            class="text-xs font-bold text-[#A63612] hover:text-[#B83F17] transition-colors"
          >
            Limpar busca
          </button>
        </div>

        <div class="mb-4">
          <button
            v-if="!carregandoProfissionais && !erroProfissionais"
            type="button"
            class="rounded-xl border border-[#A63612] px-3 py-2 text-sm font-bold text-[#A63612]"
            @click="carregarProfissionais(termoPesquisado, !localizacaoAtiva)"
          >
            {{ localizacaoAtiva ? 'Mostrar todas as regiões' : 'Buscar a até 10 km de mim' }}
          </button>
          <p v-if="localizacaoAtiva" class="mt-2 text-sm text-slate-700">
            Mostrando profissionais a até 10 km.
          </p>
          <p v-if="avisoLocalizacao" role="status" class="mt-2 text-sm text-slate-700">
            {{ avisoLocalizacao }}
          </p>
        </div>

        <p
          v-if="mostrarResultadosBusca && !carregandoProfissionais && !erroProfissionais"
          role="status"
          class="mb-4 text-sm text-slate-700"
        >
          {{ totalProfissionais }} resultado(s) para “{{ termoPesquisado }}”.
        </p>

        <p
          v-if="carregandoProfissionais"
          role="status"
          class="rounded-2xl bg-white p-5 text-center"
        >
          Carregando profissionais…
        </p>
        <div v-else-if="erroProfissionais" class="rounded-2xl bg-white p-5 text-center">
          <p role="alert">{{ erroProfissionais }}</p>
          <button
            type="button"
            class="mt-4 rounded-xl bg-[#A63612] px-4 py-2 font-bold text-white"
            @click="carregarProfissionais(termoPesquisado)"
          >
            Tentar novamente
          </button>
          <RouterLink to="/#categorias" class="mt-4 block font-bold text-[#A63612] underline"
            >Explorar categorias</RouterLink
          >
        </div>
        <!-- CARDS -->
        <div
          v-else-if="profissionais.length"
          class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          <CartaoProfissional
            v-for="item in profissionaisVisiveis"
            :key="item.id"
            :profissional="item"
          />

          <!-- CARD EXTRA -->
          <div
            v-if="mostrarTodosProfissionais && !mostrarResultadosBusca"
            class="hidden lg:flex rounded-3xl bg-orange-50 border border-orange-100 p-6 flex-col justify-center items-center text-center"
          >
            <div
              class="w-16 h-16 rounded-2xl bg-white flex items-center justify-center text-2xl shadow-sm mb-4"
            >
              🔎
            </div>

            <h3 class="text-base font-extrabold text-slate-800">Encontre mais profissionais</h3>

            <p class="text-xs text-slate-600 leading-relaxed mt-2 max-w-xs">
              Explore outras categorias e encontre o profissional ideal para o seu trabalho.
            </p>

            <button
              type="button"
              @click="focarBusca"
              class="mt-5 bg-[#A63612] text-white text-xs font-bold px-5 py-3 rounded-xl hover:bg-[#C34418] hover:-translate-y-0.5 transition-all active:scale-95"
            >
              Pesquisar agora
            </button>
          </div>
        </div>

        <!-- SEM RESULTADOS -->
        <div v-else class="bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-sm">
          <div
            class="w-16 h-16 mx-auto rounded-2xl bg-orange-50 flex items-center justify-center text-2xl"
          >
            🔍
          </div>

          <h3 class="text-base font-extrabold text-slate-800 mt-4">
            Nenhum profissional encontrado
          </h3>

          <p class="text-xs text-slate-600 mt-2 max-w-sm mx-auto">
            Nenhum profissional na região corresponde à busca atual. Tente pesquisar por outro
            serviço ou categoria.
          </p>

          <button
            type="button"
            @click="limparBusca"
            class="mt-5 bg-[#A63612] text-white text-xs font-bold px-5 py-3 rounded-xl hover:bg-[#C34418] transition-all active:scale-95"
          >
            Nova busca
          </button>
        </div>
        <div
          v-if="listaExpandida && !carregandoProfissionais && proximoOffset < totalProfissionais"
          class="mt-5 text-center"
        >
          <p v-if="erroMais" role="alert" class="mb-2 text-sm text-slate-700">{{ erroMais }}</p>
          <button
            type="button"
            :disabled="carregandoMais"
            class="rounded-xl border border-[#A63612] px-4 py-2 text-sm font-bold text-[#A63612]"
            @click="carregarMais"
          >
            {{ carregandoMais ? 'Carregando mais profissionais…' : 'Carregar mais profissionais' }}
          </button>
        </div>
      </section>

      <!-- CTA -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
        <div class="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-8 sm:px-10 sm:py-10">
          <div class="absolute -right-20 -top-20 w-64 h-64 rounded-full bg-[#A63612]/20"></div>

          <div class="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div class="max-w-xl">
              <span class="text-[10px] font-bold uppercase tracking-wider text-orange-300">
                Para profissionais
              </span>

              <h2 class="text-xl sm:text-2xl font-extrabold text-white mt-2">
                Quer divulgar seu trabalho?
              </h2>

              <p class="text-xs sm:text-sm text-slate-200 mt-2 leading-relaxed">
                Crie seu perfil profissional e permita que clientes encontrem seus serviços.
              </p>
            </div>

            <button
              type="button"
              @click="irParaCadastroEmpreendedor"
              class="shrink-0 bg-[#A63612] text-white text-xs font-extrabold px-6 py-3.5 rounded-xl transition-all duration-200 hover:bg-[#C34418] hover:-translate-y-1 hover:shadow-xl active:scale-[0.97]"
            >
              Divulgar meu serviço →
            </button>
          </div>
        </div>
      </section>
    </main>

    <!-- MENU INFERIOR MOBILE -->
    <nav
      aria-label="Navegação principal"
      class="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-8px_30px_rgba(15,23,42,0.08)]"
    >
      <div class="max-w-lg mx-auto px-5 py-2.5 flex items-center justify-around">
        <button
          type="button"
          @click="irParaInicio"
          class="group flex flex-col items-center gap-1 px-5 py-1.5 rounded-xl text-[#A63612]"
        >
          <span class="text-lg transition-transform group-active:scale-75"> ⌂ </span>

          <span class="text-[10px] font-bold"> Início </span>
        </button>

        <button
          type="button"
          @click="focarBusca"
          class="group flex flex-col items-center gap-1 px-5 py-1.5 rounded-xl text-slate-600 hover:text-[#A63612] transition-colors"
        >
          <span class="text-lg transition-transform group-active:scale-75"> 🔍 </span>

          <span class="text-[10px] font-semibold"> Buscar </span>
        </button>

        <button
          type="button"
          @click="irParaCadastroEmpreendedor"
          class="group flex flex-col items-center gap-1 px-5 py-1.5 rounded-xl text-slate-600 hover:text-[#A63612] transition-colors"
        >
          <span class="text-lg transition-transform group-active:scale-75"> 🔧 </span>

          <span class="text-[10px] font-semibold"> Divulgar </span>
        </button>

        <button
          type="button"
          :aria-expanded="mostrarConta"
          @click.stop="alternarConta"
          class="group flex flex-col items-center gap-1 px-5 py-1.5 rounded-xl text-slate-600 hover:text-[#A63612] transition-colors"
        >
          <span class="text-lg transition-transform group-active:scale-75"> 👤 </span>

          <span class="text-[10px] font-semibold"> Conta </span>
        </button>
      </div>
    </nav>

    <!-- PAINÉIS DE CONTA E CONFIGURAÇÕES NO CELULAR -->
    <DialogoAcessivel
      v-if="painelMobile && (mostrarConta || mostrarConfiguracoes)"
      titulo-id="titulo-painel-mobile"
      @click.stop
      @fechar="fecharPainel"
    >
      <h2 id="titulo-painel-mobile" class="px-3 pb-2 font-bold">
        {{ mostrarConta ? 'Minha conta' : 'Configurações' }}
      </h2>
      <template v-if="mostrarConta">
        <button
          v-if="usuarioEmpreendedor"
          type="button"
          @click="irParaCadastroEmpreendedor"
          class="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-orange-50"
        >
          📝 Completar perfil profissional
        </button>
        <!-- ENTRAR -->
        <button
          v-if="!usuarioLogado"
          type="button"
          @click="irParaLogin"
          class="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-orange-50 hover:text-[#A63612] transition-colors"
        >
          👤 Entrar na conta
        </button>

        <button
          type="button"
          @click="irParaCadastro"
          class="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-orange-50 hover:text-[#A63612] transition-colors"
        >
          📝 Criar conta
        </button>

        <button
          type="button"
          @click="irParaCadastroEmpreendedor"
          class="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-orange-50 hover:text-[#A63612] transition-colors"
        >
          📋 Divulgar meu serviço
        </button>

        <div class="h-px bg-slate-100 my-1"></div>

        <button
          type="button"
          @click="fecharPainel"
          class="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
        >
          ✕ Fechar menu
        </button>
      </template>
      <template v-else>
        <button
          type="button"
          @click="abrirAvisoConfiguracao('Não há notificações nesta demonstração.')"
          class="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-orange-50 hover:text-[#A63612] transition-colors"
        >
          🔔 Notificações
        </button>

        <button
          type="button"
          @click="abrirAvisoConfiguracao('Esta versão utiliza o tema claro.')"
          class="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-orange-50 hover:text-[#A63612] transition-colors"
        >
          🌙 Aparência
        </button>

        <button
          type="button"
          @click="
            abrirAvisoConfiguracao(
              'Este protótipo usa armazenamento local no navegador para o estado de demonstração e o rascunho do perfil.',
            )
          "
          class="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-orange-50 hover:text-[#A63612] transition-colors"
        >
          🔒 Privacidade
        </button>

        <!-- SAIR NA ENGRENAGEM -->
        <div v-if="usuarioLogado" class="h-px bg-slate-100 my-1"></div>

        <button
          v-if="usuarioLogado"
          type="button"
          @click="sairDaConta"
          class="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-red-700 hover:bg-red-50 transition-colors"
        >
          🚪 Sair da conta
        </button>

        <button
          type="button"
          @click="fecharPainel"
          class="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          ✕ Fechar menu
        </button>
      </template>
    </DialogoAcessivel>
  </div>
</template>

<style scoped>
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-6px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
