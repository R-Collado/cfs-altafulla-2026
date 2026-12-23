const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const easing = 'cubic-bezier(.22, 1, .36, 1)';

function animate(
    element: Element,
    from: Keyframe,
    duration: number,
    delay = 0
) {
    if (reduced.matches) return;
    for (const animation of element.getAnimations()) {
        if (animation.id === 'calendar') animation.cancel();
    }
    element.animate(
        [from, from.clipPath ? { clipPath: 'inset(0)' } : {}],
        {
            id: 'calendar',
            duration,
            delay,
            easing,
            fill: 'backwards',
        }
    );
}

function lift(element: Element, delay = 0, y = 14, x = 0) {
    animate(
        element,
        { opacity: 0, transform: `translate(${x}px, ${y}px)` },
        380,
        delay
    );
}

export function calendarMotion(calendar: HTMLElement) {
    const nav = calendar.querySelector('nav')!;
    const marker = nav.querySelector<HTMLElement>('.marker')!;
    const days = calendar.querySelector<HTMLElement>('#days')!;
    const empty = calendar.querySelector<HTMLElement>('#empty')!;
    const sweep = { clipPath: 'inset(0 100% 0 0)' };

    function align(move = false) {
        const tab = nav.querySelector<HTMLButtonElement>(
            '[aria-pressed="true"]'
        )!;
        const old = move ? marker.getBoundingClientRect() : null;
        const left = tab.offsetLeft;
        const width = tab.offsetWidth;
        const offset = old
            ? old.left - nav.getBoundingClientRect().left - left
            : 0;
        marker.hidden = false;
        marker.style.width = width + 'px';
        marker.style.left = left + 'px';
        if (old && width) {
            animate(
                marker,
                {
                    transform: `translateX(${offset}px) scaleX(${old.width / width})`,
                },
                360
            );
        }
    }

    const observer = new ResizeObserver(() => align());
    nav.querySelectorAll('button').forEach((tab) => observer.observe(tab));
    if (import.meta.hot) import.meta.hot.dispose(() => observer.disconnect());

    function fixtures(delay = 0) {
        lift(calendar.querySelector('#count')!, delay, 6);
        calendar
            .querySelectorAll('[data-date]:not([hidden])')
            .forEach((group, i) => {
                lift(group, delay + Math.min(i, 4) * 48, 13);
            });
        if (!empty.hidden) lift(empty, delay);
    }

    function dates(delay = 0) {
        days.querySelectorAll('button').forEach((button, i) =>
            animate(button, sweep, 255, delay + i * 30)
        );
    }

    calendar.addEventListener('click', toggleDetails);
    return {
        enter() {
            align();
            calendar.dataset.ready = '';
            if (reduced.matches) return;

            // Overlap the first reveal with the end of the fade.
            const start = 140;
            lift(calendar.querySelector('header .row')!, start);
            animate(
                calendar.querySelector('h1')!,
                {
                    clipPath: 'inset(0 0 100%)',
                    transform: 'translateY(25px)',
                },
                540,
                start + 40
            );
            lift(nav, start + 170);
            animate(marker, sweep, 360, start + 245);
            lift(calendar.querySelector('aside .row')!, start + 240);
            lift(calendar.querySelector('.legend')!, start + 420);
            Array.from(days.children).forEach((cell, i) => {
                if (!cell.matches('button'))
                    lift(cell, start + 260 + Math.floor(i / 7) * 38, 9);
            });
            dates(start + 490);
            fixtures(start + 350);
        },
        month(direction: number) {
            lift(calendar.querySelector('#month')!, 0, 0, direction * 27);
            lift(days, 15, 0, direction * 25);
            dates(125);
            fixtures(55);
        },
        team() {
            align(true);
            dates();
            fixtures(35);
        },
        filter() {
            dates();
            fixtures();
        },
        day(button: HTMLButtonElement) {
            animate(button, { transform: 'scale(.89)' }, 215);
            fixtures();
        },
    };
}

// Keep the native disclosure open until its closing animation completes.
function toggleDetails(event: MouseEvent) {
    const summary =
        event.target instanceof Element && event.target.closest('summary');
    if (!summary) return;
    const details = summary.closest('details')!;
    const panel = details.querySelector<HTMLElement>('.panel')!;
    const running = panel
        .getAnimations()
        .find((animation) => animation.id === 'disclosure');
    if (reduced.matches) {
        running?.cancel();
        return;
    }
    event.preventDefault();
    if (running) {
        running.reverse();
        return;
    }
    const closing = details.open;
    details.open = true;
    const collapsed = {
        gridTemplateRows: '0fr',
        opacity: 0,
        transform: 'translateY(-5px)',
    };
    const expanded = { gridTemplateRows: '1fr', opacity: 1, transform: 'none' };
    const animation = panel.animate(
        closing ? [expanded, collapsed] : [collapsed, expanded],
        { id: 'disclosure', duration: closing ? 200 : 295, easing }
    );
    animation.onfinish = () => {
        const reversed = animation.playbackRate < 0;
        details.open = reversed ? closing : !closing;
    };
}
