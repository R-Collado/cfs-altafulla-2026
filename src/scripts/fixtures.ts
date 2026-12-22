import type { Match } from '../data/matches';
import { fixtureSummary } from '../lib/fixtures';
import { localeCode } from '../i18n';

const section = document.querySelector<HTMLElement>('#calendari');

if (section) {
    const locale = localeCode(document.documentElement.lang);
    const fields = section.querySelectorAll<HTMLElement>('[data-match]');
    let games: Match[] | undefined;
    let loading = false;

    function render(games: Match[]) {
        const summary = fixtureSummary(games, locale);
        for (const field of fields) {
            const key = field.dataset.match as keyof typeof summary;
            const value = summary[key];
            if (typeof value === 'string' && field.textContent !== value) {
                field.textContent = value;
            }
        }
        section?.classList.toggle('pending', summary.pending);
    }

    async function refresh() {
        if (loading || document.hidden) return;
        loading = true;
        try {
            const response = await fetch('/matches.json', {
                cache: 'no-cache',
            });
            if (!response.ok) return;
            const data = await response.json();
            if (Array.isArray(data)) games = data;
        } catch {
            // Keep the last available schedule while offline.
        } finally {
            loading = false;
            if (games) render(games);
        }
    }

    // Static pages can outlive their build date. Recheck while the page is open.
    refresh();
    // Align checks with the minute boundary, including local midnight.
    let timer: number;
    function scheduleRefresh() {
        timer = window.setTimeout(
            () => {
                if (games) render(games);
                refresh();
                scheduleRefresh();
            },
            60_000 - (Date.now() % 60_000)
        );
    }
    scheduleRefresh();
    document.addEventListener('visibilitychange', refresh);
    if (import.meta.hot) {
        import.meta.hot.dispose(() => {
            clearTimeout(timer);
            document.removeEventListener('visibilitychange', refresh);
        });
    }
}
