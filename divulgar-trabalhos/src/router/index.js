import { createRouter, createWebHistory } from 'vue-router'

const CategoriaView = () => import('../views/CategoriaView.vue')

const router = createRouter({
  history: createWebHistory(),

  routes: [
    {
      path: '/',
      name: 'inicio',
      component: () => import('../views/InicioView.vue'),
    },
    {
      path: '/eventos',
      name: 'eventos',
      component: CategoriaView,
      props: { categoria: 'Eventos' },
    },
    {
      path: '/fotografia',
      name: 'fotografia',
      component: CategoriaView,
      props: { categoria: 'Fotografia' },
    },
    {
      path: '/cadastro/empreendedor/perfil',
      component: () => import('../views/PerfilEmpreendedorView.vue'),
    },
    {
      path: '/cadastro/empreendedor',
      component: () => import('../views/CadastroEmpreendedorView.vue'),
    },
    {
      path: '/cadastro/cliente',
      component: () => import('../views/CadastroClienteView.vue'),
    },
    {
      path: '/cadastro',
      component: () => import('../views/CadastroView.vue'),
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
    },
    {
      path: '/construcao',
      name: 'construcao',
      component: CategoriaView,
      props: { categoria: 'Construção' },
    },
    {
      path: '/beleza',
      name: 'beleza',
      component: CategoriaView,
      props: { categoria: 'Beleza' },
    },
    {
      path: '/servicos-gerais',
      name: 'servicos-gerais',
      component: CategoriaView,
      props: { categoria: 'Serviços Gerais' },
    },
    {
      path: '/tecnologia',
      name: 'tecnologia',
      component: CategoriaView,
      props: { categoria: 'Tecnologia' },
    },

    {
      path: '/profissional/:id',
      name: 'profissional',
      component: () => import('../views/Profissionalview.vue'),
    },
    {
      path: '/agendamento/:id',
      name: 'agendamento',
      component: () => import('../views/agendamentoView.vue'),
    },

    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],

  scrollBehavior(to) {
    if (to.hash) return { el: to.hash, top: 88, behavior: 'smooth' }
    return {
      top: 0,
    }
  },
})

export default router
