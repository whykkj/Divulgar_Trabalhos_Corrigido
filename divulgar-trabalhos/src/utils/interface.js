import { ref } from 'vue'

export const aviso = ref('')
export const mensagemStatus = ref('')
/** @type {ReturnType<typeof setTimeout> | undefined} */
let temporizador

/** @param {string} mensagem */
export function notificar(mensagem) {
  mensagemStatus.value = mensagem
  clearTimeout(temporizador)
  temporizador = setTimeout(() => {
    mensagemStatus.value = ''
  }, 7000)
}
/** @param {string} mensagem */
export function informar(mensagem) {
  aviso.value = mensagem
}
/** @param {unknown} [texto] */
export function normalizarTexto(texto = '') {
  return String(texto)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}
// Estado visual do protótipo. Não autentica usuários e não guarda senhas.
export function iniciarSessaoDemo() {
  try {
    localStorage.setItem('usuarioLogado', 'true')

    // Usuário de demonstração
    localStorage.setItem(
      'usuario',
      JSON.stringify({
        id: 1,
      }),
    )
  } catch {
    // Armazenamento indisponível.
  }
}
export function focarBusca() {
  const campo = /** @type {HTMLInputElement | null} */ (
    document.querySelector('main input[type="text"]')
  )
  if (campo) {
    campo.scrollIntoView({ behavior: 'smooth', block: 'center' })
    campo.focus({ preventScroll: true })
  }
}
export function subirPagina() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
