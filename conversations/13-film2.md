# 13　前端 2　一滴墨的海

## Astra 发给 Kimi 的原文

~~~~~~text
请作为本片唯一的前端动画实现者，按以下完整原始分镜交付精美可播放的原创动画。只可在回答中写一个完整的 JavaScript 代码块，不使用工具、不读写文件、不联网、不导入依赖或外部资产，不要解释。浏览器原生 Canvas 2D，入口 window.drawFrame=(ctx,t,W,H)=>{...}，t 是绝对秒数，W=1920、H=1080，24fps，每次传入已重置的 2D 上下文。每一帧均独立可重现，可用离屏画布缓存，不能自行创建播放循环。严格遵守片长与主体动作、画面层次、因果、动作节奏和细节，画布铺满，画面不放说明文字、水印或片头，声音节点只作为视觉节奏参考，不生成声音。仅根据本段文字创作。

**片2《一滴墨的海》｜0–18s，16:9，24fps**  
起止：一滴墨落宣纸不晕起，黑贝壳内珠光随鱼摆尾止。  
第一眼构图：正俯固定微距，纸纤维满幅，墨滴在中央偏左，四周大留白，黑白为主。  
动作因果：墨抽枝→鱼入枝→枝避出让路→鱼梳成旋涡→墨向心收成壳→鱼入壳透珠光。  
情绪：静奇、俏皮追逐、安宁。  
0–4s：墨滴伸出珊瑚细枝分岔，冰裂般脆响后极轻水声。  
4–8s：银鱼三角尾一摆进枝，墨枝回缩绕开，尾扫水声沙沙。  
8–12s：鱼一圈圈游，尾尖把墨枝梳成旋涡花园，金线沿外圈亮起；不切镜，靠生长转场。  
独有细节：金粉只落在墨枝为鱼急避的弯角，像鱼路留下的星屑，此处聚光一亮。  
12–16s：旋涡一吸，墨枝折进壳形，脉纹逐道压黑，鱼从壳口钻入；一声低贝鸣，水声收细。  
16–17s：壳内墨黑慢慢透出贝母珠光。  
17–18s：最后1秒，镜头不动，珠光随鱼在壳内轻摆明灭一次，金粉贴脉纹微亮，停在纸面呼吸里，不收黑。
~~~~~~

## Kimi K3.2 Flash 的最终回复

~~~~~~text
```javascript
(() => {
  const TAU = Math.PI * 2;
  const LW = 1920, LH = 1080;
  const D = { x: 824, y: 540 };
  const SC = { x: 834, y: 546 };
  const shellRot = -0.235;

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  function sm(a, b, x) {
    const u = clamp((x - a) / (b - a));
    return u * u * (3 - 2 * u);
  }
  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s += 0x6D2B79F5;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function localToWorld(x, y) {
    const c = Math.cos(shellRot), s = Math.sin(shellRot);
    return { x: SC.x + x * c - y * s, y: SC.y + x * s + y * c };
  }
  const mouthW = localToWorld(200, 7);
  const innerW = localToWorld(27, 3);
  const outward = (() => {
    const v = { x: mouthW.x - SC.x, y: mouthW.y - SC.y };
    const l = Math.hypot(v.x, v.y);
    return { x: v.x / l, y: v.y / l };
  })();

  const fishKeys = [
    [3.2, 1860, 690],
    [4.0, 1370, 620],
    [4.55, 1105, 532],
    [5.05, 946, 426],
    [5.6, 792, 384],
    [6.15, 642, 466],
    [6.7, 676, 636],
    [7.25, 846, 702],
    [7.75, 1035, 636],
    [8.2, D.x + 330 * Math.cos(0.45), D.y + 330 * Math.sin(0.45)]
  ];

  function catmull(keys, t) {
    const n = keys.length;
    if (t <= keys[0][0]) {
      const a = keys[0], b = keys[1];
      const u = (t - a[0]) / (b[0] - a[0]);
      return { x: lerp(a[1], b[1], u), y: lerp(a[2], b[2], u) };
    }
    if (t >= keys[n - 1][0]) {
      const a = keys[n - 2], b = keys[n - 1];
      const u = (t - a[0]) / (b[0] - a[0]);
      return { x: lerp(a[1], b[1], u), y: lerp(a[2], b[2], u) };
    }
    let i = 0;
    while (i < n - 2 && t > keys[i + 1][0]) i++;
    const k0 = keys[Math.max(0, i - 1)], k1 = keys[i];
    const k2 = keys[i + 1], k3 = keys[Math.min(n - 1, i + 2)];
    const dt = k2[0] - k1[0], u = (t - k1[0]) / dt;
    const m1x = (k2[1] - k0[1]) / (k2[0] - k0[0]);
    const m1y = (k2[2] - k0[2]) / (k2[0] - k0[0]);
    const m2x = (k3[1] - k1[1]) / (k3[0] - k1[0]);
    const m2y = (k3[2] - k1[2]) / (k3[0] - k1[0]);
    const u2 = u * u, u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u;
    const h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    return {
      x: h00 * k1[1] + h10 * dt * m1x + h01 * k2[1] + h11 * dt * m2x,
      y: h00 * k1[2] + h10 * dt * m1y + h01 * k2[2] + h11 * dt * m2y
    };
  }

  const theta0 = 0.45;
  function earlyOrbit(t) {
    const dt = t - 8.2;
    const theta = theta0 + 4.55 * dt + 0.18 * dt * dt;
    const r = lerp(330, 164, sm(8.2, 12, t)) +
      8 * Math.sin(dt * 2.2) * sm(8.2, 9, t) * (1 - sm(11.5, 12, t));
    return { x: D.x + r * Math.cos(theta), y: D.y + r * Math.sin(theta), theta, r };
  }
  const theta12 = earlyOrbit(12).theta;
  function lateOrbit(t) {
    const dt = t - 12;
    const theta = theta12 + 5.0 * dt + 0.35 * dt * dt;
    const r = lerp(164, 126, sm(12, 13.9, t));
    return { x: SC.x + r * Math.cos(theta), y: SC.y + r * Math.sin(theta), theta, r };
  }
  function bezier3(p0, p1, p2, p3, u) {
    const v = 1 - u;
    const a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u;
    return { x: a * p0.x + b * p1.x + c * p2.x + d * p3.x, y: a * p0.y + b * p1.y + c * p2.y + d * p3.y };
  }
  const bezierStart = lateOrbit(13.9);
  const bezierTan = (() => {
    const a = lateOrbit(13.89), b = lateOrbit(13.91);
    const l = Math.hypot(b.x - a.x, b.y - a.y);
    return { x: (b.x - a.x) / l, y: (b.y - a.y) / l };
  })();

  function fishPos(t) {
    if (t <= 8.2) return catmull(fishKeys, Math.max(3.2, t));
    if (t <= 12) return earlyOrbit(t);
    if (t <= 13.9) return lateOrbit(t);
    if (t <= 14.95) {
      const p1 = { x: bezierStart.x + bezierTan.x * 95, y: bezierStart.y + bezierTan.y * 95 };
      const p2 = { x: mouthW.x + outward.x * 54, y: mouthW.y + outward.y * 54 };
      return bezier3(bezierStart, p1, p2, mouthW, (t - 13.9) / 1.05);
    }
    if (t <= 15.7) {
      const u = sm(14.95, 15.7, t);
      const bow = Math.sin(u * Math.PI) * 7;
      return {
        x: lerp(mouthW.x, innerW.x, u) - outward.y * bow,
        y: lerp(mouthW.y, innerW.y, u) + outward.x * bow
      };
    }
    const dt = t - 15.7;
    return localToWorld(27 + 6.5 * Math.sin(dt * 3.05), 3 + 4.2 * Math.sin(dt * 4.1));
  }

  function fishAngle(t) {
    if (t > 15.6) {
      const base = Math.PI + shellRot + 0.12 * Math.sin((t - 15.7) * 2.6);
      if (t < 16.25) {
        const a = rawAngle(15.6), b = base;
        let d = ((b - a + Math.PI * 3) % TAU) - Math.PI;
        return a + d * sm(15.6, 16.25, t);
      }
      return base;
    }
    return rawAngle(t);
  }
  function rawAngle(t) {
    const a = fishPos(t - 0.012), b = fishPos(t + 0.012);
    return Math.atan2(b.y - a.y, b.x - a.x);
  }

  const ph82 = 8.2 * TAU * 2.05;
  const ph12 = ph82 + 3.8 * TAU * 2.9;
  const ph157 = ph12 + 3.7 * TAU * 2.95;
  function swimPhase(t) {
    if (t < 8.2) return t * TAU * 2.05;
    if (t < 12) return ph82 + (t - 8.2) * TAU * 2.9;
    if (t < 15.7) return ph12 + (t - 12) * TAU * (2.95 - 0.35 * sm(14.6, 15.7, t));
    return ph157 + (t - 15.7) * TAU * 1.05;
  }

  function deformXY(x, y, t) {
    let px = x, py = y;
    const comb = sm(8.0, 11.55, t);
    const avoid = sm(3.75, 4.45, t) * (1 - 0.86 * sm(8.0, 10.2, t));
    if (avoid > 0.001) {
      const fp = fishPos(t);
      const fx = fp.x - D.x, fy = fp.y - D.y;
      const dx = px - fx, dy = py - fy;
      const d = Math.hypot(dx, dy) + 0.001;
      const f = sm(178, 28, d) * avoid;
      const side = Math.sin(Math.atan2(y, x) * 3.0) >= 0 ? 1 : -1;
      px += (dx / d) * 96 * f - (dy / d) * 38 * f * side - (x / (Math.hypot(x, y) + 1)) * 22 * f;
      py += (dy / d) * 96 * f + (dx / d) * 38 * f * side - (y / (Math.hypot(x, y) + 1)) * 22 * f;
    }
    if (comb > 0) {
      const r = Math.hypot(px, py);
      const a = Math.atan2(py, px);
      const step = TAU / 7;
      const arm = Math.round(a / step);
      const ta = arm * step + r * 0.0059 + 0.08 * Math.sin(arm * 2.7);
      const tr = 74 + r * 0.9;
      px = lerp(px, Math.cos(ta) * tr, comb);
      py = lerp(py, Math.sin(ta) * tr, comb);
    }
    const rot = 0.29 * clamp(t - 8, 0, 4);
    const inh = sm(12.0, 14.55, t);
    const ang = rot + inh * 2.45;
    const sc = 1 - 0.67 * inh;
    const rx = (px * Math.cos(ang) - py * Math.sin(ang)) * sc + (SC.x - D.x) * inh;
    const ry = (px * Math.sin(ang) + py * Math.cos(ang)) * sc + (SC.y - D.y) * inh;
    return [rx, ry];
  }

  let paper = null, grain = null, branches = null, bendDust = null;
  let dropContour = null, veinDefs = null, veinDust = null;

  function makeBranchPath(sx, sy, ang, len, n, curl, r) {
    const pts = [];
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    for (let k = 0; k < n; k++) {
      const u = k / (n - 1);
      const wob = Math.sin(u * 5.2 + r() * 0.25) * len * 0.035 + curl * len * u * u;
      const d = len * u;
      pts.push([sx + Math.cos(ang) * d + nx * wob, sy + Math.sin(ang) * d + ny * wob]);
    }
    return pts;
  }

  function buildGeometry() {
    branches = [];
    const r = rng(918273);
    for (let i = 0; i < 26; i++) {
      const baseA = (i / 26) * TAU + (r() - 0.5) * 0.18;
      const len = 225 + r() * 195;
      const n = 19;
      const birth = 0.12 + (i % 6) * 0.1 + r() * 0.22;
      const dur = 2.25 + r() * 1.05;
      const curl = (r() - 0.5) * 0.18;
      const pts = makeBranchPath(Math.cos(baseA) * 35, Math.sin(baseA) * 35, baseA, len, n, curl, r);
      branches.push({ pts, birth, dur, w: 4.2 + r() * 2.4, alpha: 0.96, main: true });
      const slots = [5, 8, 11, 14, 16];
      for (let s = 0; s < slots.length; s++) {
        const idx = slots[s];
        if (r() < 0.14) continue;
        const p = pts[idx], q = pts[idx + 1];
        const tang = Math.atan2(q[1] - p[1], q[0] - p[0]);
        const dir = tang + (s % 2 === 0 ? 1 : -1) * (0.42 + r() * 0.48);
        const slen = (54 + r() * 86) * (1 - idx / 32);
        const sn = 9;
        const sb = birth + (idx / (n - 1)) * dur * 0.78;
        const sdur = 1.05 + r() * 0.75;
        const spts = makeBranchPath(p[0], p[1], dir, slen, sn, (r() - 0.5) * 0.16, r);
        branches.push({ pts: spts, birth: sb, dur: sdur, w: 2.0 + r() * 1.2, alpha: 0.92, main: false });
        if (s % 2 === 1 && r() < 0.72) {
          const ti = 4, tp = spts[ti], tq = spts[ti + 1];
          const tang2 = Math.atan2(tq[1] - tp[1], tq[0] - tp[0]);
          const tdir = tang2 + (r() > 0.5 ? 1 : -1) * (0.5 + r() * 0.4);
          const tpts = makeBranchPath(tp[0], tp[1], tdir, 28 + r() * 38, 6, 0.05, r);
          branches.push({
            pts: tpts, birth: sb + sdur * 0.42, dur: 0.85 + r() * 0.45,
            w: 1.15 + r() * 0.65, alpha: 0.86, main: false
          });
        }
      }
    }

    bendDust = [];
    const dr = rng(551122);
    const candidates = [];
    for (let bi = 0; bi < branches.length; bi++) {
      const b = branches[bi];
      if (b.pts.length < 7) continue;
      for (let j = 2; j < b.pts.length - 2; j += 2) {
        const [x, y] = b.pts[j];
        let bestD = 1e9, bestT = 5;
        for (let t = 3.9; t <= 8.15; t += 0.06) {
          const fp = fishPos(t);
          const d = Math.hypot(x - (fp.x - D.x), y - (fp.y - D.y));
          if (d < bestD) { bestD = d; bestT = t; }
        }
        if (bestD > 142) continue;
        const act = clamp(bestT + 0.03, 4.0, 8.25);
        const ta = act + 0.08;
        const a = deformXY(b.pts[j - 1][0], b.pts[j - 1][1], ta);
        const p = deformXY(x, y, ta);
        const c = deformXY(b.pts[j + 1][0], b.pts[j + 1][1], ta);
        const v1x = p[0] - a[0], v1y = p[1] - a[1];
        const v2x = c[0] - p[0], v2y = c[1] - p[1];
        const bend = Math.abs(Math.atan2(v1x * v2y - v1y * v2x, v1x * v2x + v1y * v2y));
        if (bend > 0.43) candidates.push({ bi, j, act, bend });
      }
    }
    for (const c of candidates) {
      const count = 2 + Math.floor(dr() * 3);
      for (let k = 0; k < count; k++) {
        const a = dr() * TAU, dist = 1.8 + dr() * 10.5;
        bendDust.push({
          bi: c.bi, j: c.j, act: c.act + dr() * 0.16,
          ox: Math.cos(a) * dist, oy: Math.sin(a) * dist,
          r: 0.75 + dr() * 1.55, tone: dr(), tw: dr() * TAU
        });
      }
    }

    dropContour = [];
    const rr = rng(7719);
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * TAU;
      dropContour.push([a, 1 + (rr() - 0.5) * 0.022 + 0.018 * Math.sin(a * 3 + 0.4)]);
    }

    veinDefs = [];
    const vr = rng(334455);
    for (let i = 0; i < 16; i++) {
      const a = -2.48 + (i / 15) * 4.96;
      const sx = -158 + (vr() - 0.5) * 8, sy = 4 + (i - 7.5) * 2.3;
      const ex = -14 + 208 * Math.cos(a), ey = 154 * Math.sin(a);
      const cx = lerp(sx, ex, 0.56) - 18, cy = lerp(sy, ey, 0.56) + Math.sin(a) * 12;
      veinDefs.push({ sx, sy, cx, cy, ex, ey });
    }
    veinDust = [];
    const vdr = rng(90817);
    for (let v = 0; v < veinDefs.length; v++) {
      const vd = veinDefs[v];
      for (let k = 0; k < 13; k++) {
        const u = 0.22 + vdr() * 0.74;
        const w = 1 - u;
        const x = w * w * vd.sx + 2 * w * u * vd.cx + u * u * vd.ex + (vdr() - 0.5) * 5;
        const y = w * w * vd.sy + 2 * w * u * vd.cy + u * u * vd.ey + (vdr() - 0.5) * 5;
        veinDust.push({ x, y, r: 0.65 + vdr() * 1.15, ph: vdr() * TAU, bright: vdr() });
      }
    }
  }

  function makeOffscreen(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  function buildPaper() {
    paper = makeOffscreen(LW, LH);
    const p = paper.getContext('2d');
    const grad = p.createRadialGradient(860, 500, 80, 960, 540, 1180);
    grad.addColorStop(0, '#f6f4ed');
    grad.addColorStop(0.62, '#f1efe7');
    grad.addColorStop(1, '#e7e4da');
    p.fillStyle = grad;
    p.fillRect(0, 0, LW, LH);

    const small = makeOffscreen(240, 135);
    const sp = small.getContext('2d');
    const img = sp.createImageData(240, 135);
    const nr = rng(13579);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = (nr() - 0.5) * 28;
      img.data[i] = 238 + v;
      img.data[i + 1] = 236 + v;
      img.data[i + 2] = 229 + v;
      img.data[i + 3] = 255;
    }
    sp.putImageData(img, 0, 0);
    p.save();
    p.globalAlpha = 0.24;
    p.imageSmoothingEnabled = true;
    p.drawImage(small, 0, 0, LW, LH);
    p.restore();

    const fr = rng(246810);
    for (let i = 0; i < 15500; i++) {
      const x = fr() * LW, y = fr() * LH;
      const a = fr() * TAU, len = 7 + fr() * 48;
      const bend = (fr() - 0.5) * 14;
      p.beginPath();
      p.moveTo(x, y);
      p.quadraticCurveTo(
        x + Math.cos(a) * len * 0.5 + Math.cos(a + 1.57) * bend,
        y + Math.sin(a) * len * 0.5 + Math.sin(a + 1.57) * bend,
        x + Math.cos(a) * len, y + Math.sin(a) * len
      );
      const dark = fr() > 0.36;
      p.strokeStyle = dark ? `rgba(118,112,100,${0.025 + fr() * 0.065})` : `rgba(255,255,250,${0.12 + fr() * 0.2})`;
      p.lineWidth = 0.35 + fr() * 0.85;
      p.stroke();
    }
    for (let i = 0; i < 650; i++) {
      const x = fr() * LW, y = fr() * LH;
      p.fillStyle = `rgba(120,110,92,${0.03 + fr() * 0.07})`;
      p.beginPath();
      p.ellipse(x, y, 0.5 + fr() * 1.5, 0.35 + fr() * 0.8, fr() * TAU, 0, TAU);
      p.fill();
    }

    grain = makeOffscreen(LW, LH);
    const g = grain.getContext('2d');
    const gr = rng(112358);
    for (let i = 0; i < 7000; i++) {
      const x = gr() * LW, y = gr() * LH;
      g.fillStyle = `rgba(105,98,85,${0.04 + gr() * 0.08})`;
      g.fillRect(x, y, 0.6 + gr() * 1.2, 0.6 + gr() * 1.2);
    }
  }

  function ensureInit() {
    if (!paper) buildPaper();
    if (!branches) buildGeometry();
  }

  function outerPath(c) {
    c.beginPath();
    c.moveTo(-216, 5);
    c.bezierCurveTo(-202, -118, -62, -182, 78, -162);
    c.bezierCurveTo(194, -146, 246, -66, 222, 20);
    c.bezierCurveTo(200, 106, 92, 166, -34, 156);
    c.bezierCurveTo(-146, 148, -222, 96, -216, 5);
    c.closePath();
  }
  function innerPath(c) {
    c.beginPath();
    c.moveTo(-105, -12);
    c.bezierCurveTo(-75, -88, 45, -120, 145, -85);
    c.bezierCurveTo(205, -62, 218, -8, 196, 38);
    c.bezierCurveTo(164, 98, 52, 118, -45, 88);
    c.bezierCurveTo(-98, 72, -122, 28, -105, -12);
    c.closePath();
  }

  function drawWaterAndRipples(ctx, t) {
    const events = [0.42, 1.16, 1.98, 2.75];
    for (const ev of events) {
      const dt = t - ev;
      if (dt >= 0 && dt < 1.15) {
        for (let k = 0; k < 2; k++) {
          const d2 = dt - k * 0.12;
          if (d2 <= 0) continue;
          const rr = 56 + d2 * 245;
          ctx.strokeStyle = `rgba(95,102,104,${0.16 * (1 - d2 / 1.15)})`;
          ctx.lineWidth = k ? 0.7 : 1.15;
          ctx.beginPath();
          ctx.arc(D.x, D.y, rr, 0.2 + k, 4.9 + k);
          ctx.stroke();
        }
      }
    }

    if (t > 0.35 && t < 3.7) {
      const cracks = [0.62, 1.28, 2.08];
      for (let ci = 0; ci < cracks.length; ci++) {
        const dt = t - cracks[ci];
        if (dt < 0 || dt > 0.42) continue;
        const a0 = ci * 2.15 + 0.45;
        const alpha = 0.2 * (1 - dt / 0.42);
        for (let k = 0; k < 3; k++) {
          const a = a0 + k * 2.05;
          let x = D.x + Math.cos(a) * 53, y = D.y + Math.sin(a) * 53;
          ctx.beginPath();
          ctx.moveTo(x, y);
          for (let j = 0; j < 4; j++) {
            const r = 68 + j * 16 + dt * 25;
            const aa = a + (j % 2 ? 0.055 : -0.035);
            x = D.x + Math.cos(aa) * r;
            y = D.y + Math.sin(aa) * r;
            ctx.lineTo(x, y);
          }
          ctx.strokeStyle = `rgba(70,76,80,${alpha})`;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }
      }
    }

    if (t >= 3.75 && t < 15.45) {
      const fade = sm(3.75, 4.4, t) * (1 - sm(14.6, 15.45, t));
      const n = 24;
      ctx.beginPath();
      for (let k = n; k >= 0; k--) {
        const p = fishPos(t - k * 0.052);
        if (k === n) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = `rgba(102,113,118,${0.15 * fade})`;
      ctx.lineWidth = 1.3;
      ctx.stroke();

      const phase = swimPhase(t);
      const period = TAU / (TAU * 2.9);
      for (let i = 0; i < 5; i++) {
        const age = ((t % period) + period) % period + i * period * 0.62;
        if (age > 0.75) continue;
        const fp = fishPos(t - age);
        ctx.beginPath();
        ctx.arc(fp.x, fp.y, 9 + age * 96, 0.35, 4.6);
        ctx.strokeStyle = `rgba(120,130,134,${0.11 * (1 - age / 0.75) * fade})`;
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }

      ctx.strokeStyle = `rgba(128,138,142,${0.12 * fade})`;
      ctx.lineWidth = 0.7;
      for (let i = 0; i < 5; i++) {
        const lag = 0.07 + i * 0.035;
        const p = fishPos(t - lag), q = fishPos(t - lag - 0.09);
        const a = Math.atan2(p.y - q.y, p.x - q.x) + Math.PI * 0.5;
        const len = 26 + i * 11 + 7 * Math.sin(phase - i);
        ctx.beginPath();
        ctx.moveTo(p.x - Math.cos(a) * len, p.y - Math.sin(a) * len);
        ctx.quadraticCurveTo(p.x - (p.x - q.x) * 2, p.y - (p.y - q.y) * 2, p.x + Math.cos(a) * len, p.y + Math.sin(a) * len);
        ctx.stroke();
      }
    }
  }

  function drawBranches(ctx, t) {
    if (t > 15.45) return null;
    const coords = new Array(branches.length);
    const overallFade = 1 - sm(13.05, 15.4, t);
    for (let bi = 0; bi < branches.length; bi++) {
      const b = branches[bi];
      const prog = sm(b.birth, b.birth + b.dur, t);
      if (prog <= 0 || overallFade <= 0.002) continue;
      const pts = new Array(b.pts.length);
      for (let j = 0; j < b.pts.length; j++) {
        const d = deformXY(b.pts[j][0], b.pts[j][1], t);
        pts[j] = [D.x + d[0], D.y + d[1]];
      }
      coords[bi] = pts;

      const maxPos = prog * (b.pts.length - 1);
      const last = Math.min(b.pts.length - 1, Math.ceil(maxPos));
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let j = 0; j < last; j++) {
        const u0 = j / (b.pts.length - 1);
        const a = pts[j];
        let z = pts[j + 1];
        if (maxPos < j + 1) {
          const f = maxPos - j;
          z = [lerp(a[0], z[0], f), lerp(a[1], z[1], f)];
        }
        const w = b.w * (1 - 0.58 * u0);
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(z[0], z[1]);
        ctx.strokeStyle = `rgba(13,15,17,${b.alpha * overallFade})`;
        ctx.lineWidth = w;
        ctx.stroke();
        if (b.main && w > 2.2) {
          ctx.beginPath();
          ctx.moveTo(a[0] - 0.5, a[1] - 0.6);
          ctx.lineTo(z[0] - 0.5, z[1] - 0.6);
          ctx.strokeStyle = `rgba(215,220,220,${0.1 * overallFade})`;
          ctx.lineWidth = 0.55;
          ctx.stroke();
        }
      }
      if (prog > 0.98 && overallFade > 0.05) {
        const tip = pts[pts.length - 1];
        ctx.fillStyle = `rgba(10,12,14,${0.92 * overallFade})`;
        ctx.beginPath();
        ctx.arc(tip[0], tip[1], b.w * 0.42 + 0.55, 0, TAU);
        ctx.fill();
      }
    }
    return coords;
  }

  function drawVortexGold(ctx, t) {
    const p = sm(8.55, 11.75, t) * (1 - sm(12.0, 13.55, t));
    if (p <= 0.001) return;
    const inh = sm(12.0, 13.55, t);
    ctx.save();
    ctx.translate(D.x, D.y);
    ctx.scale(1, 0.95);
    ctx.rotate(0.2 * (t - 8.5) + inh * 1.8);
    const radii = [418, 438, 460];
    for (let i = 0; i < radii.length; i++) {
      const sweep = TAU * 0.92 * sm(8.55 + i * 0.25, 11.4 + i * 0.2, t);
      const start = i * 2.05 - 0.4;
      const rr = radii[i] * (1 - 0.42 * inh);
      ctx.beginPath();
      ctx.arc(0, 0, rr, start, start + sweep);
      ctx.strokeStyle = `rgba(181,137,48,${(0.42 + i * 0.1) * p})`;
      ctx.lineWidth = 1.1 + i * 0.45;
      ctx.stroke();

      const head = start + sweep;
      const tail = Math.max(start, head - 0.55);
      ctx.beginPath();
      ctx.arc(0, 0, rr, tail, head);
      ctx.strokeStyle = `rgba(244,214,118,${0.75 * p})`;
      ctx.lineWidth = 2.1;
      ctx.stroke();
      ctx.fillStyle = `rgba(255,236,164,${0.85 * p})`;
      ctx.beginPath();
      ctx.arc(Math.cos(head) * rr, Math.sin(head) * rr, 2.2, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const glow = sm(9.5, 11.2, t) * (1 - sm(12.0, 13.2, t));
    for (let i = 0; i < 7; i++) {
      const a = i * TAU / 7 + t * 0.29 + 0.7;
      const r = 425;
      const x = D.x + Math.cos(a) * r, y = D.y + Math.sin(a) * r * 0.95;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 32);
      g.addColorStop(0, `rgba(255,225,135,${0.16 * glow})`);
      g.addColorStop(1, 'rgba(255,225,135,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 32, y - 32, 64, 64);
    }
    ctx.restore();
  }

  function drawBendGold(ctx, t, coords) {
    if (!coords || t < 3.9 || t > 15) return;
    const fade = 1 - sm(12.7, 14.6, t);
    const spotA = sm(6.18, 6.48, t) * (1 - sm(6.72, 7.32, t));

    for (const d of bendDust) {
      const age = t - d.act;
      if (age < 0) continue;
      const pts = coords[d.bi];
      if (!pts || !pts[d.j]) continue;
      const p = pts[d.j];
      const rot = 0.18 * clamp(t - 8, 0, 4);
      const x = p[0] + d.ox * Math.cos(rot) - d.oy * Math.sin(rot);
      const y = p[1] + d.ox * Math.sin(rot) + d.oy * Math.cos(rot);
      const a = sm(0, 0.22, age) * fade;
      if (a <= 0.01) continue;
      ctx.fillStyle = d.tone > 0.55 ? `rgba(232,199,105,${0.92 * a})` : `rgba(180,133,43,${0.9 * a})`;
      ctx.beginPath();
      ctx.arc(x, y, d.r, 0, TAU);
      ctx.fill();

      const spark = Math.max(0, 1 - age / 0.85) * (0.5 + 0.5 * Math.sin(age * 18 + d.tw));
      if (spark > 0.35 || spotA > 0.25) {
        const s = spark + spotA * 0.55;
        ctx.strokeStyle = `rgba(255,239,178,${clamp(s) * a * 0.85})`;
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.moveTo(x - 4 * s, y); ctx.lineTo(x + 4 * s, y);
        ctx.moveTo(x, y - 4 * s); ctx.lineTo(x, y + 4 * s);
        ctx.stroke();
      }
    }

    if (spotA > 0.002) {
      const sx = 692, sy = 514;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const g = ctx.createRadialGradient(sx, sy, 4, sx, sy, 225);
      g.addColorStop(0, `rgba(255,244,210,${0.34 * spotA})`);
      g.addColorStop(0.28, `rgba(255,224,145,${0.17 * spotA})`);
      g.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.fillStyle = g;
      ctx.fillRect(sx - 225, sy - 225, 450, 450);
      ctx.restore();
    }
  }

  function drawDrop(ctx, t) {
    if (t > 14.5) return;
    const a = 1 - sm(13.1, 14.4, t);
    const umb = localToWorld(-126, 2);
    const move = sm(12.1, 14.2, t);
    const cx = lerp(D.x, umb.x, move), cy = lerp(D.y, umb.y, move);
    const rad = (55 - 8 * sm(0.8, 4.0, t) - 17 * sm(11.8, 14.0, t)) * (1 - 0.28 * sm(13.2, 14.4, t));

    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    for (let i = 0; i < dropContour.length; i++) {
      const [ang, k] = dropContour[i];
      const x = cx + Math.cos(ang) * rad * k, y = cy + Math.sin(ang) * rad * k;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    const g = ctx.createRadialGradient(cx - rad * 0.3, cy - rad * 0.35, rad * 0.08, cx, cy, rad * 1.05);
    g.addColorStop(0, '#2c2f32');
    g.addColorStop(0.32, '#121416');
    g.addColorStop(1, '#040506');
    ctx.fillStyle = g;
    ctx.fill();

    ctx.strokeStyle = 'rgba(20,22,24,0.32)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx - rad * 0.1, cy - rad * 0.1, rad * 0.69, Math.PI * 1.08, Math.PI * 1.42);
    ctx.strokeStyle = 'rgba(255,255,252,0.24)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  function drawFishLocal(ctx, x, y, ang, scale, phase, alpha, inside, nacre) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.scale(scale, scale);
    ctx.globalAlpha *= alpha;

    const tailSwing = 0.34 * Math.sin(phase) + 0.07 * Math.sin(phase * 2.1);
    ctx.save();
    ctx.translate(-38, 0);
    ctx.rotate(tailSwing);
    const tg = ctx.createLinearGradient(0, 0, -60, 0);
    tg.addColorStop(0, inside ? '#7d878b' : '#c8d0d2');
    tg.addColorStop(1, inside ? '#3e474d' : '#f0f2ef');
    ctx.beginPath();
    ctx.moveTo(5, -8);
    ctx.lineTo(-58, -36);
    ctx.quadraticCurveTo(-46, 0, -58, 36);
    ctx.lineTo(5, 8);
    ctx.closePath();
    ctx.fillStyle = tg;
    ctx.fill();
    ctx.strokeStyle = inside ? 'rgba(20,25,30,0.45)' : 'rgba(46,55,61,0.52)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.strokeStyle = inside ? 'rgba(225,232,232,0.22)' : 'rgba(255,255,255,0.58)';
    ctx.lineWidth = 0.75;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(1, i * 2.1);
      ctx.lineTo(-49 + Math.abs(i) * 1.2, i * 10.4);
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = inside ? 'rgba(55,66,73,0.34)' : 'rgba(176,188,192,0.42)';
    ctx.beginPath();
    ctx.moveTo(9, -11);
    ctx.quadraticCurveTo(-3, -32, -15, -29);
    ctx.quadraticCurveTo(-9, -16, -4, -10);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(9, 11);
    ctx.quadraticCurveTo(-3, 32, -15, 29);
    ctx.quadraticCurveTo(-9, 16, -4, 10);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(53, 0);
    ctx.bezierCurveTo(40, -17, 11, -23, -23, -14);
    ctx.bezierCurveTo(-36, -10, -42, -6, -44, 0);
    ctx.bezierCurveTo(-42, 6, -36, 10, -23, 14);
    ctx.bezierCurveTo(11, 23, 40, 17, 53, 0);
    ctx.closePath();
    const bg = ctx.createLinearGradient(0, -22, 0, 22);
    if (inside) {
      bg.addColorStop(0, lerpColor('#333b41', '#b8c7c8', nacre * 0.55));
      bg.addColorStop(0.48, '#5e696f');
      bg.addColorStop(1, '#20262b');
    } else {
      bg.addColorStop(0, '#f7f8f4');
      bg.addColorStop(0.32, '#dce1e1');
      bg.addColorStop(0.68, '#929da3');
      bg.addColorStop(1, '#e9ece9');
    }
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = inside ? 'rgba(12,16,20,0.5)' : 'rgba(37,45,50,0.55)';
    ctx.lineWidth = 1.15;
    ctx.stroke();

    ctx.strokeStyle = inside ? 'rgba(235,242,242,0.24)' : 'rgba(255,255,255,0.78)';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(40, -6);
    ctx.bezierCurveTo(18, -14, -8, -13, -29, -6);
    ctx.stroke();

    ctx.strokeStyle = inside ? 'rgba(18,24,28,0.22)' : 'rgba(76,86,92,0.24)';
    ctx.lineWidth = 0.75;
    for (let i = 0; i < 5; i++) {
      const xx = -18 + i * 10;
      ctx.beginPath();
      ctx.arc(xx, 0, 9, -0.95, 0.95);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(29, -11);
    ctx.quadraticCurveTo(24, 0, 29, 11);
    ctx.strokeStyle = inside ? 'rgba(20,26,30,0.35)' : 'rgba(62,72,78,0.4)';
    ctx.stroke();

    ctx.fillStyle = '#111518';
    ctx.beginPath();
    ctx.arc(39, -5.4, 2.55, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(39.7, -6.2, 0.85, 0, TAU);
    ctx.fill();

    ctx.restore();
  }

  function lerpColor(a, b, u) {
    const pa = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)];
    const pb = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)];
    return `rgb(${Math.round(lerp(pa[0], pb[0], u))},${Math.round(lerp(pa[1], pb[1], u))},${Math.round(lerp(pa[2], pb[2], u))})`;
  }

  function drawShell(ctx, t) {
    const form = sm(12.15, 14.55, t);
    if (form <= 0.001) return;
    const scale = 0.42 + 0.58 * (1 - Math.pow(1 - form, 3));
    const nacre = sm(15.88, 16.96, t);
    const endU = clamp((t - 17) / 0.98);
    const endPulse = t >= 17 ? Math.sin(Math.PI * endU) : 0;
    const swaySync = 0.94 + 0.06 * Math.cos((t - 17) * TAU);
    const glow = nacre * (0.88 + 0.12 * swaySync) + 0.2 * endPulse;

    ctx.save();
    ctx.translate(SC.x, SC.y);
    ctx.rotate(shellRot + (1 - form) * 0.85);
    ctx.scale(scale, scale);
    ctx.globalAlpha = form;

    ctx.save();
    ctx.translate(15, 22);
    const sh = ctx.createRadialGradient(0, 0, 45, 0, 0, 255);
    sh.addColorStop(0, 'rgba(20,22,24,0.2)');
    sh.addColorStop(1, 'rgba(20,22,24,0)');
    ctx.fillStyle = sh;
    ctx.scale(1.05, 0.8);
    ctx.fillRect(-280, -280, 560, 560);
    ctx.restore();

    outerPath(ctx);
    const og = ctx.createRadialGradient(-45, -50, 20, 20, 10, 255);
    og.addColorStop(0, '#26292c');
    og.addColorStop(0.48, '#101214');
    og.addColorStop(0.86, '#050607');
    og.addColorStop(1, '#1c1f22');
    ctx.fillStyle = og;
    ctx.fill();
    ctx.strokeStyle = 'rgba(6,7,8,0.95)';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(225,230,230,0.2)';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    for (let i = 0; i < veinDefs.length; i++) {
      const v = veinDefs[i];
      const press = sm(12.65 + i * 0.14, 13.25 + i * 0.14, t);
      if (press <= 0.01) continue;
      ctx.beginPath();
      ctx.moveTo(v.sx, v.sy);
      ctx.quadraticCurveTo(v.cx, v.cy, v.ex, v.ey);
      ctx.strokeStyle = `rgba(1,2,3,${0.92 * press})`;
      ctx.lineWidth = 1.2 + 4.4 * press;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(v.sx + 2, v.sy - 1.5);
      ctx.quadraticCurveTo(v.cx + 2, v.cy - 1.5, v.ex + 2, v.ey - 1.5);
      ctx.strokeStyle = `rgba(205,212,214,${0.12 * press + 0.04 * nacre})`;
      ctx.lineWidth = 0.85;
      ctx.stroke();
    }

    if (nacre > 0.01) {
      ctx.save();
      outerPath(ctx);
      ctx.clip();
      ctx.globalCompositeOperation = 'screen';
      const cols = ['rgba(182,231,228,', 'rgba(235,192,214,', 'rgba(198,190,238,'];
      for (let i = 0; i < 3; i++) {
        const x = -110 + i * 85, y = (i - 1) * 48;
        const g = ctx.createRadialGradient(x, y, 0, x, y, 145);
        g.addColorStop(0, cols[i] + `${0.13 * glow})`);
        g.addColorStop(1, cols[i] + '0)');
        ctx.fillStyle = g;
        ctx.fillRect(-250, -200, 500, 400);
      }
      ctx.restore();
    }

    ctx.save();
    ctx.globalAlpha = form * sm(15.7, 16.6, t);
    for (const d of veinDust) {
      const tw = 0.75 + 0.25 * Math.sin(t * 3 + d.ph);
      const bright = d.bright * 0.22 + endPulse * (0.35 + d.bright * 0.5);
      const alpha = clamp((0.18 + bright) * tw) * nacre;
      ctx.fillStyle = `rgba(224,188,91,${alpha})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r * (1 + endPulse * 0.25), 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    innerPath(ctx);
    ctx.fillStyle = '#050607';
    ctx.fill();

    ctx.save();
    innerPath(ctx);
    ctx.clip();
    ctx.fillStyle = '#060709';
    ctx.fillRect(-140, -140, 380, 280);

    if (nacre > 0.002) {
      const cx = 25 + 8 * Math.sin((t - 16) * 2.1), cy = 4 + 5 * Math.cos((t - 16) * 2.7);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const pearl = ctx.createRadialGradient(cx, cy, 5, cx + 12, cy, 188);
      pearl.addColorStop(0, `rgba(246,239,228,${0.76 * glow})`);
      pearl.addColorStop(0.24, `rgba(214,235,232,${0.62 * glow})`);
      pearl.addColorStop(0.48, `rgba(226,196,217,${0.48 * glow})`);
      pearl.addColorStop(0.72, `rgba(174,190,224,${0.32 * glow})`);
      pearl.addColorStop(1, 'rgba(20,24,30,0)');
      ctx.fillStyle = pearl;
      ctx.fillRect(-150, -150, 390, 300);

      const band1 = ctx.createLinearGradient(-100, -110, 185, 105);
      band1.addColorStop(0, 'rgba(170,229,226,0)');
      band1.addColorStop(0.28, `rgba(173,229,225,${0.28 * glow})`);
      band1.addColorStop(0.46, `rgba(242,199,220,${0.32 * glow})`);
      band1.addColorStop(0.64, `rgba(235,218,164,${0.25 * glow})`);
      band1.addColorStop(0.82, `rgba(192,184,235,${0.24 * glow})`);
      band1.addColorStop(1, 'rgba(190,184,235,0)');
      ctx.fillStyle = band1;
      ctx.fillRect(-150, -150, 390, 300);
      ctx.restore();

      ctx.strokeStyle = `rgba(255,250,240,${0.14 * glow})`;
      ctx.lineWidth = 1;
      for (let k = 0; k < 7; k++) {
        ctx.beginPath();
        ctx.ellipse(30, 5, 42 + k * 21, 25 + k * 12, -0.08, 3.4, 5.9);
        ctx.stroke();
      }
    }

    if (t >= 14.85) {
      const inA = sm(14.85, 15.45, t) * (0.42 + 0.48 * nacre);
      const dt = t - 15.7;
      const lx = t <= 15.7 ? lerp(200, 27, sm(14.95, 15.7, t)) : 27 + 6.5 * Math.sin(dt * 3.05);
      const ly = t <= 15.7 ? lerp(7, 3, sm(14.95, 15.7, t)) : 3 + 4.2 * Math.sin(dt * 4.1);
      let lang;
      if (t <= 15.7) {
        const p = fishPos(t);
        lang = fishAngle(t) - shellRot;
      } else {
        lang = Math.PI + 0.12 * Math.sin((t - 15.7) * 2.6);
      }
      drawFishLocal(ctx, lx, ly, lang, 0.86, swimPhase(t), inA, true, nacre);
    }
    ctx.restore();

    innerPath(ctx);
    ctx.strokeStyle = '#17191c';
    ctx.lineWidth = 13;
    ctx.stroke();
    ctx.strokeStyle = `rgba(224,228,224,${0.24 + 0.16 * nacre})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(164, -96);
    ctx.bezierCurveTo(228, -66, 236, -4, 204, 53);
    ctx.bezierCurveTo(190, 78, 166, 91, 140, 98);
    ctx.strokeStyle = '#090a0c';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = `rgba(238,239,233,${0.25 + 0.18 * nacre})`;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.restore();

    if (t < 15.64 && t >= 3.45) {
      const outA = sm(3.45, 3.85, t) * (1 - sm(15.02, 15.62, t));
      const p = fishPos(t);
      drawFishLocal(ctx, p.x, p.y, fishAngle(t), 1.03, swimPhase(t), outA, false, 0);
    }
  }

  window.drawFrame = function (ctx, t, W, H) {
    ensureInit();
    t = Number.isFinite(t) ? t : 0;
    const tt = clamp(t, 0, 18);
    ctx.save();
    ctx.scale(W / LW, H / LH);

    ctx.drawImage(paper, 0, 0, LW, LH);
    drawWaterAndRipples(ctx, tt);
    drawVortexGold(ctx, tt);
    const coords = drawBranches(ctx, tt);
    drawBendGold(ctx, tt, coords);
    drawDrop(ctx, tt);
    drawShell(ctx, tt);

    if (tt >= 3.45 && tt < 15.02) {
      const p = fishPos(tt);
      drawFishLocal(ctx, p.x, p.y, fishAngle(tt), 1.03, swimPhase(tt), sm(3.45, 3.85, tt), false, 0);
    }

    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.5;
    ctx.drawImage(grain, 0, 0, LW, LH);
    ctx.restore();

    if (tt >= 17) {
      const breath = Math.sin(Math.PI * clamp((tt - 17) / 1.0));
      ctx.fillStyle = `rgba(255,251,240,${0.018 * breath})`;
      ctx.fillRect(0, 0, LW, LH);
    }
    ctx.restore();
  };
})();
```
~~~~~~
