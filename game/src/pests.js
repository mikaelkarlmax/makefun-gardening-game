// HARVEST VALE — pests: a hungry garden pest sometimes visits a grown crop.
// Click the pest to shoo it away; left alone it eats the crop's growth.
export function maybeSpawnPest(state, rng) {
  if (state.plots.some((p) => p.pest)) return false;
  if (rng() > 0.14) return false;
  const grown = state.plots
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => p.crop && !p.wilted);
  if (grown.length === 0) return false;
  const pick = grown[Math.floor(rng() * grown.length)];
  pick.p.pest = true;
  return true;
}

/** Click a pest to shoo it; returns true when a pest was there. */
export function shooPest(state, i) {
  const plot = state.plots[i];
  if (!plot || !plot.pest) return false;
  plot.pest = false;
  return true;
}
