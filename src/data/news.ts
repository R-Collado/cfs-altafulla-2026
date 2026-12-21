import celebration from '../assets/images/celebration.webp';
import kit from '../assets/images/kit.webp';
import training from '../assets/images/training.webp';
import huddle from '../assets/images/hero-huddle.webp';

export const stories = [
    {
        id: 'golejada-a-casa',
        title: {
            ca: 'Golejada a casa per seguir líders (5–0)',
            es: 'Goleada en casa para seguir líderes (5–0)',
            en: 'A 5–0 home win keeps us top',
        },
        category: { ca: 'Primer equip', es: 'Primer equipo', en: 'First team' },
        date: '09-08',
        photo: celebration,
    },
    {
        id: 'nova-equipacio',
        title: {
            ca: 'La nova equipació del club',
            es: 'La nueva equipación del club',
            en: 'The club’s new kit',
        },
        category: { ca: 'Club', es: 'Club', en: 'Club' },
        date: '09-02',
        photo: kit,
    },
    {
        id: 'repte-juvenil',
        title: {
            ca: 'El Juvenil afronta un nou repte a la lliga',
            es: 'El Juvenil afronta un nuevo reto en la liga',
            en: 'U19s face a new league challenge',
        },
        category: { ca: 'Juvenil', es: 'Juvenil', en: 'U19' },
        date: '08-29',
        photo: training,
    },
    {
        id: 'temporada-senior-b',
        title: {
            ca: 'El Sènior B prepara la nova temporada',
            es: 'El Sénior B prepara la nueva temporada',
            en: 'Senior B prepare for the new season',
        },
        category: { ca: 'Sènior B', es: 'Sénior B', en: 'Senior B' },
        date: '08-25',
        photo: huddle,
    },
];
