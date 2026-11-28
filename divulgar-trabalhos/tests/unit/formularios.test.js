import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import CadastroClienteView from '../../src/views/CadastroClienteView.vue'
import CadastroEmpreendedorView from '../../src/views/CadastroEmpreendedorView.vue'
import LoginView from '../../src/views/LoginView.vue'
import PerfilEmpreendedorView from '../../src/views/PerfilEmpreendedorView.vue'
import { mensagemStatus } from '../../src/utils/interface'

const { navegar, rota } = vi.hoisted(() => ({ navegar: vi.fn(), rota: { query: {} } }))
vi.mock('vue-router', () => ({
  useRouter: () => ({ push: navegar }),
  useRoute: () => rota,
}))

const conta = { id: 3, nome: 'Lia', email: 'lia@example.test', tipo: 'empreendedor' }

function montar(componente, fetch = vi.fn()) {
  vi.stubGlobal('fetch', fetch)
  return mount(componente, {
    attachTo: document.body,
    global: { stubs: { RouterLink: RouterLinkStub } },
  })
}

async function preencher(wrapper, valores) {
  for (const [id, valor] of Object.entries(valores)) {
    await wrapper.get('#' + id).setValue(valor)
  }
}

beforeEach(() => {
  navegar.mockClear()
  rota.query = {}
})

describe('LoginView', () => {
  it('associa rótulos e permite mostrar e ocultar a senha', async () => {
    const wrapper = montar(LoginView)
    expect(wrapper.get('h2').text()).toBe('Entrar')
    expect(wrapper.get('#email').element.labels[0].textContent.trim()).toBe('E-mail')
    const senha = wrapper.get('#senha')
    expect(senha.element.labels[0].textContent.trim()).toBe('Senha')
    expect(senha.attributes('type')).toBe('password')
    await wrapper.get('[aria-label="Mostrar senha"]').trigger('click')
    expect(senha.attributes('type')).toBe('text')
    await wrapper.get('[aria-label="Ocultar senha"]').trigger('click')
    expect(senha.attributes('type')).toBe('password')
  })

  it('bloqueia envio inválido, liga erros aos campos e foca o primeiro erro', async () => {
    const fetch = vi.fn()
    const wrapper = montar(LoginView, fetch)
    await wrapper.get('form').trigger('submit')
    const email = wrapper.get('#email')
    expect(email.attributes('aria-invalid')).toBe('true')
    expect(email.attributes('aria-describedby')).toBe('email-erro')
    expect(wrapper.get('#email-erro').attributes('role')).toBe('alert')
    expect(document.activeElement).toBe(email.element)
    expect(fetch).not.toHaveBeenCalled()
    await email.setValue('lia@example.test')
    expect(wrapper.find('#email-erro').exists()).toBe(false)
  })

  it('envia credenciais normalizadas, bloqueia envio repetido e retoma o agendamento', async () => {
    let resolver
    const fetch = vi.fn(() => new Promise((resolve) => (resolver = resolve)))
    rota.query.agendar = '4'
    const wrapper = montar(LoginView, fetch)
    await preencher(wrapper, { email: 'LIA@example.test', senha: 'senha-local' })
    await wrapper.get('form').trigger('submit')
    expect(wrapper.get('button[type="submit"]').element.disabled).toBe(true)
    expect(wrapper.get('[role="status"]').text()).toContain('envio está em andamento')
    await wrapper.get('form').trigger('submit')
    expect(fetch).toHaveBeenCalledOnce()
    expect(fetch.mock.calls[0][0]).toBe('/api/usuarios/login')
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({
      email: 'lia@example.test',
      senha: 'senha-local',
    })
    resolver({ ok: true, json: async () => ({ usuario: conta }) })
    await flushPromises()
    expect(JSON.parse(localStorage.getItem('usuario'))).toEqual(conta)
    expect(localStorage.getItem('usuarioLogado')).toBe('true')
    expect(navegar).toHaveBeenCalledWith({ name: 'agendamento', params: { id: '4' } })
    expect(mensagemStatus.value).toContain('entrou')
  })

  it('mostra credenciais incorretas e permite nova tentativa', async () => {
    const fetch = vi.fn(async () => ({ ok: false, status: 401, json: async () => ({}) }))
    const wrapper = montar(LoginView, fetch)
    await preencher(wrapper, { email: 'lia@example.test', senha: 'incorreta' })
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(wrapper.get('[role="alert"]').text()).toMatch(/e-mail ou senha incorretos/i)
    expect(wrapper.get('button[type="submit"]').element.disabled).toBe(false)
    expect(localStorage.getItem('usuario')).toBeNull()
    expect(navegar).not.toHaveBeenCalled()
  })
})

describe.each([
  ['cliente', CadastroClienteView, '/'],
  ['empreendedor', CadastroEmpreendedorView, '/cadastro/empreendedor/perfil'],
])('cadastro de %s', (tipo, componente, destino) => {
  const valores = {
    nome: 'Lia da Silva',
    email: 'lia@example.test',
    senha: 'senha-local',
    confirmarSenha: 'senha-local',
  }

  it('envia o tipo correto e segue para a próxima tela após sucesso', async () => {
    const usuario = { ...conta, tipo }
    const fetch = vi.fn(async () => ({ ok: true, json: async () => ({ usuario }) }))
    const wrapper = montar(componente, fetch)
    await preencher(wrapper, valores)
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(fetch.mock.calls[0][0]).toBe('/api/usuarios')
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({ email: valores.email, tipo })
    expect(JSON.parse(localStorage.getItem('usuario'))).toEqual(usuario)
    expect(navegar).toHaveBeenCalledWith(destino)
  })

  it('valida confirmação divergente e associa a mensagem ao campo', async () => {
    const fetch = vi.fn()
    const wrapper = montar(componente, fetch)
    await preencher(wrapper, { ...valores, confirmarSenha: 'outra-senha' })
    await wrapper.get('form').trigger('submit')
    const campo = wrapper.get('#confirmarSenha')
    expect(campo.attributes('aria-describedby')).toBe('confirmarSenha-erro')
    expect(document.activeElement).toBe(campo.element)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('apresenta e-mail duplicado no próprio campo', async () => {
    const fetch = vi.fn(async () => ({ ok: false, status: 409, json: async () => ({}) }))
    const wrapper = montar(componente, fetch)
    await preencher(wrapper, valores)
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(wrapper.get('#email-erro').text()).toMatch(/já está cadastrado/i)
    expect(navegar).not.toHaveBeenCalled()
  })
})

describe('PerfilEmpreendedorView', () => {
  const campos = {
    profissao: 'Técnica em redes',
    categoria: 'Tecnologia',
    descricao: 'Instala redes e computadores.',
    bairro: 'Marco',
    cidade: 'Belém',
    telefone: '91999999999',
  }

  it('associa a falha da geocodificação ao bairro e evita publicação parcial', async () => {
    localStorage.setItem('usuario', JSON.stringify(conta))
    const fetch = vi.fn(async () => ({ ok: false, status: 404, json: async () => ({}) }))
    const wrapper = montar(PerfilEmpreendedorView, fetch)
    await preencher(wrapper, campos)
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(fetch).toHaveBeenCalledOnce()
    expect(fetch.mock.calls[0][0]).toContain('/api/geocodificacao?')
    expect(wrapper.get('#bairro').attributes('aria-describedby')).toBe('bairro-erro')
    expect(wrapper.get('#bairro-erro').text()).toMatch(/publique|publicar sem coordenadas/i)
    expect(navegar).not.toHaveBeenCalled()
  })

  it('publica sem coordenadas quando a pessoa seleciona essa opção', async () => {
    localStorage.setItem('usuario', JSON.stringify(conta))
    const fetch = vi.fn(async () => ({ ok: true, json: async () => ({}) }))
    const wrapper = montar(PerfilEmpreendedorView, fetch)
    await preencher(wrapper, campos)
    await wrapper.get('input[type="checkbox"]').setValue(true)
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(fetch).toHaveBeenCalledOnce()
    expect(fetch.mock.calls[0][0]).toBe('/api/profissionais')
    const perfil = JSON.parse(fetch.mock.calls[0][1].body)
    expect(perfil).toMatchObject({ ...campos, usuario_id: conta.id, uf: 'PA' })
    expect(perfil).not.toHaveProperty('latitude')
    expect(mensagemStatus.value).toMatch(/cadastrado com sucesso/i)
    expect(navegar).toHaveBeenCalledWith('/')
  })
})
