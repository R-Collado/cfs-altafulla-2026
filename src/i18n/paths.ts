import { getRelativeLocaleUrl } from 'astro:i18n';
import { languages, localeCode } from './index';

export const localeParams = Object.keys(languages).map((code) => ({
    locale: code === 'ca' ? undefined : code,
}));

export const sponsorsPage = 'patrocinadors/';
export const clubPage = 'el-club/';
export const calendarPage = 'calendari/';

export function noticePage(id: string) {
    return `legal/${id}/`;
}

export function newsPage(id?: string) {
    return id ? `actualitat/${id}/` : 'actualitat/';
}

export function teamPage(id?: string) {
    return id ? `equips/${id}/` : 'equips/';
}

export function linksFor(locale: string | undefined, pathname: string) {
    const code = localeCode(locale);
    const home = getRelativeLocaleUrl(code);
    return {
        homeSection: (id: string) => `${pathname === home ? '' : home}#${id}`,
        sponsors: getRelativeLocaleUrl(code, sponsorsPage),
        club: getRelativeLocaleUrl(code, clubPage),
        calendar: getRelativeLocaleUrl(code, calendarPage),
        results: 'https://www.fcf.cat/ca/clubs/futsal-altafulla/categories/futsal-altafulla-a-as1',
        standings: 'https://www.fcf.cat/ca/competicio/2026-2027/lliga-primera-divisio-catalana-futbol-sala/tgn-gr-9/classificacio',
        notice: (id: string) => getRelativeLocaleUrl(code, noticePage(id)),
        news: (id?: string) => getRelativeLocaleUrl(code, newsPage(id)),
        team: (id?: string) => getRelativeLocaleUrl(code, teamPage(id)),
    };
}
