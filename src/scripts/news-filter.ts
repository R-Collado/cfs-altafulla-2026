const archive = document.querySelector<HTMLElement>('#archive')!;
const filters = archive.querySelectorAll('button');
const stories = archive.querySelectorAll<HTMLElement>('[data-category]');

for (const filter of filters) {
    filter.onclick = () => {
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
