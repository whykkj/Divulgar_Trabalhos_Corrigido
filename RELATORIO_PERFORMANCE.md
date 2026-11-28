# Relatório de performance do front-end

**Projeto:** Divulgar Trabalhos  
**Data:** 28/11/2026

O LCP mediano da inicial no mobile caiu de **2,44 s para 1,53 s**, uma redução de **37,3%**. Antes, Construção e o perfil profissional ultrapassavam 2,5 s no mobile. Depois, todas as nove telas ficaram abaixo da meta em mobile e desktop. O maior LCP final foi **1,74 s**, na categoria mobile.

## Método

Foram concluídas **44 auditorias**, 22 antes e 22 depois, sem erro ou aviso de execução. Usei Lighthouse 13.6.0, Chrome Headless 158, Node.js 24.15.0 e Vite 8.3.5 no Windows. Nas duas fases, o mesmo launcher iniciou o Express em `127.0.0.1:4183` com SQLite temporário e os mesmos oito profissionais de demonstração.

Na inicial, fiz três navegações por dispositivo e fase, usando a mediana. Nas outras oito telas, fiz uma navegação por dispositivo e fase. Construção representa a tela compartilhada pelas seis categorias. O Lighthouse limpou o armazenamento e aplicou throttling simulado padrão. A espera máxima de carregamento foi de 25 s nas duas fases. As requisições externas ficaram permitidas.

| Perfil | Janela em pixels CSS | RTT | Banda simulada | Fator de CPU |
| --- | --- | ---: | ---: | ---: |
| Mobile | 412 × 823 | 150 ms | 1.638,4 kbit/s | 4× |
| Desktop | 1.350 × 940 | 40 ms | 10.240 kbit/s | 1× |

A meta do projeto é LCP abaixo de 2,5 s. Estes resultados são de laboratório. O percentil 75 de usuários reais ficou fora da medição, pois a aplicação foi auditada localmente. [LCP no Lighthouse](https://developer.chrome.com/docs/lighthouse/performance/lighthouse-largest-contentful-paint) · [Dados de campo e de laboratório](https://web.dev/articles/lab-and-field-data-differences)

## Resultados Lighthouse

Pontuações de 0 a 100. Cada célula mostra **antes → depois**. O LCP está em segundos.

### Mobile

| Tela | Rota | Performance | Accessibility | Best Practices | SEO | LCP |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Inicial | `/` | 94 → 100 | 94 → 94 | 100 → 100 | 91 → 100 | 2,44 → 1,53 |
| Categoria | `/construcao` | 96 → 100 | 100 → 100 | 100 → 100 | 91 → 100 | 2,63 → 1,74 |
| Login | `/login` | 100 → 100 | 100 → 100 | 100 → 100 | 90 → 100 | 1,50 → 0,91 |
| Escolha do cadastro | `/cadastro` | 95 → 100 | 100 → 100 | 100 → 100 | 90 → 100 | 2,38 → 1,47 |
| Cadastro de cliente | `/cadastro/cliente` | 95 → 100 | 100 → 100 | 100 → 100 | 90 → 100 | 2,42 → 1,32 |
| Cadastro de empreendedor | `/cadastro/empreendedor` | 95 → 100 | 100 → 100 | 100 → 100 | 90 → 100 | 2,41 → 1,47 |
| Publicação do perfil | `/cadastro/empreendedor/perfil` | 94 → 100 | 100 → 100 | 100 → 100 | 90 → 100 | 2,40 → 1,51 |
| Perfil profissional | `/profissional/1` | 96 → 100 | 100 → 100 | 100 → 100 | 91 → 100 | 2,69 → 1,74 |
| Agendamento | `/agendamento/1` | 97 → 100 | 100 → 100 | 100 → 100 | 90 → 100 | 2,47 → 1,55 |

### Desktop

| Tela | Rota | Performance | Accessibility | Best Practices | SEO | LCP |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Inicial | `/` | 100 → 100 | 100 → 100 | 100 → 100 | 91 → 100 | 0,62 → 0,38 |
| Categoria | `/construcao` | 100 → 100 | 100 → 100 | 100 → 100 | 91 → 100 | 0,71 → 0,45 |
| Login | `/login` | 100 → 100 | 100 → 100 | 100 → 100 | 90 → 100 | 0,56 → 0,31 |
| Escolha do cadastro | `/cadastro` | 100 → 100 | 100 → 100 | 100 → 100 | 90 → 100 | 0,59 → 0,38 |
| Cadastro de cliente | `/cadastro/cliente` | 100 → 100 | 100 → 100 | 100 → 100 | 90 → 100 | 0,57 → 0,36 |
| Cadastro de empreendedor | `/cadastro/empreendedor` | 100 → 100 | 100 → 100 | 100 → 100 | 90 → 100 | 0,56 → 0,38 |
| Publicação do perfil | `/cadastro/empreendedor/perfil` | 100 → 100 | 100 → 100 | 100 → 100 | 90 → 100 | 0,58 → 0,37 |
| Perfil profissional | `/profissional/1` | 99 → 100 | 100 → 100 | 100 → 100 | 91 → 100 | 0,63 → 0,45 |
| Agendamento | `/agendamento/1` | 100 → 100 | 100 → 100 | 100 → 100 | 90 → 100 | 0,59 → 0,39 |

O Lighthouse apontou um botão sem nome acessível no cabeçalho compacto da inicial. Esse achado já existia antes e a pontuação mobile permaneceu em 94. A nota de SEO subiu após a inclusão da descrição da página no HTML.

## Bundle e transferências

Os tamanhos do build são de arquivos minificados. A estimativa Gzip é por arquivo e usa `node:zlib`. A transferência do Lighthouse inclui cabeçalhos e a compactação aplicada pelo servidor.

| JavaScript de produção | Antes | Depois |
| --- | ---: | ---: |
| Arquivos emitidos | 1 | 14 |
| Arquivo de entrada minificado | 185.146 B | 42.555 B |
| Arquivo de entrada em Gzip | 54.452 B | 16.445 B |
| Soma dos chunks minificados | 185.146 B | 194.433 B |
| Soma dos chunks em Gzip | 54.452 B | 70.176 B |

A soma dos arquivos emitidos cresceu. Cada rota passou a carregar seu próprio código e as dependências compartilhadas. A inicial mobile baixou 132.019 B de JavaScript minificado após a separação, ante 185.146 B na referência. A compactação e a separação juntas reduziram a transferência de JavaScript em **72,4%**.

### Tráfego da primeira execução mobile

| Recurso | Antes | Depois |
| --- | ---: | ---: |
| Inicial, JavaScript local transferido | 185.505 B | 51.290 B |
| Inicial, resposta do catálogo transferida | 5.667 B | 1.041 B |
| Inicial, corpo do catálogo descompactado | 5.396 B | 1.363 B |
| Inicial, dois retratos transferidos | 89.762 B | 10.674 B |
| Inicial, transferência total | 363.593 B | 120.091 B |
| Categoria, três retratos transferidos | 131.161 B | 13.524 B |
| Login, JavaScript local transferido | 185.505 B | 44.515 B |
| Perfil, retrato transferido | 37.340 B | 8.964 B |

A primeira execução da inicial passou de 10 para 15 requisições registradas, com **67,0% menos bytes transferidos**. O catálogo fez uma chamada nas duas fases. O corpo da resposta diminuiu porque a inicial passou a pedir dois registros. A compactação reduziu os bytes restantes da transferência.

## Melhorias implementadas

### Carregamento, imagens e fontes

- As telas usam importações dinâmicas por rota. As seis categorias compartilham o mesmo chunk. O Express compacta respostas compatíveis, como JavaScript, CSS e JSON. Os arquivos gerados com hash em `/assets` recebem cache imutável por um ano. [Lazy loading no Vue Router](https://router.vuejs.org/guide/advanced/lazy-loading)
- Os oito retratos receberam variantes WebP de 128 e 256 px e usam `picture`, `srcset` e dimensões declaradas. Os JPEGs permanecem como fallback. Os oito JPEGs originais somam 343.896 B. As oito variantes de 128 px somam 34.178 B e as de 256 px somam 88.374 B. O navegador escolhe a variante conforme a densidade da tela, e os cartões continuam com lazy loading.
- A família **Plus Jakarta Sans** permaneceu nos pesos 400, 600 e 700. Ela é servida localmente em WOFF2 com `font-display: swap` e preload do peso latino 700. A fonte Material Symbols foi removida porque as telas ativas dispensavam suas classes. No primeiro ensaio mobile da inicial, a transferência de fontes passou de 27.813 B em uma requisição externa para 37.451 B em três requisições locais. O CSS total caiu de 43.904 B para 16.459 B transferidos e saiu a dependência do Google Fonts do carregamento inicial. [Preload de recursos críticos](https://web.dev/articles/preload-critical-assets)
- O iframe do mapa só recebe o endereço quando fica a até 160 px da área visível. A área do mapa mantém suas dimensões. Na rota de perfil auditada ele estava perto o suficiente para carregar nas duas fases, com oito requisições registradas para URLs de `google.com/maps` em cada captura mobile.

### Renderização e API

- A categoria normaliza o texto de pesquisa quando os dados mudam e espera 150 ms após a última digitação para aplicar a busca. Os filtros e a contagem consideram toda a categoria, e o DOM monta inicialmente até 12 cartões. A categoria já filtrava localmente. O debounce reduz recomputações durante a digitação.
- A busca da inicial continua por botão ou Enter. Ela cancela uma requisição substituída e ignora respostas obsoletas. Listas de perfis lidas pelo front-end usam referências rasas para reduzir reatividade nos campos.
- O catálogo e a busca por proximidade passaram a aceitar `limite` e `offset` e retornam o total filtrado em `X-Total-Count`. A inicial pede dois destaques e carrega mais perfis sob demanda. A API mantém a lista completa quando os parâmetros são omitidos.
- O servidor mantém por 30 s um cache do catálogo público e dos termos normalizados. Requisições simultâneas compartilham a consulta em andamento, e um perfil recém-publicado invalida o cache. O catálogo permite revalidação por ETag. O detalhe de perfil pode ser reutilizado pelo navegador por 30 s ao transitar entre perfil e agendamento.

Comparei visualmente as capturas da inicial mobile e do perfil desktop antes e depois. A disposição das duas telas, a tipografia e os fluxos foram preservados.

## Validação de regressão

| Comando executado | Resultado |
| --- | --- |
| `npm run build` | Compilação de produção concluída nas duas fases. |
| `npm test` | 41 testes aprovados. Inclui paginação ao expandir destaques, cancelamento de busca anterior e debounce da categoria. |
| `npm run test:e2e` | 12 aprovados, seis no Chromium e seis no Firefox. |
| `npm run lint`, `npm run typecheck` e `npm run format:check` | Aprovados. |

Uma verificação HTTP separada com Node confirmou paginação e total nas duas rotas, rejeição de parâmetros inválidos, resposta 304 por ETag, cache do detalhe do perfil, Gzip e cache imutável dos assets. Também confirmei que um perfil publicado aparece na busca imediatamente após aquecer o cache anterior. Os dados escritos nesses testes e nas auditorias ficaram nos bancos temporários.

## Reprodução e evidências

Para a referência, executei `npm run build` na raiz e `node scripts/auditar-performance.js antes` em `divulgar-trabalhos`, com a variável `FRONTEND_E2E_PORT` definida em 4183. Para a versão final, executei o build e `npm run audit:performance -- depois` na raiz. Em uma instalação limpa, use Node.js 24 e Google Chrome instalado.

```powershell
npm ci
npm run build
$env:FRONTEND_E2E_PORT = '4183'
npm run audit:performance -- depois
```

O script mede o build presente em `dist`. Para reproduzir a referência, compile os fontes anteriores às mudanças e use o mesmo script com o argumento `antes`, mantendo as versões das ferramentas e as condições do ambiente.

- [Medições antes](docs/evidencias-performance/antes/resumo.json) · [Medições depois](docs/evidencias-performance/depois/resumo.json)
- [Bundle antes](docs/evidencias-performance/antes/bundles.json) · [Bundle depois](docs/evidencias-performance/depois/bundles.json)
- Os relatórios completos de cada navegação são gerados localmente em `divulgar-trabalhos/performance-results/`, com nomes como `inicio-mobile-1.json`.

Para medir manualmente, execute `npm run qa:manual`, abra a rota no Chrome e vá em **DevTools → Lighthouse**. Escolha **Navigation**, marque as quatro categorias e selecione **Mobile** ou **Desktop**. Gere a auditoria, anote o LCP e exporte o JSON. Repita três vezes na inicial para comparar medianas. Todas as auditorias deste relatório foram executadas. [Lighthouse no Chrome DevTools](https://developer.chrome.com/docs/devtools/lighthouse/)
