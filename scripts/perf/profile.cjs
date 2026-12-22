// Run against a static Astro build. Requires playwright-core and installed Chrome.
const { chromium } = require('playwright-core');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const zlib = require('node:zlib');
const [build = 'dist', out = 'profile', mode = 'normal', size = 'desktop'] =
    process.argv.slice(2);
const root = path.resolve(build);
const mime = {
    html: 'text/html',
    js: 'text/javascript',
    css: 'text/css',
    json: 'application/json',
    svg: 'image/svg+xml',
    webp: 'image/webp',
    woff2: 'font/woff2',
};
const server = http.createServer((req, res) => {
    const file = path.resolve(
        root,
        '.' +
            new URL(req.url, 'http://localhost').pathname.replace(
                /\/$/,
                '/index.html'
            )
    );
    if (
        !file.startsWith(root + path.sep) ||
        !fs.existsSync(file) ||
        !fs.statSync(file).isFile()
    )
        return res.writeHead(404).end();
    res.writeHead(200, {
        'Content-Type':
            mime[file.split('.').pop()] || 'application/octet-stream',
    });
    fs.createReadStream(file).pipe(res);
});
const mobile = size === 'mobile';
const width = mobile ? 390 : 1440,
    height = mobile ? 844 : 900;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function run() {
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const browser = await chromium.launch({ channel: 'chrome' });
    try {
        const page = await browser.newPage({
            viewport: { width, height },
            deviceScaleFactor: mobile ? 2 : 1,
        });
        page.on('pageerror', (err) => console.error(err.message));
        const c = await page.context().newCDPSession(page);
        let phase = 'load';
        const layers = {},
            events = [];
        c.on('LayerTree.layerTreeDidChange', ({ layers: tree }) => {
            const areas = (tree || [])
                .filter((l) => l.drawsContent)
                .map((l) => l.width * l.height)
                .sort((a, b) => b - a);
            const area = areas.reduce((s, n) => s + n, 0);
            if (area > (layers[phase]?.area || 0))
                layers[phase] = {
                    area,
                    largest: areas[0],
                    count: areas.length,
                };
        });

        await page.addInitScript((native) => {
            window.audit = {
                reads: 0,
                moves: 0,
                long: [],
                frames: [],
                callbacks: 0,
            };
            const data = window.audit;
            const rect = Element.prototype.getBoundingClientRect;
            Element.prototype.getBoundingClientRect = function () {
                if (this.classList.contains('team')) data.reads++;
                return rect.call(this);
            };
            document.addEventListener('pointermove', () => data.moves++);
            const raf = window.requestAnimationFrame.bind(window);
            window.requestAnimationFrame = (fn) =>
                raf((time) => {
                    data.callbacks++;
                    fn(time);
                });
            window.probe = () => {
                const sample = (time) => {
                    data.frames.push(time);
                    raf(sample);
                };
                raf(sample);
            };
            new PerformanceObserver((list) =>
                data.long.push(
                    ...list.getEntries().map((e) => [e.startTime, e.duration])
                )
            ).observe({ type: 'longtask', buffered: true });
            // Only bypass Lenis wheel handling for the native comparison.
            if (native)
                window.addEventListener(
                    'wheel',
                    (e) => e.stopImmediatePropagation(),
                    { capture: true, passive: true }
                );
        }, mode === 'native');
        c.on('Tracing.dataCollected', ({ value }) => events.push(...value));
        await c.send('Tracing.start', {
            categories:
                'devtools.timeline,blink.user_timing,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.frame',
            options: 'record-as-much-as-possible',
        });
        await page.goto('http://127.0.0.1:' + server.address().port + '/');
        await c.send('LayerTree.enable');
        const mark = async (name) => {
            phase = name;
            await page.evaluate((n) => {
                performance.mark('audit-' + n);
                window.audit[n] = {
                    t: performance.now(),
                    raf: window.audit.callbacks,
                    reads: window.audit.reads,
                    moves: window.audit.moves,
                    y: scrollY,
                };
            }, name);
        };
        await mark('hero');
        await wait(1900);
        const assets = await page.evaluate(() =>
            performance
                .getEntriesByType('resource')
                .map((e) => [e.name.split('/').pop(), e.encodedBodySize])
        );
        await mark('idle');
        await wait(2100);
        const anims = () =>
            page.evaluate(() =>
                document
                    .getAnimations()
                    .map((a) => [a.animationName, a.playState])
            );
        const idle = await anims();
        await page.evaluate(() => window.probe());
        await mark('wheel');
        for (let i = 0; i < 38; i++) {
            await page.mouse.wheel(0, 42);
            await wait(9);
        }
        await wait(1150);
        await mark('setup');
        const center = (sel) =>
            page.evaluate(
                (s) =>
                    document
                        .querySelector(s)
                        .scrollIntoView({ block: 'center' }),
                sel
            );
        await center('#equips');
        await wait(550);
        const rows = await page.locator('#equips .team').evaluateAll((ns) =>
            ns.map((n) => {
                const r = n.getBoundingClientRect();
                return r.top + r.height / 2;
            })
        );
        await mark('teams');
        for (let i = 0; i < 90; i++)
            await page.mouse.move(
                width * (0.5 - 0.42 * Math.cos(i / 12)),
                rows[Math.floor(i / 15) % 3] + 12 * Math.sin(i / 4)
            );
        await page.mouse.move(1, 1);
        await wait(550);
        await mark('menu');
        const toggle = page.locator('[aria-controls=drawer]');
        await toggle.evaluate((b) => b.click());
        await wait(950);
        await mark('links');
        const links = await page.locator('#primary > *').evaluateAll((ns) =>
            ns.map((n) => {
                const r = n.getBoundingClientRect();
                return [r.x + 10, r.top + r.height / 2];
            })
        );
        for (const [x, y] of [...links, ...links.reverse()]) {
            await page.mouse.move(x, y);
            await wait(65);
        }
        await mark('close');
        await toggle.evaluate((b) => b.click());
        await wait(650);
        await mark('news');
        await center('#actualitat');
        await wait(1050);
        await mark('sponsors');
        await center('#patrocinadors');
        await wait(1500);
        const visible = await anims();
        await mark('end');
        const done = new Promise((r) => c.once('Tracing.tracingComplete', r));
        await c.send('Tracing.end');
        await done;
        const data = await page.evaluate(() => window.audit);
        fs.writeFileSync(
            out + '.trace.json.gz',
            zlib.gzipSync(JSON.stringify({ traceEvents: events }), { level: 1 })
        );
        const marks = events
            .filter((e) => e.name.startsWith('audit-'))
            .sort((a, b) => a.ts - b.ts);
        const phases = {};
        for (let i = 1; i < marks.length; i++) {
            const start = marks[i - 1],
                stop = marks[i],
                name = start.name.slice(6),
                a = data[name],
                b = data[stop.name.slice(6)];
            const range = events.filter(
                (e) => e.ts >= start.ts && e.ts < stop.ts
            );
            const main = range.filter(
                (e) => e.tid === start.tid && e.pid === start.pid
            );
            const ms = (key, list = main) =>
                +(
                    list.reduce(
                        (v, e) => v + (e.name === key ? e.dur || 0 : 0),
                        0
                    ) / 1000
                ).toFixed(2);
            const count = (key, list = main) =>
                list.filter((e) => e.name === key).length;
            const frames = data.frames
                .slice(1)
                .map((v, j) => (v >= a.t && v < b.t ? v - data.frames[j] : 0))
                .filter(Boolean)
                .sort((a, b) => a - b);
            phases[name] = {
                duration: Math.round(b.t - a.t),
                raf: b.raf - a.raf,
                reads: b.reads - a.reads,
                moves: b.moves - a.moves,
                dy: b.y - a.y,
                frames: frames.length,
                p95: +(frames[Math.floor(frames.length * 0.95)] || 0).toFixed(
                    2
                ),
                over50: frames.filter((d) => d > 50).length,
                drops: count('DroppedFrame', range),
                long: data.long.filter(([t]) => t >= a.t && t < b.t).length,
                layout: ms('Layout'),
                layouts: count('Layout'),
                style: ms('UpdateLayoutTree'),
                paint: ms('Paint'),
                paints: count('Paint'),
                raster: ms('RasterTask', range),
                script: ms('FunctionCall'),
                task: ms('RunTask'),
            };
        }
        fs.writeFileSync(
            out + '.json',
            JSON.stringify(
                {
                    chrome: browser.version(),
                    size,
                    mode,
                    phases,
                    assets,
                    idle,
                    visible,
                    layers,
                    long: data.long,
                },
                null,
                2
            )
        );
        console.log(
            out,
            JSON.stringify(phases.idle),
            JSON.stringify(phases.wheel)
        );
    } finally {
        await browser.close();
    }
}
run()
    .catch((e) => {
        console.error(e);
        process.exitCode = 1;
    })
    .finally(() => server.close());
