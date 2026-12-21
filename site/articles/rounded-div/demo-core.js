(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.RoundedDivCore = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const NONZERO_PAIRS = 256 * 255;

  function compute(dividend, divisor) {
    if (divisor === 0) {
      return {
        dividend,
        divisor,
        valid: false,
        q: null,
        r: null,
        expected: null,
        shifted: null,
        original: null,
        fixed: null,
        originalCorrect: false,
        fixedCorrect: false,
      };
    }
    const q = Math.floor(dividend / divisor);
    const r = dividend % divisor;
    const expected = q + (2 * r >= divisor ? 1 : 0);
    const shifted = (r << 1) & 0xff;
    const original = q + (shifted >= divisor ? 1 : 0);
    const fixed = q + (r >= divisor - r ? 1 : 0);
    return {
      dividend,
      divisor,
      valid: true,
      q,
      r,
      expected,
      shifted,
      original,
      fixed,
      originalCorrect: original === expected,
      fixedCorrect: fixed === expected,
    };
  }

  function analyzeMap() {
    let wrongOriginal = 0;
    let wrongFixed = 0;
    for (let dividend = 0; dividend < 256; dividend += 1) {
      for (let divisor = 0; divisor < 256; divisor += 1) {
        const result = compute(dividend, divisor);
        if (!result.valid) continue;
        if (!result.originalCorrect) wrongOriginal += 1;
        if (!result.fixedCorrect) wrongFixed += 1;
      }
    }
    return { wrongOriginal, wrongFixed, nonzeroPairs: NONZERO_PAIRS };
  }

  function bits8(value) {
    return (value & 0xff).toString(2).padStart(8, "0").split("").map(Number);
  }

  return { compute, analyzeMap, bits8, NONZERO_PAIRS };
});
