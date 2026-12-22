import { GALLERY_EVENTS, type GalleryEvent } from "@/lib/gallery/events";
import type { Locale } from "@/lib/i18n/config";

/**
 * Portuguese and Spanish wording for the Moments events (lib/gallery/events.ts).
 * Events are written in code, not in the admin, so their translations live here.
 * When you add an event or a photo with a new caption, add its wording below:
 * tests/translations.test.ts fails until every event and caption has both languages.
 */

type Lang = Exclude<Locale, "en">;

export interface EventText {
  title: string;
  when?: string;
  where?: string;
  summary: string;
}

/** Event wording by slug. A missing `when` or `where` means the English event has none. */
export const EVENT_TEXT: Record<Lang, Record<string, EventText>> = {
  pt: {
    "devcon-8-india": {
      title: "Devcon 8",
      when: "novembro de 2026",
      where: "Mumbai, Índia",
      summary:
        "Fui ao Devcon 8 como um dos 10 africanos contemplados com a bolsa do African Onchain Collective, da Ethereum Foundation, e atuei como voluntário no evento.",
    },
    "russian-african-forum-2026": {
      title: "Fórum-Concurso Russo-Africano de Jovens Cientistas",
      when: "outubro de 2026",
      where: "São Petersburgo, Rússia",
      summary:
        "Fui pesquisador bolsista no fórum, realizado sob os auspícios da UNESCO na Universidade de Mineração de São Petersburgo Imperatriz Catarina II. Nossa equipe de Gana e do Paquistão apresentou “Securing the Digital Mine”, um framework de detecção de intrusões para sistemas de IoT, SCADA e gêmeos digitais na mineração, na Trilha 3, “Subsolo Inteligente”. Também visitamos o Sítio de Treinamento e Pesquisa de Sablino, a maior estação de campo da universidade: um sítio de 14 hectares na região de Leningrado, com equipamentos de perfuração, simuladores de operação de poços e a primeira licença de uso do subsolo da Rússia concedida para treinamento e pesquisa.",
    },
    "dprk-insider-threat-training": {
      title:
        "Combatendo a fraude de trabalhadores de TI da RPDC e as ameaças internas",
      when: "julho de 2026",
      summary:
        "Treinamento sobre ameaças internas promovido pela CRDF Global com o Departamento de Estado dos EUA e os Laboratórios Nacionais Sandia, no qual recebi um certificado de aproveitamento.",
    },
    "devconnect-argentina": {
      title: "Devconnect Argentina",
      when: "final de 2025",
      where: "Buenos Aires, Argentina",
      summary:
        "O Devconnect, a Feira Mundial do Ethereum, como um dos 20 bolsistas africanos do AOC, com a fellowship ZK da Dev3Pack e uma demo na ETHGlobal Argentina.",
    },
    "base-africa": {
      title: "Base Africa: Base Around the World",
      when: "2025",
      summary: "Evento comunitário para construtores do ecossistema Base.",
    },
    "sui-ghana-uew-roadshow": {
      title: "Roadshow Sui Ghana × UEW",
      where: "Winneba, Gana",
      summary:
        "Um roadshow para desenvolvedores da Sui na University of Education, Winneba, com palestras e um painel para estudantes.",
    },
    "icp-ghana-blockchain-builders": {
      title: "ICP Ghana e a Blockchain Builders Association",
      summary:
        "Eventos para construtores com a comunidade ICP Ghana, incluindo sessões de Motoko na University of Education, Winneba.",
    },
    "create-on-icp-workshops": {
      title: "Workshops e bootcamps Create on ICP",
      when: "2025",
      where: "UCC e UEW, Gana",
      summary:
        "Como Developer Education Ambassador da ICP Hubs, conduzi mais de 5 workshops para mais de 600 participantes e liderei bootcamps de contratos inteligentes em Rust e Motoko. Mais de 200 estudantes e desenvolvedores em início de carreira publicaram mais de 40 protótipos.",
    },
    "web3-talks-uew": {
      title: "Palestras sobre Web3 na University of Education, Winneba",
      where: "Winneba, Gana",
      summary:
        "Palestras sobre blockchain e Web3 para estudantes da University of Education, Winneba.",
    },
    "africa-stablecoin-johannesburg": {
      title: "Conferência de stablecoins da África",
      when: "2025",
      where: "Joanesburgo, África do Sul",
      summary:
        "Participei da conferência de stablecoins da África em Joanesburgo.",
    },
    "eth-enugu-2025": {
      title: "ETH Enugu",
      when: "2025",
      where: "Enugu, Nigéria",
      summary:
        "Uma palestra convidada sobre conhecimento zero e engenharia Web3 para construtores africanos, e o terceiro lugar na trilha da Avalanche no hackathon.",
    },
    "ethereum-ethiopia": {
      title: "Residência da Ethereum Ethiopia",
      when: "janeiro a fevereiro de 2025",
      where: "Adis Abeba, Etiópia",
      summary:
        "Selecionado entre mais de 200 candidatos como resident fellow. Liderei a construção de uma plataforma de verificação de créditos de carbono com IA na Hedera, que ficou entre os 5 melhores de mais de 40 projetos.",
    },
    "builder-meetups": {
      title: "Encontros e hackathons de construtores",
      summary:
        "Encontros e hackathons com construtores dos ecossistemas Ethereum, Starknet, Lisk e Mantle.",
    },
    "community-stages": {
      title: "Em palcos da comunidade",
      summary:
        "Palestras, painéis e sessões em eventos da comunidade, incluindo o ETHAccra e a AyaHQ.",
    },
  },
  es: {
    "devcon-8-india": {
      title: "Devcon 8",
      when: "noviembre de 2026",
      where: "Mumbai, India",
      summary:
        "Fui a Devcon 8 como uno de los 10 africanos que recibieron la beca del African Onchain Collective, de la Ethereum Foundation, y fui voluntario en el evento.",
    },
    "russian-african-forum-2026": {
      title: "Foro-Concurso Ruso-Africano de Jóvenes Científicos",
      when: "octubre de 2026",
      where: "San Petersburgo, Rusia",
      summary:
        "Fui investigador becario en el foro, celebrado bajo los auspicios de la UNESCO en la Universidad de Minería de San Petersburgo Emperatriz Catalina II. Nuestro equipo de Ghana y Pakistán presentó «Securing the Digital Mine», un framework de detección de intrusiones para sistemas de IoT, SCADA y gemelos digitales en minería, en el Eje 3, «Subsuelo Inteligente». También visitamos el Sitio de Formación e Investigación de Sablino, la mayor estación de campo de la universidad: un sitio de 14 hectáreas en la región de Leningrado, con equipos de perforación, simuladores de operación de pozos y la primera licencia de uso del subsuelo de Rusia concedida para formación e investigación.",
    },
    "dprk-insider-threat-training": {
      title:
        "Combatiendo el fraude de trabajadores de TI de la RPDC y las amenazas internas",
      when: "julio de 2026",
      summary:
        "Formación sobre amenazas internas impartida por CRDF Global con el Departamento de Estado de EE. UU. y los Laboratorios Nacionales Sandia, en la que obtuve un certificado de aprovechamiento.",
    },
    "devconnect-argentina": {
      title: "Devconnect Argentina",
      when: "finales de 2025",
      where: "Buenos Aires, Argentina",
      summary:
        "Devconnect, la Feria Mundial de Ethereum, como uno de los 20 becarios africanos del AOC, con la fellowship ZK de Dev3Pack y una demo en ETHGlobal Argentina.",
    },
    "base-africa": {
      title: "Base Africa: Base Around the World",
      when: "2025",
      summary: "Evento comunitario para constructores del ecosistema Base.",
    },
    "sui-ghana-uew-roadshow": {
      title: "Roadshow Sui Ghana × UEW",
      where: "Winneba, Ghana",
      summary:
        "Un roadshow para desarrolladores de Sui en la University of Education, Winneba, con charlas y un panel para estudiantes.",
    },
    "icp-ghana-blockchain-builders": {
      title: "ICP Ghana y la Blockchain Builders Association",
      summary:
        "Eventos para constructores con la comunidad ICP Ghana, incluidas sesiones de Motoko en la University of Education, Winneba.",
    },
    "create-on-icp-workshops": {
      title: "Talleres y bootcamps Create on ICP",
      when: "2025",
      where: "UCC y UEW, Ghana",
      summary:
        "Como Developer Education Ambassador de ICP Hubs, facilité más de 5 talleres para más de 600 participantes y lideré bootcamps de contratos inteligentes en Rust y Motoko. Más de 200 estudiantes y desarrolladores en inicio de carrera publicaron más de 40 prototipos.",
    },
    "web3-talks-uew": {
      title: "Charlas sobre Web3 en la University of Education, Winneba",
      where: "Winneba, Ghana",
      summary:
        "Charlas sobre blockchain y Web3 para estudiantes de la University of Education, Winneba.",
    },
    "africa-stablecoin-johannesburg": {
      title: "Conferencia de stablecoins de África",
      when: "2025",
      where: "Johannesburgo, Sudáfrica",
      summary:
        "Asistí a la conferencia de stablecoins de África en Johannesburgo.",
    },
    "eth-enugu-2025": {
      title: "ETH Enugu",
      when: "2025",
      where: "Enugu, Nigeria",
      summary:
        "Una charla invitada sobre conocimiento cero e ingeniería Web3 para constructores africanos, y el tercer lugar en la categoría de Avalanche del hackathon.",
    },
    "ethereum-ethiopia": {
      title: "Residencia de Ethereum Ethiopia",
      when: "enero a febrero de 2025",
      where: "Adís Abeba, Etiopía",
      summary:
        "Seleccionado entre más de 200 candidatos como resident fellow. Lideré la construcción de una plataforma de verificación de créditos de carbono con IA en Hedera, que quedó entre los 5 mejores de más de 40 proyectos.",
    },
    "builder-meetups": {
      title: "Encuentros y hackathons de constructores",
      summary:
        "Encuentros y hackathons con constructores de los ecosistemas Ethereum, Starknet, Lisk y Mantle.",
    },
    "community-stages": {
      title: "En escenarios de la comunidad",
      summary:
        "Charlas, paneles y sesiones en eventos de la comunidad, incluidos ETHAccra y AyaHQ.",
    },
  },
};

/** Photo captions, keyed by the English caption. */
export const ALT_TEXT: Record<Lang, Record<string, string>> = {
  pt: {
    "John at the Devcon VIII India sign":
      "John ao lado da placa do Devcon VIII Índia",
    "Devcon 8 volunteers in purple vests":
      "Voluntários do Devcon 8 com coletes roxos",
    "At Devcon 8 in Mumbai": "No Devcon 8, em Mumbai",
    "A talk on the Devcon 8 main stage":
      "Uma palestra no palco principal do Devcon 8",
    "The audience at a Devcon 8 session": "O público em uma sessão do Devcon 8",
    "John with a friend at the Devcon 8 sign":
      "John com um amigo ao lado da placa do Devcon 8",
    "Friends at Devcon 8": "Amigos no Devcon 8",
    "An evening at Devcon 8": "Uma noite no Devcon 8",
    "John in an orange shirt in front of the Devcon India sign":
      "John de camisa laranja diante da placa do Devcon Índia",
    "Three friends posing at a colourful Devcon 8 backdrop":
      "Três amigos posando diante de um cenário colorido do Devcon 8",
    "Friends in the garden outside the Devcon 8 venue":
      "Amigos no jardim do lado de fora do local do Devcon 8",
    "Two Devcon 8 volunteers, one in a pink vest":
      "Dois voluntários do Devcon 8, um deles com colete rosa",
    "John in a Devcon 8 volunteer vest, taking a mirror selfie":
      "John com o colete de voluntário do Devcon 8, tirando uma selfie no espelho",
    "A selfie with two friends at Devcon 8":
      "Uma selfie com dois amigos no Devcon 8",
    "A selfie with a fellow attendee in front of a stage":
      "Uma selfie com outro participante diante de um palco",
    "Team receiving certificates in front of the forum backdrop":
      "Equipe recebendo certificados diante do painel do fórum",
    "Team holding certificates at the forum":
      "Equipe segurando os certificados no fórum",
    "Group photo of the project team at the forum":
      "Foto de grupo da equipe do projeto no fórum",
    "Team in the forum hall, with flags behind them":
      "Equipe no salão do fórum, com bandeiras ao fundo",
    "At the forum in Saint Petersburg": "No fórum em São Petersburgo",
    "Team seated at the conference table":
      "Equipe sentada à mesa de conferência",
    "Team selfie in the conference room":
      "Selfie da equipe na sala de conferência",
    "The historic conference room at the Mining University":
      "A histórica sala de conferências da Universidade de Mineração",
    "Team at the lectern with a Terra Ingenium winner diploma and a Sankofa drawing":
      "Equipe no púlpito com um diploma de vencedor do Terra Ingenium e um desenho de Sankofa",
    "Team on stage in front of the flags":
      "Equipe no palco diante das bandeiras",
    "A handshake at the forum": "Um aperto de mãos no fórum",
    "The PhosAgro exhibit at the forum": "O estande da PhosAgro no fórum",
    "The entrance of the Mining University":
      "A entrada da Universidade de Mineração",
    "Palace Square in Saint Petersburg": "Praça do Palácio, em São Petersburgo",
    "John in a hard hat at the Sablino Training and Research Site, with a drilling truck behind him":
      "John de capacete no Sítio de Treinamento e Pesquisa de Sablino, com um caminhão de perfuração atrás",
    "The Sablino Training and Research Site":
      "O Sítio de Treinamento e Pesquisa de Sablino",
    "At the Sablino Training and Research Site":
      "No Sítio de Treinamento e Pesquisa de Sablino",
    "John at a drilling rig at Sablino":
      "John em uma sonda de perfuração em Sablino",
    "A drilling simulator at the Mining University":
      "Um simulador de perfuração na Universidade de Mineração",
    "John in a hard hat beside a drilling rig at Sablino":
      "John de capacete ao lado de uma sonda de perfuração em Sablino",
    "A drilling rig and pipes at the Sablino site":
      "Uma sonda de perfuração e tubos no sítio de Sablino",
    "Two visitors in hard hats checking a phone at Sablino":
      "Dois visitantes de capacete olhando um celular em Sablino",
    "John at the controls of a drilling simulator":
      "John aos comandos de um simulador de perfuração",
    "John at a drilling simulator control panel, with a rig on the screen":
      "John em um painel de controle de simulador de perfuração, com uma sonda na tela",
    "John at the drilling simulator control desk":
      "John na mesa de controle do simulador de perfuração",
    "John at the simulator joystick, with other visitors behind him":
      "John no joystick do simulador, com outros visitantes atrás",
    "John in a hard hat at the simulator console":
      "John de capacete no console do simulador",
    "John working the simulator joystick in front of a rig display":
      "John operando o joystick do simulador diante de uma tela de sonda",
    "Delegates watching a simulator demonstration with an instructor":
      "Delegados assistindo a uma demonstração do simulador com um instrutor",
    "The delegates in orange vests lined up on stage":
      "Os delegados de colete laranja enfileirados no palco",
    "Delegates holding their diplomas on the forum stage":
      "Delegados segurando seus diplomas no palco do fórum",
    "The forum participants with diplomas in front of the UNESCO backdrop":
      "Os participantes do fórum com diplomas diante do painel da UNESCO",
    "The team at the library lectern, holding diplomas and drawings":
      "A equipe no púlpito da biblioteca, com diplomas e desenhos",
    "Delegates at the long table in the library":
      "Delegados à longa mesa da biblioteca",
    "Delegates laughing at the conference table":
      "Delegados rindo à mesa de conferência",
    "Two delegates in orange vests at a table":
      "Dois delegados de colete laranja a uma mesa",
    "Delegates in orange vests in the audience":
      "Delegados de colete laranja na plateia",
    "The group in a hall of the university museum":
      "O grupo em um salão do museu da universidade",
    "John in front of a painted landscape in the university museum":
      "John diante de uma paisagem pintada no museu da universidade",
    "John and new friends at a reception table":
      "John e novos amigos em uma mesa de recepção",
    "The delegation in a corridor with an exhibition wall":
      "A delegação em um corredor com um painel de exposição",
    "John and student hosts in a lecture hall":
      "John e anfitriões estudantes em um auditório",
    "Delegates posing with student hosts":
      "Delegados posando com os estudantes anfitriões",
    "John with two Russian students and a gift bag":
      "John com dois estudantes russos e uma sacola de brindes",
    "John in his delegate vest in front of an information board":
      "John com o colete de delegado diante de um quadro de avisos",
    "John in a corridor of the university, holding a gift bag":
      "John em um corredor da universidade, segurando uma sacola de brindes",
    "The delegation on the steps of the hotel entrance":
      "A delegação nos degraus da entrada do hotel",
    "John and a friend outside a hotel in Saint Petersburg":
      "John e um amigo diante de um hotel em São Petersburgo",
    "Delegates walking along a Saint Petersburg street":
      "Delegados caminhando por uma rua de São Petersburgo",
    "A group selfie on the Neva embankment at sunset":
      "Uma selfie em grupo na margem do Neva ao pôr do sol",
    "John and two friends on the embankment with their gift bags":
      "John e dois amigos na margem com suas sacolas de brindes",
    "John with a friend beside the Neva": "John com um amigo ao lado do Neva",
    "John in a suit on a Saint Petersburg street":
      "John de terno em uma rua de São Petersburgo",
    "A selfie with a teammate in suits":
      "Uma selfie com um colega de equipe, ambos de terno",
    "Three visitors at an indoor ice rink":
      "Três visitantes em uma pista de patinação coberta",
    "John beside the training banner on countering DPRK IT worker fraud":
      "John ao lado do banner do treinamento sobre o combate à fraude de trabalhadores de TI da RPDC",
    "John at his place at the training table":
      "John em seu lugar à mesa do treinamento",
    "At the insider-threat training": "No treinamento sobre ameaças internas",
    "Participants and facilitators at the training":
      "Participantes e facilitadores no treinamento",
    "John at the Devconnect Ethereum World's Fair entrance":
      "John na entrada da Feira Mundial do Ethereum, o Devconnect",
    "John's ETHGlobal hacker badge": "O crachá de hacker da ETHGlobal de John",
    "At Devconnect in Buenos Aires": "No Devconnect, em Buenos Aires",
    "A packed session at Devconnect": "Uma sessão lotada no Devconnect",
    "At Base Africa": "No Base Africa",
    "A speaker at the Sui podium": "Um palestrante no pódio da Sui",
    "At the Sui Ghana × UEW roadshow": "No roadshow Sui Ghana × UEW",
    "Panel discussion at the roadshow": "Debate em painel no roadshow",
    "At an ICP Ghana event": "Em um evento da ICP Ghana",
    "A Motoko Playground session at the University of Education, Winneba":
      "Uma sessão do Motoko Playground na University of Education, Winneba",
    "At a Create on ICP workshop": "Em um workshop Create on ICP",
    "Participants and facilitators at a Create on ICP workshop":
      "Participantes e facilitadores em um workshop Create on ICP",
    "At a Web3 talk at the University of Education, Winneba":
      "Em uma palestra sobre Web3 na University of Education, Winneba",
    "A full hall of students at the university":
      "Um auditório cheio de estudantes na universidade",
    "At the stablecoin conference in Johannesburg":
      "Na conferência de stablecoins em Joanesburgo",
    "Builders with the Ghana flag at ETH Enugu 2025":
      "Construtores com a bandeira de Gana no ETH Enugu 2025",
    "At ETH Enugu": "No ETH Enugu",
    "During the Ethereum Ethiopia residency":
      "Durante a residência da Ethereum Ethiopia",
    "At a builder meetup": "Em um encontro de construtores",
    "At a community event": "Em um evento da comunidade",
    "A DevConnect Diaries session at AyaHQ":
      "Uma sessão do DevConnect Diaries na AyaHQ",
    "At the ETHAccra banner": "Diante do banner do ETHAccra",
  },
  es: {
    "John at the Devcon VIII India sign":
      "John junto al letrero de Devcon VIII India",
    "Devcon 8 volunteers in purple vests":
      "Voluntarios de Devcon 8 con chalecos morados",
    "At Devcon 8 in Mumbai": "En Devcon 8, en Mumbai",
    "A talk on the Devcon 8 main stage":
      "Una charla en el escenario principal de Devcon 8",
    "The audience at a Devcon 8 session":
      "El público en una sesión de Devcon 8",
    "John with a friend at the Devcon 8 sign":
      "John con un amigo junto al letrero de Devcon 8",
    "Friends at Devcon 8": "Amigos en Devcon 8",
    "An evening at Devcon 8": "Una noche en Devcon 8",
    "John in an orange shirt in front of the Devcon India sign":
      "John con camisa naranja frente al letrero de Devcon India",
    "Three friends posing at a colourful Devcon 8 backdrop":
      "Tres amigos posando frente a un fondo colorido de Devcon 8",
    "Friends in the garden outside the Devcon 8 venue":
      "Amigos en el jardín fuera del recinto de Devcon 8",
    "Two Devcon 8 volunteers, one in a pink vest":
      "Dos voluntarios de Devcon 8, uno con chaleco rosa",
    "John in a Devcon 8 volunteer vest, taking a mirror selfie":
      "John con el chaleco de voluntario de Devcon 8, haciéndose un selfie en el espejo",
    "A selfie with two friends at Devcon 8":
      "Un selfie con dos amigos en Devcon 8",
    "A selfie with a fellow attendee in front of a stage":
      "Un selfie con otro asistente frente a un escenario",
    "Team receiving certificates in front of the forum backdrop":
      "Equipo recibiendo certificados frente al panel del foro",
    "Team holding certificates at the forum":
      "Equipo con los certificados en el foro",
    "Group photo of the project team at the forum":
      "Foto de grupo del equipo del proyecto en el foro",
    "Team in the forum hall, with flags behind them":
      "Equipo en la sala del foro, con banderas detrás",
    "At the forum in Saint Petersburg": "En el foro en San Petersburgo",
    "Team seated at the conference table":
      "Equipo sentado a la mesa de conferencias",
    "Team selfie in the conference room":
      "Selfie del equipo en la sala de conferencias",
    "The historic conference room at the Mining University":
      "La histórica sala de conferencias de la Universidad de Minería",
    "Team at the lectern with a Terra Ingenium winner diploma and a Sankofa drawing":
      "Equipo en el atril con un diploma de ganador de Terra Ingenium y un dibujo de Sankofa",
    "Team on stage in front of the flags":
      "Equipo en el escenario frente a las banderas",
    "A handshake at the forum": "Un apretón de manos en el foro",
    "The PhosAgro exhibit at the forum": "El stand de PhosAgro en el foro",
    "The entrance of the Mining University":
      "La entrada de la Universidad de Minería",
    "Palace Square in Saint Petersburg":
      "Plaza del Palacio, en San Petersburgo",
    "John in a hard hat at the Sablino Training and Research Site, with a drilling truck behind him":
      "John con casco en el Sitio de Formación e Investigación de Sablino, con un camión de perforación detrás",
    "The Sablino Training and Research Site":
      "El Sitio de Formación e Investigación de Sablino",
    "At the Sablino Training and Research Site":
      "En el Sitio de Formación e Investigación de Sablino",
    "John at a drilling rig at Sablino":
      "John en un equipo de perforación en Sablino",
    "A drilling simulator at the Mining University":
      "Un simulador de perforación en la Universidad de Minería",
    "John in a hard hat beside a drilling rig at Sablino":
      "John con casco junto a un equipo de perforación en Sablino",
    "A drilling rig and pipes at the Sablino site":
      "Un equipo de perforación y tuberías en el sitio de Sablino",
    "Two visitors in hard hats checking a phone at Sablino":
      "Dos visitantes con casco mirando un teléfono en Sablino",
    "John at the controls of a drilling simulator":
      "John a los mandos de un simulador de perforación",
    "John at a drilling simulator control panel, with a rig on the screen":
      "John en un panel de control de un simulador de perforación, con un equipo en la pantalla",
    "John at the drilling simulator control desk":
      "John en la mesa de control del simulador de perforación",
    "John at the simulator joystick, with other visitors behind him":
      "John en el joystick del simulador, con otros visitantes detrás",
    "John in a hard hat at the simulator console":
      "John con casco en la consola del simulador",
    "John working the simulator joystick in front of a rig display":
      "John manejando el joystick del simulador frente a una pantalla de equipo de perforación",
    "Delegates watching a simulator demonstration with an instructor":
      "Delegados viendo una demostración del simulador con un instructor",
    "The delegates in orange vests lined up on stage":
      "Los delegados con chalecos naranjas alineados en el escenario",
    "Delegates holding their diplomas on the forum stage":
      "Delegados con sus diplomas en el escenario del foro",
    "The forum participants with diplomas in front of the UNESCO backdrop":
      "Los participantes del foro con diplomas frente al panel de la UNESCO",
    "The team at the library lectern, holding diplomas and drawings":
      "El equipo en el atril de la biblioteca, con diplomas y dibujos",
    "Delegates at the long table in the library":
      "Delegados en la larga mesa de la biblioteca",
    "Delegates laughing at the conference table":
      "Delegados riendo en la mesa de conferencias",
    "Two delegates in orange vests at a table":
      "Dos delegados con chalecos naranjas en una mesa",
    "Delegates in orange vests in the audience":
      "Delegados con chalecos naranjas entre el público",
    "The group in a hall of the university museum":
      "El grupo en una sala del museo de la universidad",
    "John in front of a painted landscape in the university museum":
      "John frente a un paisaje pintado en el museo de la universidad",
    "John and new friends at a reception table":
      "John y nuevos amigos en una mesa de recepción",
    "The delegation in a corridor with an exhibition wall":
      "La delegación en un pasillo con un panel de exposición",
    "John and student hosts in a lecture hall":
      "John y anfitriones estudiantes en un auditorio",
    "Delegates posing with student hosts":
      "Delegados posando con los estudiantes anfitriones",
    "John with two Russian students and a gift bag":
      "John con dos estudiantes rusos y una bolsa de regalos",
    "John in his delegate vest in front of an information board":
      "John con su chaleco de delegado frente a un tablón de información",
    "John in a corridor of the university, holding a gift bag":
      "John en un pasillo de la universidad, con una bolsa de regalos",
    "The delegation on the steps of the hotel entrance":
      "La delegación en las escaleras de la entrada del hotel",
    "John and a friend outside a hotel in Saint Petersburg":
      "John y un amigo frente a un hotel en San Petersburgo",
    "Delegates walking along a Saint Petersburg street":
      "Delegados caminando por una calle de San Petersburgo",
    "A group selfie on the Neva embankment at sunset":
      "Un selfie grupal en el malecón del Nevá al atardecer",
    "John and two friends on the embankment with their gift bags":
      "John y dos amigos en el malecón con sus bolsas de regalos",
    "John with a friend beside the Neva": "John con un amigo junto al Nevá",
    "John in a suit on a Saint Petersburg street":
      "John de traje en una calle de San Petersburgo",
    "A selfie with a teammate in suits":
      "Un selfie con un compañero de equipo, ambos de traje",
    "Three visitors at an indoor ice rink":
      "Tres visitantes en una pista de patinaje cubierta",
    "John beside the training banner on countering DPRK IT worker fraud":
      "John junto al banner de la formación sobre cómo combatir el fraude de trabajadores de TI de la RPDC",
    "John at his place at the training table":
      "John en su sitio en la mesa de la formación",
    "At the insider-threat training": "En la formación sobre amenazas internas",
    "Participants and facilitators at the training":
      "Participantes y facilitadores en la formación",
    "John at the Devconnect Ethereum World's Fair entrance":
      "John en la entrada de la Feria Mundial de Ethereum, Devconnect",
    "John's ETHGlobal hacker badge":
      "La credencial de hacker de ETHGlobal de John",
    "At Devconnect in Buenos Aires": "En Devconnect, en Buenos Aires",
    "A packed session at Devconnect": "Una sesión llena en Devconnect",
    "At Base Africa": "En Base Africa",
    "A speaker at the Sui podium": "Un ponente en el podio de Sui",
    "At the Sui Ghana × UEW roadshow": "En el roadshow Sui Ghana × UEW",
    "Panel discussion at the roadshow": "Debate en panel en el roadshow",
    "At an ICP Ghana event": "En un evento de ICP Ghana",
    "A Motoko Playground session at the University of Education, Winneba":
      "Una sesión de Motoko Playground en la University of Education, Winneba",
    "At a Create on ICP workshop": "En un taller Create on ICP",
    "Participants and facilitators at a Create on ICP workshop":
      "Participantes y facilitadores en un taller Create on ICP",
    "At a Web3 talk at the University of Education, Winneba":
      "En una charla sobre Web3 en la University of Education, Winneba",
    "A full hall of students at the university":
      "Un auditorio lleno de estudiantes en la universidad",
    "At the stablecoin conference in Johannesburg":
      "En la conferencia de stablecoins en Johannesburgo",
    "Builders with the Ghana flag at ETH Enugu 2025":
      "Constructores con la bandera de Ghana en ETH Enugu 2025",
    "At ETH Enugu": "En ETH Enugu",
    "During the Ethereum Ethiopia residency":
      "Durante la residencia de Ethereum Ethiopia",
    "At a builder meetup": "En un encuentro de constructores",
    "At a community event": "En un evento de la comunidad",
    "A DevConnect Diaries session at AyaHQ":
      "Una sesión de DevConnect Diaries en AyaHQ",
    "At the ETHAccra banner": "Frente al banner de ETHAccra",
  },
};

/** The events in the visitor's language. Anything without a translation stays in English. */
export function localizedEvents(locale: Locale): readonly GalleryEvent[] {
  if (locale === "en") return GALLERY_EVENTS;
  const text = EVENT_TEXT[locale];
  const alts = ALT_TEXT[locale];
  return GALLERY_EVENTS.map((event) => {
    const t = text[event.slug];
    return {
      ...event,
      title: t?.title ?? event.title,
      when: event.when ? (t?.when ?? event.when) : undefined,
      where: event.where ? (t?.where ?? event.where) : undefined,
      summary: t?.summary ?? event.summary,
      photos: event.photos.map((p) => ({ ...p, alt: alts[p.alt] ?? p.alt })),
    };
  });
}
