import type { ImageMetadata } from 'astro';
import celebration from '../assets/images/celebration.webp';
import kit from '../assets/images/kit.webp';
import training from '../assets/images/training.webp';
import huddle from '../assets/images/hero-huddle.webp';
import type { languages } from '../i18n';
import { teams } from './teams';

type Localized = Record<keyof typeof languages, string>;

export const categories = [
    ...teams.map(({ id, name }) => ({ id, name })),
    { id: 'club', name: { ca: 'Club', es: 'Club', en: 'Club' } },
];

interface Story {
    id: string;
    title: Localized;
    categoryId: string;
    date: string;
    photo?: ImageMetadata;
    focusY?: number;
    result?: {
        round: number;
        home: string;
        away: string;
        score: [number, number];
    };
    lead: Localized;
    body: Localized;
    heading: Localized;
    closing: Localized;
}

const articles: Story[] = [
    {
        id: 'golejada-a-casa',
        title: {
            ca: 'Golejada a casa per seguir líders (5–0)',
            es: 'Goleada en casa para seguir líderes (5–0)',
            en: 'A 5–0 home win keeps us top',
        },
        categoryId: 'primer-equip',
        date: '2026-09-08',
        photo: celebration,
        focusY: 12,
        result: {
            round: 3,
            home: 'CFS Altafulla',
            away: 'CFS Valls',
            score: [5, 0],
        },
        lead: {
            ca: 'Dos gols abans del descans i tres a la represa van fer vibrar el Pavelló Municipal d’Altafulla.',
            es: 'Dos goles antes del descanso y tres en la segunda parte hicieron vibrar el Pabellón Municipal de Altafulla.',
            en: 'Two goals before the break and three more in the second half brought the home crowd to its feet.',
        },
        body: {
            ca: 'El primer gol va arribar en una jugada assajada. Una passada curta a la sortida d’un córner va obrir un passadís fins al segon pal, on ja esperava el nostre pivot.',
            es: 'El primer gol llegó en una jugada ensayada. Un pase corto en un córner abrió un pasillo al segundo palo, donde ya esperaba nuestro pívot.',
            en: 'The opener came straight from the training court. A short corner opened a passing lane to the far post, where our pivot was waiting.',
        },
        heading: {
            ca: 'La porteria a zero',
            es: 'La portería a cero',
            en: 'Keeping a clean sheet',
        },
        closing: {
            ca: 'Amb el 4–0, el Valls va apostar pel porter jugador. Dues aturades seguides van evitar el gol visitant i, a la contra, vam sentenciar el partit amb el cinquè.',
            es: 'Con el 4–0, el Valls apostó por el portero jugador. Dos paradas seguidas evitaron el gol visitante y a la contra sentenciamos el partido con el quinto.',
            en: 'Four down, Valls brought on a flying goalkeeper. Two quick saves kept the visitors out before we broke away to score our fifth.',
        },
    },
    {
        id: 'nova-equipacio',
        title: {
            ca: 'La nova equipació del club',
            es: 'La nueva equipación del club',
            en: 'The club’s new kit',
        },
        categoryId: 'club',
        date: '2026-09-02',
        photo: kit,
        lead: {
            ca: 'El groc torna a ser protagonista de la samarreta que vestiran els tres equips aquesta temporada.',
            es: 'El amarillo vuelve a ser protagonista de la camiseta que vestirán los tres equipos esta temporada.',
            en: 'Yellow takes centre stage on the new shirts all three squads will wear this season.',
        },
        body: {
            ca: 'Al vestidor, cada jugador ha trobat la seva samarreta penjada al lloc de sempre. El primer que hem fet ha estat girar-les per veure els dorsals.',
            es: 'En el vestuario, cada jugador encontró su camiseta en su sitio habitual. Lo primero fue darles la vuelta para ver los dorsales.',
            en: 'Each player found a shirt hanging in their usual spot in the dressing room. The first thing everyone did was turn them around to check the numbers.',
        },
        heading: {
            ca: 'L’estrena a casa',
            es: 'El estreno en casa',
            en: 'A home debut',
        },
        closing: {
            ca: 'Els tres equips es faran la primera foto amb la nova equipació al pavelló. Si teniu una samarreta groga, porteu-la i afegiu-vos a la foto de família!',
            es: 'Los tres equipos se harán la primera foto con la nueva equipación en el pabellón. Si tenéis una camiseta amarilla, ¡traedla para la foto de familia!',
            en: 'All three squads will gather at the pavilion for their first photo in the new kit. Bring a yellow shirt and join us for the club photo!',
        },
    },
    {
        id: 'repte-juvenil',
        title: {
            ca: 'El Juvenil afronta un nou repte a la lliga',
            es: 'El Juvenil afronta un nuevo reto en la liga',
            en: 'U19s face a new league challenge',
        },
        categoryId: 'juvenil',
        date: '2026-08-29',
        photo: training,
        lead: {
            ca: 'El Juvenil prepara el debut a la lliga amb dues sessions dedicades a sortir de la pressió.',
            es: 'El Juvenil prepara el debut en la liga con dos sesiones dedicadas a salir de la presión.',
            en: 'The U19s are preparing for their league opener with two sessions on beating the press.',
        },
        body: {
            ca: 'La pista s’ha dividit en tres zones. Per avançar, calia trobar un company lliure abans que arribés el segon defensor.',
            es: 'La pista se dividió en tres zonas. Para avanzar había que encontrar a un compañero libre antes de que llegara el segundo defensor.',
            en: 'The coaches split the court into three zones. To advance, players had to pick out a free teammate before a second defender arrived.',
        },
        heading: {
            ca: 'Un últim assaig',
            es: 'Un último ensayo',
            en: 'One last rehearsal',
        },
        closing: {
            ca: 'Dissabte posarem a prova les sortides de pilota en un amistós a casa. La graderia estarà oberta a les famílies.',
            es: 'El sábado pondremos a prueba la salida de balón en un amistoso en casa. La grada estará abierta a las familias.',
            en: 'Saturday’s home friendly will give the squad a chance to put those passing patterns to the test. Families are welcome in the stands.',
        },
    },
    {
        id: 'temporada-senior-b',
        title: {
            ca: 'El Sènior B prepara la nova temporada',
            es: 'El Sénior B prepara la nueva temporada',
            en: 'Senior B prepare for the new season',
        },
        categoryId: 'senior-b',
        date: '2026-08-25',
        photo: huddle,
        lead: {
            ca: 'El Sènior B torna a la pista amb quatre cares noves i dos amistosos al calendari.',
            es: 'El Sénior B vuelve a la pista con cuatro caras nuevas y dos amistosos en el calendario.',
            en: 'Senior B return to the court with four new faces and two friendlies on the calendar.',
        },
        body: {
            ca: 'Després de les presentacions, la primera sessió ha començat amb partits curts de tres contra tres. Cada cinc minuts canviàvem de companys.',
            es: 'Tras las presentaciones, la primera sesión empezó con partidos cortos de tres contra tres. Cada cinco minutos cambiábamos de compañeros.',
            en: 'After introductions, the first session began with short three-a-side games. Every five minutes the players switched teammates.',
        },
        heading: {
            ca: 'Els primers minuts',
            es: 'Los primeros minutos',
            en: 'First minutes together',
        },
        closing: {
            ca: 'El primer amistós serà a Altafulla. El segon ens portarà a jugar fora abans de començar la lliga.',
            es: 'El primer amistoso será en Altafulla. El segundo nos llevará fuera de casa antes del inicio de la liga.',
            en: 'The first friendly will be in Altafulla. The squad will then head away for a final game before the league starts.',
        },
    },
    {
        id: 'tarda-de-club',
        categoryId: 'club',
        date: '2026-08-20',
        title: {
            ca: 'Una tarda per fer club',
            es: 'Una tarde para hacer club',
            en: 'An afternoon together',
        },
        lead: {
            ca: 'Aquest dissabte, els tres equips del CFS Altafulla compartiran pista amb les famílies i l’afició.',
            es: 'Este sábado, los tres equipos del CFS Altafulla compartirán pista con las familias y la afición.',
            en: 'This Saturday, all three CFS Altafulla teams will share the court with families and supporters.',
        },
        body: {
            ca: 'Quan el Juvenil acaba d’entrenar, els sèniors tot just arriben al pavelló. Sovint només hi ha temps per saludar-se a la porta. Dissabte volem que tothom es pugui quedar una estona més.',
            es: 'Cuando el Juvenil termina de entrenar, los séniors acaban de llegar al pabellón. A menudo solo hay tiempo para saludarse en la puerta. El sábado queremos quedarnos un rato más.',
            en: 'As the U19s finish training, the senior players are just arriving. Most days there’s only time to say hello at the door. On Saturday we can stay a little longer.',
        },
        heading: {
            ca: 'Ens trobem al pavelló',
            es: 'Nos vemos en el pabellón',
            en: 'Meet us at the pavilion',
        },
        closing: {
            ca: 'Obrirem les portes a les 17 h. El Juvenil serà el primer a sortir a la pista. Després serà el torn del Sènior B i del primer equip.',
            es: 'Abriremos las puertas a las 17 h. El Juvenil será el primero en salir a la pista. Después será el turno del Sénior B y del primer equipo.',
            en: 'Doors open at 5 pm. The U19s will take the court first, followed by Senior B and the first team.',
        },
    },
];

export const stories = articles.map((article) => ({
    ...article,
    category: categories.find((category) => category.id === article.categoryId)!
        .name,
}));
