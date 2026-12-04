const r = require('./results.json');
const med = (a) => {
  const s = [...a].sort((x, y) => x - y);
  return s[Math.floor(s.length / 2)];
};
for (const k of Object.keys(r.lcp)) {
  const s = r.lcp[k];
  const l = s.map((x) => x.lcp?.time ?? NaN);
  const ready = s.map((x) => x.sceneReadyMark).filter((x) => x != null);
  const chunkAt = s.map((x) => {
    const c = x.scripts.filter((y) => r.sceneOnlyScripts.includes(y.url));
    return c.length ? Math.min(...c.map((y) => y.at)) : null;
  });
  console.log(
    k,
    'lcp',
    l.map(Math.round).join(','),
    'median',
    Math.round(med(l)),
    'el',
    s[0].lcp?.id,
    '| load',
    Math.round(med(s.map((x) => x.nav.load))),
    '| ready',
    ready.map(Math.round).join(','),
    '| chunk@',
    chunkAt.join(','),
    '| status',
    s.map((x) => x.scene?.status).join(','),
  );
}
console.log(
  JSON.stringify(
    {
      gpu: r.gpu,
      v: r.browserVersion,
      scroll: { off: r.scroll.off.summary, on: r.scroll.on.summary },
      heap: {
        off: [r.scroll.off.heapStartMB, r.scroll.off.heapEndAfterGcMB, r.scroll.off.perCycle.map((c) => c.heapMB.toFixed(1)).join('/')],
        on: [r.scroll.on.heapStartMB, r.scroll.on.heapEndAfterGcMB, r.scroll.on.perCycle.map((c) => c.heapMB.toFixed(1)).join('/')],
        gpuMem: r.scroll.on.perCycle.map((c) => `${c.geometries}g${c.textures}t${c.programs}p`).join(' '),
      },
      top: r.scrollTop,
      stop: r.stopAtGrid,
      fb: r.fallback,
      int: r.interaction,
      chunks: r.sceneOnlyScripts.length,
    },
    null,
    1,
  ),
);
