import type { ImageMetadata } from 'astro';
import group from '../assets/images/teams/group.webp';
import firstTeam from '../assets/images/teams/team-a.webp';
import type { languages } from '../i18n';
import { showJuvenil, teams } from './teams';

type Localized = Record<keyof typeof languages, string>;

interface Story {
    id: string;
    published?: boolean;
    title: Localized;
    categoryId: string;
    date: string;
    photo?: ImageMetadata;
    focusY?: number;
    result?: {
        round?: number;
        home: string;
        away: string;
        score: [number, number];
    };
    lead: Localized;
    paragraphs: {
        text: Localized;
        source?: { name: string; url: string };
    }[];
    closing?: Localized;
}

const articles: Story[] = [
    {
        published: showJuvenil,
        id: 'el-club-creix-amb-dos-nous-equips',
        title: {
            ca: 'El club creix amb dos nous equips',
            es: 'El club crece con dos nuevos equipos',
            en: 'The club grows with two new teams',
        },
        categoryId: 'club',
        date: '2026-09-30',
        photo: group,
        focusY: 40,
        lead: {
            ca: 'El Club Futsal Altafulla enceta la temporada 2026/27 amb la incorporació del Sènior B i el Juvenil.',
            es: 'El Club Futsal Altafulla arranca la temporada 2026/27 con la incorporación del Sénior B y el Juvenil.',
            en: 'Club Futsal Altafulla kicks off the 2026/27 season with two new sides, Senior B and the U19s.',
        },
        paragraphs: [
            {
                text: {
                    ca: 'Quan vam començar aquesta aventura l’any 2024, teníem molt clar que volíem fer créixer el futbol sala al nostre poble. Dos anys després, fem un pas més en aquesta direcció.',
                    es: 'Cuando empezamos esta aventura en 2024, teníamos muy claro que queríamos hacer crecer el fútbol sala en nuestro pueblo. Dos años después, damos un paso más en esa dirección.',
                    en: 'When we started out in 2024, we knew we wanted to help futsal grow in our town. Two years on, we’re taking another step towards that goal.',
                },
            },
            {
                text: {
                    ca: 'Aquesta temporada, el club passa d’un a tres equips amb la creació del Sènior B i el Juvenil, que acompanyaran el primer equip en el seu debut a Primera Catalana.',
                    es: 'Esta temporada, el club pasa de uno a tres equipos con la creación del Sénior B y el Juvenil, que acompañarán al primer equipo en su debut en Primera Catalana.',
                    en: 'This season, we’re growing from one team to three. Senior B and the U19s join the club as the first team makes its debut in Primera Catalana.',
                },
                source: {
                    name: 'altafullaradio.cat',
                    url: 'https://altafullaradio.cat/esport/el-juvenil-del-cfs-altafulla-ja-coneix-el-calendari-de-segona-divisio_n11920',
                },
            },
            {
                text: {
                    ca: 'Amb la incorporació del filial, volem donar continuïtat a més jugadors dins del club. Amb el Juvenil, posem la primera pedra del nostre futbol sala formatiu i obrim les portes a una nova generació de jugadors.',
                    es: 'Con la incorporación del filial, queremos dar continuidad a más jugadores dentro del club. Con el Juvenil, ponemos la primera piedra de nuestro fútbol sala formativo y abrimos las puertas a una nueva generación de jugadores.',
                    en: 'Our new reserve side will give more players the chance to keep playing for the club. The U19s mark the start of our youth programme, opening the door to a new generation of players.',
                },
            },
            {
                text: {
                    ca: 'Ens espera una temporada plena de reptes, aprenentatges i, sobretot, molta il·lusió.',
                    es: 'Nos espera una temporada llena de retos, aprendizajes y, sobre todo, mucha ilusión.',
                    en: 'We’ve got a season of challenges ahead, plenty to learn and, above all, so much to look forward to.',
                },
            },
        ],
        closing: {
            ca: 'Tres equips. Un mateix escut. Un poble. Un club.',
            es: 'Tres equipos. Un mismo escudo. Un pueblo. Un club.',
            en: 'Three teams. One crest. One town. One club.',
        },
    },
    {
        id: 'campions-de-lliga',
        title: {
            ca: 'Campions de lliga!',
            es: '¡Campeones de liga!',
            en: 'League champions!',
        },
        categoryId: 'primer-equip',
        date: '2026-05-11',
        photo: firstTeam,
        focusY: 13,
        result: {
            home: 'CFS Altafulla',
            away: 'Torredembarra Futsal CE',
            score: [12, 1],
        },
        lead: {
            ca: 'El Club Futsal Altafulla es proclama campió de lliga i aconsegueix l’ascens a Primera Catalana en la seva segona temporada d’història.',
            es: 'El Club Futsal Altafulla se proclama campeón de liga y consigue el ascenso a Primera Catalana en la segunda temporada de su historia.',
            en: 'In only its second season, Club Futsal Altafulla has won the league and earned promotion to Primera Catalana.',
        },
        paragraphs: [
            {
                text: {
                    ca: 'El que fa dos anys era el somni d’uns nois del poble, avui és una realitat. Després de mesos de treball, esforç i compromís, ens hem proclamat campions del Grup 11 de Segona Catalana.',
                    es: 'Lo que hace dos años era el sueño de unos chicos del pueblo hoy es una realidad. Después de meses de trabajo, esfuerzo y compromiso, nos hemos proclamado campeones del Grupo 11 de Segunda Catalana.',
                    en: 'Two years ago, this was a dream shared by a few local lads. Today it’s a reality. After months of hard work and dedication, we’ve won Group 11 of Segona Catalana.',
                },
            },
            {
                text: {
                    ca: 'I quina millor manera de fer-ho que a casa, davant la nostra afició i amb una victòria contundent per 12-1 en el derbi contra el Torredembarra Futsal CE.',
                    es: 'Y qué mejor manera de hacerlo que en casa, ante nuestra afición y con una victoria contundente por 12-1 en el derbi contra el Torredembarra Futsal CE.',
                    en: 'What better way to win it than at home, in front of our fans, with a resounding 12–1 derby victory over Torredembarra Futsal CE?',
                },
                source: {
                    name: 'altafullaradio.cat',
                    url: 'https://altafullaradio.cat/esport/el-cfs-altafulla-goleja-al-torredembarra-futsal-i-es-proclama-campio-de-lliga-12-1_n11538',
                },
            },
            {
                text: {
                    ca: 'Aquest títol és de tots. Dels jugadors, del cos tècnic, dels patrocinadors i, sobretot, de totes les persones que ens heu acompanyat des del primer dia.',
                    es: 'Este título es de todos. De los jugadores, del cuerpo técnico, de los patrocinadores y, sobre todo, de todas las personas que nos habéis acompañado desde el primer día.',
                    en: 'This title belongs to everyone. To the players, the coaching staff, the sponsors and, above all, everyone who’s been with us from day one.',
                },
            },
            {
                text: {
                    ca: 'Gràcies per creure en aquest projecte quan tot just començava.',
                    es: 'Gracias por creer en este proyecto cuando apenas empezaba.',
                    en: 'Thank you for believing in this club when we were just getting started.',
                },
            },
        ],
        closing: {
            ca: 'Som campions. Som de Primera. Som l’Altafulla.',
            es: 'Somos campeones. Somos de Primera. Somos el Altafulla.',
            en: 'We’re champions. We’re in Primera. We’re Altafulla.',
        },
    },
];

const published = articles.filter((article) => article.published !== false);

const allCategories = [
    ...teams.map(({ id, name }) => ({ id, name })),
    { id: 'club', name: { ca: 'Club', es: 'Club', en: 'Club' } },
];

export const categories = allCategories.filter((category) =>
    published.some((article) => article.categoryId === category.id)
);

export const stories = published
    .toSorted((a, b) => b.date.localeCompare(a.date))
    .map((article) => ({
        ...article,
        category: categories.find(
            (category) => category.id === article.categoryId
        )!.name,
    }));
