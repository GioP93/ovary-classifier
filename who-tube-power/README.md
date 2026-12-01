# WHO tube bioassay power calculator

A web page that estimates the statistical power of a WHO tube bioassay design by simulation. It runs entirely in the visitor's browser.

## Credit

Method and original R code (`WHOtube_EffSize_Power_Calculator_v1.7`) by Frank Mechan, Innovation to Impact (I2I), Liverpool School of Tropical Medicine.
Source and example data: https://github.com/i2i-Data-Repository/WHO-Tube-Bioassay

## What it does

For each simulated experiment:

1. Tubes in each group are spread as evenly as possible over the testing days (R's `tabulate(cut(1:n, days))`). Each group A/group B tube pair stays on the same day.
2. Tube mortality on the logit scale = baseline + group effect + day effect ~ N(0, between-day SD) + tube effect ~ N(0, within-day SD). As in the R script, the k-th group A and group B tubes share a tube effect.
3. Dead mosquitoes ~ Binomial(mosquitoes per tube, p).
4. A quasibinomial GLM `cbind(Dead, Alive) ~ treatment` is tested with `anova(test = "Chisq")`. That is, p = P(χ²₁ > deviance drop / Pearson dispersion).

Power is the share of simulations with p < α. The page also reports the mean estimated difference, as the R function does.

Unlike the v1.7 "SD_test" script, which fixes mortality at 90% vs 92%, users choose both mortalities, the number of mosquitoes per tube and the significance level.

## Simple version (`simple/`)

`simple/` reproduces Frank Mechan's own app (https://fmechan1.shinyapps.io/who_power_designapp/): the same eight sections, text, inputs, plot and sample-size table. It is a static page with no server:

- The power simulator plot uses `simple/data.js`, precomputed with `powercalc.js` (control 50%, mortality differences 0 to 45% in steps of 2.5, 25 mosquitoes per tube, 10,000 simulations per point) for every combination offered (within-day SD 0.15 to 0.30, between-day SD 0.40 to 0.80, 4 to 10 tubes, 1 to 5 days). Values can differ from Frank's by simulation error (about ±1 percentage point).
- The sample-size table uses the results shown by Frank's app for each combination of inputs, so it matches it exactly.

## Checks against the R code

- GLM p-values: 300 random datasets (2–10 tubes per group). JavaScript and R `glm` + `anova` agree to within 1.1e-5, the difference being R's IRLS tolerance, with identical significance calls. Edge cases with 100% mortality also match.
- Power: Frank's R function (3,000 sims) vs this code (20,000 sims):

| Control → treatment | Tubes/group × days | Within / between SD | R power | JS power |
|---|---|---|---|---|
| 90% → 92% | 4 × 1 | 0.20 / 0.80 | 12.2% | 12.5% |
| 90% → 95% | 4 × 1 | 0.20 / 0.80 | 34.4% | 33.4% |
| 90% → 95% | 8 × 2 | 0.25 / 0.60 | 39.7% | 39.5% |
| 80% → 90% | 5 × 3 | 0.30 / 0.40 | 43.1% | 44.1% |
| 90% → 98% | 10 × 5 | 0.15 / 0.70 | 94.3% | 94.1% |
| 50% → 65% | 6 × 2 | 0.20 / 0.50 | 47.9% | 47.7% |

All differences are within simulation error (about ±0.9 percentage points for 3,000 R simulations).

## Licence

Frank Mechan's original code is released under the GNU General Public License v3.0 (GPL-3.0-only), as stated in Mechan *et al.* (2024), *Gates Open Research* 8:96, https://doi.org/10.12688/gatesopenres.16123.1. Because this calculator (`who-tube-power/`, including `simple/`) is a port of that code, it is released under GPL-3.0-only too: https://www.gnu.org/licenses/gpl-3.0.html

Frank's original Shiny app is at https://fmechan1.shinyapps.io/who_power_designapp/
