// Freeze looping CSS animations offscreen without losing their current phase.
const loops = document.querySelectorAll('.scroll-arrow, #sponsor-rows');
if (loops.length) {
    const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            entry.target.classList.toggle('in-view', entry.isIntersecting);
        }
    });
    loops.forEach((element) => observer.observe(element));

    if (import.meta.hot) {
        import.meta.hot.dispose(() => observer.disconnect());
    }
}
