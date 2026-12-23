const picker = document.querySelector<HTMLElement>('[data-team-picker]');
const detail = document.querySelector<HTMLElement>('.team-detail');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const easing = 'cubic-bezier(.22, 1, .36, 1)';

if (picker) initPicker(picker);

function initPicker(picker: HTMLElement) {
    const links = picker.querySelectorAll('a');
    const photos = picker.parentElement!.querySelectorAll('img');
    const vertical = matchMedia('(max-width: 760px)');
    let selected = 0;
    let wipe: Animation | undefined;

    function align() {
        picker.style.setProperty('--offset', links[selected].offsetTop + 'px');
    }

    function select(index: number, instant = false) {
        if (index === selected) return;
        const previous = selected;
        const forward = index > previous;
        selected = index;
        wipe?.cancel();
        if (!instant) picker.dataset.interactive = '';
        align();
        picker.style.setProperty('--selected', String(index));
        links.forEach((link, i) => {
            link.classList.toggle('active', i === index);
            photos[i].hidden = i !== index && i !== previous;
            photos[i].style.zIndex = i === index ? '2' : '1';
        });

        if (instant || reduced.matches) {
            photos[previous].hidden = true;
            return;
        }

        const mask = vertical.matches
            ? forward
                ? '0 0 100% 0'
                : '100% 0 0 0'
            : forward
              ? '0 100% 0 0'
              : '0 0 0 100%';
        wipe = photos[index].animate(
            [
                { clipPath: `inset(${mask})`, transform: 'scale(1.045)' },
                { clipPath: 'inset(0)', transform: 'scale(1)' },
            ],
            { duration: 540, easing }
        );
        wipe.onfinish = () => {
            if (previous !== selected) photos[previous].hidden = true;
        };
    }

    // A cross-document transition ends before the picker leaves the page.
    // Decide once so its completion cannot restart the entrance.
    const previous = Array.from(links).findIndex(
        (link) => link.href === document.referrer
    );
    const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (previous >= 0) {
        select(previous, true);
    } else if (navigation?.type !== 'back_forward') {
        picker.closest<HTMLElement>('.team-picker')!.dataset.enter = '';
    }

    new ResizeObserver(align).observe(picker);
    links.forEach((link, index) => {
        link.addEventListener('pointerenter', (event) => {
            if (event.pointerType !== 'touch') select(index);
        });
        link.addEventListener('pointerdown', () => select(index));
        link.addEventListener('focus', () => {
            if (link.matches(':focus-visible')) select(index);
        });
        link.addEventListener('click', () => select(index));
    });
}

if (detail && !reduced.matches) {
    const tabs = Array.from(
        detail.querySelectorAll<HTMLAnchorElement>('.tabs a')
    );
    const previous = tabs.findIndex((tab) => tab.href === document.referrer);
    const current = tabs.findIndex((tab) => tab.hasAttribute('aria-current'));
    if (previous >= 0 && previous !== current) {
        document.documentElement.dataset.teamDirection =
            previous < current ? 'next' : 'prev';
    }

    // Stagger initial rows with the roster reveal, then start immediately on scroll.
    const revealAt = performance.now() + 500;
    const observer = new IntersectionObserver(
        (entries) => {
            let count = 0;
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                observer.unobserve(entry.target);
                if (reduced.matches) continue;
                entry.target.animate(
                    [
                        { opacity: 0, transform: 'translateY(12px)' },
                        { opacity: 1, transform: 'none' },
                    ],
                    {
                        duration: 350,
                        delay:
                            Math.max(0, revealAt - entry.time) +
                            Math.min(count++, 6) * 38,
                        easing,
                        fill: 'backwards',
                    }
                );
            }
        },
        { threshold: 0.03 }
    );
    detail
        .querySelectorAll('#players li, .game')
        .forEach((row) => observer.observe(row));
}
