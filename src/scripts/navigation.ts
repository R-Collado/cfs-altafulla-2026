const root = document.querySelector<HTMLElement>('#navigation')!;
const drawer = root.querySelector<HTMLElement>('#drawer')!;
const toggle = root.querySelector<HTMLButtonElement>('[aria-controls]')!;
const primary = drawer.querySelector<HTMLElement>('#primary')!;
const panels = drawer.querySelectorAll<HTMLElement>('[data-panel]');
const main = document.querySelector('main')!;
const footer = document.querySelector('body > footer')!;

const nav = drawer.querySelector('nav')!;
const marker = nav.querySelector<HTMLElement>('.menu-marker')!;
let markedItem: HTMLElement | null = null;

function positionMarker() {
    if (!markedItem) return;
    const row = markedItem.getBoundingClientRect();
    const center =
        row.top -
        nav.getBoundingClientRect().top +
        nav.scrollTop +
        row.height / 2;
    marker.style.transform = `translateY(${center}px)`;
}

function moveMarker(item: HTMLElement | null) {
    if (item === markedItem) return;
    markedItem = item;
    if (item) {
        // Keep one marker in the scrolling nav. CSS retargets in-flight motion.
        positionMarker();
        marker.classList.toggle('is-back', item.classList.contains('back'));
    }
    marker.hidden = !item;
}

const resize = new ResizeObserver(positionMarker);
resize.observe(nav);
if (import.meta.hot) {
    import.meta.hot.dispose(() => resize.disconnect());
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
