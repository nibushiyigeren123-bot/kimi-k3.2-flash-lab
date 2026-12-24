# 14　前端 3　种影子

## Astra 发给 Kimi 的原文

~~~~~~text
请作为本片唯一的前端动画实现者，按以下完整原始分镜交付精美可播放的原创动画。只可在回答中写一个完整的 JavaScript 代码块，不使用工具、不读写文件、不联网、不导入依赖或外部资产，不要解释。浏览器原生 Canvas 2D，入口 window.drawFrame=(ctx,t,W,H)=>{...}，t 是绝对秒数，W=1920、H=1080，24fps，每次传入已重置的 2D 上下文。每一帧均独立可重现，可用离屏画布缓存，不能自行创建播放循环。严格遵守片长与主体动作、画面层次、因果、动作节奏和细节，画布铺满，画面不放说明文字、水印或片头，声音节点只作为视觉节奏参考，不生成声音。仅根据本段文字创作。

**片3《种影子》｜0–20s，16:9，24fps**  
起止：他弯腰埋下第一颗黑点起，跨进影街口、狗影归脚边定格。  
第一眼构图：斜俯35°固定，圆梯田像黑胶唱片，方格土居中，背布袋几何人在左，长影斜指右上，靛蓝冷调。  
动作因果：埋点→浇水长物影→影越薄越长→白照失重立起→拼成老街→狗与归乡人各归其位。  
情绪：专注童趣、不舍、豁然归家。  
0–4s：他蹲格间埋点拍土，纸粒沙沙配木鱼式点声。  
4–8s：浇出椅子、树、狗，全是无本体纯黑平面形，狗影先摇尾；水壶淅沥。  
8–12s：影越浇越薄、横拉长，他越浇越急。独有细节：狗影每次摇尾掉一片剪纸黑屑，悄悄积在他鞋边；纸屑轻敲节拍。  
12–16s：地色靛蓝转金橙再照白，所有影子齐立；机位顺投影竖起方向下沉前推，纸片立面生出景深，成老街屋檐，声如纸页成排张开配低风琴。  
16–19s：狗影蹲回街口原位，黑屑拼成小钥匙落在他脚边；影门开一线暖金，他拾钥跨步，布袋瘪下；一声门轴、狗轻哼。  
19–20s：最后1秒，他停门槛内回望，狗影摇尾扫过他鞋影，合成一个更厚的黑剪纸形，暖金停在门缝，干脆定格。
~~~~~~

## Kimi K3.2 Flash 的最终回复

~~~~~~text
```javascript
window.drawFrame = (function () {
  const DEG = Math.PI / 180;
  let grainCanvas = null;
  let grainPattern = null;

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const smooth = (a, b, x) => {
    const u = clamp((x - a) / (b - a));
    return u * u * (3 - 2 * u);
  };
  const ease = u => {
    u = clamp(u);
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  };
  const hash = n => {
    let x = (n | 0) + 0x6d2b79f5;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  const rgbCache = {};
  function rgb(hex) {
    if (rgbCache[hex]) return rgbCache[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgbCache[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]);
  }
  function mix(a, b, u) {
    const A = rgb(a), B = rgb(b);
    u = clamp(u);
    return `rgb(${Math.round(lerp(A[0], B[0], u))},${Math.round(lerp(A[1], B[1], u))},${Math.round(lerp(A[2], B[2], u))})`;
  }
  function rgba(hex, a) {
    const c = rgb(hex);
    return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  }
  function lerpAngle(a, b, u) {
    let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (d < -Math.PI) d += Math.PI * 2;
    return a + d * u;
  }
  function poly(ctx, pts, fill, stroke, lw = 1, close = true) {
    if (!pts.length) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (close) ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }
  function line(ctx, a, b, color, w = 1) {
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  function seg(ctx, a, b, wa, wb, fill) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l;
    poly(ctx, [
      [a[0] + nx * wa * 0.5, a[1] + ny * wa * 0.5],
      [b[0] + nx * wb * 0.5, b[1] + ny * wb * 0.5],
      [b[0] - nx * wb * 0.5, b[1] - ny * wb * 0.5],
      [a[0] - nx * wa * 0.5, a[1] - ny * wa * 0.5]
    ], fill);
  }
  function circle(ctx, x, y, r, fill, stroke, lw = 1) {
    if (r <= 0.05) return;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }
  function ellipse(ctx, x, y, rx, ry, fill, stroke, lw = 1, rot = 0) {
    if (rx <= 0.05 || ry <= 0.05) return;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }
  function circlePts(cx, cy, r, n = 14) {
    const a = [];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      a.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
    }
    return a;
  }
  function rot2(x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [x * c - y * s, x * s + y * c];
  }

  const holes = [];
  for (let i = 0; i < 14; i++) {
    const col = i % 4, row = Math.floor(i / 4);
    holes.push([-235 + col * 62 + (hash(i + 9) - 0.5) * 12, -155 + row * 58 + (hash(i + 31) - 0.5) * 12]);
  }

  const chairParts = [
    [[-56, 0], [-38, 0], [-34, 76], [46, 76], [48, 0], [64, 0], [62, 94], [-26, 96], [-28, 188], [-54, 188]],
    [[-30, 128], [18, 128], [18, 142], [-30, 142]]
  ];
  const treeTrunk = [[-20, 0], [20, 0], [15, 160], [58, 226], [40, 240], [8, 192], [-30, 248], [-50, 234], [-14, 165]];
  const treeCrowns = [
    circlePts(-56, 252, 54), circlePts(24, 278, 74), circlePts(92, 246, 52),
    circlePts(-18, 338, 68), circlePts(-88, 308, 48), circlePts(64, 338, 52), circlePts(2, 388, 46)
  ];
  const dogBody = [[-72, 45], [-78, 78], [-50, 98], [20, 102], [58, 96], [78, 112], [98, 108], [112, 92], [108, 76], [88, 70], [72, 52], [62, 0], [48, 0], [44, 42], [12, 40], [8, 0], [-6, 0], [-12, 40], [-48, 42], [-52, 0], [-66, 0], [-68, 44]];
  const dogEar = [[66, 104], [70, 133], [88, 111]];

  const scraps = [];
  for (let n = 1; n <= 38; n++) {
    const targetCycles = n * 0.5;
    const tau = (-2.6 + Math.sqrt(2.6 * 2.6 + 4 * 0.55 * targetCycles)) / (2 * 0.55);
    const birth = 8 + Math.min(3.96, tau);
    const flight = 0.68 + hash(n * 17) * 0.5;
    scraps.push({
      birth, flight,
      sx: -176 + (hash(n * 3) - 0.5) * 38,
      sy: 134 + (hash(n * 5) - 0.5) * 38,
      ox: (hash(n * 7) - 0.5) * 126,
      oy: (hash(n * 11) - 0.5) * 96,
      size: 4.5 + hash(n * 13) * 6.5,
      rot: hash(n * 19) * 6.28,
      spin: (hash(n * 23) - 0.5) * 13,
      seed: n
    });
  }

  const buildings = [];
  const bRanges = [
    [1490, 1780, 390], [1800, 2110, 470], [2130, 2450, 430], [2470, 2810, 510], [2830, 3230, 450],
    [1075, 1428, 345]
  ];
  for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
    const side = sideIdx === 0 ? -1 : 1;
    for (let i = 0; i < bRanges.length; i++) {
      const r = bRanges[i];
      buildings.push({
        side, x: side < 0 ? -345 : 445, inward: side < 0 ? 1 : -1,
        y0: r[0], y1: r[1] + (side > 0 ? 22 : -12),
        h: r[2] + (side > 0 ? 26 : -10) + (hash(i * 41 + sideIdx * 97) - 0.5) * 44,
        delay: i * 0.11 + sideIdx * 0.07,
        tone: (i + sideIdx) % 3,
        seed: i * 13 + sideIdx * 101
      });
    }
  }
  buildings.sort((a, b) => (b.y0 + b.y1) - (a.y0 + a.y1));

  function personPos(t) {
    if (t < 4) {
      const stations = [[-342, -95], [-314, -72], [-284, -38], [-308, -4], [-264, 18], [-236, 28]];
      const u = clamp(t / 0.68, 0, stations.length - 1.0001);
      const i = Math.floor(u), f = ease(u - i);
      const a = stations[i], b = stations[Math.min(stations.length - 1, i + 1)];
      return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
    }
    if (t < 8) {
      const u = smooth(4, 8, t);
      return [lerp(-330, -278, u), lerp(-88, 24, u)];
    }
    if (t < 12) {
      const u = (t - 8) / 4;
      return [
        lerp(-278, -232, smooth(0, 1, u)) + Math.sin(t * (5 + u * 5)) * (5 + u * 9),
        24 + Math.cos(t * 7.5) * (4 + u * 7)
      ];
    }
    if (t < 15.6) {
      const u = ease((t - 12) / 3.6);
      return [lerp(-230, -30, u), lerp(24, 980, u)];
    }
    if (t < 16.85) {
      const u = smooth(15.6, 16.85, t);
      return [lerp(-30, -20, u), lerp(980, 1208, u)];
    }
    if (t < 17.55) return [-20, 1208];
    if (t < 18.75) {
      const u = ease((t - 17.55) / 1.2);
      return [lerp(-20, -5, u), lerp(1208, 1535, u)];
    }
    const u = smooth(18.75, 19.42, t);
    return [lerp(-5, -8, u), lerp(1535, 1542, u)];
  }

  function initGrain() {
    if (grainCanvas) return;
    grainCanvas = document.createElement('canvas');
    grainCanvas.width = grainCanvas.height = 256;
    const g = grainCanvas.getContext('2d');
    const img = g.createImageData(256, 256);
    for (let i = 0; i < 256 * 256; i++) {
      const v = hash(i * 7 + 123);
      const o = i * 4;
      img.data[o] = v > 0.5 ? 255 : 10;
      img.data[o + 1] = v > 0.5 ? 248 : 18;
      img.data[o + 2] = v > 0.5 ? 232 : 35;
      img.data[o + 3] = Math.floor(22 + hash(i * 13) * 38);
    }
    g.putImageData(img, 0, 0);
  }

  return function drawFrame(ctx, t, W, H) {
    const T = clamp(typeof t === 'number' ? t : 0, 0, 20);
    const tt = T >= 19.78 ? 19.78 : T;

    ctx.save();
    ctx.scale(W / 1920, H / 1080);
    initGrain();
    if (!grainPattern) grainPattern = ctx.createPattern(grainCanvas, 'repeat');

    const e812 = smooth(8, 12, tt);
    const lightP = smooth(12, 15.4, tt);
    const el = lerp(35, 18, smooth(12, 16, tt)) * DEG - (smooth(16, 19.5, tt) * 1.3 * DEG);
    const cam = {
      x: lerp(0, 20, smooth(12, 16, tt)),
      y: tt < 16 ? 650 * ease((tt - 12) / 4) : lerp(650, 1160, ease((tt - 16) / 3.78)),
      gy: lerp(1080 * 0.68, 1080 * 0.78, smooth(12, 16, tt)),
      s: lerp(1.04, 1.02, smooth(12, 16, tt)),
      k: lerp(0.00011, 0.00016, smooth(12, 16, tt))
    };
    const sinEl = Math.sin(el), cosEl = Math.cos(el);
    function P(x, y, z = 0) {
      const d = y - cam.y;
      const den = Math.max(0.28, 1 + d * cam.k);
      const pr = 1 / den;
      return [960 + (x - cam.x) * cam.s * pr, cam.gy - d * sinEl * cam.s * pr - z * cosEl * cam.s * pr, pr];
    }
    const PP = a => a.map(v => P(v[0], v[1], v[2] || 0));
    const Q3 = (pts, fill, stroke, lw) => poly(ctx, PP(pts), fill, stroke, lw);

    let groundCol = mix('#17264d', '#e68b31', smooth(12, 13.45, tt));
    groundCol = mix(groundCol, '#f6f2e8', smooth(13.35, 14.75, tt));
    groundCol = mix(groundCol, '#e8dcc6', smooth(15.1, 16.7, tt));

    const skyTop = mix(mix('#09142d', '#c75a28', smooth(12, 13.4, tt)), '#f5efe2', smooth(13.4, 14.8, tt));
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 1080);
    skyGrad.addColorStop(0, skyTop);
    skyGrad.addColorStop(1, groundCol);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 1920, 1080);

    const bg = ctx.createRadialGradient(930, 590, 80, 960, 560, 1120);
    bg.addColorStop(0, rgba('#ffffff', 0.05 + lightP * 0.16));
    bg.addColorStop(0.7, rgba('#0b1530', 0.05 * (1 - lightP)));
    bg.addColorStop(1, rgba('#080d1d', 0.36 * (1 - lightP)));
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1920, 1080);

    // Vinyl-like circular terraces
    const terraceFade = 1 - smooth(12.4, 15.2, tt);
    if (terraceFade > 0.002) {
      ctx.save();
      ctx.globalAlpha = terraceFade;
      const radii = [430, 505, 595, 690, 795, 910, 1035, 1170, 1320];
      for (let rIndex = 0; rIndex < radii.length; rIndex++) {
        const r = radii[rIndex];
        const pts = [];
        for (let j = 0; j <= 128; j++) {
          const a = (j / 128) * Math.PI * 2;
          pts.push(P(Math.cos(a) * r, 60 + Math.sin(a) * r, 0));
        }
        poly(ctx, pts, rIndex % 2 ? rgba('#1d3261', 0.44) : rgba('#101d3d', 0.38), rgba('#385387', 0.34), 2);
        for (let g = 1; g <= 4; g++) {
          const rr = r - g * 7;
          const gp = [];
          for (let j = 0; j <= 96; j++) {
            const a = (j / 96) * Math.PI * 2;
            gp.push(P(Math.cos(a) * rr, 60 + Math.sin(a) * rr, 0));
          }
          poly(ctx, gp, null, rgba('#6f8fc7', 0.12), 0.8);
        }
      }
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let k = 0; k < 3; k++) {
        const pts = [];
        const a0 = -0.95 + k * 2.05, a1 = a0 + 0.52;
        for (let j = 0; j <= 30; j++) {
          const a = lerp(a0, a1, j / 30), r = 560 + k * 190;
          pts.push(P(Math.cos(a) * r, 60 + Math.sin(a) * r, 0));
        }
        poly(ctx, pts, null, rgba('#7fa8e8', 0.11), 18);
      }
      ctx.restore();
      ctx.restore();
    }

    // Square soil grid in the center
    const gridAlpha = 1 - smooth(13.6, 15.6, tt);
    if (gridAlpha > 0.002) {
      ctx.save();
      ctx.globalAlpha = gridAlpha;
      const soilBase = mix(mix('#111c39', '#9c4d27', smooth(12, 13.3, tt)), '#d8cbb5', smooth(13.3, 14.8, tt));
      const rimBase = mix('#2d4674', '#f2c17c', smooth(12, 13.8, tt));
      const gx0 = -345, gy0 = -255, cell = 92, n = 7;
      Q3([[gx0 - 16, gy0 - 16, 0], [gx0 + n * cell + 16, gy0 - 16, 0], [gx0 + n * cell + 16, gy0 + n * cell + 16, 0], [gx0 - 16, gy0 + n * cell + 16, 0]], mix(rimBase, '#4c3a32', 0.25));
      for (let iy = n - 1; iy >= 0; iy--) {
        for (let ix = 0; ix < n; ix++) {
          const x0 = gx0 + ix * cell + 5, y0 = gy0 + iy * cell + 5;
          const c = (ix + iy) % 2 ? soilBase : mix('#152443', '#e8d7bc', smooth(12, 14.7, tt));
          Q3([[x0, y0, 2], [x0 + cell - 10, y0, 2], [x0 + cell - 10, y0 + cell - 10, 2], [x0, y0 + cell - 10, 2]], c, rgba('#56709e', 0.25 * (1 - smooth(12, 13.5, tt))), 1);
          for (let f = 1; f <= 3; f++) {
            const fy = y0 + f * 18;
            const a = P(x0 + 7, fy, 2.5), b = P(x0 + cell - 17, fy, 2.5);
            line(ctx, a, b, rgba('#080e20', 0.25 * (1 - smooth(12, 13.4, tt))), 1.3);
          }
        }
      }
      ctx.restore();
    }

    // Street cobbles and perspective lines
    const streetEm = smooth(13.8, 16.1, tt);
    if (streetEm > 0.002) {
      ctx.save();
      ctx.globalAlpha = streetEm;
      for (let y = 420; y < 3300; y += 68) {
        const a = P(-335, y, 0), b = P(435, y, 0);
        line(ctx, a, b, 'rgba(92,78,68,0.19)', 1.4);
      }
      for (let x = -320; x <= 440; x += 62) {
        const a = P(x, 350, 0), b = P(x, 3300, 0);
        line(ctx, a, b, 'rgba(92,78,68,0.15)', 1.2);
      }
      ctx.restore();
    }

    // Planted black dots and woodfish-like visual pulses
    for (let i = 0; i < holes.length; i++) {
      const pt = i * 0.275;
      if (tt < pt) continue;
      const h = holes[i], p = P(h[0], h[1], 3);
      const appear = smooth(pt, pt + 0.16, tt) * gridAlpha;
      ellipse(ctx, p[0], p[1], (7.5 + hash(i) * 2) * appear * p[2], (4.5 + hash(i + 2)) * appear * p[2], '#05070d');
      const dt = tt - pt;
      if (dt < 0.75 && dt >= 0) {
        const u = dt / 0.75;
        ctx.save();
        ctx.globalAlpha = (1 - u) * 0.75 * gridAlpha;
        ellipse(ctx, p[0], p[1], 10 + u * 42, 6 + u * 25, null, '#d9c79b', 2.2 * (1 - u));
        ellipse(ctx, p[0], p[1] - 2, 4 + u * 10, 3 + u * 6, null, '#f2dfb2', 1.5);
        ctx.restore();
      }
    }
    if (tt < 4.3) {
      ctx.save();
      ctx.globalAlpha = (1 - smooth(3.8, 4.3, tt)) * 0.6;
      const beat = tt % 0.5;
      const h = holes[Math.min(holes.length - 1, Math.floor(tt / 0.275))];
      const p = P(h[0], h[1], 4);
      ellipse(ctx, p[0], p[1], 12 + beat * 46, 7 + beat * 27, null, '#b8c8df', 1.4 * (1 - beat * 2));
      ctx.restore();
      // Paper grains tossed by patting
      for (let i = 0; i < 22; i++) {
        const cycle = Math.floor(tt * 3.5) + i * 19;
        const age = (tt * 3.5) % 1;
        const h0 = holes[Math.min(holes.length - 1, Math.floor(tt / 0.275))];
        const wx = h0[0] + (hash(cycle) - 0.5) * 76;
        const wy = h0[1] + (hash(cycle + 5) - 0.5) * 60;
        const wz = Math.sin(age * Math.PI) * (12 + hash(cycle + 9) * 25);
        const q = P(wx, wy, wz);
        ctx.fillStyle = i % 3 ? '#0b1022' : '#8da2c6';
        ctx.fillRect(q[0], q[1], 2.4, 2.4);
      }
    }

    // Light and shadow directions
    const uAngle = lerp(60, 29, e812) * DEG;
    const ux = Math.cos(uAngle), uy = Math.sin(uAngle);
    const perpx = uy, perpy = -ux;

    function xformPoint(lx, ly, opt) {
      const a = opt.angle == null ? uAngle : opt.angle;
      const ux0 = Math.cos(a), uy0 = Math.sin(a);
      const px0 = uy0, py0 = -ux0;
      const gx = opt.bx + px0 * lx * opt.thin + ux0 * ly * opt.stretch;
      const gy = opt.by + py0 * lx * opt.thin + uy0 * ly * opt.stretch;
      const sx = opt.sx + lx * opt.ss;
      const sy = opt.sy + ly * 0.08 * opt.ss;
      const sz = ly * opt.ss;
      const p = opt.p;
      return [lerp(gx, sx, p), lerp(gy, sy, p), lerp(0.8, sz, p)];
    }
    function drawLocalShape(pts, opt, grow, fill = '#05070d', edgeW = 0) {
      const scaled = pts.map(v => [v[0] * grow, v[1] * grow]);
      const world = scaled.map(v => xformPoint(v[0], v[1], opt));
      const scr = PP(world);
      if (edgeW > 0) poly(ctx, scr, null, fill, edgeW);
      else poly(ctx, scr, fill);
    }

    // Dog tail motion and emissions timing
    function dogCycles(t) {
      if (t < 6.05) return 0;
      if (t < 8) return (t - 6.05) * 1.8;
      const tau = t - 8;
      return 1.8 * 1.95 + 2.6 * tau + 0.55 * tau * tau;
    }
    function tailWag(t) {
      const amp = t < 8 ? 0.48 : lerp(0.48, 0.78, smooth(8, 12, t));
      return Math.sin(dogCycles(t) * Math.PI * 2) * amp;
    }
    function makeTailPts(wag) {
      const a = -2.25 + wag * 0.9;
      const base = [-68, 88];
      const raw = [[0, -7], [34, -6], [67, 3], [61, 9], [30, 5], [0, 8]];
      return raw.map(v => {
        const r = rot2(v[0], v[1], a);
        return [base[0] + r[0], base[1] + r[1]];
      });
    }

    const dogFinalGround = { bx: -140, by: 1385 };
    const dogRet = smooth(16.05, 17.15, tt);
    const dogStandP = tt < 12 ? 0 : tt < 16 ? smooth(12.15, 14.65, tt) : 1 - dogRet;

    // Warm doorway light on the ground (drawn beneath figures)
    const doorGlowEarly = smooth(16.65, 17.6, tt);
    if (doorGlowEarly > 0) {
      ctx.save();
      ctx.globalAlpha = doorGlowEarly * (0.35 + 0.25 * smooth(17.6, 18.4, tt));
      const spill = [P(62, 1445, 1), P(100, 1445, 1), P(285, 1135, 1), P(-135, 1135, 1)];
      const sg = ctx.createLinearGradient(80, spill[0][1], 80, spill[2][1]);
      sg.addColorStop(0, 'rgba(255,204,92,0.95)');
      sg.addColorStop(1, 'rgba(255,178,58,0)');
      poly(ctx, spill, sg);
      ctx.restore();
    }

    // Long shadow of the person, later standing with all shadows
    const pNow = personPos(tt);
    const personStandP = tt < 12 ? 0 : tt < 16 ? smooth(12.3, 14.9, tt) : 1;
    const crouchNow = tt < 4 ? 0.85 + 0.1 * Math.sin(tt * 9) : tt < 12 ? 0.18 : tt < 13.5 ? 0.1 : 0.05;
    const pLen = lerp(300, 410, 1 - crouchNow) * (1 + e812 * 0.18);
    const personSil = [[-34, 0], [34, 0], [30, pLen * 0.22], [44, pLen * 0.48], [36, pLen * 0.72], [26, pLen * 0.8], [38, pLen * 0.89], [32, pLen * 1.03], [0, pLen * 1.1], [-32, pLen * 1.03], [-38, pLen * 0.89], [-26, pLen * 0.8], [-36, pLen * 0.72], [-44, pLen * 0.48], [-30, pLen * 0.22]];
    const pShadowOpt = {
      bx: pNow[0] + 8, by: pNow[1] + 8, thin: 1 - e812 * 0.2, stretch: 1, angle: uAngle,
      p: personStandP, sx: -382, sy: 1408, ss: 0.92
    };
    // Fold person local ly into canonical 0..360 proportions
    const pCanon = personSil.map(v => [v[0], v[1] * (360 / (pLen * 1.1))]);
    drawLocalShape(pCanon, pShadowOpt, 1, '#05070d', 1.2);

    // Chair, tree and dog pure planar black shadows
    const chairGrow = smooth(4.22, 5.42, tt);
    if (chairGrow > 0) {
      const opt = {
        bx: -96, by: -118, thin: 1 - e812 * 0.57, stretch: 1 + e812 * 1.18, angle: uAngle,
        p: smooth(12.1, 14.6, tt), sx: -252, sy: 1312, ss: 1.06
      };
      for (const part of chairParts) drawLocalShape(part, opt, chairGrow, '#05070d', 1);
    }
    const treeGrow = smooth(5.18, 6.85, tt);
    if (treeGrow > 0) {
      const opt = {
        bx: 92, by: -24, thin: 1 - e812 * 0.6, stretch: 1 + e812 * 1.12, angle: uAngle,
        p: smooth(12.2, 14.85, tt), sx: 320, sy: 1395, ss: 0.92
      };
      drawLocalShape(treeTrunk, opt, treeGrow, '#05070d', 1);
      for (const crown of treeCrowns) drawLocalShape(crown, opt, treeGrow, '#05070d', 1);
    }

    const dogTailGrow = smooth(6.02, 6.2, tt);
    const dogBodyGrow = smooth(6.28, 7.62, tt);
    const dogThinBase = 1 - e812 * 0.56;
    const dogStretchBase = 1 + e812 * 1.28;
    const dogAngle = lerp(uAngle, Math.PI * 0.5, dogRet);
    const dogOpt = {
      bx: lerp(-206, dogFinalGround.bx, dogRet),
      by: lerp(118, dogFinalGround.by, dogRet),
      thin: lerp(dogThinBase, 0.95, dogRet),
      stretch: lerp(dogStretchBase, 0.58, dogRet),
      angle: dogAngle,
      p: dogStandP,
      sx: lerp(12, dogFinalGround.bx, dogRet),
      sy: lerp(1150, dogFinalGround.by, dogRet),
      ss: lerp(1.0, 0.92, dogRet)
    };
    const wag = tailWag(tt);
    const tailPts = makeTailPts(wag);
    if (dogTailGrow > 0) {
      const tailWorld = tailPts.map(v => {
        const attach = [lerp(v[0], -68, 1 - dogTailGrow), lerp(v[1], 88, 1 - dogTailGrow)];
        return xformPoint(attach[0], attach[1], dogOpt);
      });
      poly(ctx, PP(tailWorld), '#05070d');
    }
    if (dogBodyGrow > 0) {
      drawLocalShape(dogBody, dogOpt, dogBodyGrow, '#05070d', 1);
      drawLocalShape(dogEar, dogOpt, dogBodyGrow, '#05070d', 1);
    }

    // Thickened merged cut-paper shoe shadow and sweeping tail at the end
    if (tt > 17.7) {
      const shP = smooth(17.7, 19.1, tt);
      const mergeP = smooth(19.12, 19.62, tt);
      const shoeA = P(-4, 1532, 2), shoeB = P(-138, 1388, 2);
      const dx = shoeB[0] - shoeA[0], dy = shoeB[1] - shoeA[1];
      const nx = -dy / (Math.hypot(dx, dy) || 1), ny = dx / (Math.hypot(dx, dy) || 1);
      const w = (16 + 18 * shP);
      poly(ctx, [
        [shoeA[0] + nx * w, shoeA[1] + ny * w], [shoeB[0] + nx * w * 1.4, shoeB[1] + ny * w * 1.4],
        [shoeB[0] - nx * w * 1.4, shoeB[1] - ny * w * 1.4], [shoeA[0] - nx * w, shoeA[1] - ny * w]
      ], 'rgba(5,7,13,0.92)');
      if (mergeP > 0) {
        const m = P(-58, 1445, 2);
        ctx.save();
        ctx.globalAlpha = mergeP;
        ctx.lineJoin = 'round';
        ellipse(ctx, m[0], m[1], 64 * mergeP, 25 * mergeP, '#05070d', '#05070d', 10);
        ellipse(ctx, shoeB[0] + 28, shoeB[1] - 4, 42 * mergeP, 19 * mergeP, '#05070d', '#05070d', 8);
        ctx.restore();
      }
    }

    // Watering streams and splash rings
    if (tt > 4.05 && tt < 12.02) {
      const pourEnv = smooth(4.05, 4.45, tt) * (1 - smooth(11.72, 12.02, tt));
      const tPos = personPos(tt);
      const idx = tt < 5.45 ? 0 : tt < 6.95 ? 1 : tt < 8 ? 2 : Math.floor((tt - 8) * (1.6 + (tt - 8) * 0.5)) % 3;
      const targets = [[-90, -110], [88, -20], [-192, 112]];
      const tar = targets[idx];
      const spoutW = [tPos[0] + 96, tPos[1] - 8, 88];
      const sp = P(spoutW[0], spoutW[1], spoutW[2]);
      const ep = P(tar[0], tar[1], 2);
      ctx.save();
      ctx.globalAlpha = pourEnv;
      const streamCount = tt < 8 ? 4 : 7;
      for (let i = 0; i < streamCount; i++) {
        const ox = (i - (streamCount - 1) / 2) * (tt < 8 ? 5 : 6);
        const destX = ep[0] + ox * 3.2, destY = ep[1] + Math.abs(ox) * 0.8;
        ctx.beginPath();
        ctx.moveTo(sp[0], sp[1]);
        ctx.quadraticCurveTo((sp[0] + destX) * 0.5 + ox, Math.min(sp[1], destY) - 26 - (i % 2) * 8, destX, destY);
        ctx.strokeStyle = i % 2 ? 'rgba(185,225,255,0.78)' : 'rgba(112,185,232,0.8)';
        ctx.lineWidth = 1.6 + (i % 3) * 0.55;
        ctx.stroke();
        for (let b = 0; b < 5; b++) {
          const u = ((tt * (2.5 + (tt > 8 ? 1.8 : 0)) + b / 5 + i * 0.13) % 1);
          const bx = (1 - u) * (1 - u) * sp[0] + 2 * (1 - u) * u * ((sp[0] + destX) * 0.5 + ox) + u * u * destX;
          const by = (1 - u) * (1 - u) * sp[1] + 2 * (1 - u) * u * (Math.min(sp[1], destY) - 26 - (i % 2) * 8) + u * u * destY;
          circle(ctx, bx, by, 1.8, '#d9f2ff');
        }
        const ring = (tt * 4 + i * 0.21) % 1;
        ellipse(ctx, destX, destY, 4 + ring * 18, 2 + ring * 8, null, rgba('#bdeaff', (1 - ring) * 0.7), 1.3);
      }
      ctx.restore();
    }

    // Buildings unfolding into paper facades and old eaves
    if (tt > 12.9) {
      for (const b of buildings) {
        const em = smooth(12.9 + b.delay, 15.35 + b.delay * 0.6, tt);
        if (em <= 0.002) continue;
        const h = b.h * em;
        const x = b.x, y0 = b.y0, y1 = b.y1, ins = b.inward;
        const wallColors = ['#b8a48e', '#c8b59c', '#a99686'];
        const wallCol = mix('#ede4d4', wallColors[b.tone], 0.78);
        const thickCol = mix('#d4c5b1', '#67574f', 0.45);
        // Exterior paper thickness
        Q3([[x - ins * 70 * em, y0, 0], [x - ins * 70 * em, y1, 0], [x - ins * 70 * em, y1, h + 22 * em], [x - ins * 70 * em, y0, h + 22 * em]], thickCol);
        Q3([[x, y0, 0], [x, y1, 0], [x, y1, h], [x, y0, h]], wallCol, 'rgba(70,54,48,0.45)', 1.2);
        // Fold crease at base
        line(ctx, P(x, y0, 2), P(x, y1, 2), 'rgba(65,48,42,0.35)', 1.4);

        // Windows and timber frames
        const bays = Math.max(2, Math.floor((y1 - y0) / 86));
        for (let j = 0; j < bays; j++) {
          const wy = lerp(y0 + 32, y1 - 68, bays === 1 ? 0.5 : j / (bays - 1));
          const levels = h > 300 ? [95, 235] : [92];
          for (let li = 0; li < levels.length; li++) {
            const wz = levels[li];
            if (wz + 58 > h - 20) continue;
            const lit = smooth(14.8, 16.2, tt) * ((j + li + b.seed) % 3 === 0 ? 0.85 : 0.28);
            const wc = mix('#3c414c', '#f5b95b', lit);
            const wx = x + ins * 2;
            Q3([[wx, wy, wz], [wx, wy + 44, wz], [wx, wy + 44, wz + 58], [wx, wy, wz + 58]], wc, '#4a3d3b', 2.2);
            const midA = P(wx, wy + 22, wz), midB = P(wx, wy + 22, wz + 58);
            line(ctx, midA, midB, '#4a3d3b', 1.5);
            const crossA = P(wx, wy, wz + 29), crossB = P(wx, wy + 44, wz + 29);
            line(ctx, crossA, crossB, '#4a3d3b', 1.3);
          }
        }

        // Eave and tiled roof
        if (em > 0.35) {
          const er = smooth(0.35, 1, em);
          const over = 88 * er;
          const xe = x + ins * over;
          Q3([[x, y0 - 14, h + 32 * er], [x, y1 + 14, h + 32 * er], [xe, y1 + 20, h - 10 * er], [xe, y0 - 20, h - 10 * er]], '#4b4043', '#26222c', 1.2);
          Q3([[x - ins * 45, y0 - 10, h + 68 * er], [x - ins * 45, y1 + 10, h + 68 * er], [x, y1 + 14, h + 32 * er], [x, y0 - 14, h + 32 * er]], '#5d5050');
          Q3([[xe, y0 - 20, h - 10 * er], [xe, y1 + 20, h - 10 * er], [xe, y1 + 20, h - 27 * er], [xe, y0 - 20, h - 27 * er]], '#25212b');
          const ribs = Math.floor((y1 - y0) / 16);
          for (let r = 0; r <= ribs; r++) {
            const yy = lerp(y0 - 12, y1 + 12, r / ribs);
            line(ctx, P(x, yy, h + 31 * er), P(xe, yy, h - 10 * er), 'rgba(190,176,162,0.27)', 1);
          }
          // Brackets
          for (let by = y0 + 24; by < y1 - 15; by += 54) {
            Q3([[x, by, h - 24 * er], [xe - ins * 8, by, h - 14 * er], [xe - ins * 8, by + 7, h - 14 * er], [x, by + 7, h - 24 * er]], '#3b3034');
          }
          // Paper lantern
          if ((b.seed % 3) !== 1 && em > 0.85) {
            const ly = lerp(y0, y1, 0.36), lx = xe - ins * 6;
            line(ctx, P(lx, ly, h - 16), P(lx, ly, h - 58), '#3a2b2a', 1.5);
            const lp = P(lx, ly, h - 76);
            const glow = ctx.createRadialGradient(lp[0], lp[1], 2, lp[0], lp[1], 36);
            glow.addColorStop(0, 'rgba(255,183,80,0.28)');
            glow.addColorStop(1, 'rgba(255,183,80,0)');
            ctx.fillStyle = glow;
            ctx.fillRect(lp[0] - 38, lp[1] - 38, 76, 76);
            ellipse(ctx, lp[0], lp[1], 13, 17, '#b94d35', '#512d2b', 1.2);
            line(ctx, [lp[0] - 11, lp[1]], [lp[0] + 11, lp[1]], 'rgba(255,199,117,0.45)', 1);
          }
        }
      }
    }

    // Paper scraps: dropped on tail beats, gather to key, and fall at his feet
    const keyCenter = { x: -24, y: 1182, ang: -0.22 };
    function keyWorld(dx, dy, z) {
      const r = rot2(dx, dy, keyCenter.ang);
      return [keyCenter.x + r[0], keyCenter.y + r[1], z];
    }
    const keyPtsLocal = [[-44, -8], [-36, -18], [-20, -20], [-8, -12], [-6, -5], [48, -5], [48, 6], [40, 6], [40, 15], [30, 15], [30, 6], [22, 6], [22, 12], [14, 12], [14, 5], [-6, 5], [-8, 12], [-20, 20], [-36, 18], [-44, 8]];

    function keySolidPos(t) {
      if (t < 16.72) return null;
      if (t < 17.06) {
        const u = (t - 16.72) / 0.34;
        return [keyCenter.x, keyCenter.y, Math.max(0, 72 * (1 - u) * (1 - u)) + (u > 0.85 ? Math.sin((u - 0.85) / 0.15 * Math.PI) * 7 : 0)];
      }
      if (t < 17.36) return [keyCenter.x, keyCenter.y, 0];
      if (t < 17.78) {
        const u = ease((t - 17.36) / 0.42);
        const hp = personPos(t);
        return [lerp(keyCenter.x, hp[0] + 45, u), lerp(keyCenter.y, hp[1] + 36, u), lerp(0, 116, u)];
      }
      return null;
    }
    const kpNow = keySolidPos(tt);
    const keyInfluence = kpNow ? kpNow : [keyCenter.x, keyCenter.y, 55];

    for (let i = 0; i < scraps.length; i++) {
      const s = scraps[i];
      if (tt < s.birth) continue;
      const landT = s.birth + s.flight;
      const pAtLand = personPos(Math.min(12, landT));
      const ex = pAtLand[0] + s.ox, ey = pAtLand[1] + s.oy;
      let wx, wy, wz, rot = s.rot, alpha = 1, sz = s.size;

      if (tt < landT) {
        const u = (tt - s.birth) / s.flight;
        wx = lerp(s.sx, ex, u) + Math.sin(u * Math.PI) * (hash(i + 50) - 0.3) * 95;
        wy = lerp(s.sy, ey, u);
        wz = lerp(36, 0, u) + Math.sin(u * Math.PI) * 48;
        rot += tt * s.spin;
      } else {
        wx = ex; wy = ey; wz = 1.2;
      }

      if (tt > 16) {
        const gu = ease(clamp((tt - 16 - (i % 7) * 0.035) / 0.82));
        let tx, ty;
        if (i < 15) {
          const a = (i / 15) * Math.PI * 2;
          tx = -26 + Math.cos(a) * 14;
          ty = Math.sin(a) * 12;
        } else {
          const f = (i - 15) / 23;
          tx = -4 + f * 50;
          ty = ((i % 3) - 1) * 3.5;
        }
        const targetW = keyWorld(tx, ty, 1.5);
        const swirl = Math.sin(gu * Math.PI) * 95 * (hash(i + 80) - 0.5);
        wx = lerp(wx, targetW[0], gu) + swirl;
        wy = lerp(wy, targetW[1], gu) - Math.sin(gu * Math.PI) * 42;
        wz = lerp(wz, targetW[2], gu) + Math.sin(gu * Math.PI) * (45 + hash(i) * 55);
        rot += gu * 7;
        alpha = 1 - smooth(16.62, 16.88, tt);
        if (alpha <= 0.01) continue;
      }

      const q = P(wx, wy, wz);
      const r = sz * q[2] * (tt < landT ? 1 : 0.95);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(q[0], q[1]);
      ctx.rotate(rot);
      poly(ctx, [[-r, -r * 0.35], [-r * 0.2, -r * 0.85], [r, -r * 0.2], [r * 0.45, r * 0.75], [-r * 0.6, r * 0.5]], '#05070d');
      ctx.restore();

      // Landing paper-tick ring
      if (tt >= landT && tt < landT + 0.28) {
        const ru = (tt - landT) / 0.28, rp = P(ex, ey, 2);
        ellipse(ctx, rp[0], rp[1], 4 + ru * 13, 2 + ru * 6, null, `rgba(10,12,20,${(1 - ru) * 0.55})`, 1);
      }
    }

    // Solid key emerging from scraps and dropped beside his shoes
    if (kpNow) {
      const ka = smooth(16.64, 16.86, tt) * (tt > 17.72 ? 1 - smooth(17.72, 17.82, tt) : 1);
      const kz = kpNow[2];
      const outer = keyPtsLocal.map(v => {
        const w = keyWorld(v[0], v[1], kz + 2);
        return P(w[0], w[1], w[2]);
      });
      const inner = [];
      for (let j = 0; j < 18; j++) {
        const a = (j / 18) * Math.PI * 2;
        const w = keyWorld(-26 + Math.cos(a) * 6.4, Math.sin(a) * 6.4, kz + 2);
        inner.push(P(w[0], w[1], w[2]));
      }
      ctx.save();
      ctx.globalAlpha = ka;
      ctx.beginPath();
      ctx.moveTo(outer[0][0], outer[0][1]);
      for (let i = 1; i < outer.length; i++) ctx.lineTo(outer[i][0], outer[i][1]);
      ctx.closePath();
      ctx.moveTo(inner[0][0], inner[0][1]);
      for (let i = 1; i < inner.length; i++) ctx.lineTo(inner[i][0], inner[i][1]);
      ctx.closePath();
      ctx.fillStyle = '#05070d';
      ctx.fill('evenodd');
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = 'rgba(255,205,104,0.75)';
      ctx.stroke();
      if (tt > 17.3 && tt < 17.8) {
        const gl = P(kpNow[0], kpNow[1], kz + 5);
        circle(ctx, gl[0] + 18, gl[1] - 12, 4 * Math.sin((tt - 17.3) / 0.5 * Math.PI), '#ffe39a');
      }
      ctx.restore();
    }
    void keyInfluence;

    // Gate and doorway (back layer)
    const gateY = 1450;
    const gateVis = smooth(13.2, 15.7, tt);
    if (gateVis > 0.002) {
      const gh = 470 * gateVis;
      // Interior courtyard and warm light beyond the shadow door
      const interiorGrad = ctx.createLinearGradient(0, P(0, gateY + 80, gh)[1], 0, P(0, gateY, 0)[1]);
      interiorGrad.addColorStop(0, mix('#f4efe4', '#ffcf6c', smooth(16.7, 17.7, tt)));
      interiorGrad.addColorStop(1, mix('#d9cbb7', '#d8892e', smooth(16.7, 17.7, tt)));
      Q3([[-92, gateY + 4, 0], [252, gateY + 4, 0], [252, gateY + 4, gh - 38], [-92, gateY + 4, gh - 38]], interiorGrad);

      // Distant inner eaves framed in the doorway
      const innerA = smooth(14.5, 16.2, tt);
      if (innerA > 0) {
        Q3([[-80, gateY + 230, 0], [-80, gateY + 230, 250 * innerA], [250, gateY + 230, 250 * innerA], [250, gateY + 230, 0]], 'rgba(110,79,55,0.24)');
        Q3([[-105, gateY + 210, 255 * innerA], [275, gateY + 210, 255 * innerA], [245, gateY + 205, 292 * innerA], [-75, gateY + 205, 292 * innerA]], 'rgba(84,57,44,0.32)');
      }

      // Door crack open amount and swung leaves
      const openA = smooth(17.62, 18.62, tt);
      const angle = openA * 1.14;
      const crackShift = smooth(16.7, 17.5, tt) * 9;
      const leafW = 170;
      // Left leaf from hinge -92-crackShift, initially extending +x, swings toward -y
      const lx0 = -92 - crackShift, rx0 = 252 + crackShift;
      const ldx = Math.cos(angle) * leafW, ldy = -Math.sin(angle) * leafW;
      const rdx = -Math.cos(angle) * leafW, rdy = -Math.sin(angle) * leafW;
      Q3([[lx0, gateY, 0], [lx0 + ldx, gateY + ldy, 0], [lx0 + ldx, gateY + ldy, 420 * gateVis], [lx0, gateY, 420 * gateVis]], '#191b29', '#3d3540', 2);
      Q3([[rx0, gateY, 0], [rx0 + rdx, gateY + rdy, 0], [rx0 + rdx, gateY + rdy, 420 * gateVis], [rx0, gateY, 420 * gateVis]], '#151824', '#3d3540', 2);
      // Door planks and metal studs
      for (let k = 1; k < 4; k++) {
        const f = k / 4;
        line(ctx, P(lx0 + ldx * f, gateY + ldy * f, 12), P(lx0 + ldx * f, gateY + ldy * f, 405 * gateVis), 'rgba(88,84,108,0.32)', 1.3);
        line(ctx, P(rx0 + rdx * f, gateY + rdy * f, 12), P(rx0 + rdx * f, gateY + rdy * f, 405 * gateVis), 'rgba(88,84,108,0.32)', 1.3);
      }
      // Warm gold remaining in the door seam
      const seamA = smooth(16.7, 17.4, tt);
      if (seamA > 0) {
        const seamW = lerp(7, 13, openA);
        ctx.save();
        ctx.globalAlpha = seamA;
        const sg = ctx.createLinearGradient(80 - 45, 0, 80 + 45, 0);
        sg.addColorStop(0, 'rgba(255,183,62,0)');
        sg.addColorStop(0.5, 'rgba(255,201,88,0.5)');
        sg.addColorStop(1, 'rgba(255,183,62,0)');
        ctx.fillStyle = sg;
        const topS = P(80, gateY - 3, 425), botS = P(80, gateY - 3, 0);
        ctx.fillRect(topS[0] - 45, topS[1], 90, botS[1] - topS[1]);
        Q3([[80 - seamW * 0.5, gateY - 4, 4], [80 + seamW * 0.5, gateY - 4, 4], [80 + seamW * 0.5, gateY - 4, 418], [80 - seamW * 0.5, gateY - 4, 418]], '#ffd878');
        ctx.restore();
      }

      // Wall wings and posts
      Q3([[-620, gateY + 8, 0], [-126, gateY + 8, 0], [-126, gateY + 8, 360 * gateVis], [-620, gateY + 8, 360 * gateVis]], '#8d7b70', '#43383a', 1.5);
      Q3([[286, gateY + 8, 0], [780, gateY + 8, 0], [780, gateY + 8, 360 * gateVis], [286, gateY + 8, 360 * gateVis]], '#8d7b70', '#43383a', 1.5);
      for (const px of [-126, 252]) {
        Q3([[px, gateY - 12, 0], [px + 34, gateY - 12, 0], [px + 34, gateY - 12, gh], [px, gateY - 12, gh]], '#332c36', '#1d1b25', 1.5);
        Q3([[px - 7, gateY - 20, 0], [px + 41, gateY - 20, 0], [px + 41, gateY - 20, 34], [px - 7, gateY - 20, 34]], '#6f6460');
      }
      // Lintel and upturned tiled eave
      Q3([[-165, gateY - 18, 428], [305, gateY - 18, 428], [305, gateY - 18, gh], [-165, gateY - 18, gh]], '#3a3038');
      Q3([[-420, gateY - 92, gh - 20], [560, gateY - 92, gh - 20], [505, gateY + 18, gh + 48], [-365, gateY + 18, gh + 48]], '#4d4247', '#27222c', 2);
      Q3([[-420, gateY - 92, gh - 20], [560, gateY - 92, gh - 20], [560, gateY - 92, gh - 38], [-420, gateY - 92, gh - 38]], '#24202b');
      for (let tx = -400; tx <= 540; tx += 20) {
        line(ctx, P(tx, gateY - 88, gh - 19), P(tx * 0.86 + 80 * 0.14, gateY + 12, gh + 45), 'rgba(205,190,174,0.25)', 1.2);
      }
    }

    // Person shadow after crossing is drawn on ground above; person figure itself
    function drawPerson(t) {
      const pos = personPos(t);
      const walkAmt = (t > 12 && t < 17.1) || (t > 17.55 && t < 19.35) ? 1 : t < 12 ? 0.25 : 0;
      const speed = t >= 8 && t < 12 ? 14 + (t - 8) * 3 : 8.5;
      const walkPhase = t * speed;
      const crouchBase = t < 4 ? 0.86 + Math.sin(t * 10.5) * 0.09 : t < 12 ? 0.12 + smooth(8, 12, t) * 0.12 : 0;
      let bend = 0;
      if (t > 17.08 && t < 17.72) bend = Math.sin(clamp((t - 17.08) / 0.64) * Math.PI) * 0.72;
      const crouch = clamp(crouchBase + bend);
      const bob = Math.abs(Math.sin(walkPhase)) * 7 * walkAmt;

      let heading;
      if (t < 4) heading = 0.22 + Math.sin(t * 2) * 0.12;
      else if (t < 12) heading = 0.35 + Math.sin(t * 1.4) * 0.18;
      else if (t < 17.6) heading = lerpAngle(0.45, 1.18, smooth(12, 14.2, t));
      else if (t < 19) heading = 1.12;
      else heading = lerpAngle(1.12, -2.22, smooth(19.02, 19.66, t));

      const fx = Math.cos(heading), fy = Math.sin(heading);
      const sxv = -fy, syv = fx;
      function L(f, s, z) {
        return [pos[0] + fx * f + sxv * s, pos[1] + fy * f + syv * s, z];
      }
      function invLocal(wx, wy, z) {
        const dx = wx - pos[0], dy = wy - pos[1];
        return [dx * fx + dy * fy, dx * sxv + dy * syv, z];
      }
      const p3 = q => P(q[0], q[1], q[2]);

      const hipZ = lerp(122, 61, crouch) + bob;
      const shZ = hipZ + lerp(91, 71, crouch);
      const leanF = lerp(7, 42, crouch) + bend * 38;

      const stepL = Math.sin(walkPhase) * 34 * walkAmt;
      const stepR = -Math.sin(walkPhase) * 34 * walkAmt;
      const liftL = Math.max(0, Math.sin(walkPhase)) * 20 * walkAmt;
      const liftR = Math.max(0, -Math.sin(walkPhase)) * 20 * walkAmt;

      const hipL = L(0, -21, hipZ), hipR = L(0, 21, hipZ);
      const footL = L(-12 + stepL + crouch * 16, -23, 7 + liftL);
      const footR = L(10 + stepR + crouch * 16, 23, 7 + liftR);
      const kneeL = L(lerp(8, 48, crouch) + stepL * 0.45, -23, (hipZ + footL[2]) * 0.52 + 8);
      const kneeR = L(lerp(8, 48, crouch) + stepR * 0.45, 23, (hipZ + footR[2]) * 0.52 + 8);

      const shL = L(leanF, -27, shZ), shR = L(leanF, 27, shZ);
      let handL, handR, canVisible = t < 13.2;
      if (t < 4) {
        const idx = Math.min(holes.length - 1, Math.floor(t / 0.275));
        const h = holes[idx];
        const loc = invLocal(h[0], h[1], 5);
        const cyc = (t % 0.275) / 0.275;
        const tap = cyc < 0.65 ? ease(cyc / 0.65) : 1 - ease((cyc - 0.65) / 0.35);
        handR = [lerp(52, loc[0], 0.85), lerp(14, loc[1], 0.85), lerp(88, 11, tap)];
        handL = [48 + Math.sin(t * 21) * 5, -26, lerp(66, 13, 0.5 + 0.5 * Math.sin(t * 23))];
      } else if (t < 12) {
        const jitter = smooth(8, 12, t);
        handR = [73, -18, 99 + Math.sin(t * 24) * 5 * jitter];
        handL = [49, 17, 105 + Math.cos(t * 20) * 5 * jitter];
      } else if (t < 14.2) {
        const u = smooth(12, 14.2, t);
        handR = [lerp(68, 30, u), lerp(-18, -34, u), lerp(94, hipZ - 6, u)];
        handL = [lerp(45, 34, u), lerp(17, 42, u), lerp(100, shZ - 18, u)];
      } else if (t < 16) {
        handR = [28 + Math.sin(walkPhase) * 20, -36, hipZ - 4];
        handL = [38 + Math.sin(t * 2.5) * 8, 42, lerp(shZ - 12, shZ + 38, smooth(14.4, 15.4, t))];
      } else if (t < 17.1) {
        handR = [24 + Math.sin(walkPhase) * 26, -32, hipZ - 6];
        handL = [24 - Math.sin(walkPhase) * 26, 32, hipZ - 6];
      } else if (t < 17.78) {
        const u = smooth(17.22, 17.6, t);
        const kp = keySolidPos(Math.min(17.7, Math.max(17.36, t)));
        const loc = kp ? invLocal(kp[0], kp[1], kp[2]) : [55, -20, 10];
        handR = [lerp(38, loc[0] + 4, u), lerp(-28, loc[1], u), lerp(shZ - 20, Math.max(12, loc[2] + 4), bend > 0.1 ? 1 : u)];
        handL = [26, 32, hipZ - 4];
      } else if (t < 18.15) {
        const u = Math.sin(clamp((t - 17.78) / 0.37) * Math.PI);
        handR = [lerp(42, 68, u), lerp(-26, -16, u), lerp(hipZ, 168, u)];
        handL = [24, 32, hipZ - 4];
      } else if (t < 19) {
        handR = [25 + Math.sin(walkPhase) * 22, -32, hipZ - 5];
        handL = [25 - Math.sin(walkPhase) * 22, 32, hipZ - 5];
      } else {
        const u = smooth(19.1, 19.7, t);
        handR = [lerp(26, 44, u), lerp(-32, -12, u), lerp(hipZ, shZ - 16, u)];
        handL = [lerp(24, 36, u), lerp(32, 38, u), lerp(hipZ, shZ - 36, u)];
      }

      const elbowR = L((shR[0] - pos[0]) * fx + (shR[1] - pos[1]) * fy + (handR[0] - 0) * 0.45, 0, 0); // replaced below
      void elbowR;
      function armMid(sh, ha, sideSign) {
        const mf = lerp(sh[0], ha[0], 0.5) + 12, ms = lerp(sh[1], ha[1], 0.5) + sideSign * 10, mz = (sh[2] + ha[2]) * 0.5 - 9;
        return L(mf, ms, mz);
      }
      // Use local vectors for clean midpoints
      const handRL = L(handR[0], handR[1], handR[2]), handLL = L(handL[0], handL[1], handL[2]);
      const shLocalR = [leanF, -27, shZ], shLocalL = [leanF, 27, shZ];
      const elR = L(lerp(shLocalR[0], handR[0], 0.5) + 12, lerp(shLocalR[1], handR[1], 0.5) - 9, (shZ + handR[2]) * 0.5 - 10);
      const elL = L(lerp(shLocalL[0], handL[0], 0.5) + 12, lerp(shLocalL[1], handL[1], 0.5) + 9, (shZ + handL[2]) * 0.5 - 10);
      void armMid; void shL; void shR;

      // Sack fullness deflates after crossing the threshold
      const sackFull = 1 - 0.58 * smooth(17.95, 19.05, t);
      const sackCenter = L(-38 - sackFull * 10, 6, hipZ + 58);
      const sc = p3(sackCenter);
      ctx.save();
      ctx.translate(sc[0], sc[1]);
      ctx.rotate(-0.22 * Math.cos(heading));
      const sw = (31 + sackFull * 19) * sc[2], sh = (32 + sackFull * 25) * sc[2];
      poly(ctx, [[-sw * 0.55, -sh * 0.92], [sw * 0.3, -sh], [sw * 0.9, -sh * 0.35], [sw, sh * 0.45], [sw * 0.35, sh], [-sw * 0.75, sh * 0.82], [-sw, sh * 0.05], [-sw * 0.82, -sh * 0.5]], '#687d8f', '#2d4056', 2);
      poly(ctx, [[-sw * 0.35, -sh * 0.3], [sw * 0.35, -sh * 0.24], [sw * 0.4, sh * 0.25], [-sw * 0.25, sh * 0.32]], '#8296a5');
      line(ctx, [-sw * 0.5, -sh * 0.82], [sw * 0.35, -sh * 0.88], '#d6c6a7', 2.2);
      ctx.restore();

      // Far leg and arm
      seg(ctx, p3(hipL), p3(kneeL), 22, 18, '#1b2b45');
      seg(ctx, p3(kneeL), p3(footL), 18, 13, '#16243b');
      line(ctx, p3(L(-12 + stepL, -23, 5 + liftL)), p3(L(15 + stepL, -23, 5 + liftL)), '#0c1220', 10);
      seg(ctx, p3(shL), p3(elL), 18, 15, '#294a65');
      seg(ctx, p3(elL), p3(handLL), 15, 11, '#2d526f');
      circle(ctx, p3(handLL)[0], p3(handLL)[1], 7, '#d4af89');

      // Near leg
      seg(ctx, p3(hipR), p3(kneeR), 24, 19, '#223652');
      seg(ctx, p3(kneeR), p3(footR), 19, 14, '#1c2d47');
      line(ctx, p3(L(5 + stepR + crouch * 14, 23, 5 + liftR)), p3(L(32 + stepR + crouch * 14, 23, 5 + liftR)), '#101726', 12);

      // Torso geometric coat
      const torso = [L(leanF - 12, -31, shZ + 5), L(leanF - 10, 31, shZ + 5), L(-4, 34, hipZ - 8), L(-8, -34, hipZ - 8)];
      poly(ctx, PP(torso).map(v => v), '#355f7a', '#1d344c', 2);
      // Coat folds and hem
      line(ctx, p3(L(leanF - 6, -2, shZ)), p3(L(-2, 0, hipZ - 4)), 'rgba(163,202,220,0.3)', 1.5);
      // Scarf
      poly(ctx, PP([L(leanF - 2, -24, shZ + 10), L(leanF + 8, 18, shZ + 10), L(leanF - 6, 22, shZ - 26), L(leanF - 16, -16, shZ - 16)]), '#b8613e');

      // Sack strap across shoulder
      line(ctx, p3(L(leanF + 4, -20, shZ + 7)), p3(L(-8, -30, hipZ + 4)), '#23384d', 5);

      // Head faceted paper form
      const headLocal = [leanF + 12 + crouch * 8, 0, shZ + 46];
      const hp = p3(L(headLocal[0], headLocal[1], headLocal[2]));
      const hr = 26 * hp[2];
      poly(ctx, circlePts(hp[0], hp[1], hr, 10), '#d9b48e', '#5e4c46', 1.5);
      // Hair cap and nose indicate facing / looking back
      const faceX = fx, faceY = -fy;
      const fl = Math.hypot(faceX, faceY) || 1;
      const ndx = faceX / fl, ndy = faceY / fl;
      ctx.beginPath();
      ctx.arc(hp[0], hp[1], hr * 1.01, Math.PI * 1.02, Math.PI * 2.02);
      ctx.lineTo(hp[0] + hr * 0.45, hp[1] - hr * 0.25);
      ctx.lineTo(hp[0] - hr * 0.65, hp[1] + hr * 0.05);
      ctx.closePath();
      ctx.fillStyle = '#1b2638';
      ctx.fill();
      poly(ctx, [[hp[0] + ndx * hr * 1.12, hp[1] + ndy * hr * 0.95], [hp[0] + ndx * hr * 0.72 - ndy * 5, hp[1] + ndy * hr * 0.6 - 5], [hp[0] + ndx * hr * 0.78 + ndy * 5, hp[1] + ndy * hr * 0.65 + 3]], '#d9b48e');
      circle(ctx, hp[0] + ndx * hr * 0.62, hp[1] + ndy * hr * 0.45 - 4, 2.3, '#1d2533');

      // Near arm
      seg(ctx, p3(shR), p3(elR), 19, 15, '#3b6a86');
      seg(ctx, p3(elR), p3(handRL), 15, 11, '#437591');
      circle(ctx, p3(handRL)[0], p3(handRL)[1], 7.5, '#dfbc97');

      // Watering can in hand, left behind when he rises
      if (canVisible) {
        let ccLocal = [92, -22, 78];
        if (t > 12.2) {
          const drop = smooth(12.2, 13.2, t);
          ccLocal = [lerp(86, 112, drop), -22, lerp(78, 30, drop)];
        }
        const cp = p3(L(ccLocal[0], ccLocal[1], ccLocal[2]));
        let tilt = 0;
        if (t >= 4 && t < 12) {
          const pouring = 0.55 + Math.sin(t * 9) * 0.08 + smooth(8, 12, t) * 0.18;
          tilt = pouring;
        }
        ctx.save();
        ctx.translate(cp[0], cp[1]);
        ctx.rotate(tilt * 0.55);
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#244559';
        ctx.beginPath();
        ctx.arc(0, -16, 18, Math.PI, 0);
        ctx.stroke();
        poly(ctx, [[-21, -15], [21, -15], [25, 18], [-25, 18]], '#3d748a', '#1f3e50', 2);
        line(ctx, [-17, -8], [17, -8], 'rgba(186,229,238,0.45)', 2);
        poly(ctx, [[18, 8], [47, -12], [52, -7], [24, 14]], '#4b879d', '#1f3e50', 1.5);
        ellipse(ctx, 51, -10, 4, 7, '#78aebb', '#1f3e50', 1);
        ctx.restore();
      }
    }

    // Watering can set down at the curb
    if (tt >= 13.2) {
      const lp = personPos(13.2);
      const q = P(lp[0] + 118, lp[1] - 24, 22);
      ctx.save();
      ctx.translate(q[0], q[1]);
      ctx.scale(q[2], q[2] * 0.92);
      poly(ctx, [[-21, -15], [21, -15], [25, 18], [-25, 18]], '#396d82', '#223c4e', 2);
      ctx.strokeStyle = '#244559';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -15, 17, Math.PI, 0); ctx.stroke();
      poly(ctx, [[18, 8], [45, -10], [50, -5], [23, 14]], '#4b879d');
      ctx.restore();
    }

    // Dog drawn after ground shadows; position order relative to person handled by gate depth
    function drawDogOverlay(t) {
      // Subtle dog whimper / breath curves at the gate, visual only
      if (t > 16.2 && t < 18.4) {
        const pulse = (t * 1.7) % 1;
        const snout = xformPoint(108, 86, dogOpt);
        const sp = P(snout[0], snout[1], snout[2]);
        ctx.save();
        ctx.globalAlpha = Math.sin(pulse * Math.PI) * 0.55;
        ctx.beginPath();
        ctx.arc(sp[0] + 10, sp[1] - 3, 7 + pulse * 10, -0.7, 0.7);
        ctx.strokeStyle = '#fff0c8';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }
    }
    drawPerson(tt);
    drawDogOverlay(tt);

    // Foreground threshold lip to anchor inside/outside
    if (tt > 14) {
      Q3([[-125, gateY - 24, 0], [285, gateY - 24, 0], [285, gateY + 24, 0], [-125, gateY + 24, 0]], '#b9a68d', 'rgba(67,52,45,0.4)', 1.2);
      // Redraw warm seam on threshold floor
      if (tt > 16.7) {
        Q3([[73, gateY - 24, 1], [87, gateY - 24, 1], [87, gateY + 24, 1], [73, gateY + 24, 1]], '#ffd16b');
      }
    }

    // Threshold shadow-dark accumulation at his shoes after merge
    if (tt > 19.1) {
      const mp = smooth(19.12, 19.62, tt);
      const q1 = P(-48, 1450, 2), q2 = P(-112, 1402, 2);
      ctx.save();
      ctx.globalAlpha = mp;
      ellipse(ctx, q1[0], q1[1], 58, 16, '#05070d', '#05070d', 7);
      ellipse(ctx, q2[0], q2[1], 36, 13, '#05070d', '#05070d', 6);
      ctx.restore();
    }

    // Atmospheric blooms for color turn and white weightless moment
    const warmBloom = Math.sin(clamp((tt - 12) / 2.2) * Math.PI) * 0.28;
    if (warmBloom > 0) {
      const wg = ctx.createRadialGradient(1080, 260, 20, 1080, 260, 980);
      wg.addColorStop(0, `rgba(255,196,78,${warmBloom})`);
      wg.addColorStop(1, 'rgba(255,130,30,0)');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, 1920, 1080);
    }
    const whiteBloom = Math.sin(clamp((tt - 13.25) / 2.05) * Math.PI) * 0.42;
    if (whiteBloom > 0) {
      ctx.fillStyle = `rgba(255,253,246,${whiteBloom})`;
      ctx.fillRect(0, 0, 1920, 1080);
    }

    // Paper grain and soft edge vignette
    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = grainPattern;
    ctx.fillRect(0, 0, 1920, 1080);
    ctx.restore();
    const vg = ctx.createRadialGradient(960, 540, 460, 960, 540, 1180);
    vg.addColorStop(0, 'rgba(6,10,24,0)');
    vg.addColorStop(1, `rgba(6,10,24,${0.25 * (1 - lightP * 0.65) + 0.05})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, 1920, 1080);

    ctx.restore();
  };
})();
```
~~~~~~
