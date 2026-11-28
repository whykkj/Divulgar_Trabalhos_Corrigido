<script setup>
import { usarErrosDeCampo } from '../utils/formulario'

import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const profissional = ref(null)

const data = ref('')
const hora = ref('')
const observacao = ref('')

const carregando = ref(true)
const agendando = ref(false)

const erro = ref('')
const { errosCampos, validarCampos } = usarErrosDeCampo()
const sucesso = ref('')
const precisaEntrar = ref(false)

function diaLocal(agora = new Date()) {
  return new Date(agora.getTime() - agora.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

async function carregarProfissional() {
  try {
    carregando.value = true
    erro.value = ''

    const resposta = await fetch(`/api/profissionais/${route.params.id}`)

    const dados = await resposta.json()

    if (!resposta.ok) {
      throw new Error(dados.erro || 'Não foi possível carregar o profissional.')
    }

    profissional.value = dados
  } catch (error) {
    console.error('Erro ao carregar profissional:', error)
    erro.value = 'Verifique sua conexão ou volte à página inicial e selecione outro profissional.'
  } finally {
    carregando.value = false
  }
}

async function agendar() {
  if (agendando.value) return
  erro.value = ''
  sucesso.value = ''
  precisaEntrar.value = false

  const horario = new Date(`${data.value}T${hora.value}:00`)
  const agora = new Date()
  const hoje = diaLocal(agora)
  if (
    !validarCampos({
      data: !data.value
        ? 'Escolha uma data para o serviço.'
        : data.value < hoje && 'Escolha hoje ou uma data futura.',
      hora: !hora.value
        ? 'Escolha um horário para o serviço.'
        : data.value >= hoje &&
          (Number.isNaN(horario.getTime()) || horario <= agora) &&
          'Escolha um horário futuro.',
    })
  )
    return

  const usuarioLogado = localStorage.getItem('usuarioLogado')
  const usuarioSalvo = localStorage.getItem('usuario')

  if (usuarioLogado !== 'true' || !usuarioSalvo) {
    precisaEntrar.value = true
    erro.value = 'Entre com uma conta de cliente para solicitar um agendamento.'
    return
  }

  let usuario

  try {
    usuario = JSON.parse(usuarioSalvo)
  } catch (error) {
    console.error('Erro ao ler usuário:', error)

    erro.value = 'Não foi possível identificar sua conta. Entre novamente.'
    precisaEntrar.value = true
    return
  }

  if (!usuario?.id) {
    erro.value = 'Não foi possível identificar sua conta. Entre novamente.'
    precisaEntrar.value = true
    return
  }

  if (!profissional.value || !profissional.value.id) {
    erro.value = 'Perfil indisponível. Volte à página inicial e selecione outro profissional.'
    return
  }

  if (usuario.tipo !== 'cliente') {
    erro.value = 'Entre com uma conta de cliente para solicitar um agendamento.'
    precisaEntrar.value = true
    return
  }

  if (Number(usuario.id) === Number(profissional.value.usuario_id)) {
    erro.value = 'Você não pode agendar um serviço no seu próprio perfil.'
    return
  }

  const dadosAgendamento = {
    cliente_id: usuario.id,
    profissional_id: profissional.value.id,
    data_hora_inicio: horario.toISOString(),
    observacao: observacao.value.trim(),
  }

  agendando.value = true

  try {
    const resposta = await fetch('/api/agendamentos', {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
      },

      body: JSON.stringify(dadosAgendamento),
    })

    const dados = await resposta.json()

    if (resposta.status === 409) {
      validarCampos({
        hora: 'Este horário não está disponível. Escolha outro horário ou outra data.',
      })
      return
    }
    if (!resposta.ok) {
      erro.value = dados.erro || dados.mensagem || 'Não foi possível realizar o agendamento.'

      return
    }

    sucesso.value = 'Agendamento realizado com sucesso!'

    data.value = ''
    hora.value = ''
    observacao.value = ''
  } catch (error) {
    console.error('Erro na requisição:', error)

    erro.value = 'Não foi possível enviar o pedido. Verifique sua conexão e tente novamente.'
  } finally {
    agendando.value = false
  }
}

function voltar() {
  const perfil = { name: 'profissional', params: { id: route.params.id } }
  if (router.options.history.state.back === router.resolve(perfil).fullPath) router.back()
  else router.replace(perfil)
}

onMounted(carregarProfissional)
</script>

<template>
  <main id="conteudo-principal" tabindex="-1" class="min-h-screen bg-slate-100 p-4 sm:p-6">
    <div class="max-w-xl mx-auto">
      <!-- VOLTAR -->

      <button @click="voltar" class="mb-5 text-sm font-bold text-slate-600 hover:text-[#A63612]">
        ← Voltar
      </button>

      <!-- CARREGANDO -->

      <div v-if="carregando" role="status" class="bg-white rounded-3xl p-8 text-center shadow">
        Carregando profissional…
      </div>

      <!-- ERRO -->

      <div
        v-else-if="erro && !profissional"
        role="alert"
        class="bg-white rounded-3xl p-8 text-center shadow"
      >
        <h2 class="text-xl font-bold text-red-700">Não foi possível carregar</h2>

        <p class="mt-2 text-slate-600">
          {{ erro }}
        </p>
        <button
          type="button"
          class="text-sm font-bold text-[#A63612] mt-4"
          @click="carregarProfissional"
        >
          Tentar novamente
        </button>
      </div>

      <!-- FORMULÁRIO -->

      <form
        v-else
        novalidate
        @submit.prevent="agendar"
        class="bg-white rounded-3xl shadow-xl p-4 sm:p-6"
      >
        <div class="mb-6">
          <p class="text-xs uppercase font-bold text-[#A63612]">Agendamento</p>

          <h1 class="text-2xl font-extrabold text-slate-800 mt-1">
            {{ profissional?.nome }}
          </h1>

          <p class="text-sm text-slate-600 mt-1">
            {{ profissional?.profissao }}
          </p>
        </div>

        <!-- SUCESSO -->

        <div
          v-if="sucesso"
          role="status"
          class="mb-5 bg-green-50 border border-green-200 text-green-700 rounded-xl p-4 text-sm font-semibold"
        >
          {{ sucesso }}
        </div>

        <!-- ERRO -->

        <div
          v-if="erro"
          role="alert"
          class="mb-5 bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm font-semibold"
        >
          {{ erro }}
          <RouterLink
            v-if="precisaEntrar"
            :to="{ name: 'login', query: { agendar: route.params.id } }"
            class="mt-2 block underline"
          >
            Entrar como cliente
          </RouterLink>
        </div>

        <!-- DATA -->

        <label for="data" class="block text-sm font-bold text-slate-700 mb-2"> Data </label>

        <input
          id="data"
          required
          @input="delete errosCampos.data"
          :aria-invalid="errosCampos.data ? 'true' : undefined"
          :aria-describedby="errosCampos.data ? 'data-erro' : undefined"
          v-model="data"
          :min="diaLocal()"
          type="date"
          class="w-full border border-slate-200 rounded-xl px-4 py-3 mb-5 outline-none focus:border-[#A63612]"
        />
        <p v-if="errosCampos.data" id="data-erro" class="erro-campo" role="alert">
          {{ errosCampos.data }}
        </p>

        <!-- HORÁRIO -->

        <label for="hora" class="block text-sm font-bold text-slate-700 mb-2"> Horário </label>

        <input
          id="hora"
          required
          @input="delete errosCampos.hora"
          :aria-invalid="errosCampos.hora ? 'true' : undefined"
          :aria-describedby="errosCampos.hora ? 'hora-erro' : undefined"
          v-model="hora"
          type="time"
          class="w-full border border-slate-200 rounded-xl px-4 py-3 mb-5 outline-none focus:border-[#A63612]"
        />
        <p v-if="errosCampos.hora" id="hora-erro" class="erro-campo" role="alert">
          {{ errosCampos.hora }}
        </p>

        <!-- OBSERVAÇÃO -->

        <label for="observacao" class="block text-sm font-bold text-slate-700 mb-2">
          Observação
        </label>

        <textarea
          id="observacao"
          v-model="observacao"
          rows="4"
          placeholder="Descreva o que você precisa..."
          class="w-full border border-slate-200 rounded-xl px-4 py-3 mb-6 outline-none focus:border-[#A63612] resize-none"
        ></textarea>

        <!-- BOTÃO -->

        <button
          type="submit"
          :disabled="agendando"
          :aria-describedby="agendando ? 'status-envio' : undefined"
          class="w-full bg-[#A63612] text-white font-extrabold py-4 rounded-xl hover:bg-[#C34418] transition"
        >
          {{ agendando ? 'Agendando...' : 'Confirmar agendamento' }}
        </button>
        <p id="status-envio" role="status" class="text-sm text-slate-700">
          {{ agendando ? 'Aguarde. O envio está em andamento.' : '' }}
        </p>
      </form>
    </div>
  </main>
</template>
