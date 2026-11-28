import { mount, RouterLinkStub } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import CartaoProfissional from '../../src/components/CartaoProfissional.vue'
import DialogoAcessivel from '../../src/components/DialogoAcessivel.vue'
import MapaProfissional from '../../src/components/MapaProfissional.vue'

const profissional = {
  id: 7,
  nome: 'João',
  profissao: 'Pedreiro',
  categoria: 'Construção',
  descricao: 'Reparos de alvenaria',
  imagem: '/profissionais/joao.jpg',
  referencia_mapa: 'Local de demonstração',
  bairro: 'Nazaré',
  cidade: 'Belém',
  distancia: 0,
}

function montarCartao(dados) {
  return mount(CartaoProfissional, {
    props: { profissional: dados },
    global: { stubs: { RouterLink: RouterLinkStub } },
  })
}

describe('CartaoProfissional', () => {
  it('renderiza foto decorativa, descrição, distância zero e link com nome acessível', () => {
    const cartao = montarCartao(profissional)
    expect(cartao.get('h2').text()).toBe('João')
    expect(cartao.text()).toContain('Reparos de alvenaria')
    expect(cartao.text()).toMatch(/0 km\s+aprox\. até a referência/)
    expect(cartao.get('img').attributes()).toMatchObject({
      src: '/profissionais/joao.jpg',
      alt: '',
    })
    const link = cartao.getComponent(RouterLinkStub)
    expect(link.props('to')).toEqual({ name: 'profissional', params: { id: 7 } })
    expect(link.attributes('aria-label')).toBe('Ver perfil de João')
  })

  it('omite foto, localização e distância quando os dados opcionais estão ausentes', () => {
    const cartao = montarCartao({
      id: 9,
      nome: 'Lia',
      profissao: 'Pintora',
      categoria: 'Construção',
    })
    expect(cartao.get('h2').text()).toBe('Lia')
    expect(cartao.find('img').exists()).toBe(false)
    expect(cartao.text()).not.toMatch(/km|demonstração/)
  })
})

describe('MapaProfissional', () => {
  it('renderiza o mapa público nomeado e o link com o endereço codificado', () => {
    vi.stubEnv('VITE_GOOGLE_MAPS_EMBED_KEY', '')
    const wrapper = mount(MapaProfissional, {
      props: { endereco: 'Rua A, 10, Belém', referencia: 'Local de referência' },
    })
    const iframe = wrapper.get('iframe')
    const mapa = new URL(iframe.attributes('src'))
    expect(mapa.hostname).toBe('www.google.com')
    expect(mapa.searchParams.get('output')).toBe('embed')
    expect(mapa.searchParams.get('q')).toBe('Local de referência, Rua A, 10, Belém')
    expect(iframe.attributes('title')).toContain('Local de referência')
    const link = wrapper.get('a')
    expect(new URL(link.attributes('href')).searchParams.get('query')).toBe(
      'Local de referência, Rua A, 10, Belém',
    )
    expect(link.attributes('rel')).toContain('noopener')
  })

  it('usa a URL da Embed API quando recebe uma chave de teste', () => {
    vi.stubEnv('VITE_GOOGLE_MAPS_EMBED_KEY', 'chave-ficticia')
    const wrapper = mount(MapaProfissional, { props: { endereco: 'Rua A, 10, Belém' } })
    const mapa = new URL(wrapper.get('iframe').attributes('src'))
    expect(mapa.pathname).toBe('/maps/embed/v1/place')
    expect(mapa.searchParams.get('key')).toBe('chave-ficticia')
    expect(wrapper.get('h2').text()).toBe('Endereço')
  })
})

describe('DialogoAcessivel', () => {
  it('associa o título, emite cancelamento e devolve o foco ao controle de origem', async () => {
    // O jsdom implementa o elemento dialog, mas não sua abertura modal nativa.
    const abrir = vi.fn()
    const fechar = vi.fn()
    const criarElemento = document.createElement.bind(document)
    vi.spyOn(document, 'createElement').mockImplementation((tag, options) => {
      const elemento = criarElemento(tag, options)
      if (tag === 'dialog') Object.assign(elemento, { showModal: abrir, close: fechar })
      return elemento
    })
    const origem = criarElemento('button')
    document.body.append(origem)
    origem.focus()

    const wrapper = mount(DialogoAcessivel, {
      attachTo: document.body,
      props: { tituloId: 'titulo-dialogo' },
      slots: { default: '<h2 id="titulo-dialogo">Aviso</h2><button>Entendi</button>' },
    })
    expect(abrir).toHaveBeenCalledOnce()
    expect(wrapper.get('dialog').attributes('aria-labelledby')).toBe('titulo-dialogo')
    expect(wrapper.get('#titulo-dialogo').text()).toBe('Aviso')
    await wrapper.get('dialog div').trigger('click')
    expect(wrapper.emitted('fechar')).toBeUndefined()
    await wrapper.get('dialog').trigger('cancel')
    await wrapper.get('dialog').trigger('click')
    expect(wrapper.emitted('fechar')).toHaveLength(2)
    wrapper.unmount()
    expect(fechar).toHaveBeenCalledOnce()
    expect(document.activeElement).toBe(origem)
  })
})
