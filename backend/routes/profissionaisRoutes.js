const express = require('express');

const calcularDistancia =
    require('../utils/calcularDistancia');

const Profissional =
    require('../models/profissional');
const Usuario = require('../models/Usuario');

const router = express.Router();

const DURACAO_CACHE_MS = 30_000;
let cacheCatalogo;

function normalizar(texto = '') {
    return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
}

function obterCatalogo() {
    if (cacheCatalogo && cacheCatalogo.expira > Date.now()) return cacheCatalogo.dados;

    const entrada = { expira: Infinity };
    cacheCatalogo = entrada;
    entrada.dados = Profissional.findAll({
        where: { duplicado_de: null },
        order: [['id', 'DESC']],
        raw: true
    }).then(perfis => {
        entrada.expira = Date.now() + DURACAO_CACHE_MS;
        return perfis.map(perfil => ({
            perfil,
            categoria: normalizar(perfil.categoria),
            termos: [perfil.nome, perfil.profissao, perfil.categoria, perfil.bairro, perfil.cidade]
                .map(campo => normalizar(campo || ''))
        }));
    }).catch(erro => {
        if (cacheCatalogo === entrada) cacheCatalogo = undefined;
        throw erro;
    });
    return entrada.dados;
}

function lerPaginacao({ limite, offset }) {
    if (limite === undefined && offset === undefined) return {};
    if (typeof limite !== 'string' || !/^\d+$/.test(limite) || Number(limite) < 1 || Number(limite) > 50) {
        return { erro: 'Informe um limite inteiro entre 1 e 50.' };
    }
    if (offset !== undefined && (typeof offset !== 'string' || !/^\d+$/.test(offset) || !Number.isSafeInteger(Number(offset)))) {
        return { erro: 'Informe um offset inteiro maior ou igual a zero.' };
    }
    return { limite: Number(limite), offset: Number(offset || '0') };
}

function paginar(lista, { limite, offset }, res) {
    res.set('X-Total-Count', String(lista.length));
    res.set('Cache-Control', 'private, no-cache');
    return limite === undefined ? lista : lista.slice(offset, offset + limite);
}

function correspondeBusca(termos, busca) {
    return !busca || termos.some(termo => termo.includes(busca));
}

router.get('/', async (req, res) => {
    const { busca = '', categoria = '' } = req.query;
    const pagina = lerPaginacao(req.query);
    if (pagina.erro) return res.status(400).json({ erro: pagina.erro });
    if (typeof busca !== 'string' || typeof categoria !== 'string') {
        return res.status(400).json({ erro: 'Informe uma busca e uma categoria em texto.' });
    }

    try {
        const termo = normalizar(busca);
        const categoriaBuscada = normalizar(categoria);
        const catalogo = await obterCatalogo();
        const profissionais = catalogo
            .filter(item => (!categoriaBuscada || item.categoria === categoriaBuscada) &&
                correspondeBusca(item.termos, termo))
            .map(item => item.perfil);
        return res.json(paginar(profissionais, pagina, res));
    } catch (erro) {
        console.error('Erro ao listar profissionais:', erro);
        return res.status(500).json({ erro: 'Não foi possível listar os profissionais. Tente novamente.' });
    }
});

router.get('/proximos', async (req, res) => {
    const { latitude, longitude, raio, profissao, categoria, busca } = req.query;
    const pagina = lerPaginacao(req.query);
    if (pagina.erro) return res.status(400).json({ erro: pagina.erro });
    if (!latitude || !longitude || [latitude, longitude, raio, profissao, categoria, busca].some(
        valor => valor !== undefined && typeof valor !== 'string'
    )) {
        return res.status(400).json({ erro: 'Latitude e longitude são obrigatórias' });
    }

    const latCliente = Number(latitude);
    const lonCliente = Number(longitude);
    const raioKm = raio ? Number(raio) : 5;
    if (![latCliente, lonCliente, raioKm].every(Number.isFinite)) {
        return res.status(400).json({ erro: 'Latitude, longitude e raio devem ser números' });
    }
    if (Math.abs(latCliente) > 90 || Math.abs(lonCliente) > 180) {
        return res.status(400).json({ erro: 'Latitude ou longitude inválida' });
    }
    if (raioKm <= 0) {
        return res.status(400).json({ erro: 'O raio deve ser maior que zero' });
    }

    try {
        const termo = normalizar(busca);
        const textoProfissao = profissao?.toLowerCase().trim();
        const textoCategoria = categoria?.toLowerCase().trim();
        const catalogo = await obterCatalogo();
        const profissionais = catalogo.filter(({ perfil, termos }) =>
            perfil.latitude != null && perfil.longitude != null && correspondeBusca(termos, termo) &&
            (!textoProfissao || perfil.profissao.toLowerCase().includes(textoProfissao)) &&
            (!textoCategoria || perfil.categoria.toLowerCase().includes(textoCategoria))
        ).map(({ perfil }) => ({
            ...perfil,
            distancia: Number(calcularDistancia(latCliente, lonCliente, perfil.latitude, perfil.longitude).toFixed(2))
        })).filter(perfil => perfil.distancia <= raioKm)
            .sort((a, b) => a.distancia - b.distancia || a.id - b.id);

        return res.json({
            filtros: {
                latitude: latCliente, longitude: lonCliente, raio: raioKm,
                profissao: profissao || null, categoria: categoria || null, busca: busca || null
            },
            quantidade: profissionais.length,
            profissionais: paginar(profissionais, pagina, res)
        });
    } catch (erro) {
        console.error('Erro ao buscar profissionais próximos:', erro);
        return res.status(500).json({ erro: 'Erro ao buscar profissionais. Tente novamente.' });
    }
});

// ======================================================
// GET /api/profissionais/:id
// ======================================================

router.get('/:id', async (req, res) => {

    try {

        const id = Number(req.params.id);


        if (!Number.isInteger(id)) {

            return res.status(400).json({
                erro: 'ID inválido'
            });

        }


        const profissional =
            await Profissional.buscarPrincipal(id);


        if (!profissional) {

            return res.status(404).json({
                erro: 'Profissional não encontrado'
            });

        }


        res.set('Cache-Control', 'private, max-age=30').json(profissional);

    } catch (erro) {

        console.error(
            'Erro ao buscar profissional por ID:',
            erro
        );

        res.status(500).json({
            erro: 'Erro ao buscar profissional',
            detalhes: erro.message
        });

    }

});


// ======================================================
// POST /api/profissionais
// ======================================================

router.post('/', async (req, res) => {

    try {
        const { usuario_id, nome, profissao, categoria, descricao, telefone, bairro, cidade, latitude, longitude, uf, servicos, disponibilidade } = req.body || {};
        if (!Number.isSafeInteger(Number(usuario_id)) || Number(usuario_id) <= 0 ||
            [nome, profissao, categoria, descricao, telefone, bairro, cidade].some(valor =>
                typeof valor !== 'string' || !valor.trim())) {
            return res.status(400).json({ erro: 'Informe usuário, nome, profissão, categoria, descrição, telefone e bairro.' });
        }
        const comCoordenadas = latitude != null || longitude != null;
        const lat = Number(latitude);
        const lon = Number(longitude);
        if (comCoordenadas && (latitude == null || longitude == null ||
            !Number.isFinite(lat) || !Number.isFinite(lon) ||
            Math.abs(lat) > 90 || Math.abs(lon) > 180)) {
            return res.status(400).json({ erro: 'Coordenadas inválidas. Confira o endereço.' });
        }

        const usuario = await Usuario.findByPk(usuario_id);
        if (!usuario || usuario.tipo !== 'empreendedor') {
            return res.status(400).json({ erro: 'A conta informada não é uma conta de profissional válida.' });
        }

        const existente = await Profissional.findOne({ where: { usuario_id } });
        if (existente) {
            return res.status(409).json({ erro: 'Esta conta já possui um perfil profissional cadastrado.' });
        }

        const profissional = await Profissional.create({
            usuario_id, nome: nome.trim(), profissao: profissao.trim(),
            categoria: categoria.trim(), descricao: descricao.trim(),
            telefone: telefone.trim(), bairro: bairro.trim(), cidade: cidade.trim(),
            uf: typeof uf === 'string' ? uf.trim() : null,
            servicos: typeof servicos === 'string' ? servicos.trim() : null,
            disponibilidade: typeof disponibilidade === 'string' ? disponibilidade.trim() : null,
            latitude: comCoordenadas ? lat : null,
            longitude: comCoordenadas ? lon : null
        });

        cacheCatalogo = undefined;
        res.status(201).json({ mensagem: 'Profissional cadastrado com sucesso', profissional });

    } catch (erro) {
        if (erro.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ erro: 'Esta conta já possui um perfil. Volte à busca para encontrá-lo.' });
        }

        console.error(
            'Erro ao cadastrar profissional:',
            erro
        );

        res.status(500).json({
            erro: 'Erro ao cadastrar profissional',
            detalhes: erro.message
        });

    }

});


// ======================================================
// EXPORTAR ROUTER
// ======================================================

module.exports = router;
