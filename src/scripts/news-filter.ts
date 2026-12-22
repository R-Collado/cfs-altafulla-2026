const archive = document.querySelector<HTMLElement>('#archive')!;
const filters = archive.querySelectorAll('button');
const stories = archive.querySelectorAll<HTMLElement>('[data-category]');

// The black wipe already reveals the archive when returning from an article.
function skipEntry() {
    archive.removeAttribute('data-enter');
}

if ('activeViewTransition' in document && document.activeViewTransition) {
    skipEntry();
} else {
    window.addEventListener('pagereveal', (event) => {
        if ('viewTransition' in event && event.viewTransition) skipEntry();
    }, { once: true });
}
archive.addEventListener('focusin', skipEntry, { once: true });

for (const filter of filters) {
    filter.onclick = () => {
        skipEntry();
        for (const button of filters) {
            button.setAttribute('aria-pressed', String(button === filter));
        }
        let featured = false;
        for (const story of stories) {
            story.hidden =
                !!filter.value && filter.value !== story.dataset.category;
            const promote =
                !story.hidden && !featured && !!story.querySelector('img');
            story.classList.toggle('featured', promote);
            if (promote) featured = true;
        }
    };
}
