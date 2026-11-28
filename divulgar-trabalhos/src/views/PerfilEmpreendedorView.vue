<script setup>
import { usarErrosDeCampo } from '../utils/formulario'

import { notificar } from '../utils/interface'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const profissao = ref('')
const categoria = ref('')
const descricao = ref('')
const bairro = ref('')
const cidade = ref('Belém')
const telefone = ref('')
const servicos = ref('')
const disponibilidade = ref('')
const semCoordenadas = ref(false)

const erro = ref('')
const { errosCampos, validarCampos } = usarErrosDeCampo()
const salvando = ref(false)
try {
  const rascunho = JSON.parse(localStorage.getItem('perfilEmpreendedorRascunho') || '{}')
  for (const [chave, campo] of Object.entries({
    profissao,
    categoria,
    descricao,
    bairro,
    cidade,
    telefone,
    servicos,
    disponibilidade,
  })) {
    if (typeof rascunho?.[chave] === 'string') campo.value = rascunho[chave]
  }
} catch {
  /* Rascunho ausente ou inválido: mantém o formulário vazio. */
}

async function salvarPerfil() {
  if (salvando.value) return
  erro.value = ''

  if (
    !validarCampos({
      profissao: !profissao.value.trim() && 'Informe o nome da sua profissão.',
      categoria: !categoria.value && 'Selecione a categoria do serviço.',
      descricao: !descricao.value.trim() && 'Escreva uma descrição do serviço.',
      bairro: !bairro.value.trim() && 'Informe o bairro em que você atende.',
      cidade: !cidade.value.trim() && 'Informe a cidade em que você atende.',
      telefone:
        !/^\d{10,11}$/.test(telefone.value.replace(/\D/g, '')) &&
        'Informe um telefone com DDD e 10 ou 11 dígitos.',
    })
  )
    return

  let usuario
  try {
    usuario = JSON.parse(localStorage.getItem('usuario') || 'null')
  } catch {
    usuario = null
  }
  if (!usuario?.id || usuario.tipo !== 'empreendedor') {
    erro.value = 'Sua conta não foi encontrada. Faça o cadastro ou entre novamente.'
    return
  }

  salvando.value = true
  try {
    let coordenadas = {}
    if (!semCoordenadas.value) {
      const geoResposta = await fetch(
        `/api/geocodificacao?${new URLSearchParams({ bairro: bairro.value.trim(), cidade: cidade.value.trim(), estado: 'Pará' })}`,
      )
      const geoDados = await geoResposta.json()
      if (geoResposta.status === 404) {
        validarCampos({
          bairro: 'Confira o bairro e a cidade ou escolha publicar sem coordenadas.',
        })
        return
      }
      if (!geoResposta.ok) {
        erro.value =
          geoDados.erro || 'Tente localizar o endereço novamente ou publique sem coordenadas.'
        return
      }
      coordenadas = { latitude: geoDados.latitude, longitude: geoDados.longitude }
    }

    const resposta = await fetch('/api/profissionais', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        usuario_id: usuario.id,
        nome: usuario.nome,
        profissao: profissao.value.trim(),
        categoria: categoria.value,
        descricao: descricao.value.trim(),
        bairro: bairro.value.trim(),
        cidade: cidade.value.trim(),
        uf: 'PA',
        ...coordenadas,
        telefone: telefone.value.trim(),
        servicos: servicos.value.trim(),
        disponibilidade: disponibilidade.value,
      }),
    })
    const dados = await resposta.json()
    if (!resposta.ok) {
      erro.value = dados.erro || 'Não foi possível publicar seu perfil.'
      return
    }
    localStorage.removeItem('perfilEmpreendedorRascunho')
    notificar('Seu perfil profissional foi cadastrado com sucesso!')
    router.push('/')
  } catch (error) {
    console.error('Erro ao salvar perfil profissional:', error)
    erro.value = 'Não foi possível concluir a operação. Verifique sua conexão e tente novamente.'
  } finally {
    salvando.value = false
  }
}

function voltar() {
  router.push('/cadastro/empreendedor')
}
</script>

<template>
  <main id="conteudo-principal" tabindex="-1" class="min-h-screen bg-slate-100 flex justify-center">
    <section class="w-full max-w-105 min-h-screen bg-white flex flex-col px-5 py-8 pb-10">
      <!-- CABEÇALHO -->
      <div class="pt-2 mb-6">
        <!-- VOLTAR -->
        <button
          type="button"
          @click="voltar"
          class="group flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#A63612] transition-all duration-200 mb-5"
        >
          <span class="text-lg transition-transform duration-200 group-hover:-translate-x-1">
            ←
          </span>

          Voltar
        </button>

        <!-- TÍTULO -->
        <div class="text-center">
          <div
            class="mx-auto mb-4 w-16 h-16 rounded-full bg-orange-50 border-2 border-[#A63612] flex items-center justify-center text-3xl shadow-sm transition-all duration-300 hover:scale-105 hover:shadow-md"
          >
            👨‍🔧
          </div>

          <h1 class="text-[25px] leading-tight font-extrabold text-slate-800">
            Seu perfil profissional
          </h1>

          <p class="mt-2 text-[13px] leading-relaxed text-slate-600">
            Agora vamos apresentar seu trabalho para os clientes.
          </p>
        </div>
      </div>

      <!-- PROGRESSO -->
      <div class="mb-6">
        <div class="flex items-center justify-between mb-2">
          <span class="text-[10px] font-bold text-[#A63612]"> ETAPA 2 DE 2 </span>

          <span class="text-[10px] text-slate-600"> Perfil profissional </span>
        </div>

        <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div class="h-full w-full bg-[#A63612] rounded-full transition-all duration-500"></div>
        </div>
      </div>

      <!-- CARD -->
      <div
        class="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 transition-all duration-300 hover:shadow-md"
      >
        <!-- INTRODUÇÃO -->
        <div class="mb-6">
          <div class="flex items-center gap-2 mb-1">
            <div class="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center text-base">
              👤
            </div>

            <h2 class="text-lg font-bold text-slate-800">Informações profissionais</h2>
          </div>

          <p class="text-xs text-slate-600 mt-2 leading-relaxed">
            Essas informações serão utilizadas para montar seu perfil na plataforma.
          </p>
        </div>

        <!-- FORMULÁRIO -->
        <form novalidate @submit.prevent="salvarPerfil" class="space-y-5">
          <!-- PROFISSÃO -->
          <div>
            <label for="profissao" class="block text-xs font-bold text-slate-700 mb-2">
              Profissão
              <span class="text-[#A63612]">*</span>
            </label>

            <input
              id="profissao"
              required
              @input="delete errosCampos.profissao"
              :aria-invalid="errosCampos.profissao ? 'true' : undefined"
              :aria-describedby="errosCampos.profissao ? 'profissao-erro' : undefined"
              v-model="profissao"
              type="text"
              placeholder="Ex.: Eletricista"
              class="w-full bg-slate-50 text-slate-800 placeholder-slate-600 text-xs px-3.5 py-3 rounded-xl border border-slate-200 outline-none transition-all duration-200 focus:bg-white focus:border-[#A63612] focus:ring-2 focus:ring-[#A63612]/20 focus:shadow-sm"
            />
            <p v-if="errosCampos.profissao" id="profissao-erro" class="erro-campo" role="alert">
              {{ errosCampos.profissao }}
            </p>
          </div>

          <!-- CATEGORIA -->
          <div>
            <label for="categoria" class="block text-xs font-bold text-slate-700 mb-2">
              Categoria
              <span class="text-[#A63612]">*</span>
            </label>

            <select
              id="categoria"
              required
              @input="delete errosCampos.categoria"
              :aria-invalid="errosCampos.categoria ? 'true' : undefined"
              :aria-describedby="errosCampos.categoria ? 'categoria-erro' : undefined"
              v-model="categoria"
              class="w-full bg-slate-50 text-slate-800 text-xs px-3.5 py-3 rounded-xl border border-slate-200 outline-none transition-all duration-200 focus:bg-white focus:border-[#A63612] focus:ring-2 focus:ring-[#A63612]/20 focus:shadow-sm"
            >
              <option value="" disabled>Selecione uma categoria</option>

              <option value="Construcao">🔨 Construção</option>

              <option value="Beleza">✂️ Beleza</option>

              <option value="Servicos Gerais">🔧 Serviços Gerais</option>

              <option value="Tecnologia">💻 Tecnologia</option>
              <option value="Fotografia">📷 Fotografia</option>
              <option value="Eventos">🎉 Eventos</option>
            </select>
            <p v-if="errosCampos.categoria" id="categoria-erro" class="erro-campo" role="alert">
              {{ errosCampos.categoria }}
            </p>
          </div>

          <!-- DESCRIÇÃO -->
          <div>
            <label for="descricao" class="block text-xs font-bold text-slate-700 mb-2">
              Sobre seu trabalho
              <span class="text-[#A63612]">*</span>
            </label>

            <textarea
              id="descricao"
              required
              @input="delete errosCampos.descricao"
              :aria-invalid="errosCampos.descricao ? 'true' : undefined"
              :aria-describedby="errosCampos.descricao ? 'descricao-erro' : undefined"
              v-model="descricao"
              rows="4"
              maxlength="300"
              placeholder="Conte um pouco sobre seu trabalho, experiência e o que você oferece."
              class="w-full resize-none bg-slate-50 text-slate-800 placeholder-slate-600 text-xs px-3.5 py-3 rounded-xl border border-slate-200 outline-none transition-all duration-200 focus:bg-white focus:border-[#A63612] focus:ring-2 focus:ring-[#A63612]/20 focus:shadow-sm"
            ></textarea>
            <p v-if="errosCampos.descricao" id="descricao-erro" class="erro-campo" role="alert">
              {{ errosCampos.descricao }}
            </p>

            <div class="text-right mt-1">
              <span class="text-[10px] text-slate-600"> {{ descricao.length }}/300 </span>
            </div>
          </div>

          <!-- BAIRRO -->
          <div>
            <label for="bairro" class="block text-xs font-bold text-slate-700 mb-2">
              Bairro / Região
              <span class="text-[#A63612]">*</span>
            </label>

            <div class="relative">
              <input
                id="bairro"
                required
                @input="delete errosCampos.bairro"
                :aria-invalid="errosCampos.bairro ? 'true' : undefined"
                :aria-describedby="errosCampos.bairro ? 'bairro-erro' : undefined"
                v-model="bairro"
                type="text"
                placeholder="Ex.: Marco, Belém - PA"
                class="w-full bg-slate-50 text-slate-800 placeholder-slate-600 text-xs px-3.5 py-3 pl-10 rounded-xl border border-slate-200 outline-none transition-all duration-200 focus:bg-white focus:border-[#A63612] focus:ring-2 focus:ring-[#A63612]/20 focus:shadow-sm"
              />

              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-sm"> 📍 </span>
            </div>
            <p v-if="errosCampos.bairro" id="bairro-erro" class="erro-campo" role="alert">
              {{ errosCampos.bairro }}
            </p>
          </div>

          <!-- CIDADE -->
          <div>
            <label for="cidade" class="block text-xs font-bold text-slate-700 mb-2">
              Cidade <span class="text-[#A63612]">*</span>
            </label>
            <input
              id="cidade"
              required
              @input="delete errosCampos.cidade"
              :aria-invalid="errosCampos.cidade ? 'true' : undefined"
              :aria-describedby="errosCampos.cidade ? 'cidade-erro' : undefined"
              v-model="cidade"
              type="text"
              placeholder="Ex.: Belém"
              class="w-full bg-slate-50 text-slate-800 placeholder-slate-600 text-xs px-3.5 py-3 rounded-xl border border-slate-200 outline-none focus:bg-white focus:border-[#A63612] focus:ring-2 focus:ring-[#A63612]/20"
            />
            <p v-if="errosCampos.cidade" id="cidade-erro" class="erro-campo" role="alert">
              {{ errosCampos.cidade }}
            </p>
          </div>

          <!-- TELEFONE -->
          <div>
            <label for="telefone" class="block text-xs font-bold text-slate-700 mb-2">
              Telefone / WhatsApp
              <span class="text-[#A63612]">*</span>
            </label>

            <div class="relative">
              <input
                id="telefone"
                required
                @input="delete errosCampos.telefone"
                :aria-invalid="errosCampos.telefone ? 'true' : undefined"
                :aria-describedby="errosCampos.telefone ? 'telefone-erro' : undefined"
                v-model="telefone"
                type="tel"
                placeholder="(91) 99999-9999"
                autocomplete="tel"
                class="w-full bg-slate-50 text-slate-800 placeholder-slate-600 text-xs px-3.5 py-3 pl-10 rounded-xl border border-slate-200 outline-none transition-all duration-200 focus:bg-white focus:border-[#A63612] focus:ring-2 focus:ring-[#A63612]/20 focus:shadow-sm"
              />

              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-sm"> 📱 </span>
            </div>
            <p v-if="errosCampos.telefone" id="telefone-erro" class="erro-campo" role="alert">
              {{ errosCampos.telefone }}
            </p>
          </div>

          <!-- SERVIÇOS -->
          <div>
            <label for="servicos" class="block text-xs font-bold text-slate-700 mb-2">
              Serviços oferecidos
            </label>

            <textarea
              id="servicos"
              v-model="servicos"
              rows="3"
              placeholder="Ex.: Instalação elétrica, manutenção, troca de tomadas..."
              class="w-full resize-none bg-slate-50 text-slate-800 placeholder-slate-600 text-xs px-3.5 py-3 rounded-xl border border-slate-200 outline-none transition-all duration-200 focus:bg-white focus:border-[#A63612] focus:ring-2 focus:ring-[#A63612]/20 focus:shadow-sm"
            ></textarea>
          </div>

          <!-- DISPONIBILIDADE -->
          <div>
            <label for="disponibilidade" class="block text-xs font-bold text-slate-700 mb-2">
              Disponibilidade
            </label>

            <select
              id="disponibilidade"
              v-model="disponibilidade"
              class="w-full bg-slate-50 text-slate-800 text-xs px-3.5 py-3 rounded-xl border border-slate-200 outline-none transition-all duration-200 focus:bg-white focus:border-[#A63612] focus:ring-2 focus:ring-[#A63612]/20 focus:shadow-sm"
            >
              <option value="" disabled>Quando você costuma trabalhar?</option>

              <option value="manha">☀️ Manhã</option>

              <option value="tarde">🌤️ Tarde</option>

              <option value="noite">🌙 Noite</option>

              <option value="flexivel">🕐 Horário flexível</option>
            </select>
          </div>

          <!-- ERRO -->
          <div
            v-if="erro"
            role="alert"
            class="bg-red-50 border border-red-100 rounded-xl px-3 py-2.5 animate-pulse"
          >
            <p class="text-xs font-medium text-red-700">
              {{ erro }}
            </p>
          </div>

          <div>
            <label class="flex items-start gap-2 text-sm font-semibold text-slate-800">
              <input
                v-model="semCoordenadas"
                type="checkbox"
                class="mt-1 accent-[#A63612]"
                aria-describedby="aviso-coordenadas"
              />
              Publicar sem coordenadas
            </label>
            <p id="aviso-coordenadas" class="mt-1 text-sm text-slate-700">
              O perfil aparecerá na busca geral e na categoria. As coordenadas são necessárias para
              a busca por distância.
            </p>
          </div>

          <!-- BOTÃO -->
          <button
            type="submit"
            :disabled="salvando"
            :aria-describedby="salvando ? 'status-envio' : undefined"
            class="group relative w-full overflow-hidden bg-[#A63612] text-white px-4 py-3.5 rounded-xl font-bold text-sm shadow-sm transition-all duration-200 hover:bg-[#C34418] hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.97] disabled:cursor-not-allowed"
          >
            <span v-if="!salvando" class="relative z-10"> Criar meu perfil </span>

            <span v-else class="relative z-10 flex items-center justify-center gap-2">
              <span
                class="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"
              ></span>

              Salvando perfil...
            </span>

            <!-- EFEITO DE BRILHO -->
            <span
              class="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-linear-to-r from-transparent via-white/20 to-transparent"
            ></span>
          </button>
          <p id="status-envio" role="status" class="text-sm text-slate-700">
            {{ salvando ? 'Aguarde. O envio está em andamento.' : '' }}
          </p>
        </form>
      </div>

      <!-- RODAPÉ -->
      <div class="pt-6 text-center">
        <p class="text-[10px] text-slate-600">Seu trabalho merece ser encontrado.</p>
      </div>
    </section>
  </main>
</template>
