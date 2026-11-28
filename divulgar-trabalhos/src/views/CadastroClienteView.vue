<script setup>
import { emailValido, usarErrosDeCampo } from '../utils/formulario'
import { notificar } from '../utils/interface'

import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const nome = ref('')
const email = ref('')
const senha = ref('')
const confirmarSenha = ref('')
const mostrarSenha = ref(false)
const mostrarConfirmarSenha = ref(false)
const erro = ref('')
const { errosCampos, validarCampos } = usarErrosDeCampo()
const cadastrando = ref(false)

async function cadastrar() {
  if (cadastrando.value) return

  nome.value = nome.value.trim()
  email.value = email.value.trim().toLowerCase()
  erro.value = ''

  if (
    !validarCampos({
      nome: !nome.value && 'Informe seu nome completo.',
      email: !emailValido(email.value) && 'Informe um e-mail válido, como nome@exemplo.com.',
      senha: senha.value.length < 6 && 'Digite uma senha com pelo menos 6 caracteres.',
      confirmarSenha: !confirmarSenha.value
        ? 'Digite a senha novamente.'
        : senha.value !== confirmarSenha.value && 'Digite a mesma senha do campo Senha.',
    })
  )
    return

  cadastrando.value = true

  try {
    const resposta = await fetch('/api/usuarios', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nome: nome.value,
        email: email.value,
        senha: senha.value,
        tipo: 'cliente',
      }),
    })

    const dados = await resposta.json()

    if (resposta.status === 409) {
      validarCampos({
        email: 'Este e-mail já está cadastrado. Informe outro e-mail ou entre na sua conta.',
      })
      return
    }
    if (!resposta.ok) {
      erro.value = dados.erro || 'Não foi possível criar a conta.'
      return
    }

    // Guarda os dados do usuário realmente criado no banco
    localStorage.setItem('usuarioLogado', 'true')

    localStorage.setItem('usuario', JSON.stringify(dados.usuario))

    notificar('Sua conta foi criada com sucesso.')
    router.push('/')
  } catch (error) {
    console.error('Erro ao cadastrar:', error)

    erro.value = 'Não foi possível concluir a operação. Verifique sua conexão e tente novamente.'
  } finally {
    cadastrando.value = false
  }
}

function voltarCadastro() {
  router.push('/cadastro')
}

function voltarLogin() {
  router.push('/login')
}
</script>

<template>
  <main id="conteudo-principal" tabindex="-1" class="min-h-screen bg-slate-100 flex justify-center">
    <section class="w-full max-w-105 min-h-screen bg-white flex flex-col px-5 py-8">
      <!-- CABEÇALHO -->
      <div class="text-center pt-2 mb-7">
        <!-- VOLTAR -->
        <div class="flex justify-start mb-5">
          <button
            type="button"
            @click="voltarCadastro"
            class="group flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#A63612] transition-all duration-200"
          >
            <span class="text-lg transition-transform duration-200 group-hover:-translate-x-1">
              ←
            </span>

            Voltar
          </button>
        </div>

        <!-- LOGO -->
        <div
          class="mx-auto mb-4 w-16 h-16 rounded-full border-2 border-slate-800 flex items-center justify-center text-3xl shadow-sm transition-all duration-300 hover:scale-105 hover:shadow-md"
        >
          🏙️
        </div>

        <h1 class="text-[26px] leading-tight font-extrabold text-slate-800">Criar conta</h1>

        <p class="mt-2 text-[13px] leading-relaxed text-slate-600">
          Crie sua conta para encontrar os melhores serviços da sua região.
        </p>
      </div>

      <!-- CARD -->
      <div
        class="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 transition-all duration-300 hover:shadow-md"
      >
        <!-- TÍTULO -->
        <div class="mb-5">
          <div class="flex items-center gap-2 mb-1">
            <div class="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center text-base">
              🔎
            </div>

            <h2 class="text-lg font-bold text-slate-800">Cadastro de cliente</h2>
          </div>

          <p class="text-xs text-slate-600 mt-2">Preencha seus dados para criar sua conta.</p>
        </div>

        <!-- FORMULÁRIO -->
        <p class="mb-4 rounded-xl bg-orange-50 p-3 text-xs text-slate-600">
          Crie sua conta para encontrar profissionais e serviços da sua região.
        </p>
        <form novalidate @submit.prevent="cadastrar" class="space-y-4">
          <!-- NOME -->
          <div>
            <label for="nome" class="block text-xs font-bold text-slate-700 mb-2">
              Nome completo
            </label>

            <input
              id="nome"
              required
              @input="delete errosCampos.nome"
              :aria-invalid="errosCampos.nome ? 'true' : undefined"
              :aria-describedby="errosCampos.nome ? 'nome-erro' : undefined"
              v-model="nome"
              type="text"
              placeholder="Digite seu nome completo"
              autocomplete="name"
              class="w-full bg-slate-50 text-slate-800 placeholder-slate-600 text-xs px-3.5 py-3 rounded-xl border border-slate-200 outline-none transition-all duration-200 focus:bg-white focus:border-[#A63612] focus:ring-2 focus:ring-[#A63612]/20 focus:shadow-sm"
            />
            <p v-if="errosCampos.nome" id="nome-erro" class="erro-campo" role="alert">
              {{ errosCampos.nome }}
            </p>
          </div>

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
              autocomplete="email"
              class="w-full bg-slate-50 text-slate-800 placeholder-slate-600 text-xs px-3.5 py-3 rounded-xl border border-slate-200 outline-none transition-all duration-200 focus:bg-white focus:border-[#A63612] focus:ring-2 focus:ring-[#A63612]/20 focus:shadow-sm"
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
                placeholder="Crie uma senha"
                autocomplete="new-password"
                class="w-full bg-slate-50 text-slate-800 placeholder-slate-600 text-xs px-3.5 py-3 pr-20 rounded-xl border border-slate-200 outline-none transition-all duration-200 focus:bg-white focus:border-[#A63612] focus:ring-2 focus:ring-[#A63612]/20 focus:shadow-sm"
              />

              <button
                type="button"
                aria-controls="senha"
                :aria-label="mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'"
                @click="mostrarSenha = !mostrarSenha"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#A63612] hover:text-[#B83F17] transition-colors"
              >
                {{ mostrarSenha ? 'Ocultar' : 'Mostrar' }}
              </button>
            </div>
            <p v-if="errosCampos.senha" id="senha-erro" class="erro-campo" role="alert">
              {{ errosCampos.senha }}
            </p>

            <p class="text-[10px] text-slate-600 mt-1.5">Use pelo menos 6 caracteres.</p>
          </div>

          <!-- CONFIRMAR SENHA -->
          <div>
            <label for="confirmarSenha" class="block text-xs font-bold text-slate-700 mb-2">
              Confirmar senha
            </label>

            <div class="relative">
              <input
                id="confirmarSenha"
                required
                @input="delete errosCampos.confirmarSenha"
                :aria-invalid="errosCampos.confirmarSenha ? 'true' : undefined"
                :aria-describedby="errosCampos.confirmarSenha ? 'confirmarSenha-erro' : undefined"
                v-model="confirmarSenha"
                :type="mostrarConfirmarSenha ? 'text' : 'password'"
                placeholder="Digite sua senha novamente"
                autocomplete="new-password"
                class="w-full bg-slate-50 text-slate-800 placeholder-slate-600 text-xs px-3.5 py-3 pr-20 rounded-xl border border-slate-200 outline-none transition-all duration-200 focus:bg-white focus:border-[#A63612] focus:ring-2 focus:ring-[#A63612]/20 focus:shadow-sm"
              />

              <button
                type="button"
                aria-controls="confirmarSenha"
                :aria-label="
                  mostrarConfirmarSenha
                    ? 'Ocultar confirmação da senha'
                    : 'Mostrar confirmação da senha'
                "
                @click="mostrarConfirmarSenha = !mostrarConfirmarSenha"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#A63612] hover:text-[#B83F17] transition-colors"
              >
                {{ mostrarConfirmarSenha ? 'Ocultar' : 'Mostrar' }}
              </button>
            </div>
            <p
              v-if="errosCampos.confirmarSenha"
              id="confirmarSenha-erro"
              class="erro-campo"
              role="alert"
            >
              {{ errosCampos.confirmarSenha }}
            </p>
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

          <!-- BOTÃO -->
          <button
            type="submit"
            :disabled="cadastrando"
            :aria-describedby="cadastrando ? 'status-envio' : undefined"
            class="group relative w-full overflow-hidden bg-[#A63612] text-white px-4 py-3.5 rounded-xl font-bold text-sm shadow-sm transition-all duration-200 hover:bg-[#C34418] hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.97] disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            <span v-if="!cadastrando" class="relative z-10"> Criar minha conta </span>

            <span v-else class="relative z-10 flex items-center justify-center gap-2">
              <span
                class="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"
              ></span>

              Criando conta...
            </span>

            <!-- EFEITO DE BRILHO -->
            <span
              class="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-linear-to-r from-transparent via-white/20 to-transparent"
            ></span>
          </button>
          <p id="status-envio" role="status" class="text-sm text-slate-700">
            {{ cadastrando ? 'Aguarde. O envio está em andamento.' : '' }}
          </p>
        </form>

        <!-- DIVISOR -->
        <div class="flex items-center gap-3 my-5">
          <div class="flex-1 h-px bg-slate-100"></div>

          <span class="text-[10px] text-slate-600 font-medium"> JÁ POSSUI UMA CONTA? </span>

          <div class="flex-1 h-px bg-slate-100"></div>
        </div>

        <!-- LOGIN -->
        <button
          type="button"
          @click="voltarLogin"
          class="w-full border border-[#A63612] text-[#A63612] px-4 py-2.5 rounded-xl font-bold text-xs transition-all duration-200 hover:bg-orange-50 hover:-translate-y-0.5 hover:shadow-sm active:scale-[0.98]"
        >
          Entrar na minha conta
        </button>
      </div>

      <!-- RODAPÉ -->
      <div class="mt-auto pt-6 text-center">
        <p class="text-[10px] text-slate-600">Conectando você aos profissionais da sua região.</p>
      </div>
    </section>
  </main>
</template>
