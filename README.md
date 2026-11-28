# Divulgar Trabalhos

**Serviços da sua região**

O **Divulgar Trabalhos** é uma aplicação web que tem como objetivo aproximar clientes e profissionais autônomos, facilitando a divulgação de serviços e a busca por prestadores de serviços por categoria e localização.

O projeto possui uma interface desenvolvida com Vue.js e uma API em Node.js responsável por operações como cadastro, login, consulta de profissionais e agendamentos.

## Funcionalidades

- Visualização da página inicial e de profissionais divulgados.
- Navegação por categorias de serviços:
  - Construção
  - Beleza
  - Serviços Gerais
  - Tecnologia
  - Fotografia
  - Eventos
- Pesquisa e filtros para localizar profissionais.
- Consulta de profissionais próximos, considerando localização e raio de busca.
- Visualização de perfil profissional.
- Cadastro de contas dos tipos cliente e empreendedor.
- Login de usuários.
- Cadastro de perfil profissional.
- Solicitação e consulta de agendamentos.

> Algumas funcionalidades dependem da execução do backend e da configuração do banco de dados. A disponibilidade de dados também depende dos registros cadastrados.

## Tecnologias

### Frontend
- [Vue 3](https://vuejs.org/) — construção da interface.
- [Vue Router](https://router.vuejs.org/) — navegação entre páginas.
- [Vite](https://vite.dev/) — ambiente de desenvolvimento e build.
- [Tailwind CSS 4](https://tailwindcss.com/) — estilização.
- JavaScript, HTML5 e CSS3.

### Backend
- [Node.js](https://nodejs.org/) — ambiente de execução.
- [Express](https://expressjs.com/) — criação da API REST.
- [Sequelize](https://sequelize.org/) — mapeamento objeto-relacional.
- SQLite integrado ao Node.js — banco padrão da instalação local.
- MySQL e `mysql2` — opção para instalações que já usam MySQL.
- `dotenv` — gerenciamento de variáveis de ambiente.
- `cors` — configuração de compartilhamento de recursos entre origens.

## Estrutura do repositório

A estrutura principal está organizada da seguinte forma:

```text
Divulgar_Trabalhos_Corrigido/
├── backend/
│   ├── data/
│   ├── database/
│   ├── migrations/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── package.json
│   └── server.js
│
└── divulgar-trabalhos/
    ├── public/
    ├── src/
    │   ├── assets/
    │   ├── components/
    │   ├── router/
    │   ├── utils/
    │   └── views/
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## Pré-requisitos

- Node.js **22.12.0 ou superior**.
- npm.

## Como executar

Extraia o ZIP e abra no VS Code a pasta que contém o arquivo `package.json` e as pastas `backend` e `divulgar-trabalhos`. Execute os comandos desta seção a partir dessa pasta.

### 1. Instalar as dependências

```sh
npm install
```

Esse comando instala as dependências do frontend e do backend.

### 2. Iniciar a aplicação

```sh
npm start
```

Abra [Divulgar Trabalhos](http://127.0.0.1:3000). O comando compila o frontend e inicia a API no mesmo endereço. O [endpoint de saúde](http://127.0.0.1:3000/api/health) confirma que a API iniciou.

Por padrão, a API usa `backend/database/divulgar_trabalhos.sqlite`. Na primeira execução ela atualiza as tabelas existentes e preserva os registros. Para usar outro arquivo, defina `SQLITE_PATH`.

### Modo de desenvolvimento

Em terminais separados, execute `npm run dev:api` e `npm run dev`. Acesse o endereço exibido pelo Vite. Caso altere a porta da API, defina `API_PROXY_TARGET` no terminal do Vite, por exemplo `http://127.0.0.1:3001`.

### Usar MySQL

Crie um arquivo `.env` dentro da pasta `backend`, com as configurações da sua instalação do MySQL:

```env
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=nome_do_banco
DB_USER=seu_usuario
DB_PASSWORD=sua_senha
```

O banco indicado em `DB_NAME` deve existir e o usuário precisa ter permissão para criar e atualizar tabelas.

## Scripts disponíveis

| Comando na raiz | Descrição |
| --- | --- |
| `npm start` | Compila o frontend e inicia a aplicação na porta 3000. |
| `npm run dev:api` | Inicia a API. |
| `npm run dev` | Inicia o frontend em modo de desenvolvimento. |
| `npm run build` | Compila o frontend em `divulgar-trabalhos/dist`. |
| `npm run preview` | Abre uma prévia do frontend compilado. |

## Testes e qualidade do front-end

Execute `npm test` para os testes unitários e `npm run test:coverage` para gerar a cobertura. Para rodar o Playwright, instale Chromium e Firefox com `npm exec --prefix divulgar-trabalhos -- playwright install chromium firefox` e execute `npm run test:e2e`.

Use `npm run lint`, `npm run format:check` e `npm run typecheck` para a análise estática. O comando `npm run qa:manual` abre uma instância separada com SQLite temporário na porta 4178.

Os resultados da execução local, o roteiro manual e o checklist por tela estão no [relatório de testes](RELATORIO_TESTES.md). Veja também o [workflow do GitHub Actions](.github/workflows/qualidade-frontend.yml).

## Auditoria de performance

Com Node.js 24 e Google Chrome instalado, execute `npm run build` e `npm run audit:performance -- depois` na raiz. A auditoria usa uma API local separada com SQLite temporário e grava os resultados brutos em `divulgar-trabalhos/performance-results/`.

Consulte as métricas antes e depois, os detalhes da medição e a alternativa pelo Chrome DevTools no [relatório de performance](RELATORIO_PERFORMANCE.md).

## API

O backend disponibiliza rotas organizadas por recurso:

| Recurso | Prefixo |
|---|---|
| Verificação da API | `GET /api/health` |
| CEP | `/api/cep` |
| Localização | `/api/localizacao` |
| Geocodificação | `/api/geocodificacao` |
| Endereços | `/api/endereco` |
| Profissionais | `/api/profissionais` |
| Usuários | `/api/usuarios` |
| Agendamentos | `/api/agendamentos` |

Use `GET /api/profissionais` para ver o catálogo, com os filtros opcionais `busca` e `categoria`. A busca por profissionais próximos usa o endpoint:

```http
GET /api/profissionais/proximos
```

Entre os parâmetros de consulta estão `latitude`, `longitude`, `raio`, `profissao`, `categoria` e `busca`.

As duas rotas aceitam `limite` de 1 a 50 e `offset` a partir de zero. O cabeçalho `X-Total-Count` informa o total após os filtros. Sem paginação, as rotas continuam retornando a lista completa.

O frontend possui configuração do Vite para encaminhar requisições iniciadas por `/api` ao backend em `http://127.0.0.1:3000`.

### Google Maps nos perfis

Os perfis de demonstração usam retratos ilustrativos e endereços comerciais verificados em Belém. O mapa público funciona na instalação padrão e cada perfil oferece um link para abrir o ponto de referência no Google Maps. As distâncias no catálogo são aproximadas.

Para usar a [Maps Embed API](https://developers.google.com/maps/documentation/embed/embedding-map), habilite-a no Google Cloud, restrinja a chave a essa API e às origens do site e defina `VITE_GOOGLE_MAPS_EMBED_KEY` em `divulgar-trabalhos/.env.local`. Execute `npm start` para recompilar. O navegador usa essa chave ao carregar o mapa.

Fontes dos endereços dos perfis de demonstração. [Remanso do Bosque](https://www.restauranteremanso.com.br/), [Pague Menos em Nazaré e no Marco](https://institucional.paguemenos.com.br/busca?p=8&q=002), [Pague Menos em São Brás](https://institucional.paguemenos.com.br/busca?p=9&q=002), [Pague Menos em Batista Campos](https://www.logmed.org.br/arquivos/atuais/pontos-de-descarte-21-10-2024.pdf), [Drogasil no Diário Oficial do Pará](https://www.ioepa.com.br/arquivos/2025/2025.08.21.DOE.pdf), [Sorveteria Cairu](https://www.sorveteriacairu.com.br/lojas) e [Mangal das Garças](https://mangaldasgarcas.com.br/visita/).

## Observações

- A consulta de CEP e a geocodificação dependem de serviços externos. O cadastro permite publicar um perfil sem coordenadas, que aparece no catálogo e na categoria.
- Não compartilhe o arquivo `.env` nem publique senhas ou credenciais.
- A pasta `node_modules` e os arquivos gerados em `dist` não precisam ser versionados.
- Para publicar o frontend em hospedagem, configure o servidor para encaminhar rotas da aplicação Vue Router para `index.html`.
- A execução local não significa que a aplicação já esteja publicada na internet.

## Objetivo acadêmico

O projeto reúne práticas de desenvolvimento frontend e backend, criação de APIs REST, integração com banco de dados, organização de rotas, geolocalização e desenvolvimento de interfaces web.

---

Desenvolvido como projeto acadêmico.
