(function () {
  const core = window.RoundedDivCore;
  const canvas = document.getElementById("error-map");
  if (!core || !canvas || !canvas.getContext) return;

  const ctx = canvas.getContext("2d");
  const size = 256;
  canvas.width = size;
  canvas.height = size;

  const colors = {
    correct: [88, 201, 135, 255],
    wrong: [242, 109, 109, 255],
    zero: [110, 118, 125, 255],
  };

  let mode = "original";
  const stats = core.analyzeMap();
  const readout = document.getElementById("map-readout");
  const countEl = document.getElementById("map-wrong-count");
  const countLabel = document.getElementById("map-count-label");
  const modeButtons = Array.from(document.querySelectorAll("[data-map-mode]"));

  function paint() {
    const image = ctx.createImageData(size, size);
    for (let divisor = 0; divisor < size; divisor += 1) {
      for (let dividend = 0; dividend < size; dividend += 1) {
        const result = core.compute(dividend, divisor);
        let color;
        if (!result.valid) {
          color = colors.zero;
        } else if (mode === "original" ? result.originalCorrect : result.fixedCorrect) {
          color = colors.correct;
        } else {
          color = colors.wrong;
        }
        const offset = (divisor * size + dividend) * 4;
        image.data[offset] = color[0];
        image.data[offset + 1] = color[1];
        image.data[offset + 2] = color[2];
        image.data[offset + 3] = color[3];
      }
    }
    ctx.putImageData(image, 0, 0);
    paintStats();
  }

  function paintStats() {
    const wrong = mode === "original" ? stats.wrongOriginal : stats.wrongFixed;
    if (countEl) {
      countEl.textContent = wrong.toLocaleString("en-US");
      countEl.className = "big-count " + (wrong === 0 ? "ok" : "bad");
    }
    if (countLabel) {
      countLabel.textContent =
        wrong === 0
          ? "wrong results across " + stats.nonzeroPairs.toLocaleString("en-US") + " pairs with divisor > 0"
          : "wrong results across " + stats.nonzeroPairs.toLocaleString("en-US") + " pairs with divisor > 0 (12.45%)";
    }
    modeButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", button.dataset.mapMode === mode ? "true" : "false");
    });
  }

  function describe(dividend, divisor) {
    if (!readout) return;
    const result = core.compute(dividend, divisor);
    if (!result.valid) {
      readout.textContent =
        "dividend " + dividend + " · divisor " + divisor + " — division by zero (outside the model)";
      return;
    }
    readout.textContent =
      "dividend " + dividend + " · divisor " + divisor + "\n" +
      "quotient " + result.q + " · remainder " + result.r + " (" + bits(result.r) + ")\n" +
      "remainder << 1 = " + result.shifted + " (" + bits(result.shifted) + ")\n" +
      "expected " + result.expected + " · original " + result.original + " · fixed " + result.fixed;
  }

  function bits(value) {
    return (value & 0xff).toString(2).padStart(8, "0");
  }

  canvas.addEventListener("mousemove", function (event) {
    const rect = canvas.getBoundingClientRect();
    const x = Math.min(size - 1, Math.max(0, Math.floor(((event.clientX - rect.left) / rect.width) * size)));
    const y = Math.min(size - 1, Math.max(0, Math.floor(((event.clientY - rect.top) / rect.height) * size)));
    describe(x, y);
  });

  canvas.addEventListener("mouseleave", function () {
    if (readout) readout.textContent = "Hover over the map to inspect a (dividend, divisor) pair.";
  });

  modeButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      mode = button.dataset.mapMode;
      paint();
    });
  });

  paint();
})();
