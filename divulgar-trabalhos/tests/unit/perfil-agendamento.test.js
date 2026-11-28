import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AgendamentoView from '../../src/views/agendamentoView.vue'
import ProfissionalView from '../../src/views/Profissionalview.vue'

const navegar = vi.hoisted(() => vi.fn())
vi.mock('vue-router', () => ({
  useRoute: () => ({ params: { id: '1' } }),
  useRouter: () => ({ push: navegar, options: { history: { state: {} } } }),
}))

const perfil = {
  id: 1,
  nome: 'Carlos',
  profissao: 'Eletricista',
  categoria: 'Construção',
  descricao: 'Manutenção elétrica',
  imagem: '/profissionais/carlos.jpg',
  referencia_mapa: 'Local de demonstração',
  logradouro: 'Rua A',
  numero: '1',
  cidade: 'Belém',
  uf: 'PA',
}
const respostaPerfil = { ok: true, json: async () => perfil }

function montar(componente, fetch) {
  vi.stubGlobal('fetch', fetch)
  return mount(componente, {
    attachTo: document.body,
    global: { stubs: { RouterLink: RouterLinkStub } },
  })
}

beforeEach(() => navegar.mockClear())

describe('ProfissionalView', () => {
  it('apresenta carregamento, perfil, imagem com alternativa e rota de agendamento', async () => {
    const wrapper = montar(ProfissionalView, vi.fn().mockResolvedValue(respostaPerfil))
    expect(wrapper.get('[role="status"]').text()).toMatch(/carregando/i)
    await flushPromises()
    expect(wrapper.get('h1').text()).toBe('Carlos')
    expect(wrapper.get('img').attributes('alt')).toBe('Retrato ilustrativo de Carlos')
    expect(wrapper.text()).toContain('Manutenção elétrica')
    expect(wrapper.get('iframe').attributes('title')).toContain('Local de demonstração')
    await wrapper.get('main button').trigger('click')
    expect(navegar).toHaveBeenCalledWith({ name: 'agendamento', params: { id: 1 } })
  })

  it('orienta o usuário quando o perfil deixa de existir', async () => {
    const wrapper = montar(ProfissionalView, vi.fn().mockResolvedValue({ ok: false, status: 404 }))
    await flushPromises()
    expect(wrapper.text()).toMatch(/não está disponível/i)
    expect(wrapper.find('iframe').exists()).toBe(false)
  })
})

describe('AgendamentoView', () => {
  function escolherHorario(wrapper) {
    const amanha = new Date()
    amanha.setDate(amanha.getDate() + 1)
    const dia = new Date(amanha.getTime() - amanha.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10)
    return Promise.all([wrapper.get('#data').setValue(dia), wrapper.get('#hora').setValue('15:15')])
  }

  it('valida a ausência de data e hora antes de enviar', async () => {
    const fetch = vi.fn().mockResolvedValue(respostaPerfil)
    const wrapper = montar(AgendamentoView, fetch)
    await flushPromises()
    await wrapper.get('form').trigger('submit')
    expect(wrapper.get('#data').attributes('aria-describedby')).toBe('data-erro')
    expect(wrapper.get('#hora').attributes('aria-describedby')).toBe('hora-erro')
    expect(document.activeElement).toBe(wrapper.get('#data').element)
    expect(fetch).toHaveBeenCalledOnce()
  })

  it('orienta o login quando um visitante informa um horário válido', async () => {
    const wrapper = montar(AgendamentoView, vi.fn().mockResolvedValue(respostaPerfil))
    await flushPromises()
    await escolherHorario(wrapper)
    await wrapper.get('form').trigger('submit')
    expect(wrapper.get('[role="alert"]').text()).toMatch(/entre com uma conta de cliente/i)
    expect(wrapper.getComponent(RouterLinkStub).props('to')).toEqual({
      name: 'login',
      query: { agendar: '1' },
    })
  })

  it('associa o conflito ao campo de hora e limpa o formulário após reagendar', async () => {
    localStorage.setItem('usuarioLogado', 'true')
    localStorage.setItem('usuario', JSON.stringify({ id: 8, tipo: 'cliente' }))
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(respostaPerfil)
      .mockResolvedValueOnce({ ok: false, status: 409, json: async () => ({}) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({}) })
    const wrapper = montar(AgendamentoView, fetch)
    await flushPromises()
    await escolherHorario(wrapper)
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(wrapper.get('#hora-erro').text()).toMatch(/horário não está disponível/i)
    await wrapper.get('#hora').setValue('16:15')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(wrapper.text()).toContain('Agendamento realizado com sucesso!')
    expect(wrapper.get('#data').element.value).toBe('')
  })
})
