import { nextTick } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { emailValido, usarErrosDeCampo } from '../../src/utils/formulario'
import {
  aviso,
  informar,
  mensagemStatus,
  normalizarTexto,
  notificar,
} from '../../src/utils/interface'

describe('validação de formulários', () => {
  it.each(['ana@example.test', 'joao.silva+teste@example.test'])('aceita o e-mail %s', (email) => {
    expect(emailValido(email)).toBe(true)
  })

  it.each(['', 'ana', 'ana@example', 'ana maria@example.test'])('rejeita o e-mail %s', (email) => {
    expect(emailValido(email)).toBe(false)
  })

  it('agrupa os erros, foca o primeiro campo e permite validar novamente', async () => {
    const campo = document.createElement('input')
    campo.id = 'email'
    document.body.append(campo)
    const { errosCampos, validarCampos } = usarErrosDeCampo()
    expect(validarCampos({ nome: false, email: 'Informe seu e-mail.', senha: 'Obrigatória' })).toBe(
      false,
    )
    expect(errosCampos.value).toEqual({ email: 'Informe seu e-mail.', senha: 'Obrigatória' })
    await nextTick()
    expect(document.activeElement).toBe(campo)
    expect(validarCampos({ email: false, senha: false })).toBe(true)
    expect(errosCampos.value).toEqual({})
  })
})

describe('utilidades da interface', () => {
  it('normaliza acentos, caixa e espaços', () => {
    expect(normalizarTexto('  Construção em BELÉM  ')).toBe('construcao em belem')
    expect(normalizarTexto()).toBe('')
  })

  it('mantém a notificação mais recente e a remove ao vencer o prazo', () => {
    vi.useFakeTimers()
    notificar('Primeira')
    vi.advanceTimersByTime(5_000)
    notificar('Segunda')
    vi.advanceTimersByTime(2_000)
    expect(mensagemStatus.value).toBe('Segunda')
    vi.advanceTimersByTime(5_000)
    expect(mensagemStatus.value).toBe('')
  })

  it('publica o conteúdo do aviso', () => {
    informar('Confira os dados.')
    expect(aviso.value).toBe('Confira os dados.')
  })
})
