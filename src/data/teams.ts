import firstTeam from '../assets/images/teams/team-a.webp';
import seniorB from '../assets/images/teams/team-b.webp';
import juvenil from '../assets/images/teams/juvenil.webp';

export const teams = [
    {
        id: 'primer-equip',
        competition: 'Primera Divisió Catalana · Grup 9',
        name: { ca: 'Primer equip', es: 'Primer equipo', en: 'First team' },
        photo: firstTeam,
        focusY: 13,
    },
    {
        id: 'senior-b',
        competition: 'Segona Divisió Catalana · Grup 11',
        name: { ca: 'Sènior B', es: 'Sénior B', en: 'Senior B' },
        photo: seniorB,
        focusY: 26,
    },
    {
        id: 'juvenil',
        competition: 'Segona Divisió Juvenil · Grup 11',
        name: { ca: 'Juvenil', es: 'Juvenil', en: 'U19' },
        photo: juvenil,
        focusY: 20,
    },
];
