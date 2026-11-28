# Relatório de testes e qualidade do front-end

**Projeto:** Divulgar Trabalhos  
**Data da verificação:** 28/11/2026  
**Ambiente local:** Windows, Node.js 24.15.0, npm 11.12.1 e SQLite 3.51.3.

## Escopo e estratégia

A revisão cobriu as rotas, as telas, os componentes e os utilitários do Vue, além dos pontos em que a interface chama a API Express. O trabalho cobre o tópico 12, incluindo testes, qualidade estática, CI, roteiro manual e definição de pronto. O desenho das telas, as rotas e os fluxos de negócio foram preservados.

- **Unitários e de componentes.** O Vitest executa a suíte em jsdom. O Vue Test Utils monta os componentes e as telas. Os testes substituem requisições e dependências do navegador quando necessário para controlar respostas de sucesso, erro, lentidão e permissão negada.
- **Critérios por componente.** Foram verificados conteúdo renderizado, campos opcionais, cliques, alteração de filtros, carregamento, recuperação de erro, mensagens de validação, rótulos associados, regiões de status e alerta, nomes acessíveis e deslocamento de foco.
- **Utilitários e composição.** A suíte verifica validação de e-mail, foco no primeiro campo inválido, normalização da busca e duração das notificações. O catálogo também tem um teste para impedir que uma resposta antiga sobrescreva uma pesquisa mais recente.
- **Ponta a ponta.** O Playwright usa o front-end compilado e a API real em uma instância local separada. Cada execução cria um SQLite novo com os dados de demonstração, em pasta temporária. A configuração força SQLite mesmo quando a instalação normal usa MySQL e remove o banco de teste ao encerrar.

## Resultado da execução local

| Suíte | Aprovados | Reprovados | Ignorados |
| --- | ---: | ---: | ---: |
| Vitest, 7 arquivos | 39 | 0 | 0 |
| Playwright, Chromium | 6 | 0 | 0 |
| Playwright, Firefox | 6 | 0 | 0 |
| **Total** | **51** | **0** | **0** |

A execução com cobertura repetiu os mesmos 39 testes unitários. O modo de CI repetiu os 12 E2E com um worker e também aprovou todos. As repetições ficaram fora do total. ESLint, Prettier, verificação estrita de tipos e compilação Vite passaram. Uma instalação limpa com `npm ci` também passou em uma pasta temporária. O SHA-256 do arquivo SQLite da instalação permaneceu idêntico antes e depois das suítes.

### Fluxos E2E verificados nos dois navegadores

| Fluxo | Critério de aprovação |
| --- | --- |
| Cadastro de cliente e login | A conta é criada, senha incorreta apresenta erro e a senha correta abre uma sessão. |
| E-mail duplicado | O cadastro é recusado, o erro fica associado ao e-mail e o foco volta ao campo. |
| Cadastro de trabalhador | A conta empreendedora publica o perfil sem coordenadas, localiza-o em Tecnologia e abre os dados persistidos. |
| Pesquisa no catálogo | A busca encontra o profissional esperado, abre o perfil e explica quando nenhum resultado corresponde ao termo. |
| Filtros por categoria | A tela de Construção combina o filtro de profissão e a busca textual. Limpar filtros repõe a lista e devolve o foco à busca. |
| Teclado e tela de 320 px | O atalho foca o conteúdo, o diálogo recebe foco, Escape fecha o diálogo, o foco retorna e a tela permanece sem rolagem horizontal. |

### Cobertura do front-end

O V8 mediu arquivos JavaScript e componentes Vue dentro de `divulgar-trabalhos/src`. A tabela mede a suíte unitária. Os testes Playwright e os estilos CSS ficam fora dessa medição.

| Métrica | Cobertos / total | Cobertura |
| --- | ---: | ---: |
| Instruções | 530 / 729 | 72,70% |
| Ramos | 614 / 894 | 68,68% |
| Funções | 102 / 163 | 62,57% |
| Linhas | 514 / 697 | **73,74%** |

Ao executar os testes novamente, os relatórios da versão em uso são gerados em [cobertura HTML](divulgar-trabalhos/coverage/index.html), [resumo de cobertura JSON](divulgar-trabalhos/coverage/coverage-summary.json), [resultado Vitest](divulgar-trabalhos/test-results/vitest.json), [resultado Playwright](divulgar-trabalhos/test-results/playwright.json) e [Playwright HTML](divulgar-trabalhos/playwright-report/index.html).

## Ferramentas e reprodução

| Ferramenta | Versão ou configuração | Comando na raiz |
| --- | --- | --- |
| Vitest, Vue Test Utils e jsdom | 5.1.2, 2.6.0 e 26.1.0 | `npm test` |
| Cobertura V8 | 5.1.2 | `npm run test:coverage` |
| Playwright | 1.65.1, Chromium e Firefox | `npm run test:e2e` |
| ESLint e plugin Vue | 9.39.5 e 10.12.1, zero avisos permitidos na execução | `npm run lint` |
| Prettier | 3.10.1 | `npm run format:check` |
| TypeScript | 5.9.3, `strict`, `allowJs`, `checkJs` e `noEmit` | `npm run typecheck` |
| Vite | 8.3.5 | `npm run build` |

O ESLint verifica o JavaScript, os componentes Vue, os arquivos de configuração e os testes do front-end. O Prettier confere o código sem reescrever arquivos na CI. O TypeScript verifica em modo estrito os utilitários JavaScript em `src/utils` e a configuração Vite. Essa etapa usa as anotações JSDoc existentes no código e mantém as telas em JavaScript.

Em uma instalação nova, execute `npm ci` na raiz e `npm exec --prefix divulgar-trabalhos -- playwright install chromium firefox` para baixar os navegadores. Em Linux, o workflow usa `--with-deps` para instalar também as dependências de sistema.

### GitHub Actions

O [workflow do front-end](.github/workflows/qualidade-frontend.yml) prevê execução em `push`, `pull_request` e disparo manual. Ele instala as dependências com os arquivos de lock, checa ESLint, Prettier e tipos, mede cobertura, instala Chromium e Firefox e executa o Playwright. A compilação acontece antes da suíte E2E. O job publica relatórios e, em caso de falha E2E, traces e capturas de tela.

O YAML foi lido localmente e os comandos da CI foram validados no Windows. A execução hospedada no GitHub ficou pendente porque a pasta de trabalho é uma cópia sem repositório Git nem remoto configurado. A configuração segue o [guia de CI do Playwright](https://playwright.dev/docs/ci) e o [guia de Node.js do GitHub Actions](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs?learn=continuous_integration&learnProduct=actions).

## Problemas encontrados

| Achado | Tratamento e resultado |
| --- | --- |
| A primeira análise estática encontrou dois erros de tipagem nos utilitários e um global de navegador ausente na configuração de lint E2E. | As anotações e a configuração foram ajustadas. ESLint e TypeScript passaram na execução final. |
| A formatação inicial separou instruções que estavam no mesmo evento de clique da tela inicial. O compilador Vue rejeitou a expressão. | Os cliques passaram a chamar funções nomeadas que preservam as ações anteriores. A compilação voltou a passar. A medição final incluiu a tela inicial, que havia sido omitida na tentativa anterior. |
| A primeira execução E2E teve 8 aprovações e 4 reprovações. | A validação procurava uma frase diferente da mensagem exibida e seletores de formulário não correspondiam aos rótulos da tela. As capturas mostraram as páginas esperadas. As asserções passaram a usar a mensagem real e os nomes acessíveis. A execução final teve 12 aprovações. |
| O npm emitiu avisos de depreciação para ESLint 9 e dependências transitivas de teste e da API. | A instalação terminou com sucesso. A série ESLint 9 preserva o piso atual de Node.js 22.12 do projeto. Para a série 10, o ramo Node 22 exige 22.13 ou superior. [Migração para ESLint 10](https://eslint.org/docs/latest/use/migrate-to-10.0.0) |

### Verificações não executadas

- Execução em runner hospedado no GitHub Actions, incluindo a instalação de dependências Linux.
- Sessões manuais com participantes, inspeção com leitor de tela e testes em aparelhos físicos ou em Safari/WebKit. A checagem automatizada de teclado e semântica tem escopo básico.
- Chamadas externas ao Google Maps, fontes e geocodificação dentro dos testes E2E. O navegador restringe requisições à origem local, e o teste de publicação usa a opção de perfil sem coordenadas. A unitária de mapas verifica a construção da URL com chave fictícia.
- Verificação estrita de tipos de todos os templates Vue e testes no MySQL. O relatório de cobertura usa a suíte unitária e inclui arquivos ainda sem testes diretos, como `main.js` e os componentes fora das rotas atuais.

## Roteiro de testes manuais e de usabilidade

Execute `npm run qa:manual` na raiz e abra [o ambiente temporário](http://127.0.0.1:4178/). Use contas fictícias com domínio `example.test`. Faça cada roteiro em Chromium e Firefox, em desktop e a 320 px quando a tela se aplicar. Interrompa o comando com Ctrl+C ao terminar. Use uma janela privada para evitar sessões de uso normal.

Foi verificado apenas o funcionamento do ambiente deste roteiro. O site e a API responderam na porta de teste e o SQLite temporário foi removido ao encerrar com Ctrl+C. Os casos abaixo aguardam execução manual.

| ID | Tarefa | Resultado esperado |
| --- | --- | --- |
| M01 | Na inicial, use “Ver todas” e abra as seis categorias. Busque por profissão, use um termo inexistente e limpe a busca. | Há uma lista coerente em cada categoria, sem duplicatas. A busca informa o resultado ou orienta a refazer a pesquisa. |
| M02 | Cadastre cliente. Tente campos vazios, e-mail inválido, confirmação divergente e e-mail repetido. Conclua com um e-mail novo. | O foco vai ao primeiro erro e cada campo tem uma mensagem acionável. O envio tem feedback e a conta válida leva à página inicial. |
| M03 | Entre com senha incorreta e então com a correta. Use o botão de exibir senha e teste cancelar e confirmar a saída. | A credencial incorreta gera orientação. O rótulo do controle de senha acompanha seu estado. A confirmação de saída funciona. |
| M04 | Crie conta empreendedora, informe dados do perfil, experimente localização e depois publique sem coordenadas. | O formulário orienta como corrigir campos e falhas de geocodificação. O perfil publicado aparece na busca e na categoria correta. |
| M05 | Abra um profissional de demonstração, confira foto, descrição e endereço, e abra o mapa em nova aba. | O retrato tem texto alternativo quando informativo. O endereço é identificado como referência de demonstração e o mapa abre o local esperado. |
| M06 | Tente agendar sem login, com data passada, com horário disponível e com o mesmo horário já reservado. | O formulário orienta login, rejeita data inválida ou conflito e confirma a reserva válida. |
| M07 | Nas listas, simule perda de conexão depois de carregar a página. Restaure a rede e use a opção de nova tentativa. | Observe estados de carregamento e erro, orientação clara e recuperação sem duplicar resultados. |
| M08 | Navegue com Tab, Shift+Tab, Enter e Escape. Teste o atalho, o retorno de foco, os diálogos e um leitor de tela disponível. | Há foco visível e ordem útil. Controles têm nomes reconhecíveis. Erros e estados são anunciados e os diálogos devolvem o foco. |
| M09 | Compare a interface em desktop e a 320 px. Verifique menus, formulários, mapa e leitura do conteúdo com zoom. | Sem sobreposição que impeça ações ou rolagem horizontal no tamanho de referência. Textos comuns atingem pelo menos 4,5:1 de contraste. |

Para uma sessão de usabilidade, dê a tarefa sem antecipar os passos. Por exemplo, peça à pessoa para encontrar um eletricista ou publicar um serviço. Registre se concluiu sem ajuda, em quanto tempo, onde ficou confusa e como tentou se recuperar. Guarde as observações em uma issue ou planilha junto com ID do roteiro, versão do projeto, navegador, largura, resultado, gravidade, passos para reproduzir, evidência e reteste. Use `Aprovado`, `Reprovado`, `Bloqueado` ou `Não executado` como status e mantenha os dados do teste fictícios.

## Definição de pronto por tela

- [ ] Os critérios de aceitação foram exercitados com dados fictícios, incluindo o caminho principal e os erros relevantes.
- [ ] O usuário recebe retorno de carregamento, sucesso e erro. Listas vazias orientam o próximo passo e falhas recuperáveis oferecem nova tentativa.
- [ ] Campos têm rótulos associados, validação antes do envio e erros por campo. O foco vai ao primeiro erro relevante.
- [ ] Navegação e retorno mantêm contexto. Ações destrutivas pedem confirmação e controles desabilitados indicam o motivo.
- [ ] A tela funciona por teclado, com foco visível, ordem coerente, controles nomeados e gestão de foco em diálogos.
- [ ] Textos comuns atingem contraste de pelo menos 4,5:1 e imagens informativas têm alternativa textual adequada.
- [ ] A tela foi verificada em Chromium e Firefox, em desktop e a 320 px, sem rolagem horizontal indevida.
- [ ] Os componentes alterados têm testes proporcionais ao risco. O fluxo principal permanece coberto no E2E quando aplicável.
- [ ] Build, ESLint, Prettier, verificação de tipos e suítes relevantes passam, com cobertura e resultados registrados.
- [ ] O roteiro manual aplicável foi registrado. Falhas bloqueantes foram corrigidas e retestadas, com pendências e evidências documentadas.

## Revalidação no repositório Git

Na pasta `Divulgar_Trabalhos_Corrigido`, a versão que reúne também as otimizações de performance passou em 41 testes unitários e 12 testes Playwright, com 74,39% de cobertura de linhas. A instalação, o build, o lint, a formatação e a checagem de tipos passaram. A migração foi exercitada em uma cópia do SQLite legado e o arquivo do repositório permaneceu idêntico. Os números das seções anteriores registram a execução original do tópico 12.
