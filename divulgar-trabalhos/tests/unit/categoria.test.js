import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import CategoriaView from '../../src/views/CategoriaView.vue'

const perfis = [
  { id: 1, nome: 'João', profissao: 'Pedreiro', categoria: 'Construção', bairro: 'Nazaré' },
  { id: 2, nome: 'Lia', profissao: 'Pintora', categoria: 'Construção', bairro: 'Marco' },
]

function montarCategoria(fetch) {
  vi.stubGlobal('fetch', fetch)
  return mount(CategoriaView, {
    attachTo: document.body,
    props: { categoria: 'Construção' },
    global: { stubs: { RouterLink: RouterLinkStub } },
  })
}

describe('CategoriaView', () => {
  it('anuncia o carregamento e apresenta o título e os controles rotulados', async () => {
    const fetch = vi.fn(async () => ({ ok: true, json: async () => perfis }))
    const wrapper = montarCategoria(fetch)
    expect(wrapper.get('[role="status"]').text()).toContain('Carregando')
    expect(wrapper.get('[aria-current="page"]').text()).toBe('Construção')
    await flushPromises()
    expect(wrapper.get('h1').text()).toBe('Construção')
    expect(wrapper.get('[role="status"]').text()).toContain('2 profissionais')
    expect(wrapper.get('#busca-categoria').element.labels[0].textContent).toContain('Buscar')
    expect(wrapper.get('#filtro-profissao').element.labels[0].textContent).toBe('Profissão')
    expect(fetch).toHaveBeenCalledWith('/api/profissionais?categoria=Constru%C3%A7%C3%A3o')
  })

  it('combina busca sem acentos e filtro de profissão, com retorno de foco ao limpar', async () => {
    const wrapper = montarCategoria(vi.fn(async () => ({ ok: true, json: async () => perfis })))
    await flushPromises()
    const busca = wrapper.get('#busca-categoria')
    await busca.setValue('joao')
    await vi.waitFor(() => expect(wrapper.findAll('article')).toHaveLength(1))
    expect(wrapper.get('article h2').text()).toBe('João')
    expect(wrapper.get('[role="status"]').text()).toBe('1 profissional encontrado')
    await wrapper.get('select').setValue('Pintora')
    expect(wrapper.find('article').exists()).toBe(false)
    await wrapper.get('button').trigger('click')
    expect(wrapper.findAll('article')).toHaveLength(2)
    expect(document.activeElement).toBe(busca.element)
  })

  it('exibe erro acessível e permite tentar novamente', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 503 })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      })
    const wrapper = montarCategoria(fetch)
    await flushPromises()
    expect(wrapper.get('[role="alert"]').text()).toMatch(/não foi possível carregar/i)
    await wrapper.get('button').trigger('click')
    await flushPromises()
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    expect(wrapper.get('[role="status"]').text()).toMatch(/ainda não há profissionais/i)
    expect(wrapper.text()).toContain('Explorar outras categorias')
  })

  it('limita os cartões renderizados e aplica somente o último termo digitado', async () => {
    const dados = Array.from({ length: 15 }, (_, index) => ({
      ...perfis[0],
      id: index + 1,
      nome: `Profissional ${index + 1}`,
    }))
    const fetch = vi.fn(async () => ({ ok: true, json: async () => dados }))
    const wrapper = montarCategoria(fetch)
    await flushPromises()
    expect(wrapper.findAll('article')).toHaveLength(12)
    expect(wrapper.get('[role="status"]').text()).toContain('15 profissionais')
    await wrapper.get('button').trigger('click')
    expect(wrapper.findAll('article')).toHaveLength(15)
    const busca = wrapper.get('#busca-categoria')
    await busca.setValue('inexistente')
    await busca.setValue('profissional 15')
    expect(wrapper.findAll('article')).toHaveLength(15)
    await vi.waitFor(() => expect(wrapper.findAll('article')).toHaveLength(1))
    expect(wrapper.get('article h2').text()).toBe('Profissional 15')
    expect(fetch).toHaveBeenCalledOnce()
  })
})
