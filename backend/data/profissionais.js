const local = { cidade: 'Belém', uf: 'PA' };

const perfisExistentes = [
    {
        id: 1,
        nome: 'Carlos',
        profissao: 'Eletricista',
        categoria: 'Construção',
        descricao: 'Faz manutenção elétrica residencial e comercial, instala luminárias e tomadas e ajuda a identificar problemas em circuitos e disjuntores.',
        imagem: '/profissionais/carlos.jpg',
        referencia_mapa: 'Restaurante Remanso do Bosque',
        logradouro: 'Travessa Perebebuí',
        numero: '2350',
        bairro: 'Marco',
        latitude: -1.4276147,
        longitude: -48.4567329,
        ...local
    },
    {
        id: 2,
        nome: 'João',
        profissao: 'Pedreiro',
        categoria: 'Construção',
        descricao: 'Realiza pequenas reformas e reparos de alvenaria, como recuperação de paredes, reboco e assentamento de pisos e revestimentos.',
        imagem: '/profissionais/joao.jpg',
        referencia_mapa: 'Farmácia Pague Menos',
        logradouro: 'Avenida Nazaré',
        numero: '1034',
        bairro: 'Nazaré',
        latitude: -1.4523730,
        longitude: -48.4834384,
        ...local
    },
    {
        id: 3,
        nome: 'Marcos',
        profissao: 'Pintor',
        categoria: 'Construção',
        descricao: 'Trabalha com pintura interna e externa. Prepara superfícies, corrige pequenas imperfeições e aplica tinta em paredes, tetos e fachadas.',
        imagem: '/profissionais/marcos.jpg',
        referencia_mapa: 'Drogasil',
        logradouro: 'Avenida Governador Magalhães Barata',
        numero: '521',
        bairro: 'Nazaré',
        cep: '66040-170',
        latitude: -1.4520648,
        longitude: -48.4790972,
        ...local
    },
    {
        id: 4,
        nome: 'Ana',
        profissao: 'Cabeleireira',
        categoria: 'Beleza',
        descricao: 'Oferece cortes, escovas, hidratação e penteados para ocasiões especiais, com atenção ao tipo de cabelo e à rotina de cuidados.',
        imagem: '/profissionais/ana.jpg',
        referencia_mapa: 'Sorveteria Cairu',
        logradouro: 'Travessa 14 de Março',
        numero: '1570',
        bairro: 'Umarizal',
        cep: '66055-490',
        latitude: -1.4456352,
        longitude: -48.4806133,
        ...local
    },
    {
        id: 5,
        nome: 'Lucas',
        profissao: 'Fotógrafo',
        categoria: 'Fotografia',
        descricao: 'Faz ensaios individuais e de família, retratos profissionais e cobertura de pequenos eventos, com seleção e tratamento das fotos.',
        imagem: '/profissionais/lucas.jpg',
        referencia_mapa: 'Parque Zoobotânico Mangal das Garças',
        logradouro: 'Rua Carneiro da Rocha',
        numero: 's/n',
        bairro: 'Cidade Velha',
        latitude: -1.4650891,
        longitude: -48.5057738,
        ...local
    },
    {
        nome: 'Paula',
        profissao: 'Diarista',
        categoria: 'Serviços Gerais',
        descricao: 'Faz limpeza residencial e de pequenos escritórios, incluindo cozinhas, banheiros, pisos e organização básica dos ambientes.',
        imagem: '/profissionais/paula.jpg',
        referencia_mapa: 'Farmácia Pague Menos',
        logradouro: 'Avenida Governador Magalhães Barata',
        numero: '877',
        bairro: 'São Brás',
        cep: '66060-281',
        latitude: -1.4515089,
        longitude: -48.4725452,
        ...local
    },
    {
        nome: 'Rafael',
        profissao: 'Técnico em informática',
        categoria: 'Tecnologia',
        descricao: 'Diagnostica problemas em computadores e notebooks, instala programas e configura redes Wi-Fi, impressoras e rotinas de backup.',
        imagem: '/profissionais/rafael.jpg',
        referencia_mapa: 'Farmácia Pague Menos',
        logradouro: 'Avenida João Paulo II',
        numero: '354',
        bairro: 'Marco',
        cep: '66095-491',
        latitude: -1.4452156,
        longitude: -48.4603617,
        ...local
    },
    {
        nome: 'Camila',
        profissao: 'Decoradora de eventos',
        categoria: 'Eventos',
        descricao: 'Planeja e monta a decoração de aniversários, celebrações familiares e pequenos eventos, incluindo mesas temáticas, painéis e arranjos.',
        imagem: '/profissionais/camila.jpg',
        referencia_mapa: 'Farmácia Pague Menos',
        logradouro: 'Rua dos Mundurucus',
        numero: '1826',
        bairro: 'Batista Campos',
        latitude: -1.4601305,
        longitude: -48.4888226,
        ...local
    }
];

const perfisComplementares = [
    {
        nome: 'Beatriz',
        profissao: 'Manicure e pedicure',
        categoria: 'Beleza',
        foto: 'beatriz',
        ponto: 'Ana',
        descricao: 'Faz manicure e pedicure, esmaltação comum e em gel e decorações simples. Ajuda a escolher cores e acabamentos para o cotidiano ou ocasiões especiais.'
    },
    {
        nome: 'Diego',
        profissao: 'Barbeiro',
        categoria: 'Beleza',
        foto: 'diego',
        ponto: 'João',
        descricao: 'Oferece cortes clássicos e modernos, acabamento de barba e orientação sobre como manter o corte entre atendimentos.'
    },
    {
        nome: 'Sandra',
        profissao: 'Costureira',
        categoria: 'Serviços Gerais',
        foto: 'sandra',
        ponto: 'Camila',
        descricao: 'Faz barras, troca zíperes e ajusta peças ao corpo. Também realiza pequenos reparos em uniformes, roupas do dia a dia e cortinas.'
    },
    {
        nome: 'Bruno',
        profissao: 'Montador de móveis',
        categoria: 'Serviços Gerais',
        foto: 'bruno',
        ponto: 'Paula',
        descricao: 'Monta e desmonta móveis residenciais e de escritório. Ajusta portas, corrediças e dobradiças e confere a estabilidade das peças no final.'
    },
    {
        nome: 'Felipe',
        profissao: 'Desenvolvedor web',
        categoria: 'Tecnologia',
        foto: 'felipe',
        ponto: 'Rafael',
        descricao: 'Cria páginas responsivas, catálogos e sites institucionais para pequenos negócios. Também atualiza conteúdo e corrige problemas em sites existentes.'
    },
    {
        nome: 'Letícia',
        profissao: 'Técnica em manutenção de celulares',
        categoria: 'Tecnologia',
        foto: 'leticia',
        ponto: 'Marcos',
        descricao: 'Diagnostica falhas em celulares, avalia a troca de bateria ou tela e auxilia na configuração de aparelhos e na transferência de dados.'
    },
    {
        nome: 'Juliana',
        profissao: 'Fotógrafa gastronômica',
        categoria: 'Fotografia',
        foto: 'juliana',
        ponto: 'Carlos',
        descricao: 'Produz fotos de pratos e bebidas para cardápios, aplicativos e redes sociais. Planeja iluminação e enquadramento conforme a apresentação do produto.'
    },
    {
        nome: 'André',
        profissao: 'Fotógrafo de produtos',
        categoria: 'Fotografia',
        foto: 'andre',
        ponto: 'Lucas',
        descricao: 'Faz fotos para lojas virtuais e catálogos, com fundo neutro e registros de detalhes. Entrega arquivos tratados e organizados por produto.'
    },
    {
        nome: 'Renata',
        profissao: 'Cerimonialista',
        categoria: 'Eventos',
        foto: 'renata',
        ponto: 'Camila',
        descricao: 'Organiza cronogramas de casamentos, aniversários e recepções. Alinha a chegada de fornecedores e acompanha a programação no dia do evento.'
    },
    {
        nome: 'Thiago',
        profissao: 'DJ para eventos',
        categoria: 'Eventos',
        foto: 'thiago',
        ponto: 'Lucas',
        descricao: 'Monta repertórios para festas e confraternizações, combina os momentos da apresentação com a organização do evento e ajusta a seleção ao público.'
    }
];

module.exports = [
    ...perfisExistentes,
    ...perfisComplementares.map(({ ponto, foto, ...perfil }) => {
        const referencia = perfisExistentes.find(item => item.nome === ponto);
        const { referencia_mapa, logradouro, numero, bairro, cep, latitude, longitude } = referencia;

        return {
            ...perfil,
            imagem: '/profissionais/' + foto + '.jpg',
            referencia_mapa, logradouro, numero, bairro, cep, latitude, longitude,
            ...local
        };
    })
];
