import { getRelativeLocaleUrl } from 'astro:i18n';
import { languages, localeCode } from './index';

export const localeParams = Object.keys(languages).map((code) => ({
    locale: code === 'ca' ? undefined : code,
}));

export const calendarPage = 'calendari/';

export function teamPage(id?: string) {
    return id ? `equips/${id}/` : 'equips/';
}

export function linksFor(locale: string | undefined, pathname: string) {
    const code = localeCode(locale);
    const home = getRelativeLocaleUrl(code);
    return {
        homeSection: (id: string) => `${pathname === home ? '' : home}#${id}`,
        calendar: getRelativeLocaleUrl(code, calendarPage),
        results: 'https://www.fcf.cat/ca/clubs/futsal-altafulla/categories/futsal-altafulla-a-as1',
        standings: 'https://www.fcf.cat/ca/competicio/2026-2027/lliga-primera-divisio-catalana-futbol-sala/tgn-gr-9/classificacio',
        team: (id?: string) => getRelativeLocaleUrl(code, teamPage(id)),
    };
}
