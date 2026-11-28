const sequelize = require('./database/database');
const { DataTypes } = require('sequelize');
const Profissional = require('./models/profissional');
const Agendamento = require('./models/agendamento');
const prepararProfissionaisDemonstracao = require('./database/prepararProfissionaisDemonstracao');

Agendamento.belongsTo(Profissional, {
    foreignKey: 'profissional_id',
    as: 'profissional'
});

Profissional.hasMany(Agendamento, {
    foreignKey: 'profissional_id',
    as: 'agendamentos'
});

const express = require('express');
const compression = require('compression');
const cors = require('cors');
const fs = require('node:fs');
const path = require('path');
const tls = require('node:tls');

// Mantém os certificados do Node e inclui as autoridades confiáveis do sistema.
if (tls.getCACertificates && tls.setDefaultCACertificates) {
    tls.setDefaultCACertificates([
        ...tls.getCACertificates('default'),
        ...tls.getCACertificates('system')
    ]);
}

const geocodificacaoRoutes =
    require('./routes/geocodificacaoRoutes');

const cepRoutes = require('./routes/cepRoutes');
const localizacaoRoutes = require('./routes/localizacaoRoutes');
const profissionaisRoutes = require('./routes/profissionaisRoutes');    
const enderecoRoutes =
    require('./routes/enderecoRoutes');
const agendamentoRoutes =
    require('./routes/agendamentoRoutes');
const usuariosRoutes = require('./routes/usuariosRoutes');

const app = express();

app.use(cors({ exposedHeaders: ['X-Total-Count'] }));
app.use(compression());
app.use(express.json());


// ROTAS DA API

app.use('/api/cep', cepRoutes);

app.use('/api/localizacao', localizacaoRoutes);

app.use('/api/profissionais', profissionaisRoutes);
app.use(
    '/api/geocodificacao',
    geocodificacaoRoutes
);
app.use(
    '/api/endereco',
    enderecoRoutes
);
app.use(
    '/api/agendamentos',
    agendamentoRoutes
);
app.use(
    '/api/usuarios',
    usuariosRoutes
);

// ROTA PRINCIPAL

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', mensagem: 'API funcionando.' });
});

const dist = path.join(__dirname, '..', 'divulgar-trabalhos', 'dist');
const paginaInicial = path.join(dist, 'index.html');

app.get('/', (req, res, next) => {
    if (fs.existsSync(paginaInicial)) return next();

    res.json({
        mensagem: 'API funcionando!'
    });

});


// PÁGINA PARA TESTAR GEOLOCALIZAÇÃO

app.get('/teste-localizacao', (req, res) => {

    res.sendFile(
        path.join(
            __dirname,
            'teste-localizacao.html'
        )
    );

});

app.use('/api', (_req, res) => res.status(404).json({ erro: 'Recurso da API não encontrado.' }));
app.use('/assets', express.static(path.join(dist, 'assets'), { maxAge: '1y', immutable: true }));
app.use(express.static(dist));
app.get('/{*rota}', (req, res, next) => {
    if (!fs.existsSync(paginaInicial) || path.extname(req.path)) return next();
    res.sendFile(paginaInicial);
});

app.use((erro, _req, res, next) => {
    if (erro.type === 'entity.parse.failed') {
        return res.status(400).json({ erro: 'Envie um JSON válido.' });
    }
    next(erro);
});

const PORT = Number(process.env.PORT || 3000);

async function iniciarServidor() {
    try {
        await sequelize.authenticate();
        await sequelize.sync();
        const banco = sequelize.getQueryInterface();
        const colunas = await banco.describeTable('profissionais');
        if (!colunas.usuario_id) {
            await banco.addColumn('profissionais', 'usuario_id', { type: DataTypes.INTEGER });
        }
        const indices = await banco.showIndex('profissionais');
        if (!indices.some(indice => indice.unique && indice.fields.length === 1 &&
            indice.fields[0].attribute === 'usuario_id')) {
            await banco.addIndex('profissionais', ['usuario_id'], { unique: true });
        }
        if (!colunas.servicos) await banco.addColumn('profissionais', 'servicos', { type: DataTypes.TEXT });
        if (!colunas.disponibilidade) {
            await banco.addColumn('profissionais', 'disponibilidade', { type: DataTypes.STRING });
        }
        if (!colunas.imagem) await banco.addColumn('profissionais', 'imagem', { type: DataTypes.STRING });
        if (!colunas.referencia_mapa) {
            await banco.addColumn('profissionais', 'referencia_mapa', { type: DataTypes.STRING });
        }
        if (!colunas.duplicado_de) {
            await banco.addColumn('profissionais', 'duplicado_de', { type: DataTypes.INTEGER });
        }
        if (sequelize.getDialect() === 'sqlite') {
            await prepararProfissionaisDemonstracao();
        }
        console.log(`Banco ${sequelize.getDialect()} conectado!`);

        const servidor = app.listen(PORT, process.env.HOST || '127.0.0.1', () => {
            console.log(`API rodando em http://127.0.0.1:${servidor.address().port}`);
        });
        servidor.on('error', (erro) => {
            console.error(`Não foi possível abrir a porta ${PORT}: ${erro.message}`);
            process.exitCode = 1;
        });
    } catch (erro) {
        console.error('Não foi possível iniciar a API. Verifique a configuração do banco.', erro);
        process.exit(1);
    }
}

iniciarServidor();

