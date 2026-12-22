import { matchDate } from '../lib/matches.mjs';

const calendar = document.querySelector<HTMLElement>('#calendar')!;
const tabs = calendar.querySelectorAll<HTMLButtonElement>('nav button');
const locationFilter = calendar.querySelector('select')!;
const monthTitle = calendar.querySelector('#month')!;
const previous = calendar.querySelector<HTMLButtonElement>('#prev')!;
const next = calendar.querySelector<HTMLButtonElement>('#next')!;
const days = calendar.querySelector<HTMLElement>('#days')!;
const count = calendar.querySelector<HTMLElement>('#count')!;
const empty = calendar.querySelector<HTMLElement>('#empty')!;
const groups = Array.from(
    calendar.querySelectorAll<HTMLElement>('[data-date]'),
    (element) => ({
        element,
        date: element.dataset.date!,
        games: Array.from(element.querySelectorAll('details')),
    })
);

const today = matchDate();
for (const group of groups) {
    if (group.date < today) {
        group.element
            .querySelectorAll<HTMLElement>('[data-pending]')
            .forEach((label) => (label.hidden = false));
    }
}
const first = groups[0]?.date ?? today;
const last = groups.at(-1)?.date ?? today;
const upcoming = groups.find(
    (group) =>
        group.date >= today &&
        group.games.some((game) => game.dataset.scored === 'no')
);
const locale = document.documentElement.lang;
const monthFormat = new Intl.DateTimeFormat(locale, {
    month: 'long',
    timeZone: 'UTC',
});
const weekdayFormat = new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    timeZone: 'UTC',
});

let month = (upcoming?.date ?? last).slice(0, 7);
let team = '';
let selected = '';

function changeMonth(delta: number) {
    const date = new Date(month + '-01');
    date.setUTCMonth(date.getUTCMonth() + delta);
    month = date.toISOString().slice(0, 7);
    refresh();
}

function showGames() {
    let total = 0;
    for (const group of groups) {
        const games = group.games.filter((game) => !game.hidden);
        group.element.hidden =
            !games.length || (!!selected && group.date !== selected);
        if (!group.element.hidden) total += games.length;
    }
    for (const button of days.querySelectorAll('button')) {
        button.setAttribute('aria-pressed', String(button.value === selected));
    }
    count.textContent =
        total + ' ' + (total === 1 ? count.dataset.one : count.dataset.many);
    empty.hidden = total > 0;
    const available =
        !team ||
        groups.some((group) =>
            group.games.some((game) => game.dataset.team === team)
        );
    empty.textContent = (
        available ? empty.dataset.empty : empty.dataset.unavailable
    )!;
}

function refresh() {
    selected = '';
    for (const tab of tabs)
        tab.setAttribute('aria-pressed', String(tab.value === team));
    const activeDays = new Map<string, string>();
    for (const group of groups) {
        for (const game of group.games) {
            game.hidden =
                !group.date.startsWith(month) ||
                (!!team && game.dataset.team !== team) ||
                (!!locationFilter.value &&
                    game.dataset.side !== locationFilter.value);
            if (!game.hidden)
                activeDays.set(
                    group.date,
                    group.element.querySelector('time')!.textContent!
                );
        }
    }

    const start = new Date(month + '-01');
    monthTitle.textContent =
        monthFormat.format(start) + ' ' + start.getUTCFullYear();
    previous.disabled = month <= first.slice(0, 7);
    next.disabled = month >= last.slice(0, 7);
    const grid = document.createDocumentFragment();
    // Monday first, independent of the visitor's time zone.
    for (let i = 0; i < 7; i++) {
        const label = document.createElement('small');
        label.textContent = weekdayFormat
            .format(Date.UTC(2024, 0, 1 + i))
            .slice(0, 2);
        grid.append(label);
    }
    const length = new Date(
        Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0)
    ).getUTCDate();
    for (let day = 1; day <= length; day++) {
        const date = month + '-' + String(day).padStart(2, '0');
        const label = activeDays.get(date);
        const cell = document.createElement(label ? 'button' : 'span');
        if (cell instanceof HTMLButtonElement && label) {
            cell.value = date;
            cell.setAttribute('aria-label', label);
        }
        if (day === 1)
            cell.style.gridColumnStart = String(
                ((start.getUTCDay() + 6) % 7) + 1
            );
        cell.textContent = String(day);
        grid.append(cell);
    }
    days.replaceChildren(grid);
    showGames();
}

tabs.forEach(
    (tab) =>
        (tab.onclick = () => {
            team = tab.value;
            refresh();
        })
);
previous.onclick = () => changeMonth(-1);
next.onclick = () => changeMonth(1);
locationFilter.onchange = refresh;
days.onclick = ({ target }) => {
    if (!(target instanceof HTMLButtonElement)) return;
    selected = selected === target.value ? '' : target.value;
    showGames();
};
refresh();

// Start a fresh animation before paint, including rapid close/reopen cycles.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const detailsObserver = new MutationObserver((changes) => {
    for (const { target } of changes) {
        if (!(target instanceof HTMLDetailsElement)) continue;
        const panel = target.querySelector<HTMLElement>('.panel')!;
        panel.getAnimations().forEach((animation) => animation.cancel());
        if (!target.open || reducedMotion.matches) continue;

        panel.animate(
            [
                {
                    gridTemplateRows: '0fr',
                    opacity: 0,
                    transform: 'translateY(-6px)',
                },
                {
                    gridTemplateRows: '1fr',
                    opacity: 1,
                    transform: 'translateY(0)',
                },
            ],
            { duration: 240, easing: 'cubic-bezier(0.22, 0.74, 0.18, 1)' }
        );
    }
});
detailsObserver.observe(calendar, { subtree: true, attributeFilter: ['open'] });

if (import.meta.hot) {
    import.meta.hot.dispose(() => detailsObserver.disconnect());
}
