const sequelize = require('./database');
const Profissional = require('../models/profissional');
const Agendamento = require('../models/agendamento');
const profissionais = require('../data/profissionais');

async function prepararProfissionaisDemonstracao() {
    await sequelize.transaction(async transaction => {
        for (const { id, nome, profissao, categoria, ...dados } of profissionais) {
            const identidade = { nome, profissao, categoria, usuario_id: null };
            if (id) {
                await Profissional.update(dados, {
                    where: {
                        ...identidade,
                        // O banco distribuído traz uma segunda cópia dos perfis 1–5 nos IDs 6–10.
                        id: [id, id + 5],
                        descricao: null,
                        logradouro: null,
                        referencia_mapa: null
                    },
                    transaction
                });
            }

            const exemplos = await Profissional.findAll({
                where: { ...identidade, imagem: dados.imagem, referencia_mapa: dados.referencia_mapa },
                order: [['id', 'ASC']],
                transaction
            });
            const [principal, ...copias] = exemplos;
            if (!principal) {
                await Profissional.create({ ...identidade, ...dados }, { transaction });
                continue;
            }

            for (const copia of copias) {
                if (copia.duplicado_de === principal.id) continue;
                await Agendamento.update({ profissional_id: principal.id }, {
                    where: { profissional_id: copia.id },
                    transaction
                });
                // O ID anterior continua resolvendo para o mesmo perfil.
                await copia.update({ duplicado_de: principal.id }, { transaction });
            }
        }
    });
}

module.exports = prepararProfissionaisDemonstracao;
