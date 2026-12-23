const logos = import.meta.glob<string>('../assets/logos/sponsors/*.svg', {
    eager: true,
    query: '?url&no-inline',
    import: 'default',
});
const order = new Intl.Collator('en', { numeric: true });
export const sponsors = Object.entries(logos)
    .sort(([a], [b]) => order.compare(a, b))
    .map(([path, src]) => ({
        src,
        name: path.slice(path.lastIndexOf('/') + 1, -4)
            .replace(/^\d+-/, '')
            .split('-')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' '),
    }));
