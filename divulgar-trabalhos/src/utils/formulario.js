import { nextTick, ref } from 'vue'

/** @param {string} email */
export const emailValido = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export function usarErrosDeCampo() {
  const errosCampos = ref(/** @type {Record<string, string>} */ ({}))

  /** @param {Record<string, string | false>} erros */
  function validarCampos(erros) {
    errosCampos.value = Object.fromEntries(
      Object.entries(erros).filter(
        /** @returns {entrada is [string, string]} */
        (entrada) => !!entrada[1],
      ),
    )
    const primeiroCampo = Object.keys(errosCampos.value)[0]
    if (primeiroCampo) nextTick(() => document.getElementById(primeiroCampo)?.focus())
    return !primeiroCampo
  }

  return { errosCampos, validarCampos }
}
