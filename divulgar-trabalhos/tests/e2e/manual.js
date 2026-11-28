import iniciarServidor, { urlTeste } from './servidor.js'

const encerrar = await iniciarServidor({ projects: [{ use: { baseURL: urlTeste } }] })
console.log(`Ambiente temporário de testes em ${urlTeste}. Pressione Ctrl+C para encerrar.`)

for (const sinal of ['SIGINT', 'SIGTERM']) {
  process.once(sinal, () => {
    encerrar().catch((erro) => {
      console.error(erro)
      process.exitCode = 1
    })
  })
}
