const picker = document.querySelector('[data-team-picker]');

if (picker) {
    const links = picker.querySelectorAll('a');
    const photos = picker.parentElement!.querySelectorAll('img');

    links.forEach((link, index) => {
        function select() {
            links.forEach((item, i) => {
                item.classList.toggle('active', i === index);
                photos[i].hidden = i !== index;
            });
        }
        link.addEventListener('pointerenter', select);
        link.addEventListener('focus', select);
    });
}
