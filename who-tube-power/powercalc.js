/*
 * WHO tube bioassay power calculator: JavaScript port of
 * "WHOtube_EffSize_Power_Calculator_v1.7" by Frank Mechan (LSTM / i2i).
 * Source: https://github.com/i2i-Data-Repository/WHO-Tube-Bioassay
 *
 * Each simulated experiment:
 *   - n tubes per arm (control + treatment), spread as evenly as possible over d days
 *     (tube pairs stay together on a day; same logic as R's tabulate(cut(1:n, d)))
 *   - logit(p) = b0 + b1*treatment + day effect ~ N(0, betweenSD) + tube effect ~ N(0, withinSD)
 *     (as in the R script, the tube effect is shared by the k-th control and k-th treatment tube)
 *   - dead ~ Binomial(mosquitoes per tube, p)
 *   - quasibinomial GLM dead/total ~ treatment, anova(test = "Chisq"):
 *     p = P(chi2_1 > (null deviance - residual deviance) / Pearson dispersion)
 * Power = share of simulations with p < alpha.
 */
(function (root) {
  'use strict';

  // ---------- random numbers ----------
  function makeRng(seed) {
    if (seed === undefined || seed === null) return Math.random;
    let a = seed >>> 0;
    return function () { // mulberry32
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function rnorm(rng) { // Box-Muller
    let u = 0; while (u === 0) u = rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
  }
  function rbinom(rng, n, p) {
    let k = 0; for (let i = 0; i < n; i++) if (rng() < p) k++;
    return k;
  }

  // ---------- chi-square (1 df) upper tail = erfc(sqrt(x/2)) ----------
  function erfc(x) { // W. J. Cody rational approximations, ~1e-15 relative accuracy
    const ax = Math.abs(x);
    let r;
    if (ax < 0.5) {
      const t = x * x;
      const top = (((0.185777706184603153 * t + 3.16112374387056560) * t + 113.864154151050156) * t + 377.485237685302021) * t + 3209.37758913846947;
      const bot = (((t + 23.6012909523441209) * t + 244.024637934444173) * t + 1282.61652607737228) * t + 2844.23683343917062;
      return 1 - x * top / bot;
    }
    if (ax < 4) {
      const top = (((((((2.15311535474403846e-8 * ax + 0.564188496988670089) * ax + 8.88314979438837594) * ax + 66.1191906371416295) * ax + 298.635138197400131) * ax + 881.952221241769090) * ax + 1712.04761263407058) * ax + 2051.07837782607147) * ax + 1230.33935479799725;
      const bot = (((((((ax + 15.7449261107098347) * ax + 117.693950891312499) * ax + 537.181101862009858) * ax + 1621.38957456669019) * ax + 3290.79923573345963) * ax + 4362.61909014324716) * ax + 3439.36767414372164) * ax + 1230.33935480374942;
      r = Math.exp(-ax * ax) * top / bot;
    } else {
      const z = 1 / (ax * ax);
      const top = ((((0.0163153871373020978 * z + 0.305326634961232344) * z + 0.360344899949804439) * z + 0.125781726111229246) * z + 0.0160837851487422766) * z + 6.58749161529837803e-4;
      const bot = ((((z + 2.56852019228982242) * z + 1.87295284992346725) * z + 0.527905102951428412) * z + 0.0605183413124413191) * z + 2.33520497626869185e-3;
      r = Math.exp(-ax * ax) / ax * (0.564189583547756287 - z * top / bot);
    }
    return x < 0 ? 2 - r : r;
  }
  function pchisq1Upper(x) { return x <= 0 ? 1 : erfc(Math.sqrt(x / 2)); }

  // ---------- design: tubes per day (R: tabulate(cut(1:n, d))) ----------
  function tubesPerDay(nTubes, nDays) {
    if (nDays <= 1) return [nTubes];
    if (nTubes % nDays === 0) return Array(nDays).fill(nTubes / nDays);
    const lo = 1, hi = nTubes, dx = hi - lo;
    const breaks = [];
    for (let i = 0; i <= nDays; i++) breaks.push(lo + dx * i / nDays);
    breaks[0] = lo - dx / 1000; breaks[nDays] = hi + dx / 1000;
    const counts = Array(nDays).fill(0);
    for (let x = 1; x <= nTubes; x++) {
      for (let j = 0; j < nDays; j++) if (x > breaks[j] && x <= breaks[j + 1]) { counts[j]++; break; }
    }
    return counts;
  }

  // ---------- quasibinomial GLM with one two-level factor ----------
  function xlogy(x, y) { return x === 0 ? 0 : x * Math.log(y); }
  function binDev(y, n, mu) { // binomial deviance contribution, mu = fitted probability
    const f = n - y;
    return 2 * (xlogy(y, y / (n * mu)) + xlogy(f, f / (n * (1 - mu))));
  }
  // dead/total: arrays per tube; isTreat: boolean array
  function testTreatment(dead, total, isTreat) {
    let dc = 0, nc = 0, dt = 0, nt = 0;
    for (let i = 0; i < dead.length; i++) {
      if (isTreat[i]) { dt += dead[i]; nt += total[i]; } else { dc += dead[i]; nc += total[i]; }
    }
    const pc = dc / nc, pt = dt / nt, p0 = (dc + dt) / (nc + nt);
    const N = dead.length, dfRes = N - 2;
    let devFull = 0, devNull = 0, pearson = 0;
    for (let i = 0; i < N; i++) {
      const mu = isTreat[i] ? pt : pc;
      devNull += (p0 > 0 && p0 < 1) ? binDev(dead[i], total[i], p0) : 0;
      if (mu > 0 && mu < 1) {
        devFull += binDev(dead[i], total[i], mu);
        const e = dead[i] - total[i] * mu;
        pearson += e * e / (total[i] * mu * (1 - mu));
      }
    }
    const diff = pt - pc;
    const dispersion = dfRes > 0 ? pearson / dfRes : NaN;
    const lr = devNull - devFull;
    let p;
    if (!(dispersion > 1e-12) || !(lr > 0)) p = (lr > 1e-9 && dispersion <= 1e-12) ? 0 : 1;
    else p = pchisq1Upper(lr / dispersion);
    return { p: p, diff: diff, dispersion: dispersion, lr: lr };
  }

  // ---------- one design / effect-size combination ----------
  function simulate(opts, rng) {
    const nTubes = opts.tubes, nDays = opts.days, mosq = opts.mosquitoes || 25;
    const nsims = opts.nsims || 1000, alpha = opts.alpha == null ? 0.05 : opts.alpha;
    rng = rng || makeRng(opts.seed);
    const b0 = Math.log(opts.control / (1 - opts.control));
    const b1 = Math.log(opts.treatment / (1 - opts.treatment)) - b0;
    const perDay = tubesPerDay(nTubes, nDays);
    const dayOf = [];
    perDay.forEach(function (c, d) { for (let k = 0; k < c; k++) dayOf.push(d); });
    const N = 2 * nTubes;
    const isTreat = [], total = Array(N).fill(mosq), dead = new Array(N);
    for (let k = 0; k < nTubes; k++) { isTreat.push(true, false); }
    let hits = 0, diffSum = 0;
    const dayEff = new Array(nDays);
    for (let s = 0; s < nsims; s++) {
      for (let d = 0; d < nDays; d++) dayEff[d] = rnorm(rng) * opts.betweenSD;
      for (let k = 0; k < nTubes; k++) {
        const tubeEff = rnorm(rng) * opts.withinSD;
        const base = b0 + dayEff[dayOf[k]] + tubeEff;
        dead[2 * k] = rbinom(rng, mosq, 1 / (1 + Math.exp(-(base + b1))));
        dead[2 * k + 1] = rbinom(rng, mosq, 1 / (1 + Math.exp(-base)));
      }
      const r = testTreatment(dead, total, isTreat);
      if (r.p < alpha) hits++;
      diffSum += r.diff;
    }
    return { power: hits / nsims, meanDiff: diffSum / nsims, tubesPerDay: perDay };
  }

  const api = { simulate: simulate, testTreatment: testTreatment, tubesPerDay: tubesPerDay, pchisq1Upper: pchisq1Upper, makeRng: makeRng };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.WHOTubePower = api;
})(typeof self !== 'undefined' ? self : this);
