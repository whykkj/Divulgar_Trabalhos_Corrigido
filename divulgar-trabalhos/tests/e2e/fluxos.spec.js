import { randomUUID } from 'node:crypto'
import { expect, test } from '@playwright/test'

const senha = 'senha-exclusiva-para-testes'

function contaDeTeste(prefixo) {
  const sufixo = randomUUID().slice(0, 8)
  return { nome: `${prefixo} ${sufixo}`, email: `${sufixo}@example.test` }
}

async function preencherConta(page, conta) {
  await page.getByLabel('Nome completo', { exact: true }).fill(conta.nome)
  await page.getByLabel('E-mail', { exact: true }).fill(conta.email)
  await page.getByLabel('Senha', { exact: true }).fill(senha)
  await page.getByLabel('Confirmar senha', { exact: true }).fill(senha)
}

test.beforeEach(async ({ context, baseURL }) => {
  const origem = new URL(baseURL).origin
  await context.route('**/*', (route) =>
    new URL(route.request().url()).origin === origem ? route.continue() : route.abort(),
  )
})

test('cadastra um cliente e efetua login após rejeitar senha incorreta', async ({ page }) => {
  const conta = contaDeTeste('Cliente E2E')
  await page.goto('/cadastro')
  await page.getByRole('button', { name: /quero contratar um serviço/i }).click()
  await expect(page).toHaveURL(/\/cadastro\/cliente$/)
  await preencherConta(page, conta)
  await page.getByRole('button', { name: 'Criar minha conta' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('status').filter({ hasText: /conta foi criada/i })).toBeVisible()

  await page.goto('/login')
  await page.evaluate(() => localStorage.clear())
  await page.getByLabel('E-mail', { exact: true }).fill(conta.email)
  await page.getByLabel('Senha', { exact: true }).fill('senha-incorreta')
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('E-mail ou senha incorretos')
  await page.getByLabel('Senha', { exact: true }).fill(senha)
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('status').filter({ hasText: /entrou na sua conta/i })).toBeVisible()
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('usuario')).email)).toBe(
    conta.email,
  )
})

test('impede novo cadastro com um e-mail existente e foca o campo', async ({ page }) => {
  const conta = contaDeTeste('Cliente repetido E2E')
  await page.goto('/cadastro/cliente')
  await preencherConta(page, conta)
  await page.getByRole('button', { name: 'Criar minha conta' }).click()
  await expect(page).toHaveURL(/\/$/)

  await page.goto('/cadastro/cliente')
  await preencherConta(page, conta)
  await page.getByRole('button', { name: 'Criar minha conta' }).click()
  const email = page.getByLabel('E-mail', { exact: true })
  await expect(email).toBeFocused()
  await expect(email).toHaveAttribute('aria-describedby', 'email-erro')
  await expect(page.getByRole('alert')).toContainText('já está cadastrado')
  await expect(page).toHaveURL(/\/cadastro\/cliente$/)
})

test('cadastra uma conta empreendedora, publica o perfil e o encontra no catálogo', async ({
  page,
}) => {
  const conta = contaDeTeste('Profissional E2E')
  await page.goto('/cadastro')
  await page.getByRole('button', { name: /quero divulgar meu serviço/i }).click()
  await preencherConta(page, conta)
  await page.getByRole('button', { name: 'Continuar cadastro' }).click()
  await expect(page).toHaveURL(/\/cadastro\/empreendedor\/perfil$/)

  await page.getByRole('textbox', { name: /^Profissão/ }).fill('Técnica em redes')
  await page.getByRole('combobox', { name: /^Categoria/ }).selectOption('Tecnologia')
  await page
    .getByRole('textbox', { name: /^Sobre seu trabalho/ })
    .fill('Instala redes e configura computadores.')
  await page.getByRole('textbox', { name: /^Bairro/ }).fill('Marco')
  await page.getByRole('textbox', { name: /^Cidade/ }).fill('Belém')
  await page.getByRole('textbox', { name: /^Telefone/ }).fill('91999999999')
  await page.getByRole('checkbox', { name: 'Publicar sem coordenadas' }).check()
  await page.getByRole('button', { name: 'Criar meu perfil' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(
    page.getByRole('status').filter({ hasText: /perfil profissional foi cadastrado/i }),
  ).toBeVisible()

  await page.goto('/tecnologia')
  await page.getByRole('searchbox', { name: 'Buscar profissional' }).fill(conta.nome)
  await page.getByRole('link', { name: `Ver perfil de ${conta.nome}` }).click()
  await expect(page).toHaveURL(/\/profissional\/\d+$/)
  await expect(page.getByRole('heading', { name: conta.nome, exact: true })).toBeVisible()
  await expect(page.getByText('Instala redes e configura computadores.')).toBeVisible()
})

test('pesquisa pelo catálogo, abre o perfil e informa quando não há resultados', async ({
  page,
}) => {
  await page.goto('/')
  const campo = page.getByRole('main').getByRole('textbox', { name: /buscar por profissional/i })
  await campo.fill('eletricista')
  await page.getByRole('button', { name: 'Encontrar serviço' }).click()
  const resultados = page.locator('#resultados-profissionais')
  await expect(resultados.getByRole('article')).toHaveCount(1)
  await resultados.getByRole('link', { name: 'Ver perfil de Carlos' }).click()
  await expect(page.getByRole('heading', { name: 'Carlos', exact: true })).toBeVisible()

  await page.goto('/')
  await campo.fill('termo-inexistente-2026')
  await campo.press('Enter')
  await expect(resultados.getByText('Nenhum profissional encontrado')).toBeVisible()
  await expect(resultados.getByRole('article')).toHaveCount(0)
})

test('combina filtro por profissão e pesquisa em uma categoria e limpa os filtros', async ({
  page,
}) => {
  await page.goto('/construcao')
  const categoria = page.getByRole('main')
  await expect(categoria.getByRole('article')).toHaveCount(3)
  const profissao = categoria.getByRole('combobox', { name: 'Profissão' })
  await profissao.selectOption('Pedreiro')
  await expect(categoria.getByRole('article')).toHaveCount(1)
  await expect(categoria.getByRole('link', { name: 'Ver perfil de João' })).toBeVisible()
  const busca = categoria.getByRole('searchbox', { name: 'Buscar profissional' })
  await busca.fill('marcos')
  await expect(categoria.getByRole('article')).toHaveCount(0)
  await categoria.getByRole('button', { name: 'Limpar filtros' }).click()
  await expect(categoria.getByRole('article')).toHaveCount(3)
  await expect(busca).toBeFocused()
})

test('opera atalho e diálogo pelo teclado em uma tela de 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/login')
  await page.keyboard.press('Tab')
  const atalho = page.getByRole('link', { name: 'Ir para o conteúdo' })
  await expect(atalho).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()

  const recuperar = page.getByRole('button', { name: 'Esqueci minha senha' })
  await recuperar.focus()
  await page.keyboard.press('Enter')
  const dialogo = page.getByRole('dialog', { name: 'Divulgar Trabalhos' })
  await expect(dialogo).toBeVisible()
  await expect(dialogo.getByRole('button', { name: 'Entendi' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialogo).toHaveCount(0)
  await expect(recuperar).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})
