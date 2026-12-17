import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildBackgroundMask, colorDistanceRgb, combineMaskWithOverrides, computePerimeterPalette } from './bgRemoval.ts';
import { renderMarkdownToSafeHtml } from './markdown.ts';
import { buildBoxShadowCss, buildGlassmorphismCss, buildGradientCss } from './cssStudio.ts';

describe('bgRemoval pure pixel masking', () => {
  it('removes perimeter floodfilled background while preserving enclosed same-color center detail', () => {
    // 5x5 RGBA image:
    // outer border = white (255,255,255)
    // ring inside = blue subject (20,80,220)
    // center pixel (2,2) = white highlight (255,255,255) enclosed inside blue subject!
    const w = 5;
    const h = 5;
    const data = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const isRing = x >= 1 && x <= 3 && y >= 1 && y <= 3 && !(x === 2 && y === 2);
        if (isRing) {
          data[idx] = 20;
          data[idx + 1] = 80;
          data[idx + 2] = 220;
          data[idx + 3] = 255;
        } else {
          data[idx] = 255;
          data[idx + 1] = 255;
          data[idx + 2] = 255;
          data[idx + 3] = 255;
        }
      }
    }

    const palette = computePerimeterPalette(data, w, h);
    assert.ok(palette.length >= 1);
    assert.deepEqual(palette[0], [255, 255, 255]);

    const mask = buildBackgroundMask(data, w, h, {
      mode: 'edge-flood',
      tolerance: 25,
      feather: 0,
    });

    // Corner background should be removed (alpha = 0)
    assert.equal(mask[0], 0);
    // Blue ring pixel (1,1) kept
    assert.equal(mask[1 * w + 1], 255);
    // Enclosed white pixel (2,2) must remain kept in edge-flood mode!
    assert.equal(mask[2 * w + 2], 255);

    // Manual erase brush override clears enclosed pixel cleanly
    const overrides = new Uint8Array(w * h);
    overrides[2 * w + 2] = 2; // force erase
    const combined = combineMaskWithOverrides(mask, overrides, data);
    assert.equal(combined.finalAlpha[2 * w + 2], 0);
    assert.equal(combined.foregroundPixels, 8);
  });

  it('calculates perceptual redmean RGB distance deterministically', () => {
    assert.equal(colorDistanceRgb(10, 20, 30, 10, 20, 30), 0);
    assert.ok(colorDistanceRgb(255, 0, 0, 0, 0, 255) > 300);
  });
});

describe('markdown compiler', () => {
  it('escapes raw script tags and blocks javascript: URLs while rendering rich Markdown', () => {
    const md = [
      '# CalcQuick Guide',
      '',
      'Click [safe](https://calcquick.online) or [bad](javascript:alert(1)).',
      '',
      '<script>alert("xss")</script>',
      '',
      '- [x] Ready **feature**',
      '- [ ] Pending *task*',
      '',
      '| Tool | Mode |',
      '| --- | --- |',
      '| BG Remover | `Canvas` |',
    ].join('\n');

    const res = renderMarkdownToSafeHtml(md);
    assert.ok(res.html.includes('<h1>CalcQuick Guide</h1>'));
    assert.ok(res.html.includes('href="https://calcquick.online"'));
    assert.ok(!res.html.includes('javascript:'));
    assert.ok(!res.html.includes('<script>'));
    assert.ok(res.html.includes('&lt;script&gt;'));
    assert.ok(res.html.includes('<table>'));
    assert.ok(res.html.includes('<strong>feature</strong>'));
    assert.equal(res.headings.length, 1);
    assert.ok(res.words >= 10);
  });
});

describe('cssStudio generators', () => {
  it('builds valid linear gradients, box shadows, and glassmorphism rules', () => {
    const grad = buildGradientCss({
      type: 'linear',
      angle: 135,
      stops: [
        { color: '#1d4ed8', pos: 0 },
        { color: '#0d9488', pos: 100 },
      ],
    });
    assert.equal(grad, 'linear-gradient(135deg, #1d4ed8 0%, #0d9488 100%)');

    const shadow = buildBoxShadowCss({
      offsetX: 0,
      offsetY: 12,
      blur: 24,
      spread: -4,
      color: '#0f172a',
      opacity: 0.25,
    });
    assert.equal(shadow, '0px 12px 24px -4px rgba(15, 23, 42, 0.25)');

    const glass = buildGlassmorphismCss({
      tintColor: '#ffffff',
      alpha: 0.18,
      blurPx: 14,
      saturationPct: 160,
      borderAlpha: 0.3,
      radiusPx: 16,
    });
    assert.ok(glass.includes('backdrop-filter: blur(14px) saturate(160%);'));
    assert.ok(glass.includes('border-radius: 16px;'));
  });
});
