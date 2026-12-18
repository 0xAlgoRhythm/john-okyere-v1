import { type AboutPage, defaultAboutPage } from "@/lib/content/about-page";
import type { TranslatedLocale } from "@/lib/content/site-text";

/**
 * Built-in Portuguese and Spanish versions of the /about page, used until a
 * translated version is saved at /admin/about. Photos and order follow the
 * English defaults; only the words change.
 */

function withText(texts: {
  headline: string;
  intro: string;
  story: { period: string; title: string; text: string; caption: string }[];
  education: { credential: string; detail: string }[];
}): AboutPage {
  return {
    ...defaultAboutPage,
    headline: texts.headline,
    intro: texts.intro,
    story: defaultAboutPage.story.map((chapter, i) => ({
      ...chapter,
      ...texts.story[i],
    })),
    education: defaultAboutPage.education.map((item, i) => ({
      ...item,
      ...texts.education[i],
    })),
  };
}

export const defaultAboutPageTranslations: Record<TranslatedLocale, AboutPage> =
  {
    pt: withText({
      headline:
        "Engenheiro, professor e criador de produtos, de Gana para o mundo.",
      intro:
        "Sou um engenheiro de software ganês que constrói produtos com **IA** e **on-chain**. Estudo Ciência da Computação, já ensinei centenas de desenvolvedores a escrever contratos inteligentes e lancei produtos em hackathons e startups pela África e além. Hoje divido meu tempo entre Gana e o Brasil. Esta página conta essa história com mais detalhes.",
      story: [
        {
          period: "2024",
          title: "Aprendendo em público",
          text: "Enquanto estudava Ciência da Computação, fiz três estágios seguidos: engenharia de nuvem na AmaliTech, cibersegurança na Pinnacle Labs e machine learning na Trestle Academy. Cada um me mostrou uma camada diferente de como sistemas reais são construídos e protegidos.",
          caption: "Google Cloud Roadshow, Google Accra",
        },
        {
          period: "2025",
          title: "Ensinando o que aprendi",
          text: "Como embaixador do ICP Hubs Ghana, fui mentor de mais de 200 estudantes e desenvolvedores. Conduzi um bootcamp de contratos inteligentes de três dias na UCC e ensinei Rust e Motoko na UEW, e as turmas lançaram mais de 40 protótipos.",
          caption:
            "Conduzindo o bootcamp de contratos inteligentes da ICP na UCC",
        },
        {
          period: "Início de 2025",
          title: "Construindo pela África",
          text: "Participei da residência de builders ETHiopia e do fellowship ETH Enugu, fiz hackathons com builders de todo o continente e dei uma palestra principal em Enugu sobre como preparar builders africanos para criar soluções de impacto.",
          caption: "Builder residente no ETHiopia",
        },
        {
          period: "2025",
          title: "Engenheiro fundador",
          text: "Na CredAxis, construí uma plataforma descentralizada de verificação de históricos acadêmicos na Base. Instituições emitem credenciais à prova de fraude, estudantes são donos dos próprios registros e empregadores os verificam em segundos.",
          caption: "Apresentando no bootcamp de desenvolvedores Sui na AyaHQ",
        },
        {
          period: "Fim de 2025",
          title: "No palco global",
          text: "Fui ao Devconnect em Buenos Aires como bolsista AOC e fellow de ZK da Dev3Pack, apresentei um projeto no ETHGlobal Argentina e participei de um painel com líderes de governo no Africa Blockchain Summit, em Joanesburgo.",
          caption: "Turma de bolsistas africanos no Devconnect Argentina",
        },
        {
          period: "Agora",
          title: "Construindo o que vem a seguir",
          text: "Hoje sou líder técnico na Kayaba Labs, construindo produtos de IA e on-chain que as pessoas realmente usam, e continuo reservando tempo para ensinar e palestrar na comunidade.",
          caption: "Mesa-redonda no roadshow Sui Ghana × UEW",
        },
      ],
      education: [
        {
          credential: "Bacharelado em Ciência da Computação",
          detail: "Graduação online, cursada junto com estágios e projetos.",
        },
        { credential: "Bolsista", detail: "" },
        {
          credential: "Bolsista",
          detail: "Fundamentos de nuvem, Linux, redes e segurança.",
        },
        {
          credential: "Bolsista de ZK e fellow residente",
          detail: "Criptografia de conhecimento zero e sistemas de provas.",
        },
        { credential: "Bolsista AOC", detail: "" },
      ],
    }),
    es: withText({
      headline:
        "Ingeniero, profesor y creador de productos, de Ghana para el mundo.",
      intro:
        "Soy un ingeniero de software ghanés que construye productos con **IA** y **on-chain**. Estudio Ciencias de la Computación, he enseñado a cientos de desarrolladores a escribir contratos inteligentes y he lanzado productos en hackathons y startups en África y más allá. Hoy reparto mi tiempo entre Ghana y Brasil. Esta página cuenta esa historia con más detalle.",
      story: [
        {
          period: "2024",
          title: "Aprendiendo en público",
          text: "Mientras estudiaba Ciencias de la Computación, hice tres pasantías seguidas: ingeniería en la nube en AmaliTech, ciberseguridad en Pinnacle Labs y machine learning en Trestle Academy. Cada una me mostró una capa distinta de cómo se construyen y se protegen los sistemas reales.",
          caption: "Google Cloud Roadshow, Google Accra",
        },
        {
          period: "2025",
          title: "Enseñando lo que aprendí",
          text: "Como embajador de ICP Hubs Ghana, fui mentor de más de 200 estudiantes y desarrolladores. Dirigí un bootcamp de contratos inteligentes de tres días en la UCC y enseñé Rust y Motoko en la UEW, y los grupos lanzaron más de 40 prototipos.",
          caption:
            "Dirigiendo el bootcamp de contratos inteligentes de ICP en la UCC",
        },
        {
          period: "Inicios de 2025",
          title: "Construyendo en África",
          text: "Participé en la residencia de builders ETHiopia y en el fellowship ETH Enugu, hice hackathons con builders de todo el continente y di una charla principal en Enugu sobre cómo preparar a los builders africanos para crear soluciones de impacto.",
          caption: "Builder residente en ETHiopia",
        },
        {
          period: "2025",
          title: "Ingeniero fundador",
          text: "En CredAxis construí una plataforma descentralizada de verificación de certificados académicos en Base. Las instituciones emiten credenciales a prueba de fraude, los estudiantes son dueños de sus registros y los empleadores los verifican en segundos.",
          caption:
            "Presentando en el bootcamp de desarrolladores de Sui en AyaHQ",
        },
        {
          period: "Finales de 2025",
          title: "En el escenario global",
          text: "Fui a Devconnect en Buenos Aires como becario AOC y fellow de ZK de Dev3Pack, presenté un proyecto en ETHGlobal Argentina y participé en un panel con líderes de gobierno en el Africa Blockchain Summit, en Johannesburgo.",
          caption: "Grupo de becarios africanos en Devconnect Argentina",
        },
        {
          period: "Ahora",
          title: "Construyendo lo que sigue",
          text: "Hoy soy líder técnico en Kayaba Labs, construyendo productos de IA y on-chain que la gente realmente usa, y sigo haciendo tiempo para enseñar y dar charlas en la comunidad.",
          caption: "Mesa redonda en el roadshow Sui Ghana × UEW",
        },
      ],
      education: [
        {
          credential: "Licenciatura en Ciencias de la Computación",
          detail: "Carrera en línea, cursada junto con pasantías y proyectos.",
        },
        { credential: "Becario", detail: "" },
        {
          credential: "Becario",
          detail: "Fundamentos de la nube, Linux, redes y seguridad.",
        },
        {
          credential: "Becario de ZK y fellow residente",
          detail: "Criptografía de conocimiento cero y sistemas de pruebas.",
        },
        { credential: "Becario AOC", detail: "" },
      ],
    }),
  };
