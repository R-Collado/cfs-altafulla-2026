import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';

const lenis = new Lenis();
const tick = (seconds: number) => lenis.raf(seconds * 1000);

gsap.ticker.add(tick);
gsap.ticker.lagSmoothing(0);

// Stop any ongoing momentum when the menu or a modal takes over scrolling.
function syncScrollLock() {
    if (document.querySelector('#navigation.open, dialog[open]')) {
        lenis.stop();
    } else {
        lenis.start();
    }
}

const overlays = new MutationObserver(syncScrollLock);
document.querySelectorAll('#navigation, dialog').forEach((element) => {
    overlays.observe(element, { attributeFilter: ['class', 'open'] });
});

// Let the browser handle modified clicks and links already handled by a dialog.
function scrollToAnchor(event: MouseEvent) {
    if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
    )
        return;

    const link =
        event.target instanceof Element
            ? event.target.closest<HTMLAnchorElement>('a[href^="#"]')
            : null;
    if (!link || link.target || link.hasAttribute('download')) return;

    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;

    event.preventDefault();
    syncScrollLock();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    lenis.scrollTo(target, {
        onComplete() {
            if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
            target.focus({ preventScroll: true });
        },
    });
}

document.addEventListener('click', scrollToAnchor);

if (import.meta.hot) {
    import.meta.hot.dispose(() => {
        document.removeEventListener('click', scrollToAnchor);
        overlays.disconnect();
        gsap.ticker.remove(tick);
        lenis.destroy();
    });
}
