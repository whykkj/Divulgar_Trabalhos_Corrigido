import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import InicioView from '../../src/views/InicioView.vue'

vi.mock('vue-router', () => ({ useRouter: () => ({ push: vi.fn() }) }))

const catalogo = [
  { id: 1, nome: 'Carlos', profissao: 'Eletricista', categoria: 'Construção' },
  { id: 2, nome: 'Ana', profissao: 'Cabeleireira', categoria: 'Beleza' },
]
const responder = (dados = catalogo, total = dados.length) => ({
  ok: true,
  json: async () => dados,
  headers: new Headers({ 'X-Total-Count': String(total) }),
})

function montar(fetch) {
  vi.stubGlobal('fetch', fetch)
  const wrapper = mount(InicioView, {
    attachTo: document.body,
    global: { stubs: { RouterLink: RouterLinkStub } },
  })
  const resultados = wrapper.get('#resultados-profissionais')
  resultados.element.scrollIntoView = vi.fn()
  return resultados
}

function encontrarBotao(wrapper, texto) {
  return wrapper.findAll('button').find((botao) => botao.text() === texto)
}

describe('InicioView', () => {
  it('mostra erro de rede no catálogo e permite recuperar a listagem', async () => {
    const fetch = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(responder())
    const resultados = montar(fetch)
    await flushPromises()
    expect(resultados.get('[role="alert"]').text()).toMatch(/verifique sua conexão/i)
    await encontrarBotao(resultados, 'Tentar novamente').trigger('click')
    await flushPromises()
    expect(resultados.find('[role="alert"]').exists()).toBe(false)
    expect(resultados.findAll('article')).toHaveLength(2)
  })

  it('mantém a pesquisa mais recente quando a listagem anterior responde depois', async () => {
    let resolverCatalogo
    const fetch = vi
      .fn()
      .mockImplementationOnce(() => new Promise((resolve) => (resolverCatalogo = resolve)))
      .mockResolvedValueOnce(responder([catalogo[1]]))
    const resultados = montar(fetch)
    const campo = document.querySelector('#buscaPrincipalInput')
    campo.value = 'cabeleireira'
    campo.dispatchEvent(new Event('input'))
    campo.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter' }))
    await flushPromises()
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/profissionais?limite=12&busca=cabeleireira',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    )
    expect(fetch.mock.calls[0][1].signal.aborted).toBe(true)
    expect(document.activeElement).toBe(resultados.element)
    expect(resultados.get('article h2').text()).toBe('Ana')
    resolverCatalogo(responder())
    await flushPromises()
    expect(resultados.findAll('article')).toHaveLength(1)
    expect(resultados.get('article h2').text()).toBe('Ana')
  })

  it('mantém o catálogo quando a permissão de localização é negada', async () => {
    const getCurrentPosition = vi.fn((_sucesso, erro) => erro({ code: 1 }))
    vi.stubGlobal('navigator', { geolocation: { getCurrentPosition } })
    const fetch = vi.fn(async () => responder())
    const resultados = montar(fetch)
    await flushPromises()
    await encontrarBotao(resultados, 'Buscar a até 10 km de mim').trigger('click')
    await flushPromises()
    expect(resultados.text()).toMatch(/confira a permissão do navegador/i)
    expect(resultados.findAll('article')).toHaveLength(2)
    expect(getCurrentPosition).toHaveBeenCalledOnce()
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/profissionais?limite=2',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    )
  })

  it('carrega a próxima página só ao expandir os destaques', async () => {
    const terceiro = { id: 3, nome: 'João', profissao: 'Pedreiro', categoria: 'Construção' }
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(responder(catalogo, 3))
      .mockResolvedValueOnce(responder([terceiro], 3))
    const resultados = montar(fetch)
    await flushPromises()
    expect(resultados.findAll('article')).toHaveLength(2)
    expect(fetch).toHaveBeenCalledOnce()
    await encontrarBotao(resultados, 'Ver todos').trigger('click')
    await flushPromises()
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/profissionais?limite=12&offset=2',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    )
    expect(resultados.findAll('article')).toHaveLength(3)
    await encontrarBotao(resultados, 'Mostrar menos').trigger('click')
    expect(resultados.findAll('article')).toHaveLength(2)
    expect(fetch).toHaveBeenCalledTimes(2)
  })
})
