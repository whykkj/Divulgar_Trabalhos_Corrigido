const sequelize = require('./database/database');
const prepararProfissionaisDemonstracao = require('./database/prepararProfissionaisDemonstracao');

async function iniciar() {

    await sequelize.sync();

    await prepararProfissionaisDemonstracao();

    console.log('Profissionais cadastrados!');

    await sequelize.close();
}

iniciar();
