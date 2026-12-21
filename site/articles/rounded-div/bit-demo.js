(function () {
  const core = window.RoundedDivCore;
  const dividendInput = document.getElementById("bit-dividend");
  const divisorInput = document.getElementById("bit-divisor");
  const stepButton = document.getElementById("bit-step");
  const resetButton = document.getElementById("bit-reset");
  if (!core || !dividendInput || !divisorInput) return;

  const cellsEl = document.getElementById("bit-cells");
  const rowLabel = document.getElementById("bit-row-label");
  const rowValue = document.getElementById("bit-row-value");
  const droppedEl = document.getElementById("bit-dropped");
  const errorEl = document.getElementById("bit-error");
  const originalEl = document.getElementById("bit-original");
  const expectedEl = document.getElementById("bit-expected");
  const fixedEl = document.getElementById("bit-fixed");
  const equationEl = document.getElementById("bit-equation");

  let shifted = false;

  function bits(value) {
    return (value & 0xff).toString(2).padStart(8, "0");
  }

  function renderCells(value, markDropped) {
    if (!cellsEl) return;
    cellsEl.textContent = "";
    const digits = core.bits8(value);
    digits.forEach(function (digit, index) {
      const cell = document.createElement("span");
      cell.className = "bit-cell " + (digit ? "one" : "zero");
      if (markDropped && index === 0 && digit === 1) cell.classList.add("dropped");
      cell.textContent = String(digit);
      cellsEl.appendChild(cell);
    });
  }

  function readU8(input) {
    const raw = Number(input.value);
    if (!Number.isInteger(raw) || raw < 0 || raw > 255) return null;
    return raw;
  }

  function update() {
    const dividend = readU8(dividendInput);
    const divisor = readU8(divisorInput);
    if (dividend === null || divisor === null) {
      if (errorEl) errorEl.textContent = "Enter integers in the u8 range 0..255.";
      if (stepButton) stepButton.disabled = true;
      return;
    }
    const result = core.compute(dividend, divisor);
    if (!result.valid) {
      if (errorEl) errorEl.textContent = "divisor must be non-zero (1..255).";
      if (stepButton) stepButton.disabled = true;
      return;
    }
    if (errorEl) errorEl.textContent = "";
    if (stepButton) stepButton.disabled = false;

    if (rowLabel) {
      rowLabel.textContent = shifted ? "remainder << 1 (u8)" : "remainder";
    }
    const shown = shifted ? result.shifted : result.r;
    renderCells(shown, shifted);
    if (rowValue) rowValue.textContent = shown + "  (" + bits(shown) + ")";
    if (droppedEl) {
      if (shifted) {
        const lost = (result.r & 0x80) !== 0;
        droppedEl.textContent = lost
          ? "Dropped high bit: 1 — u8 shift has no room for bit 8."
          : "Dropped high bit: 0 — shifting left did not lose a set bit for this remainder.";
      } else {
        droppedEl.textContent = "Click Step to compute remainder << 1 and inspect the shift.";
      }
    }
    if (originalEl) originalEl.textContent = String(result.original);
    if (expectedEl) expectedEl.textContent = String(result.expected);
    if (fixedEl) fixedEl.textContent = String(result.fixed);
    if (equationEl) {
      equationEl.textContent =
        "q = " + dividend + " / " + divisor + " = " + result.q +
        ", r = " + dividend + " % " + divisor + " = " + result.r +
        "; original = q + ((" + result.r + " << 1) >= " + divisor + ") = " + result.original +
        "; fixed = q + (" + result.r + " >= " + divisor + " - " + result.r + ") = " + result.fixed;
    }
  }

  if (stepButton) {
    stepButton.addEventListener("click", function () {
      shifted = true;
      update();
    });
  }
  if (resetButton) {
    resetButton.addEventListener("click", function () {
      shifted = false;
      update();
    });
  }
  dividendInput.addEventListener("input", function () {
    shifted = false;
    update();
  });
  divisorInput.addEventListener("input", function () {
    shifted = false;
    update();
  });

  update();
})();
