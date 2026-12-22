import firstTeam from '../assets/images/teams/team-a.webp';
import seniorB from '../assets/images/teams/team-b.webp';
import juvenil from '../assets/images/teams/juvenil.webp';

export const teams = [
    {
        id: 'primer-equip',
        name: { ca: 'Primer equip', es: 'Primer equipo', en: 'First team' },
        photo: firstTeam,
        focusY: 13,
    },
    {
        id: 'senior-b',
        name: { ca: 'Sènior B', es: 'Sénior B', en: 'Senior B' },
        photo: seniorB,
        focusY: 26,
    },
    {
        id: 'juvenil',
        name: { ca: 'Juvenil', es: 'Juvenil', en: 'U19' },
        photo: juvenil,
        focusY: 20,
    },
];
