import celebration from '../assets/images/celebration.webp';
import kit from '../assets/images/kit.webp';
import training from '../assets/images/training.webp';

export const teams = [
    {
        id: 'primer-equip',
        name: { ca: 'Primer equip', es: 'Primer equipo', en: 'First team' },
        photo: celebration,
        focusY: 12,
    },
    {
        id: 'senior-b',
        name: { ca: 'Sènior B', es: 'Sénior B', en: 'Senior B' },
        photo: kit,
        focusY: 59,
    },
    {
        id: 'juvenil',
        name: { ca: 'Juvenil', es: 'Juvenil', en: 'U19' },
        photo: training,
        focusY: 10,
    },
];
