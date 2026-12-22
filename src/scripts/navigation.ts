const root = document.querySelector<HTMLElement>('#navigation')!;
const drawer = root.querySelector<HTMLElement>('#drawer')!;
const toggle = root.querySelector<HTMLButtonElement>('[aria-controls]')!;
const primary = drawer.querySelector<HTMLElement>('#primary')!;
const panels = drawer.querySelectorAll<HTMLElement>('[data-panel]');
const main = document.querySelector('main')!;
const footer = document.querySelector('body > footer')!;

const nav = drawer.querySelector('nav')!;
const marker = nav.querySelector<HTMLElement>('.menu-marker')!;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function moveMarker(item: HTMLElement | null) {
    if (!item) {
        marker.hidden = true;
        return;
    }
    if (!marker.hidden && marker.parentElement === item) return;

    // Measure mid-flight so rapid changes continue from the current position.
    const previous = marker.hidden ? null : marker.getBoundingClientRect();
    marker.getAnimations().forEach((animation) => animation.cancel());
    item.append(marker);
    marker.hidden = false;

    if (!previous || reducedMotion.matches) return;
    const current = marker.getBoundingClientRect();
    const x = previous.left - current.left;
    const y = previous.top - current.top;
    marker.animate(
        [
            { transform: `translate3d(${x}px, ${y}px, 0)` },
            { transform: 'none' },
        ],
        { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
}

nav.querySelectorAll<HTMLElement>('a, button').forEach((item) => {
    item.addEventListener('pointerenter', () => moveMarker(item));
    item.addEventListener('pointerleave', (event) => {
        if (
            event.relatedTarget instanceof Element &&
            event.relatedTarget.closest('nav a, nav button')
        )
            return;
        moveMarker(nav.querySelector(':focus-visible'));
    });
    item.addEventListener('focus', () => {
        if (item.matches(':focus-visible')) moveMarker(item);
    });
    item.addEventListener('blur', (event) => {
        if (
            event.relatedTarget instanceof Node &&
            nav.contains(event.relatedTarget)
        )
            return;
        moveMarker(nav.querySelector('a:hover, button:hover'));
    });
});

function showGroup(group?: string, delay = 0) {
    moveMarker(null);
    primary.hidden = !!group;
    panels.forEach((panel) => (panel.hidden = panel.dataset.panel !== group));
    const items = nav.querySelectorAll<HTMLElement>(
        'div:not([hidden]) > :is(a, button)'
    );
    items.forEach((item, index) => {
        item.style.setProperty('--delay', `${delay + index * 33}ms`);
    });
    nav.scrollTop = 0;
}

function setOpen(open: boolean) {
    root.classList.toggle('open', open);
    main.inert = open;
    footer.toggleAttribute('inert', open);
    drawer.inert = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) showGroup(undefined, 230);
    else moveMarker(null);
    toggle.focus({ preventScroll: true });
}

toggle.onclick = () => setOpen(drawer.inert);
root.querySelector<HTMLElement>('.shade')!.onclick = () => setOpen(false);
root.querySelectorAll('a').forEach(
    (link) =>
        (link.onclick = (event) => {
            if (!drawer.inert) setOpen(false);
            const target = document.getElementById(link.hash.slice(1));
            if (target instanceof HTMLDialogElement) {
                event.preventDefault();
                target.showModal();
            }
        })
);
primary.querySelectorAll('button').forEach((button) => {
    button.onclick = () => {
        showGroup(button.dataset.group);
        drawer
            .querySelector<HTMLButtonElement>(
                '[data-panel]:not([hidden]) button'
            )!
            .focus();
    };
});
panels.forEach((panel) => {
    panel.querySelector('button')!.onclick = () => {
        showGroup();
        primary
            .querySelector<HTMLButtonElement>(
                `[data-group="${panel.dataset.panel}"]`
            )!
            .focus();
    };
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !drawer.inert) setOpen(false);
});
