const express = require('express');

const router = express.Router();

router.get('/:cep', async (req, res) => {
    try {
        const cep = req.params.cep;

        // Remove tudo que não for número
        const cepLimpo = cep.replace(/\D/g, '');

        // Verifica se possui 8 números
        if (cepLimpo.length !== 8) {
            return res.status(400).json({
                erro: 'CEP inválido. Informe 8 números.'
            });
        }

        const resposta = await fetch(
            `https://viacep.com.br/ws/${cepLimpo}/json/`,
            { signal: AbortSignal.timeout(6000) }
        );
        if (!resposta.ok) {
            return res.status(502).json({ erro: 'O serviço de CEP está indisponível. Tente novamente.' });
        }

        const dados = await resposta.json();

        if (dados.erro) {
            return res.status(404).json({
                erro: 'CEP não encontrado'
            });
        }

        res.json(dados);

    } catch (erro) {
        console.error('Erro ao consultar CEP:', erro);

        res.status(502).json({
            erro: 'O serviço de CEP está indisponível. Tente novamente.'
        });
    }
});

module.exports = router;
