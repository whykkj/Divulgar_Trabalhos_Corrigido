import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { launch } from 'chrome-launcher'
import lighthouse from 'lighthouse'
import desktop from 'lighthouse/core/config/desktop-config.js'
import iniciarServidor, { urlTeste } from '../tests/e2e/servidor.js'

const fase = process.argv[2]
if (!['antes', 'depois'].includes(fase)) {
  throw new Error('Informe a fase antes ou depois.')
}

const rotas = {
  inicio: '/',
  categoria: '/construcao',
  login: '/login',
  cadastro: '/cadastro',
  cliente: '/cadastro/cliente',
  empreendedor: '/cadastro/empreendedor',
  publicar: '/cadastro/empreendedor/perfil',
  profissional: '/profissional/1',
  agendamento: '/agendamento/1',
}
const categorias = ['performance', 'accessibility', 'best-practices', 'seo']
const destino = `performance-results/${fase}`
const resultados = []

await mkdir(destino, { recursive: true })
const bundles = []
for (const arquivo of (await readdir('dist/assets')).filter((nome) => nome.endsWith('.js'))) {
  const conteudo = await readFile(`dist/assets/${arquivo}`)
  bundles.push({ arquivo, bytes: conteudo.length, gzip: gzipSync(conteudo).length })
}
await writeFile(`${destino}/bundles.json`, JSON.stringify(bundles, null, 2))

const encerrar = await iniciarServidor({ projects: [{ use: { baseURL: urlTeste } }] })
try {
  for (const dispositivo of ['mobile', 'desktop']) {
    const chrome = await launch({
      chromeFlags: ['--headless=new', '--disable-gpu', '--lang=pt-BR'],
    })
    try {
      for (const [tela, rota] of Object.entries(rotas)) {
        for (let repeticao = 1; repeticao <= (tela === 'inicio' ? 3 : 1); repeticao++) {
          const nome = `${tela}-${dispositivo}-${repeticao}`
          try {
            const { lhr } = await lighthouse(
              urlTeste + rota,
              {
                port: chrome.port,
                logLevel: 'error',
                onlyCategories: categorias,
                maxWaitForLoad: 25000,
              },
              dispositivo === 'desktop' ? desktop : undefined,
            )
            const requisicoes = lhr.audits['network-requests']?.details?.items ?? []
            const locais = requisicoes.filter((item) => item.url.startsWith(urlTeste + '/'))
            const js = locais.filter((item) => item.resourceType === 'Script')
            const pontuacoes = Object.fromEntries(
              categorias.map((categoria) => [categoria, lhr.categories[categoria]?.score ?? null]),
            )
            const resultado = {
              tela,
              rota,
              dispositivo,
              repeticao,
              pontuacoes,
              lcpMs: lhr.audits['largest-contentful-paint']?.numericValue ?? null,
              cls: lhr.audits['cumulative-layout-shift']?.numericValue ?? null,
              jsBytes: js.reduce((total, item) => total + (item.transferSize ?? 0), 0),
              scripts: js.map((item) => new URL(item.url).pathname),
              bytesApi: locais
                .filter((item) => item.url.includes('/api/'))
                .reduce((total, item) => total + (item.transferSize ?? 0), 0),
              lighthouse: lhr.lighthouseVersion,
              chrome: lhr.environment.hostUserAgent,
              avisos: lhr.runWarnings,
              erro: lhr.runtimeError?.message,
            }
            await writeFile(`${destino}/${nome}.json`, JSON.stringify(lhr))
            resultados.push(resultado)
            console.log(
              nome,
              pontuacoes,
              Math.round(resultado.lcpMs ?? 0),
              'ms',
              resultado.erro ?? '',
            )
          } catch (erro) {
            console.error(nome, erro.message)
            resultados.push({ tela, rota, dispositivo, repeticao, erro: erro.message })
          }
          await writeFile(`${destino}/resumo.json`, JSON.stringify(resultados, null, 2))
        }
      }
    } finally {
      await chrome.kill()
    }
  }
} finally {
  await encerrar()
}
if (resultados.some((resultado) => resultado.erro || resultado.lcpMs === null)) process.exitCode = 1
