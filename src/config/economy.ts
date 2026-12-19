// Economy numbers. Everything here is tunable.
export const economy = {
  // Global price multiplier for tools and helpers. 1 = prices exactly as written in the data files.
  priceScale: 1,

  // Click modifier upgrade: +1.25% of your click per level.
  modifier: {
    bonusPerLevel: 0.0125,
    basePrice: 300,
    growth: 1.18,
  },

  // Passive income is processed in ticks. One tick never counts more than maxTickSeconds,
  // so a sleeping laptop cannot grant hours of income at once.
  tickMs: 100,
  maxTickSeconds: 300,

  // Hard ceiling for clicks and lifetime. Shown as "MAX".
  maxValue: 1e100,

  // Story goal (used from a later build step).
  goalClicks: 67000,
}
