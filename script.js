/**
 * Interactive Florist Bouquet Experience for Nadya Hapsyah
 * Pure Vanilla JavaScript — No external frameworks or libraries.
 */

// ============================================================================
// EDITABLE GREETING CARD CONTENT (Ubah pesan di sini dengan mudah)
// ============================================================================
const GREETING_SALUTATION = 'Untuk Nadya Hapsyah,';
const GREETING_MESSAGE =
  'Semoga hari-harimu selalu sehangat cahaya pagi,\n' +
  'selembut kelopak yang mekar perlahan, dan seindah senyum yang tak pernah gagal menenangkan.\n\n' +
  'Terima kasih sudah hadir membawa warna dan cerita yang sederhana namun selalu berarti. ' +
  'Di sela langkah yang kadang terasa lelah, semoga selalu ada alasan kecil yang membuatmu kembali tersenyum.\n\n' +
  'Tetaplah tumbuh, mekar dengan caramu sendiri, dan bahagia selalu.';
const GREETING_SIGNATURE = 'Dengan hangat, seseorang yang selalu mendoakanmu.';

// ============================================================================
// Constants & State
// ============================================================================
const SVG_NS = 'http://www.w3.org/2000/svg';
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const IS_FINE_POINTER = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const TIMELINE = {
  introFadeMs: 280,
  completeRevealMs: 2680,
};

let currentStage = 'intro';
let revealTimer = null;

// DOM References
const scene = document.getElementById('scene');
const openBtn = document.getElementById('openBtn');
const waxSealBtn = document.getElementById('waxSealBtn');
const openCardBtn = document.getElementById('openCardBtn');
const replayBtn = document.getElementById('replayBtn');
const cardModal = document.getElementById('cardModal');
const cardBackdrop = document.getElementById('cardBackdrop');
const closeCardBtn = document.getElementById('closeCardBtn');
const cardTitle = document.getElementById('cardTitle');
const cardMessage = document.getElementById('cardMessage');
const cardSignature = document.getElementById('cardSignature');
const bouquetSvg = document.getElementById('bouquetSvg');

// SVG Layers
const layerStems = document.getElementById('layerStems');
const layerFoliage = document.getElementById('layerFoliage');
const layerBabysBreathBack = document.getElementById('layerBabysBreathBack');
const layerFlowers = document.getElementById('layerFlowers');
const layerBabysBreathFront = document.getElementById('layerBabysBreathFront');
const layerSparkles = document.getElementById('layerSparkles');

// ============================================================================
// SVG Helper Utilities
// ============================================================================
function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    el.setAttribute(key, String(value));
  }
  return el;
}

// Deterministic pseudo-random helper so the bouquet looks hand-arranged identically every replay
function seededNoise(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// ============================================================================
// Botanical SVG Generators (Layered, Organic, Non-Geometric)
// ============================================================================

/**
 * Builds an organic layered rose petal path centered near origin, radiating upward.
 */
function rosePetalPath(width, height, curl = 0.25, notch = 0) {
  const w = width;
  const h = height;
  const c = w * curl;
  const n = h * notch;
  return [
    `M 0 ${h * 0.22}`,
    `C ${-w * 0.52} ${h * 0.08}, ${-w * 0.62 - c} ${-h * 0.44}, ${-w * 0.24} ${-h * 0.84}`,
    `C ${-w * 0.1} ${-h * 0.98}, ${-w * 0.04} ${-h * 0.92 + n}, 0 ${-h * 0.94 + n}`,
    `C ${w * 0.04} ${-h * 0.92 + n}, ${w * 0.1} ${-h * 0.98}, ${w * 0.24} ${-h * 0.84}`,
    `C ${w * 0.62 + c} ${-h * 0.44}, ${w * 0.52} ${h * 0.08}, 0 ${h * 0.22} Z`,
  ].join(' ');
}

/**
 * Builds a ruffled organic peony petal with delicate scalloped edge.
 */
function peonyPetalPath(width, height, seed = 1) {
  const w = width;
  const h = height;
  const r1 = (seededNoise(seed * 2.1) - 0.5) * 0.14;
  const r2 = (seededNoise(seed * 3.7) - 0.5) * 0.12;
  const r3 = (seededNoise(seed * 5.3) - 0.5) * 0.12;
  return [
    `M 0 ${h * 0.16}`,
    `C ${-w * 0.52} ${h * 0.02}, ${-w * 0.68} ${-h * 0.48}, ${-w * (0.34 + r1)} ${-h * 0.86}`,
    `Q ${-w * 0.18} ${-h * (1.02 + r2)} ${-w * 0.04} ${-h * (0.93 + r3)}`,
    `Q ${w * 0.08} ${-h * (1.04 - r2)} ${w * (0.26 - r1)} ${-h * 0.9}`,
    `C ${w * 0.66} ${-h * 0.5}, ${w * 0.52} ${h * 0.02}, 0 ${h * 0.16} Z`,
  ].join(' ');
}

/**
 * Creates a lush multi-ring organic Dusty Rose using golden-angle petal placement.
 */
function buildRose({ scale = 1, palette = 'dusty', rotation = 0, seed = 1 }) {
  const group = createSvgEl('g', {
    transform: `rotate(${rotation}) scale(${scale})`,
  });

  const isAntique = palette === 'antique';
  const outerGrad = isAntique ? 'url(#antiqueRoseOuter)' : 'url(#roseOuterGrad)';
  const midGrad = isAntique ? 'url(#roseMidGrad)' : 'url(#roseMidGrad)';
  const innerGrad = isAntique ? 'url(#antiqueRoseInner)' : 'url(#roseInnerGrad)';
  const coreGrad = 'url(#roseCoreGrad)';
  const strokeCol = isAntique ? '#7A3037' : '#94434A';
  const highlightCol = isAntique ? '#F0C7C8' : '#F8D8D8';

  // Subtle calyx sepals slightly peeking behind outer ring
  for (let i = 0; i < 3; i++) {
    const a = -150 + i * 115 + (seededNoise(seed + i) - 0.5) * 18;
    const sepal = createSvgEl('path', {
      d: 'M0 0 C-7 -18, -5 -38, 0 -54 C5 -38, 7 -18, 0 0 Z',
      fill: 'url(#leafDarkGrad)',
      transform: `rotate(${a})`,
      opacity: '0.78',
    });
    group.appendChild(sepal);
  }

  // Ring 1: Outer lush cupped petals (7)
  const outerCount = 7;
  for (let i = 0; i < outerCount; i++) {
    const angle = (360 / outerCount) * i + (seededNoise(seed * 1.4 + i) - 0.5) * 14;
    const pw = 36 + seededNoise(seed * 2.3 + i) * 7;
    const ph = 42 + seededNoise(seed * 3.1 + i) * 6;
    const petalG = createSvgEl('g', {
      transform: `rotate(${angle}) translate(0, ${-6 - seededNoise(seed + i) * 3})`,
    });
    petalG.appendChild(
      createSvgEl('path', {
        d: rosePetalPath(pw, ph, 0.2, 0.03),
        fill: outerGrad,
        stroke: strokeCol,
        'stroke-width': '0.55',
        'stroke-opacity': '0.3',
      })
    );
    // Delicate rim light on upper edge
    petalG.appendChild(
      createSvgEl('path', {
        d: `M ${-pw * 0.28} ${-ph * 0.72} C ${-pw * 0.1} ${-ph * 0.91}, ${pw * 0.1} ${-ph * 0.91}, ${pw * 0.26} ${-ph * 0.73}`,
        fill: 'none',
        stroke: highlightCol,
        'stroke-width': '0.9',
        'stroke-opacity': '0.52',
        'stroke-linecap': 'round',
      })
    );
    group.appendChild(petalG);
  }

  // Ring 2: Mid overlapping petals (6)
  const midCount = 6;
  for (let i = 0; i < midCount; i++) {
    const angle = (360 / midCount) * i + 28 + (seededNoise(seed * 4.2 + i) - 0.5) * 14;
    const pw = 29 + seededNoise(seed * 5.1 + i) * 5;
    const ph = 33 + seededNoise(seed * 5.8 + i) * 5;
    const petalG = createSvgEl('g', {
      transform: `rotate(${angle}) translate(0, -4)`,
    });
    petalG.appendChild(
      createSvgEl('path', {
        d: rosePetalPath(pw, ph, 0.18, 0.04),
        fill: midGrad,
        stroke: strokeCol,
        'stroke-width': '0.55',
        'stroke-opacity': '0.35',
      })
    );
    petalG.appendChild(
      createSvgEl('path', {
        d: `M ${-pw * 0.24} ${-ph * 0.72} C ${-pw * 0.08} ${-ph * 0.88}, ${pw * 0.08} ${-ph * 0.88}, ${pw * 0.22} ${-ph * 0.73}`,
        fill: 'none',
        stroke: highlightCol,
        'stroke-width': '0.75',
        'stroke-opacity': '0.45',
        'stroke-linecap': 'round',
      })
    );
    group.appendChild(petalG);
  }

  // Ring 3: Tight inner cupped spiral (5)
  const innerCount = 5;
  for (let i = 0; i < innerCount; i++) {
    const angle = (360 / innerCount) * i + 16;
    const pw = 22 + seededNoise(seed * 6.5 + i) * 3;
    const ph = 24 + seededNoise(seed * 7.2 + i) * 3;
    group.appendChild(
      createSvgEl('path', {
        d: rosePetalPath(pw, ph, 0.16, 0.02),
        fill: innerGrad,
        stroke: '#6D262D',
        'stroke-width': '0.5',
        'stroke-opacity': '0.38',
        transform: `rotate(${angle}) translate(0, -2.5)`,
      })
    );
  }

  // Center velvet bud swirl
  group.appendChild(
    createSvgEl('circle', {
      cx: '0',
      cy: '0',
      r: '11.5',
      fill: coreGrad,
    })
  );
  // Crisp organic swirl ribbons inside the rose heart
  const swirlPaths = [
    'M -7 2 C -9 -6, 0 -11, 7 -6 C 10 -2, 8 6, 2 7',
    'M 4 -2 C 5 4, -2 6, -5 2 C -6 -2, -2 -5, 2 -3',
    'M -2 -1 C 0 -2, 2 -1, 1 1 C 0 2, -2 1, -2 -1',
  ];
  swirlPaths.forEach((d, idx) => {
    group.appendChild(
      createSvgEl('path', {
        d,
        fill: 'none',
        stroke: idx === 0 ? '#E8A8AB' : '#F4CFD0',
        'stroke-width': idx === 0 ? '1.3' : '0.95',
        'stroke-opacity': idx === 0 ? '0.62' : '0.5',
        'stroke-linecap': 'round',
      })
    );
  });

  return group;
}

/**
 * Creates a soft ruffled Peach / Blush Cream Peony with delicate golden stamen heart.
 */
function buildPeony({ scale = 1, palette = 'peach', rotation = 0, seed = 10 }) {
  const group = createSvgEl('g', {
    transform: `rotate(${rotation}) scale(${scale})`,
  });

  const isCream = palette === 'cream';
  const outerGrad = isCream ? 'url(#blushCreamOuter)' : 'url(#peonyOuterGrad)';
  const midGrad = isCream ? 'url(#blushCreamInner)' : 'url(#peonyMidGrad)';
  const innerGrad = isCream ? 'url(#peonyMidGrad)' : 'url(#peonyInnerGrad)';
  const strokeCol = isCream ? '#C99585' : '#C37E6B';

  // Ring 1: Wide airy ruffled outer petals (8)
  const outerCount = 8;
  for (let i = 0; i < outerCount; i++) {
    const angle = (360 / outerCount) * i + (seededNoise(seed * 1.9 + i) - 0.5) * 16;
    const pw = 38 + seededNoise(seed * 2.8 + i) * 8;
    const ph = 42 + seededNoise(seed * 3.5 + i) * 7;
    const petalG = createSvgEl('g', {
      transform: `rotate(${angle}) translate(0, ${-6 - seededNoise(seed + i) * 3})`,
    });
    petalG.appendChild(
      createSvgEl('path', {
        d: peonyPetalPath(pw, ph, seed + i * 1.7),
        fill: outerGrad,
        stroke: strokeCol,
        'stroke-width': '0.45',
        'stroke-opacity': '0.28',
      })
    );
    petalG.appendChild(
      createSvgEl('path', {
        d: `M 0 ${ph * 0.04} Q ${-pw * 0.08} ${-ph * 0.34} ${-pw * 0.14} ${-ph * 0.62} M 0 ${ph * 0.04} Q ${pw * 0.09} ${-ph * 0.32} ${pw * 0.15} ${-ph * 0.58}`,
        fill: 'none',
        stroke: strokeCol,
        'stroke-width': '0.4',
        'stroke-opacity': '0.18',
      })
    );
    group.appendChild(petalG);
  }

  // Ring 2: Mid dense ruffled petals (7)
  const midCount = 7;
  for (let i = 0; i < midCount; i++) {
    const angle = (360 / midCount) * i + 24 + (seededNoise(seed * 4.7 + i) - 0.5) * 18;
    const pw = 29 + seededNoise(seed * 5.2 + i) * 6;
    const ph = 32 + seededNoise(seed * 6.1 + i) * 5;
    group.appendChild(
      createSvgEl('path', {
        d: peonyPetalPath(pw, ph, seed + 12 + i),
        fill: midGrad,
        stroke: strokeCol,
        'stroke-width': '0.45',
        'stroke-opacity': '0.32',
        transform: `rotate(${angle}) translate(0, -4)`,
      })
    );
  }

  // Ring 3: Inner cupped fluffy tuft (6)
  const innerCount = 6;
  for (let i = 0; i < innerCount; i++) {
    const angle = (360 / innerCount) * i + 12;
    const pw = 20 + seededNoise(seed * 7.4 + i) * 4;
    const ph = 22 + seededNoise(seed * 8.1 + i) * 3;
    group.appendChild(
      createSvgEl('path', {
        d: peonyPetalPath(pw, ph, seed + 25 + i),
        fill: innerGrad,
        stroke: '#B7725E',
        'stroke-width': '0.4',
        'stroke-opacity': '0.28',
        transform: `rotate(${angle}) translate(0, -2)`,
      })
    );
  }

  // Soft golden stamen center glow
  group.appendChild(
    createSvgEl('circle', {
      cx: '0',
      cy: '0',
      r: '8.5',
      fill: 'url(#peonyCenterGlow)',
      opacity: '0.88',
    })
  );

  // Tiny radiating pollen dots
  for (let i = 0; i < 14; i++) {
    const a = (Math.PI * 2 * i) / 14 + (seededNoise(seed + i) - 0.5) * 0.25;
    const r = 4.2 + seededNoise(seed * 3.3 + i) * 6.2;
    const sx = Math.cos(a) * r;
    const sy = Math.sin(a) * r;
    group.appendChild(
      createSvgEl('line', {
        x1: '0',
        y1: '0',
        x2: sx.toFixed(1),
        y2: sy.toFixed(1),
        stroke: '#D2A14B',
        'stroke-width': '0.6',
        'stroke-opacity': '0.65',
      })
    );
    group.appendChild(
      createSvgEl('circle', {
        cx: sx.toFixed(1),
        cy: sy.toFixed(1),
        r: (0.95 + seededNoise(seed + i * 2) * 0.65).toFixed(2),
        fill: '#FCEBB2',
      })
    );
  }

  return group;
}

/**
 * Creates a romantic half-open Rosebud peeking softly from the bouquet sides.
 */
function buildRosebud({ scale = 0.85, rotation = 0, palette = 'dusty' }) {
  const group = createSvgEl('g', { transform: `rotate(${rotation}) scale(${scale})` });
  const outer = palette === 'peach' ? 'url(#peonyOuterGrad)' : 'url(#roseOuterGrad)';
  const inner = palette === 'peach' ? 'url(#peonyInnerGrad)' : 'url(#roseInnerGrad)';

  // Stem & green calyx cradle
  group.appendChild(
    createSvgEl('path', {
      d: 'M -8 10 C -14 -2, -14 -16, -6 -24 C -4 -10, -2 -2, 0 8 Z',
      fill: 'url(#leafDarkGrad)',
    })
  );
  group.appendChild(
    createSvgEl('path', {
      d: 'M 8 10 C 14 -2, 14 -16, 6 -24 C 4 -10, 2 -2, 0 8 Z',
      fill: 'url(#leafDarkGrad)',
    })
  );
  // Outer bud petals
  group.appendChild(
    createSvgEl('path', {
      d: 'M -1 12 C -17 6, -21 -14, -7 -26 C -1 -31, 6 -26, 8 -14 C 10 -2, 6 9, -1 12 Z',
      fill: outer,
    })
  );
  group.appendChild(
    createSvgEl('path', {
      d: 'M 1 12 C 17 6, 21 -14, 7 -26 C 1 -31, -6 -26, -8 -14 C -10 -2, -6 9, 1 12 Z',
      fill: inner,
      opacity: '0.92',
    })
  );
  // Crisp curved rim highlight
  group.appendChild(
    createSvgEl('path', {
      d: 'M -5 -22 C 0 -27, 6 -23, 8 -14',
      fill: 'none',
      stroke: '#FDE7E3',
      'stroke-width': '1',
      'stroke-opacity': '0.68',
      'stroke-linecap': 'round',
    })
  );
  // Calyx base cup
  group.appendChild(
    createSvgEl('path', {
      d: 'M -9 9 Q 0 18 9 9 L 5 22 L -5 22 Z',
      fill: 'url(#leafMidGrad)',
    })
  );
  return group;
}

/**
 * Draws an organic rounded-oval Eucalyptus leaf with delicate center midrib vein.
 */
function buildEucalyptusLeaf(x, y, angle, size, fillUrl) {
  const g = createSvgEl('g', {
    transform: `translate(${x} ${y}) rotate(${angle}) scale(${size})`,
  });
  g.appendChild(
    createSvgEl('path', {
      d: 'M 0 0 C -11 -4, -15 -22, 0 -33 C 15 -22, 11 -4, 0 0 Z',
      fill: fillUrl,
      stroke: '#4B5B3E',
      'stroke-width': '0.4',
      'stroke-opacity': '0.28',
    })
  );
  g.appendChild(
    createSvgEl('path', {
      d: 'M 0 -2 C 0 -12, 0 -21, 0 -28',
      fill: 'none',
      stroke: '#DCE4D0',
      'stroke-width': '0.7',
      'stroke-opacity': '0.45',
      'stroke-linecap': 'round',
    })
  );
  return g;
}

/**
 * Builds an arching Eucalyptus branch with alternating sage leaves.
 */
function buildEucalyptusBranch({ pathD, leaves, fill = 'url(#leafMidGrad)', stemWidth = 2.6 }) {
  const g = createSvgEl('g');
  g.appendChild(
    createSvgEl('path', {
      d: pathD,
      fill: 'none',
      stroke: 'url(#stemGrad)',
      'stroke-width': stemWidth,
      'stroke-linecap': 'round',
    })
  );
  leaves.forEach(([x, y, angle, size, tone]) => {
    const grad =
      tone === 'light'
        ? 'url(#leafLightGrad)'
        : tone === 'dark'
          ? 'url(#leafDarkGrad)'
          : fill;
    g.appendChild(buildEucalyptusLeaf(x, y, angle, size, grad));
  });
  return g;
}

/**
 * Builds a single tiny delicate 5-petal Baby's Breath (Gypsophila) blossom.
 */
function buildGypsoFloret(x, y, r = 5.4, seed = 1) {
  const g = createSvgEl('g', {
    transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(seededNoise(seed) * 72).toFixed(1)})`,
  });
  for (let i = 0; i < 5; i++) {
    const a = (i * 72 * Math.PI) / 180;
    const px = Math.cos(a) * r * 0.62;
    const py = Math.sin(a) * r * 0.62;
    g.appendChild(
      createSvgEl('circle', {
        cx: px.toFixed(2),
        cy: py.toFixed(2),
        r: (r * 0.56).toFixed(2),
        fill: 'url(#gypsoPetalGrad)',
      })
    );
  }
  g.appendChild(
    createSvgEl('circle', {
      cx: '0',
      cy: '0',
      r: (r * 0.34).toFixed(2),
      fill: 'url(#gypsoCenterGrad)',
    })
  );
  return g;
}

/**
 * Builds an airy sprig cluster of Baby's Breath radiating from a soft anchor point.
 */
function buildGypsoCluster({ originX, originY, florets, seed = 1 }) {
  const g = createSvgEl('g');
  florets.forEach(([fx, fy, r], idx) => {
    const cx = (originX + fx) * 0.5 + (seededNoise(seed + idx) - 0.5) * 14;
    const cy = (originY + fy) * 0.5 + 8;
    g.appendChild(
      createSvgEl('path', {
        d: `M ${originX} ${originY} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${fx} ${fy}`,
        fill: 'none',
        stroke: '#8A9C75',
        'stroke-width': '1.05',
        'stroke-opacity': '0.78',
        'stroke-linecap': 'round',
      })
    );
  });
  florets.forEach(([fx, fy, r], idx) => {
    g.appendChild(buildGypsoFloret(fx, fy, r, seed * 3.1 + idx));
  });
  return g;
}

/**
 * Generates the entire layered bouquet inside the inline SVG.
 */
function buildBouquetArtwork() {
  // Clear containers in case of rebuild
  [
    layerStems,
    layerFoliage,
    layerBabysBreathBack,
    layerFlowers,
    layerBabysBreathFront,
    layerSparkles,
  ].forEach((el) => {
    el.innerHTML = '';
  });

  // 1. Inner structural stems fanning gracefully from the tie point (300, 460)
  const stems = [
    ['M300 468 C294 398, 252 292, 224 188', 4.6, 0.5],
    ['M300 468 C302 380, 300 264, 302 152', 4.8, 0.56],
    ['M300 468 C312 396, 352 296, 378 190', 4.6, 0.62],
    ['M300 468 C272 414, 212 336, 178 268', 4.2, 0.66],
    ['M300 468 C328 414, 388 336, 420 268', 4.2, 0.7],
    ['M300 468 C286 426, 260 368, 240 308', 4.0, 0.74],
    ['M300 468 C316 426, 342 368, 360 308', 4.0, 0.78],
  ];

  stems.forEach(([d, width, delay]) => {
    const stem = createSvgEl('path', {
      d,
      fill: 'none',
      stroke: 'url(#stemGrad)',
      'stroke-width': width,
      'stroke-linecap': 'round',
      class: 'stem-item',
      style: `--delay: ${delay}s;`,
    });
    layerStems.appendChild(stem);
  });

  // 2. Eucalyptus & Foliage Branches (growing smoothly 0.5s – 1.8s)
  const branches = [
    {
      delay: 0.56,
      initRot: -14,
      pathD: 'M298 456 C248 378, 172 254, 132 146',
      leaves: [
        [204, 286, -54, 1.02, 'dark'],
        [182, 244, -22, 0.96, 'mid'],
        [164, 206, -66, 0.92, 'light'],
        [148, 176, -18, 0.86, 'mid'],
        [136, 152, -46, 0.78, 'light'],
      ],
    },
    {
      delay: 0.68,
      initRot: -10,
      pathD: 'M298 452 C264 342, 232 212, 224 98',
      leaves: [
        [254, 246, -42, 1.0, 'dark'],
        [242, 198, 22, 0.92, 'light'],
        [232, 154, -36, 0.94, 'mid'],
        [226, 118, 16, 0.84, 'light'],
        [224, 98, -14, 0.74, 'mid'],
      ],
    },
    {
      delay: 0.76,
      initRot: 0,
      pathD: 'M300 452 C298 332, 304 196, 308 86',
      leaves: [
        [296, 166, -34, 0.9, 'dark'],
        [308, 138, 30, 0.88, 'mid'],
        [304, 108, -22, 0.82, 'light'],
        [308, 86, 8, 0.74, 'light'],
      ],
    },
    {
      delay: 0.64,
      initRot: 12,
      pathD: 'M302 452 C338 342, 370 212, 382 100',
      leaves: [
        [346, 248, 42, 1.0, 'dark'],
        [360, 198, -22, 0.94, 'light'],
        [372, 156, 38, 0.92, 'mid'],
        [379, 120, -14, 0.84, 'light'],
        [382, 100, 18, 0.72, 'mid'],
      ],
    },
    {
      delay: 0.72,
      initRot: 16,
      pathD: 'M302 456 C354 378, 428 254, 470 150',
      leaves: [
        [398, 286, 52, 1.02, 'dark'],
        [418, 244, 24, 0.96, 'mid'],
        [436, 206, 66, 0.92, 'light'],
        [454, 178, 20, 0.84, 'mid'],
        [466, 154, 46, 0.78, 'light'],
      ],
    },
    // Low side framing greenery right above the tissue wrap
    {
      delay: 0.84,
      initRot: -18,
      pathD: 'M294 452 C230 400, 156 346, 108 278',
      leaves: [
        [176, 344, -76, 1.08, 'dark'],
        [146, 316, -54, 1.02, 'mid'],
        [124, 294, -82, 0.92, 'light'],
        [108, 278, -58, 0.82, 'mid'],
      ],
    },
    {
      delay: 0.88,
      initRot: 18,
      pathD: 'M306 452 C370 400, 444 346, 492 280',
      leaves: [
        [424, 344, 76, 1.08, 'dark'],
        [454, 316, 54, 1.02, 'mid'],
        [476, 294, 82, 0.92, 'light'],
        [492, 280, 58, 0.82, 'mid'],
      ],
    },
  ];

  branches.forEach((b) => {
    const outer = createSvgEl('g', {
      class: 'foliage-item foliage-hit',
      style: `--delay: ${b.delay}s; --foliage-init-rot: ${b.initRot}deg;`,
    });
    const sway = createSvgEl('g', { class: 'sway-wrap' });
    sway.appendChild(buildEucalyptusBranch(b));
    outer.appendChild(sway);
    attachTouchSway(outer, sway);
    layerFoliage.appendChild(outer);
  });

  // 3. Back Baby's Breath Airy Halo
  const backGypso = [
    {
      originX: 256,
      originY: 222,
      delay: 1.48,
      florets: [
        [174, 146, 5.2],
        [194, 128, 4.6],
        [156, 166, 4.8],
        [208, 148, 4.2],
      ],
    },
    {
      originX: 344,
      originY: 222,
      delay: 1.62,
      florets: [
        [426, 146, 5.2],
        [406, 128, 4.8],
        [446, 168, 4.6],
        [390, 148, 4.4],
      ],
    },
    {
      originX: 300,
      originY: 190,
      delay: 1.74,
      florets: [
        [262, 108, 5.1],
        [282, 96, 4.6],
        [324, 98, 4.8],
        [342, 112, 5.0],
      ],
    },
  ];

  backGypso.forEach((cluster, idx) => {
    const outer = createSvgEl('g', {
      class: 'gypso-item',
      style: `--delay: ${cluster.delay}s;`,
    });
    const sway = createSvgEl('g', { class: 'sway-wrap' });
    sway.appendChild(buildGypsoCluster({ ...cluster, seed: 30 + idx * 7 }));
    outer.appendChild(sway);
    attachTouchSway(outer, sway);
    layerBabysBreathBack.appendChild(outer);
  });

  // 4. Main Bouquet Blooms (9 lush primary blooms + 2 side rosebuds)
  // Ordered back-to-front visually; staggered delay 120ms starting at 1.20s
  const blooms = [
    // Two delicate side rosebuds framing the edges
    { type: 'bud', x: 146, y: 214, scale: 0.92, rot: -42, palette: 'dusty', bloomOrder: 8 },
    { type: 'bud', x: 454, y: 218, scale: 0.92, rot: 40, palette: 'peach', bloomOrder: 9 },

    // Back / upper tier
    { type: 'peony', x: 302, y: 148, scale: 0.88, rot: 8, palette: 'cream', seed: 14, bloomOrder: 3 },
    { type: 'peony', x: 224, y: 184, scale: 0.94, rot: -16, palette: 'peach', seed: 22, bloomOrder: 1 },
    { type: 'rose', x: 378, y: 186, scale: 0.92, rot: 14, palette: 'dusty', seed: 35, bloomOrder: 2 },

    // Mid flanks
    { type: 'rose', x: 182, y: 266, scale: 0.94, rot: -20, palette: 'antique', seed: 44, bloomOrder: 4 },
    { type: 'peony', x: 416, y: 268, scale: 0.96, rot: 18, palette: 'peach', seed: 53, bloomOrder: 5 },

    // Lower nesting pair
    { type: 'peony', x: 242, y: 312, scale: 0.88, rot: -10, palette: 'cream', seed: 62, bloomOrder: 6 },
    { type: 'rose', x: 358, y: 310, scale: 0.9, rot: 12, palette: 'antique', seed: 71, bloomOrder: 7 },

    // Hero center dusty rose (blooms FIRST so eye anchors cleanly)
    { type: 'rose', x: 300, y: 232, scale: 1.12, rot: -4, palette: 'dusty', seed: 7, bloomOrder: 0 },
  ];

  blooms.forEach((b) => {
    const posG = createSvgEl('g', { transform: `translate(${b.x} ${b.y})` });
    const delay = (1.2 + b.bloomOrder * 0.12).toFixed(2);
    const outer = createSvgEl('g', {
      class: 'flower-item flower-hit',
      style: `--delay: ${delay}s;`,
    });
    const sway = createSvgEl('g', { class: 'sway-wrap' });

    if (b.type === 'rose') {
      sway.appendChild(
        buildRose({ scale: b.scale, palette: b.palette, rotation: b.rot, seed: b.seed })
      );
    } else if (b.type === 'peony') {
      sway.appendChild(
        buildPeony({ scale: b.scale, palette: b.palette, rotation: b.rot, seed: b.seed })
      );
    } else {
      sway.appendChild(
        buildRosebud({ scale: b.scale, rotation: b.rot, palette: b.palette })
      );
    }

    outer.appendChild(sway);
    posG.appendChild(outer);
    attachTouchSway(outer, sway);
    layerFlowers.appendChild(posG);
  });

  // 5. Delicate Front Baby's Breath accents nestled between roses & peonies
  const frontGypso = [
    {
      originX: 252,
      originY: 254,
      delay: 1.98,
      florets: [
        [244, 240, 4.9],
        [260, 234, 4.1],
        [232, 256, 4.4],
      ],
    },
    {
      originX: 350,
      originY: 258,
      delay: 2.1,
      florets: [
        [356, 242, 4.9],
        [342, 236, 4.0],
        [370, 256, 4.3],
      ],
    },
    {
      originX: 204,
      originY: 320,
      delay: 2.2,
      florets: [
        [182, 314, 4.8],
        [194, 300, 4.3],
        [168, 304, 4.2],
      ],
    },
    {
      originX: 398,
      originY: 320,
      delay: 2.28,
      florets: [
        [418, 314, 4.8],
        [406, 300, 4.3],
        [432, 306, 4.1],
      ],
    },
    {
      originX: 300,
      originY: 322,
      delay: 2.34,
      florets: [
        [296, 312, 4.7],
        [312, 322, 4.2],
        [284, 326, 4.0],
      ],
    },
  ];

  frontGypso.forEach((cluster, idx) => {
    const outer = createSvgEl('g', {
      class: 'gypso-item',
      style: `--delay: ${cluster.delay}s;`,
    });
    const sway = createSvgEl('g', { class: 'sway-wrap' });
    sway.appendChild(buildGypsoCluster({ ...cluster, seed: 80 + idx * 9 }));
    outer.appendChild(sway);
    attachTouchSway(outer, sway);
    layerBabysBreathFront.appendChild(outer);
  });

  // 6. Soft Golden Bokeh Orbs & 4-Point Sparkles (appearing ~2.3s–2.8s)
  const sparkles = [
    { x: 118, y: 186, r: 9, kind: 'star', delay: 2.32, op: 0.85, dur: 4.1 },
    { x: 482, y: 172, r: 10, kind: 'star', delay: 2.44, op: 0.88, dur: 4.6 },
    { x: 204, y: 104, r: 14, kind: 'bokeh', delay: 2.38, op: 0.58, dur: 5.2 },
    { x: 406, y: 106, r: 16, kind: 'bokeh', delay: 2.52, op: 0.52, dur: 4.9 },
    { x: 142, y: 298, r: 18, kind: 'bokeh', delay: 2.58, op: 0.44, dur: 5.6 },
    { x: 462, y: 292, r: 15, kind: 'bokeh', delay: 2.66, op: 0.48, dur: 4.4 },
    { x: 298, y: 74, r: 7.5, kind: 'star', delay: 2.48, op: 0.82, dur: 3.9 },
    { x: 242, y: 404, r: 11, kind: 'bokeh', delay: 2.62, op: 0.5, dur: 4.8 },
    { x: 368, y: 410, r: 6.5, kind: 'star', delay: 2.7, op: 0.78, dur: 4.3 },
    { x: 344, y: 156, r: 5.5, kind: 'star', delay: 2.56, op: 0.76, dur: 3.7 },
    { x: 238, y: 214, r: 6, kind: 'star', delay: 2.6, op: 0.72, dur: 4.5 },
  ];

  sparkles.forEach((s, idx) => {
    const g = createSvgEl('g', {
      transform: `translate(${s.x} ${s.y})`,
    });
    const inner = createSvgEl('g', {
      class: 'sparkle-item',
      style: `--delay: ${s.delay}s; --sparkle-op: ${s.op}; --twinkle-dur: ${s.dur}s; --twinkle-delay: ${(s.delay + 0.85 + idx * 0.14).toFixed(2)}s;`,
    });

    if (s.kind === 'bokeh') {
      inner.appendChild(
        createSvgEl('circle', {
          cx: '0',
          cy: '0',
          r: s.r,
          fill: 'url(#bokehGrad)',
        })
      );
    } else {
      const k = s.r;
      inner.appendChild(
        createSvgEl('path', {
          d: `M 0 ${-k} Q ${k * 0.14} ${-k * 0.14} ${k} 0 Q ${k * 0.14} ${k * 0.14} 0 ${k} Q ${-k * 0.14} ${k * 0.14} ${-k} 0 Q ${-k * 0.14} ${-k * 0.14} 0 ${-k} Z`,
          fill: '#F2D893',
          filter: 'url(#softGlow)',
        })
      );
    }

    g.appendChild(inner);
    layerSparkles.appendChild(g);
  });
}

/**
 * Adds elastic breeze sway when a user taps/clicks or brushes a flower or leaf.
 */
function attachTouchSway(targetEl, swayEl) {
  const triggerSway = () => {
    if (REDUCED_MOTION || currentStage === 'intro') return;
    swayEl.classList.remove('is-swaying');
    // Force layout read so repeated taps smoothly re-trigger sway
    void swayEl.getBoundingClientRect();
    swayEl.classList.add('is-swaying');
  };

  targetEl.addEventListener('pointerdown', triggerSway, { passive: true });
  swayEl.addEventListener('animationend', () => {
    swayEl.classList.remove('is-swaying');
  });
}

// ============================================================================
// Stage State Machine
// ============================================================================
function setStage(nextStage) {
  currentStage = nextStage;
  scene.setAttribute('data-stage', nextStage);
}

function startRevealSequence() {
  if (revealTimer) {
    clearTimeout(revealTimer);
    revealTimer = null;
  }

  if (REDUCED_MOTION) {
    setStage('complete');
    return;
  }

  // Brief soft transition to revealing stage
  setStage('revealing');

  revealTimer = setTimeout(() => {
    setStage('complete');
    revealTimer = null;
  }, TIMELINE.completeRevealMs);
}

function handleOpenExperience() {
  if (currentStage !== 'intro') return;
  openBtn.blur();
  waxSealBtn.blur();
  startRevealSequence();
}

function handleReplay() {
  if (revealTimer) {
    clearTimeout(revealTimer);
    revealTimer = null;
  }
  closeGreetingCard();

  // Temporarily remove stage attribute & re-trigger CSS animations cleanly without page refresh
  setStage('replay-reset');
  // Clone & replace bouquet artwork cleanly so every CSS keyframe resets cleanly to frame 0
  buildBouquetArtwork();
  void bouquetSvg.getBoundingClientRect();

  // Restart Stage 2 on the next animation frame
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      startRevealSequence();
    });
  });
}

// ============================================================================
// Greeting Card Modal Logic
// ============================================================================
let lastFocusedElement = null;

function hydrateGreetingCard() {
  cardTitle.textContent = GREETING_SALUTATION;
  cardMessage.textContent = GREETING_MESSAGE;
  cardSignature.textContent = GREETING_SIGNATURE;
}

function openGreetingCard() {
  lastFocusedElement = document.activeElement;
  cardModal.classList.add('is-open');
  cardModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  setTimeout(() => {
    closeCardBtn.focus({ preventScroll: true });
  }, 160);
}

function closeGreetingCard() {
  if (!cardModal.classList.contains('is-open')) return;
  cardModal.classList.remove('is-open');
  cardModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus({ preventScroll: true });
  }
}

// ============================================================================
// Subtle Desktop Parallax (Max ~7-9px across depth layers)
// ============================================================================
function initParallax() {
  if (REDUCED_MOTION || !IS_FINE_POINTER) return;

  const layers = Array.from(bouquetSvg.querySelectorAll('.parallax-layer'));
  const target = { x: 0, y: 0 };
  const current = { x: 0, y: 0 };
  const maxOffset = 7.5;

  window.addEventListener(
    'pointermove',
    (e) => {
      if (currentStage === 'intro') return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      target.x = nx * maxOffset;
      target.y = ny * (maxOffset * 0.68);
    },
    { passive: true }
  );

  window.addEventListener(
    'pointerleave',
    () => {
      target.x = 0;
      target.y = 0;
    },
    { passive: true }
  );

  function tick() {
    current.x += (target.x - current.x) * 0.065;
    current.y += (target.y - current.y) * 0.065;

    for (let i = 0; i < layers.length; i++) {
      const layer = layers[i];
      const depth = parseFloat(layer.getAttribute('data-depth') || '1');
      const tx = (current.x * depth).toFixed(2);
      const ty = (current.y * depth).toFixed(2);
      layer.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

// ============================================================================
// Lightweight HTML5 Canvas: Floating Petals & Warm Golden Dust
// ============================================================================
function initPetalCanvas() {
  const canvas = document.getElementById('petalCanvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let particles = [];

  const isCompact = () => window.innerWidth < 680;
  const palettePetals = [
    { fill: 'rgba(217, 138, 140, 0.28)', edge: 'rgba(192, 108, 114, 0.16)' }, // dusty rose
    { fill: 'rgba(242, 207, 194, 0.36)', edge: 'rgba(232, 180, 160, 0.2)' }, // soft peach
    { fill: 'rgba(255, 253, 247, 0.42)', edge: 'rgba(215, 194, 168, 0.18)' }, // ivory blush
  ];

  function createParticle(randomY = true) {
    const isGoldDust = Math.random() < 0.46;
    if (isGoldDust) {
      return {
        type: 'dust',
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -12,
        r: 1.1 + Math.random() * 2.2,
        vy: 0.16 + Math.random() * 0.24,
        vx: (Math.random() - 0.5) * 0.16,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.008 + Math.random() * 0.012,
        alpha: 0.22 + Math.random() * 0.36,
      };
    }

    const swatch = palettePetals[Math.floor(Math.random() * palettePetals.length)];
    return {
      type: 'petal',
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -28,
      size: 6.5 + Math.random() * 7.5,
      vy: 0.28 + Math.random() * 0.36,
      swayAmp: 0.35 + Math.random() * 0.55,
      swayFreq: 0.008 + Math.random() * 0.01,
      phase: Math.random() * Math.PI * 2,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.012,
      flipPhase: Math.random() * Math.PI * 2,
      flipSpeed: 0.012 + Math.random() * 0.014,
      swatch,
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = REDUCED_MOTION ? 12 : isCompact() ? 22 : 36;
    if (particles.length === 0) {
      for (let i = 0; i < targetCount; i++) {
        particles.push(createParticle(true));
      }
    } else if (particles.length > targetCount) {
      particles.length = targetCount;
    } else {
      while (particles.length < targetCount) {
        particles.push(createParticle(true));
      }
    }
  }

  function drawPetal(p) {
    const flipScale = 0.45 + 0.55 * Math.abs(Math.cos(p.flipPhase));
    const s = p.size;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.scale(1, flipScale);

    ctx.beginPath();
    ctx.moveTo(0, s * 0.65);
    ctx.bezierCurveTo(-s * 0.9, s * 0.25, -s * 0.95, -s * 0.65, 0, -s);
    ctx.bezierCurveTo(s * 0.95, -s * 0.65, s * 0.9, s * 0.25, 0, s * 0.65);
    ctx.closePath();

    ctx.fillStyle = p.swatch.fill;
    ctx.fill();
    ctx.strokeStyle = p.swatch.edge;
    ctx.lineWidth = 0.6;
    ctx.stroke();
    ctx.restore();
  }

  function drawDust(p) {
    const pulse = 0.65 + 0.35 * Math.sin(p.phase);
    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.4);
    grad.addColorStop(0, `rgba(232, 202, 128, ${(p.alpha * pulse).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(197, 160, 89, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  function renderStatic() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach((p) => (p.type === 'dust' ? drawDust(p) : drawPetal(p)));
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.type === 'dust') {
        p.phase += p.phaseSpeed;
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.phase) * 0.14;
        if (p.y > height + 14) {
          particles[i] = createParticle(false);
        }
        drawDust(p);
      } else {
        p.phase += p.swayFreq;
        p.flipPhase += p.flipSpeed;
        p.angle += p.spin;
        p.y += p.vy;
        p.x += Math.sin(p.phase) * p.swayAmp;

        if (p.y > height + 28) {
          particles[i] = createParticle(false);
        } else if (p.x < -30) {
          p.x = width + 24;
        } else if (p.x > width + 30) {
          p.x = -24;
        }
        drawPetal(p);
      }
    }

    requestAnimationFrame(animate);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  if (REDUCED_MOTION) {
    renderStatic();
  } else {
    requestAnimationFrame(animate);
  }
}

// ============================================================================
// Initialize Events & Scene
// ============================================================================
function init() {
  buildBouquetArtwork();
  hydrateGreetingCard();
  initPetalCanvas();
  initParallax();

  // Stage 1 -> Stage 2
  openBtn.addEventListener('click', handleOpenExperience);
  waxSealBtn.addEventListener('click', handleOpenExperience);

  // Stage 3 actions
  openCardBtn.addEventListener('click', openGreetingCard);
  replayBtn.addEventListener('click', handleReplay);

  // Modal close handlers
  closeCardBtn.addEventListener('click', closeGreetingCard);
  cardBackdrop.addEventListener('click', closeGreetingCard);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeGreetingCard();
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
