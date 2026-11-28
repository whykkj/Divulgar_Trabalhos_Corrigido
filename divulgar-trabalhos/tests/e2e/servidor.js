import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const urlTeste = `http://127.0.0.1:${process.env.FRONTEND_E2E_PORT || '4178'}`

export default async function iniciarServidor(config) {
  const baseURL = config.projects[0].use.baseURL
  const endereco = new URL(baseURL)
  const diretorio = await mkdtemp(join(tmpdir(), 'divulgar-trabalhos-e2e-'))
  const servidor = fileURLToPath(new URL('../../../backend/server.js', import.meta.url))
  const processo = spawn(process.execPath, [servidor], {
    env: {
      ...process.env,
      // O aplicativo carrega backend/.env. Valores explícitos impedem o uso de MySQL
      // ou de um caminho SQLite configurado para a instalação normal.
      DB_NAME: '',
      SQLITE_PATH: join(diretorio, 'e2e.sqlite'),
      HOST: '127.0.0.1',
      PORT: endereco.port,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let saida = ''
  processo.stdout.on('data', (dados) => {
    saida += dados.toString()
  })
  processo.stderr.on('data', (dados) => {
    saida += dados.toString()
  })

  async function encerrar() {
    if (processo.pid && processo.exitCode === null && processo.signalCode === null) {
      const fechamento = once(processo, 'close')
      processo.kill()
      await fechamento
    }
    await rm(diretorio, { recursive: true, force: true })
  }

  try {
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(
        () => terminar(new Error(`A API de teste demorou para iniciar.\n${saida}`)),
        20_000,
      )
      function terminar(erro) {
        clearTimeout(timeout)
        processo.stdout.off('data', verificar)
        processo.off('exit', falhou)
        processo.off('error', terminar)
        if (erro) reject(erro)
        else resolve()
      }
      function falhou(codigo) {
        terminar(new Error(`A API de teste encerrou com código ${codigo}.\n${saida}`))
      }
      function verificar() {
        if (saida.includes(`API rodando em ${baseURL}`)) terminar()
      }
      processo.stdout.on('data', verificar)
      processo.once('exit', falhou)
      processo.once('error', terminar)
    })
    const resposta = await fetch(`${baseURL}/api/health`, { signal: AbortSignal.timeout(5000) })
    if (!resposta.ok) throw new Error(`A API de teste retornou HTTP ${resposta.status}.`)
    return encerrar
  } catch (erro) {
    await encerrar()
    throw erro
  }
}
