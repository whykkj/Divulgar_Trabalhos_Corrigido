<script setup>
import { emailValido, usarErrosDeCampo } from '../utils/formulario'
import { informar, notificar } from '../utils/interface'

import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const router = useRouter()
const route = useRoute()

const email = ref('')
const senha = ref('')
const mostrarSenha = ref(false)
const erro = ref('')
const { errosCampos, validarCampos } = usarErrosDeCampo()
const entrando = ref(false)

async function fazerLogin() {
  if (entrando.value) return
  erro.value = ''

  email.value = email.value.trim().toLowerCase()

  if (
    !validarCampos({
      email: !emailValido(email.value) && 'Informe um e-mail válido, como nome@exemplo.com.',
      senha: !senha.value && 'Digite sua senha.',
    })
  )
    return

  entrando.value = true

  try {
    const resposta = await fetch('/api/usuarios/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email.value,
        senha: senha.value,
      }),
    })

    const dados = await resposta.json()

    if (!resposta.ok) {
      erro.value =
        resposta.status === 401
          ? 'E-mail ou senha incorretos. Confira os dados e tente novamente.'
          : dados.erro || 'Confira o e-mail e a senha e tente novamente.'
      return
    }

    // Marca que existe uma sessão ativa
    localStorage.setItem('usuarioLogado', 'true')

    // Guarda os dados do usuário retornados pelo backend
    localStorage.setItem('usuario', JSON.stringify(dados.usuario))

    notificar('Você entrou na sua conta.')
    const id = route.query.agendar
    router.push(
      typeof id === 'string' && /^[1-9]\d*$/.test(id)
        ? { name: 'agendamento', params: { id } }
        : '/',
    )
  } catch (error) {
    console.error('Erro ao fazer login:', error)

    erro.value = 'Não foi possível concluir a operação. Verifique sua conexão e tente novamente.'
  } finally {
    entrando.value = false
  }
}

function irParaCadastro() {
  router.push('/cadastro')
}
</script>

<template>
  <main id="conteudo-principal" tabindex="-1" class="min-h-screen bg-slate-100 flex justify-center">
    <section class="w-full max-w-105 min-h-screen bg-white flex flex-col justify-center px-5 py-8">
      <!-- CABEÇALHO -->
      <div class="text-center mb-7">
        <!-- Ícone / Logo -->
        <div
          class="mx-auto mb-4 w-16 h-16 rounded-full border-2 border-slate-800 flex items-center justify-center text-3xl"
        >
          🏙️
        </div>

        <h1 class="text-[26px] leading-tight font-extrabold text-slate-800">Divulgar Trabalhos</h1>

        <p class="mt-2 text-[13px] leading-relaxed text-slate-600">
          Entre na sua conta para encontrar e divulgar serviços.
        </p>
      </div>

      <!-- CARD DE LOGIN -->
      <div class="bg-white border border-slate-200 rounded-2xl shadow-sm p-5">
        <div class="mb-5">
          <h2 class="text-lg font-bold text-slate-800">
            {{ entrando ? 'Entrando...' : 'Entrar' }}
          </h2>

          <p class="text-xs text-slate-600 mt-1">Acesse sua conta para continuar.</p>
        </div>

        <p class="mb-4 rounded-xl bg-orange-50 p-3 text-xs text-slate-600">
          Entre com o e-mail e a senha cadastrados na sua conta.
        </p>
        <form novalidate @submit.prevent="fazerLogin" class="space-y-4">
          <!-- E-MAIL -->
          <div>
            <label for="email" class="block text-xs font-bold text-slate-700 mb-2"> E-mail </label>

            <input
              id="email"
              required
              @input="delete errosCampos.email"
              :aria-invalid="errosCampos.email ? 'true' : undefined"
              :aria-describedby="errosCampos.email ? 'email-erro' : undefined"
              v-model="email"
              type="email"
              placeholder="Digite seu e-mail"
              class="w-full bg-slate-50 text-slate-800 placeholder-slate-600 text-xs px-3.5 py-3 rounded-xl border border-slate-200 outline-none transition focus:bg-white focus:border-[#A63612] focus:ring-2 focus:ring-[#A63612]/20"
            />
            <p v-if="errosCampos.email" id="email-erro" class="erro-campo" role="alert">
              {{ errosCampos.email }}
            </p>
          </div>

          <!-- SENHA -->
          <div>
            <label for="senha" class="block text-xs font-bold text-slate-700 mb-2"> Senha </label>

            <div class="relative">
              <input
                id="senha"
                required
                @input="delete errosCampos.senha"
                :aria-invalid="errosCampos.senha ? 'true' : undefined"
                :aria-describedby="errosCampos.senha ? 'senha-erro' : undefined"
                v-model="senha"
                :type="mostrarSenha ? 'text' : 'password'"
                placeholder="Digite sua senha"
                class="w-full bg-slate-50 text-slate-800 placeholder-slate-600 text-xs px-3.5 py-3 pr-20 rounded-xl border border-slate-200 outline-none transition focus:bg-white focus:border-[#A63612] focus:ring-2 focus:ring-[#A63612]/20"
              />

              <button
                type="button"
                aria-controls="senha"
                :aria-label="mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'"
                class="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-semibold text-[#A63612]"
                @click="mostrarSenha = !mostrarSenha"
              >
                {{ mostrarSenha ? 'Ocultar' : 'Mostrar' }}
              </button>
            </div>
            <p v-if="errosCampos.senha" id="senha-erro" class="erro-campo" role="alert">
              {{ errosCampos.senha }}
            </p>
          </div>

          <!-- ERRO -->
          <div
            v-if="erro"
            role="alert"
            class="bg-red-50 border border-red-100 rounded-xl px-3 py-2.5"
          >
            <p class="text-xs font-medium text-red-700">
              {{ erro }}
            </p>
          </div>

          <!-- ESQUECI SENHA -->
          <div class="text-right pt-1">
            <button
              type="button"
              @click="
                informar(
                  'Recuperação de senha ainda indisponível nesta demonstração. Confira o e-mail e a senha cadastrados para tentar entrar novamente.',
                )
              "
              class="text-xs font-semibold text-[#A63612] hover:underline"
            >
              Esqueci minha senha
            </button>
          </div>

          <!-- BOTÃO ENTRAR -->
          <button
            type="submit"
            :disabled="entrando"
            :aria-describedby="entrando ? 'status-envio' : undefined"
            class="w-full bg-[#A63612] text-white px-4 py-3 rounded-xl font-bold text-sm hover:bg-[#C34418] active:scale-[0.99] transition-all shadow-sm"
          >
            Entrar
          </button>
          <p id="status-envio" role="status" class="text-sm text-slate-700">
            {{ entrando ? 'Aguarde. O envio está em andamento.' : '' }}
          </p>
        </form>

        <!-- DIVISOR -->
        <div class="flex items-center gap-3 my-5">
          <div class="flex-1 h-px bg-slate-100"></div>

          <span class="text-[10px] text-slate-600 font-medium"> OU </span>

          <div class="flex-1 h-px bg-slate-100"></div>
        </div>

        <!-- CADASTRO -->
        <div class="text-center">
          <p class="text-xs text-slate-600">Ainda não possui uma conta?</p>

          <button
            type="button"
            @click="irParaCadastro"
            class="mt-2 w-full border border-[#A63612] text-[#A63612] px-4 py-2.5 rounded-xl font-bold text-xs hover:bg-orange-50 active:scale-[0.99] transition-all"
          >
            Criar conta
          </button>
        </div>
      </div>

      <!-- RODAPÉ -->
      <p class="text-center text-[10px] text-slate-600 mt-6">
        Conectando você aos profissionais da sua região.
      </p>
    </section>
  </main>
</template>
