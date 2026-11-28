const { DataTypes } = require('sequelize');
const sequelize = require('../database/database');

const Profissional = sequelize.define('Profissional', {

    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    usuario_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        unique: true
    },

    duplicado_de: {
        type: DataTypes.INTEGER
    },

    nome: {
        type: DataTypes.STRING,
        allowNull: false
    },

    profissao: {
        type: DataTypes.STRING,
        allowNull: false
    },

    categoria: {
        type: DataTypes.STRING,
        allowNull: false
    },

    descricao: {
        type: DataTypes.TEXT,
        allowNull: true
    },

    imagem: {
        type: DataTypes.STRING
    },

    referencia_mapa: {
        type: DataTypes.STRING
    },

    servicos: {
        type: DataTypes.TEXT
    },

    disponibilidade: {
        type: DataTypes.STRING
    },

    telefone: {
        type: DataTypes.STRING,
        allowNull: true
    },

    cep: {
        type: DataTypes.STRING,
        allowNull: true
    },

    logradouro: {
        type: DataTypes.STRING,
        allowNull: true
    },

    numero: {
        type: DataTypes.STRING,
        allowNull: true
    },

    complemento: {
        type: DataTypes.STRING,
        allowNull: true
    },

    bairro: {
        type: DataTypes.STRING,
        allowNull: true
    },

    cidade: {
        type: DataTypes.STRING,
        allowNull: true
    },

    uf: {
        type: DataTypes.STRING,
        allowNull: true
    },

    latitude: {
        type: DataTypes.FLOAT,
        allowNull: true
    },

    longitude: {
        type: DataTypes.FLOAT,
        allowNull: true
    }

}, {
    tableName: 'profissionais',
    timestamps: true,
    createdAt: 'criado_em',
    updatedAt: 'atualizado_em'
});

Profissional.buscarPrincipal = async function (id) {
    const perfil = await Profissional.findByPk(id);
    return perfil?.duplicado_de ? Profissional.findByPk(perfil.duplicado_de) : perfil;
};

module.exports = Profissional;
