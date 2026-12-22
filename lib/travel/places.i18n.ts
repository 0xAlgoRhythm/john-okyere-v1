import type { Locale } from "@/lib/i18n/config";
import { TRAVEL_PLACES, type TravelPlace } from "@/lib/travel/places";

/**
 * Portuguese and Spanish wording for the globe places (lib/travel/places.ts).
 * The places are written in code, so their translations live here.
 * tests/translations.test.ts fails until every place has both languages.
 */

type Lang = Exclude<Locale, "en">;

export interface PlaceText {
  name: string;
  country: string;
  when: string;
  what: string[];
}

export const PLACE_TEXT: Record<Lang, Record<string, PlaceText>> = {
  pt: {
    ghana: {
      name: "Acra, Winneba e Kumasi",
      country: "Gana",
      when: "Casa",
      what: [
        "Bacharelado em Educação em TIC na University of Education, Winneba.",
        "Lecionei TIC e programação na Toase Senior High School, em Kumasi.",
        "Conduzi workshops de ICP para mais de 600 participantes na UCC e na UEW.",
        "Engenheiro de sistemas na AmaliTech e líder técnico na Kayaba Labs.",
      ],
    },
    "addis-ababa": {
      name: "Adis Abeba",
      country: "Etiópia",
      when: "jan. a fev. de 2025",
      what: [
        "Resident fellow na Ethereum Ethiopia, selecionado entre mais de 200 candidatos.",
        "Liderei uma plataforma de verificação de créditos de carbono com IA que ficou entre os 5 melhores de mais de 40 projetos.",
      ],
    },
    enugu: {
      name: "Enugu",
      country: "Nigéria",
      when: "2025",
      what: [
        "Palestra convidada sobre conhecimento zero e engenharia Web3 para construtores africanos.",
        "Terceiro lugar na trilha da Avalanche no hackathon do ETH Enugu.",
      ],
    },
    johannesburg: {
      name: "Joanesburgo",
      country: "África do Sul",
      when: "2025",
      what: [
        "Participei de um painel no Africa Blockchain Summit.",
        "Participei da conferência de stablecoins da África.",
      ],
    },
    "buenos-aires": {
      name: "Buenos Aires",
      country: "Argentina",
      when: "final de 2025",
      what: [
        "Devconnect, como um dos 20 bolsistas africanos do African Onchain Collective.",
        "Bolsista de ZK e resident fellow na Dev3Pack Global.",
        "Apresentei uma demo na ETHGlobal Argentina.",
      ],
    },
    "saint-petersburg": {
      name: "São Petersburgo",
      country: "Rússia",
      when: "outubro de 2026",
      what: [
        "Pesquisador bolsista no Fórum-Concurso Russo-Africano de Jovens Cientistas, sob os auspícios da UNESCO.",
        "Apresentei nosso framework de detecção de intrusões para IoT e SCADA na mineração na Universidade de Mineração de São Petersburgo, fundada em 1773 por decreto da imperatriz Catarina II.",
        "Visitei o Sítio de Treinamento e Pesquisa de Sablino, a estação de campo de 14 hectares da universidade, com equipamentos de perfuração e simuladores de operação de poços.",
      ],
    },
    mumbai: {
      name: "Mumbai",
      country: "Índia",
      when: "novembro de 2026",
      what: [
        "Devcon 8, como um dos 10 africanos contemplados com a bolsa do African Onchain Collective.",
        "Atuei como voluntário no evento.",
      ],
    },
    brazil: {
      name: "Brasil",
      country: "Brasil",
      when: "Agora",
      what: ["Divido meu tempo entre Gana e Brasil."],
    },
  },
  es: {
    ghana: {
      name: "Acra, Winneba y Kumasi",
      country: "Ghana",
      when: "Casa",
      what: [
        "Licenciatura en Educación en TIC en la University of Education, Winneba.",
        "Enseñé TIC y programación en la Toase Senior High School, en Kumasi.",
        "Impartí talleres de ICP para más de 600 participantes en UCC y UEW.",
        "Ingeniero de sistemas en AmaliTech y líder técnico en Kayaba Labs.",
      ],
    },
    "addis-ababa": {
      name: "Adís Abeba",
      country: "Etiopía",
      when: "ene. a feb. de 2025",
      what: [
        "Resident fellow en Ethereum Ethiopia, seleccionado entre más de 200 candidatos.",
        "Lideré una plataforma de verificación de créditos de carbono con IA que quedó entre los 5 mejores de más de 40 proyectos.",
      ],
    },
    enugu: {
      name: "Enugu",
      country: "Nigeria",
      when: "2025",
      what: [
        "Charla invitada sobre conocimiento cero e ingeniería Web3 para constructores africanos.",
        "Tercer lugar en la categoría de Avalanche del hackathon de ETH Enugu.",
      ],
    },
    johannesburg: {
      name: "Johannesburgo",
      country: "Sudáfrica",
      when: "2025",
      what: [
        "Participé en un panel en el Africa Blockchain Summit.",
        "Asistí a la conferencia de stablecoins de África.",
      ],
    },
    "buenos-aires": {
      name: "Buenos Aires",
      country: "Argentina",
      when: "finales de 2025",
      what: [
        "Devconnect, como uno de los 20 becarios africanos del African Onchain Collective.",
        "Becario de ZK y resident fellow en Dev3Pack Global.",
        "Presenté una demo en ETHGlobal Argentina.",
      ],
    },
    "saint-petersburg": {
      name: "San Petersburgo",
      country: "Rusia",
      when: "octubre de 2026",
      what: [
        "Investigador becario en el Foro-Concurso Ruso-Africano de Jóvenes Científicos, bajo los auspicios de la UNESCO.",
        "Presenté nuestro framework de detección de intrusiones para IoT y SCADA en minería en la Universidad de Minería de San Petersburgo, fundada en 1773 por decreto de la emperatriz Catalina II.",
        "Visité el Sitio de Formación e Investigación de Sablino, la estación de campo de 14 hectáreas de la universidad, con equipos de perforación y simuladores de operación de pozos.",
      ],
    },
    mumbai: {
      name: "Mumbai",
      country: "India",
      when: "noviembre de 2026",
      what: [
        "Devcon 8, como uno de los 10 africanos que recibieron la beca del African Onchain Collective.",
        "Fui voluntario en el evento.",
      ],
    },
    brazil: {
      name: "Brasil",
      country: "Brasil",
      when: "Ahora",
      what: ["Divido mi tiempo entre Ghana y Brasil."],
    },
  },
};

/** The places in the visitor's language. Anything without a translation stays in English. */
export function localizedPlaces(locale: Locale): readonly TravelPlace[] {
  if (locale === "en") return TRAVEL_PLACES;
  const text = PLACE_TEXT[locale];
  return TRAVEL_PLACES.map((place) => {
    const t = text[place.id];
    return t ? { ...place, ...t } : place;
  });
}
