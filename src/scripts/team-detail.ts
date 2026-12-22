import { localeCode } from '../i18n';
import { matchDate } from '../lib/matches.mjs';
import { teamMatches } from '../lib/team-matches';

const list = document.querySelector<HTMLElement>('[data-team-matches]');

// A static build can be served after the next matchday has passed.
function updateMatches() {
    const today = matchDate();
    if (!list || list.dataset.today === today || document.hidden) return;
    const template = list.querySelector<HTMLElement>('.game')!;
    const games = teamMatches(
        JSON.parse(list.dataset.games!),
        localeCode(document.documentElement.lang),
        today
    );
    list.replaceChildren(
        ...games.map((game) => {
            const row = template.cloneNode(true) as HTMLElement;
            row.toggleAttribute('data-upcoming', game.upcoming);
            row.querySelector('[data-label]')!.textContent = game.label;
            const date = row.querySelector('time')!;
            date.dateTime = game.date;
            date.textContent = game.displayDate;
            const [home, score, away] = row.querySelectorAll('.score > *');
            home.textContent = game.home;
            score.textContent = game.value;
            away.textContent = game.away;
            row.querySelector('[data-round]')!.textContent = String(
                game.matchday
            );
            row.querySelector('p')!.textContent = game.venue ?? '';
            return row;
        })
    );
    list.dataset.today = today;
}

updateMatches();
document.addEventListener('visibilitychange', updateMatches);

const links = document.querySelectorAll<HTMLAnchorElement>(
    '.team-detail .sections a'
);
const observer = new IntersectionObserver(
    ([entry]) => {
        const active =
            entry.isIntersecting || entry.boundingClientRect.top < 0
                ? '#matches'
                : '#players';
        for (const link of links) {
            if (link.hash === active)
                link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        }
    },
    { rootMargin: '0px 0px -55% 0px' }
);
observer.observe(document.getElementById('matches')!);

// Cover the scrolling content behind the fixed mobile header once the tabs stick.
const sections = document.querySelector<HTMLElement>('.team-detail .sections')!;
const coverObserver = new IntersectionObserver(
    ([entry]) => {
        sections.classList.toggle(
            'pinned',
            entry.boundingClientRect.bottom <= 80
        );
    },
    { rootMargin: '-80px 0px 0px' }
);
coverObserver.observe(document.querySelector('.team-detail .cover')!);

if (import.meta.hot) {
    import.meta.hot.dispose(() => {
        observer.disconnect();
        coverObserver.disconnect();
        document.removeEventListener('visibilitychange', updateMatches);
    });
}
