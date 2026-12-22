import { getRelativeLocaleUrl } from 'astro:i18n';
import { languages, localeCode } from './index';

export const localeParams = Object.keys(languages).map((code) => ({
    locale: code === 'ca' ? undefined : code,
}));

export function teamPage(id?: string) {
    return id ? `equips/${id}/` : 'equips/';
}

export function linksFor(locale: string | undefined, pathname: string) {
    const code = localeCode(locale);
    const home = getRelativeLocaleUrl(code);
    return {
        homeSection: (id: string) => `${pathname === home ? '' : home}#${id}`,
        team: (id?: string) => getRelativeLocaleUrl(code, teamPage(id)),
    };
}
