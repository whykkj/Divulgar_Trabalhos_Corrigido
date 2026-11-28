import { flushPromises, mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '../../src/App.vue'
import CadastroView from '../../src/views/CadastroView.vue'
import { mensagemStatus } from '../../src/utils/interface'

it('oferece um atalho, publica status e move o foco depois da navegação', async () => {
  const pagina = { template: '<main id="conteudo-principal" tabindex="-1">Outra página</main>' }
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: CadastroView },
      { path: '/cadastro/cliente', component: pagina },
      { path: '/cadastro/empreendedor', component: pagina },
      { path: '/login', component: pagina },
    ],
  })
  await router.push('/')
  const wrapper = mount(App, { attachTo: document.body, global: { plugins: [router] } })
  const scrollIntoView = vi.fn()
  wrapper.get('main').element.scrollIntoView = scrollIntoView
  await wrapper.get('a[href="#conteudo-principal"]').trigger('click')
  expect(document.activeElement).toBe(wrapper.get('main').element)
  expect(scrollIntoView).toHaveBeenCalledOnce()

  mensagemStatus.value = 'Conta criada.'
  await flushPromises()
  expect(wrapper.get('[role="status"]').text()).toContain('Conta criada.')

  const cliente = wrapper.findAll('button').find((botao) => botao.text().includes('contratar'))
  await cliente.trigger('click')
  await flushPromises()
  expect(router.currentRoute.value.path).toBe('/cadastro/cliente')
  expect(document.activeElement).toBe(wrapper.get('main').element)
})
