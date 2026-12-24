# 12　前端 1　弹错地方

## Astra 发给 Kimi 的原文

~~~~~~text
请作为本片唯一的前端动画实现者，按以下完整原始分镜交付精美可播放的原创动画。只可在回答中写一个完整的 JavaScript 代码块，不使用工具、不读写文件、不联网、不导入依赖或外部资产，不要解释。浏览器原生 Canvas 2D，入口 window.drawFrame=(ctx,t,W,H)=>{...}，t 是绝对秒数，W=1920、H=1080，24fps，每次传入已重置的 2D 上下文。每一帧均独立可重现，可用离屏画布缓存，不能自行创建播放循环。严格遵守片长与主体动作、画面层次、因果、动作节奏和细节，画布铺满，画面不放说明文字、水印或片头，声音节点只作为视觉节奏参考，不生成声音。仅根据本段文字创作。

**片1《弹错地方》｜0–16s，16:9，24fps**  
起止：红球砸上空台起，人贴上沿成扁线、球静卧止。  
第一眼构图：正侧舞台宽镜固定，台面占下三分之一，左侧方头黄衣小人窄高，右侧红球小而圆，幕顶留大块空。  
动作因果：球撞台→人顶球→越顶越贪高→躺平卸力→球的动能全转给人。  
情绪：得瑟、较劲、摆烂、失控狂喜。  
0–3s：球三连落，他用肚、头、屁股顶回，方头压扁拉长；“咚—咚—咚”渐高。  
3–7s：他迎上连撞三下，地板波纹掀他坐地；独有细节：木缝被波纹折成五线谱，红球总压最粗那根线，配一声重鼓。  
7–10s：他大字躺平，球悬顶一拍才落；音乐全停，只剩吸气。  
10–14s：球砸中，他猛射幕顶再斜弹，人越拉越细，球原地微陷；弹簧声乱序加速。  
14–15s：他弹成一团黄影，球稳得发亮。  
15–16s：最后1秒，他挤贴上沿成一条微颤平线，球纹丝不动；骤静半拍，硬切黑，像舞台闸刀断电。
~~~~~~

## Kimi K3.2 Flash 的最终回复

~~~~~~text
```javascript
window.drawFrame = (ctx, t, W, H) => {
  const T = Math.max(0, Math.min(16, t));
  const FLOOR = 776;
  const BR = 34;
  ctx.save();
  ctx.scale(W / 1920, H / 1080);

  if (T >= 15.5) {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, 1920, 1080);
    ctx.restore();
    return;
  }

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const smooth = u => {
    u = clamp(u);
    return u * u * (3 - 2 * u);
  };
  const fract = x => x - Math.floor(x);
  const rnd = n => fract(Math.sin(n * 127.1 + 311.7) * 43758.5453123);
  const pulse = (time, hit, decay = 12, dur = 0.45) => {
    const a = time - hit;
    return a >= 0 && a < dur ? Math.exp(-a * decay) : 0;
  };
  const rr = (c, x, y, w, h, r) => {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  };
  const line = (x1, y1, x2, y2, color, width) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.stroke();
  };

  const floorHits = [
    { t: 0.12, x: 1360, p: 0.85 },
    { t: 1.30, x: 1290, p: 1.0 },
    { t: 2.50, x: 1320, p: 1.25 },
    { t: 3.28, x: 1240, p: 1.45 },
    { t: 4.30, x: 1130, p: 1.75 },
    { t: 5.38, x: 1060, p: 2.05 },
    { t: 6.45, x: 980, p: 2.8 }
  ];
  const bodyHits = [
    { t: 0.65, x: 545, y: 590, p: 0.8 },
    { t: 1.88, x: 480, y: 495, p: 0.95 },
    { t: 2.95, x: 620, y: 590, p: 1.2 },
    { t: 3.75, x: 875, y: 485, p: 1.25 },
    { t: 4.85, x: 790, y: 450, p: 1.45 },
    { t: 5.95, x: 670, y: 425, p: 1.65 },
    { t: 10.0, x: 1040, y: 710, p: 3.2 }
  ];

  let shake = 0;
  for (const h of floorHits) shake += pulse(T, h.t, 17, 0.5) * h.p * 5.5;
  for (const h of bodyHits) shake += pulse(T, h.t, 19, 0.4) * h.p * 2.4;
  if (T >= 7 && T < 10) shake *= 0.15;
  const sxShake = Math.sin(T * 137) * shake;
  const syShake = Math.cos(T * 173) * shake * 0.7;
  ctx.translate(sxShake, syShake);

  // 舞台背景与厚重幕布
  const bg = ctx.createLinearGradient(0, 0, 0, 1080);
  bg.addColorStop(0, "#160c1b");
  bg.addColorStop(0.55, "#341326");
  bg.addColorStop(1, "#100912");
  ctx.fillStyle = bg;
  ctx.fillRect(-30, -30, 1980, 1140);

  const back = ctx.createLinearGradient(0, 60, 0, 742);
  back.addColorStop(0, "#3e1025");
  back.addColorStop(0.45, "#61182f");
  back.addColorStop(1, "#2b1020");
  ctx.fillStyle = back;
  ctx.fillRect(125, 54, 1670, 692);

  for (let i = 0; i < 28; i++) {
    const x = 130 + i * 60;
    const w = 38 + rnd(i) * 22;
    const fg = ctx.createLinearGradient(x, 0, x + w, 0);
    fg.addColorStop(0, "rgba(20,4,16,.36)");
    fg.addColorStop(0.38, "rgba(174,46,69,.17)");
    fg.addColorStop(0.7, "rgba(255,102,105,.06)");
    fg.addColorStop(1, "rgba(20,4,16,.38)");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(x, 58);
    ctx.bezierCurveTo(x + 12, 260, x - 8, 520, x + 4, 744);
    ctx.lineTo(x + w, 744);
    ctx.bezierCurveTo(x + w - 10, 510, x + w + 9, 250, x + w, 58);
    ctx.closePath();
    ctx.fill();
  }

  // 顶部留空，聚光灯光柱
  const calm = T >= 7 && T < 10 ? 0.62 : 1;
  const spot = ctx.createRadialGradient(960, 470, 20, 960, 560, 850);
  spot.addColorStop(0, `rgba(255,224,157,${0.16 * calm})`);
  spot.addColorStop(0.55, `rgba(255,191,117,${0.065 * calm})`);
  spot.addColorStop(1, "rgba(255,180,100,0)");
  ctx.fillStyle = spot;
  ctx.beginPath();
  ctx.moveTo(760, 48);
  ctx.lineTo(1160, 48);
  ctx.lineTo(1770, 900);
  ctx.lineTo(150, 900);
  ctx.closePath();
  ctx.fill();

  // 两侧翼幕
  for (const side of [0, 1]) {
    ctx.save();
    if (side) {
      ctx.translate(1920, 0);
      ctx.scale(-1, 1);
    }
    const wg = ctx.createLinearGradient(0, 0, 245, 0);
    wg.addColorStop(0, "#110713");
    wg.addColorStop(0.45, "#4e122a");
    wg.addColorStop(0.75, "#791b37");
    wg.addColorStop(1, "#250b1c");
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(250, 0);
    ctx.bezierCurveTo(230, 270, 260, 520, 202, 770);
    ctx.bezierCurveTo(150, 805, 80, 800, 0, 835);
    ctx.closePath();
    ctx.fill();
    for (let k = 0; k < 5; k++) {
      ctx.strokeStyle = k % 2 ? "rgba(255,94,111,.11)" : "rgba(8,2,12,.34)";
      ctx.lineWidth = 13 - k;
      ctx.beginPath();
      ctx.moveTo(26 + k * 40, 20);
      ctx.bezierCurveTo(45 + k * 35, 300, 20 + k * 45, 570, 35 + k * 32, 775);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 台口横梁与金色压边，最终角色贴附于下沿
  ctx.fillStyle = "#140b17";
  ctx.fillRect(0, 0, 1920, 51);
  const bar = ctx.createLinearGradient(0, 34, 0, 67);
  bar.addColorStop(0, "#3d241c");
  bar.addColorStop(0.35, "#bd8743");
  bar.addColorStop(0.55, "#f1c56c");
  bar.addColorStop(1, "#54351f");
  ctx.fillStyle = bar;
  ctx.fillRect(0, 43, 1920, 22);
  ctx.fillStyle = "rgba(255,231,156,.35)";
  ctx.fillRect(0, 48, 1920, 2);
  ctx.fillStyle = "#220f1b";
  ctx.fillRect(0, 65, 1920, 12);

  // 木地板台面与前立面
  const wood = ctx.createLinearGradient(0, 742, 0, 886);
  wood.addColorStop(0, "#7b482b");
  wood.addColorStop(0.35, "#a76639");
  wood.addColorStop(1, "#5b321f");
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.moveTo(95, 742);
  ctx.lineTo(1825, 742);
  ctx.lineTo(1900, 886);
  ctx.lineTo(20, 886);
  ctx.closePath();
  ctx.fill();

  const waveEnvelope = T < 3 ? 0 : T < 3.35 ? smooth((T - 3) / 0.35) :
    T < 6.75 ? 1 : T < 7.35 ? 1 - smooth((T - 6.75) / 0.6) : 0;
  const staffY = (x, idx, time) => {
    const bases = [748, 762, 776, 790, 804];
    let y = bases[idx];
    for (const h of floorHits) {
      const a = time - h.t;
      if (a > 0 && a < 2.2) {
        const dx = x - h.x;
        const front = a * 920;
        const d = Math.abs(Math.abs(dx) - front);
        const ring = Math.exp(-d / (115 + a * 70));
        y += Math.sin(d * 0.045 - a * 12) * ring * h.p * (13 - idx * 1.2) * Math.exp(-a * 1.15);
        y += Math.exp(-dx * dx / 180000) * Math.sin(a * 24) * h.p * 5 * Math.exp(-a * 4);
      }
    }
    return y;
  };

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(95, 742);
  ctx.lineTo(1825, 742);
  ctx.lineTo(1900, 886);
  ctx.lineTo(20, 886);
  ctx.closePath();
  ctx.clip();

  ctx.globalAlpha = 1 - waveEnvelope * 0.88;
  ctx.strokeStyle = "rgba(50,23,14,.42)";
  ctx.lineWidth = 3;
  for (let i = -10; i <= 10; i++) {
    ctx.beginPath();
    ctx.moveTo(960 + i * 86, 742);
    ctx.lineTo(960 + i * 118, 890);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.18;
  for (let i = 0; i < 36; i++) {
    const y = 748 + rnd(i + 40) * 125;
    const x = rnd(i + 70) * 1800;
    line(x, y, x + 50 + rnd(i + 90) * 170, y + (rnd(i) - 0.5) * 3, "#3c1e14", 1.4);
  }
  ctx.globalAlpha = 1;

  if (waveEnvelope > 0.005) {
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      for (let x = 60; x <= 1860; x += 12) {
        const y = lerp(748 + (i - 2) * 14, staffY(x, i, T), waveEnvelope);
        if (x === 60) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = i === 2 ? `rgba(46,18,19,${0.88 * waveEnvelope})` : `rgba(69,31,24,${0.67 * waveEnvelope})`;
      ctx.lineWidth = i === 2 ? 7.5 : 3;
      ctx.stroke();
    }
  }
  ctx.restore();

  // 台沿与镶板
  ctx.fillStyle = "#2a1518";
  ctx.fillRect(0, 880, 1920, 200);
  const apron = ctx.createLinearGradient(0, 880, 0, 1080);
  apron.addColorStop(0, "#5d3024");
  apron.addColorStop(0.12, "#351b1b");
  apron.addColorStop(1, "#160d13");
  ctx.fillStyle = apron;
  ctx.fillRect(0, 894, 1920, 186);
  ctx.fillStyle = "#b77a3e";
  ctx.fillRect(0, 878, 1920, 8);
  ctx.fillStyle = "#e0aa5b";
  ctx.fillRect(0, 879, 1920, 2);
  for (let x = 70; x < 1880; x += 230) {
    ctx.strokeStyle = "rgba(151,88,50,.35)";
    ctx.lineWidth = 3;
    rr(ctx, x, 920, 175, 112, 8);
    ctx.stroke();
  }

  // 脚灯
  for (let i = 0; i < 11; i++) {
    const x = 175 + i * 157;
    const g = ctx.createRadialGradient(x, 889, 2, x, 889, 54);
    g.addColorStop(0, "rgba(255,223,137,.5)");
    g.addColorStop(1, "rgba(255,170,70,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, 889, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f6c66d";
    ctx.beginPath();
    ctx.ellipse(x, 888, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 冲击波与地面波纹
  const drawFloorEffects = () => {
    for (const h of floorHits) {
      const a = T - h.t;
      if (a < 0 || a > 1.65) continue;
      const fade = Math.exp(-a * 2.8);
      for (let k = 0; k < 3; k++) {
        const u = clamp((a - k * 0.07) / 1.25);
        if (u <= 0 || u >= 1) continue;
        const rx = 45 + u * (380 + h.p * 85);
        const ry = rx * 0.105;
        ctx.beginPath();
        ctx.ellipse(h.x, FLOOR + 4 + k * 2, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = k === 0 ? `rgba(255,202,105,${fade * 0.72})` : `rgba(255,107,75,${fade * 0.45})`;
        ctx.lineWidth = (8 - k * 2) * (1 - u) + 1;
        ctx.stroke();
      }
    }
    // 越顶越贪高的升高弧线， purely visual rhythm
    for (const h of bodyHits) {
      const a = T - h.t;
      if (a < 0 || a > 0.55) continue;
      const u = a / 0.55;
      const r = 35 + u * 125 * h.p;
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.strokeStyle = `rgba(255,224,139,${(1 - u) * 0.78})`;
      ctx.lineWidth = 5 * (1 - u) + 1;
      ctx.beginPath();
      ctx.arc(0, 0, r, -Math.PI * 0.88, -Math.PI * 0.12);
      ctx.stroke();
      ctx.restore();
    }
  };
  drawFloorEffects();

  // 角色状态关键帧
  const keys = [
    { t: 0, x: 455, y: 661, sx: 1, sy: 1, rot: -0.04, f: 1, mode: "idle", ex: "smug" },
    { t: 0.32, x: 505, y: 662, sx: 0.92, sy: 1.08, rot: 0.12, f: 1, mode: "ready", ex: "strain" },
    { t: 0.65, x: 545, y: 630, sx: 1.12, sy: 0.88, rot: 0.2, f: 1, mode: "belly", ex: "smug" },
    { t: 0.9, x: 465, y: 661, sx: 0.88, sy: 1.12, rot: -0.12, f: 1, mode: "idle", ex: "smug" },
    { t: 1.45, x: 450, y: 661, sx: 1.05, sy: 0.95, rot: -0.05, f: 1, mode: "ready", ex: "strain" },
    { t: 1.88, x: 480, y: 590, sx: 0.88, sy: 1.2, rot: -0.08, f: 1, mode: "head", ex: "strain" },
    { t: 2.15, x: 465, y: 661, sx: 0.92, sy: 1.08, rot: 0.05, f: 1, mode: "idle", ex: "smug" },
    { t: 2.7, x: 555, y: 665, sx: 1.12, sy: 0.9, rot: 0.15, f: 1, mode: "buttPrep", ex: "smug" },
    { t: 2.95, x: 615, y: 645, sx: 1.2, sy: 0.82, rot: 0.28, f: 1, mode: "butt", ex: "strain" },
    { t: 3.28, x: 760, y: 675, sx: 1.28, sy: 0.72, rot: -0.12, f: 1, mode: "land", ex: "strain" },
    { t: 3.75, x: 875, y: 540, sx: 0.82, sy: 1.25, rot: 0.35, f: 1, mode: "jump", ex: "strain" },
    { t: 4.06, x: 815, y: 661, sx: 1.2, sy: 0.8, rot: -0.1, f: 1, mode: "land", ex: "panic" },
    { t: 4.3, x: 845, y: 650, sx: 1.25, sy: 0.75, rot: -0.32, f: 1, mode: "wave", ex: "panic" },
    { t: 4.55, x: 770, y: 661, sx: 0.9, sy: 1.1, rot: 0.08, f: 1, mode: "idle", ex: "strain" },
    { t: 4.85, x: 790, y: 500, sx: 0.78, sy: 1.3, rot: -0.3, f: 1, mode: "jump", ex: "strain" },
    { t: 5.12, x: 720, y: 661, sx: 1.25, sy: 0.75, rot: 0.1, f: 1, mode: "land", ex: "panic" },
    { t: 5.38, x: 760, y: 648, sx: 1.3, sy: 0.7, rot: 0.38, f: 1, mode: "wave", ex: "panic" },
    { t: 5.66, x: 700, y: 650, sx: 0.9, sy: 1.15, rot: -0.12, f: 1, mode: "ready", ex: "strain" },
    { t: 5.95, x: 670, y: 475, sx: 0.76, sy: 1.36, rot: 0.45, f: 1, mode: "jump", ex: "panic" },
    { t: 6.2, x: 760, y: 575, sx: 1.18, sy: 0.82, rot: 1.05, f: 1, mode: "toss", ex: "panic" },
    { t: 6.58, x: 810, y: 697, sx: 1.12, sy: 0.9, rot: -0.12, f: 1, mode: "sit", ex: "dizzy" },
    { t: 7.05, x: 835, y: 700, sx: 1, sy: 1, rot: -0.05, f: 1, mode: "sit", ex: "dizzy" },
    { t: 7.45, x: 925, y: 750, sx: 1, sy: 1, rot: 0, f: 1, mode: "lie", ex: "flat" },
    { t: 9.82, x: 1040, y: 750, sx: 1, sy: 1, rot: 0, f: 1, mode: "lie", ex: "inhale" },
    { t: 10.0, x: 1040, y: 750, sx: 1, sy: 1, rot: 0, f: 1, mode: "lie", ex: "inhale" }
  ];

  const sampleState = time => {
    if (time <= keys[0].t) return keys[0];
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (time >= a.t && time <= b.t) {
        const u = smooth((time - a.t) / (b.t - a.t));
        return {
          t: time,
          x: lerp(a.x, b.x, u),
          y: lerp(a.y, b.y, u),
          sx: lerp(a.sx, b.sx, u),
          sy: lerp(a.sy, b.sy, u),
          rot: lerp(a.rot, b.rot, u),
          f: a.f,
          mode: u < 0.5 ? a.mode : b.mode,
          ex: u < 0.5 ? a.ex : b.ex
        };
      }
    }
    return keys[keys.length - 1];
  };

  const squashHits = [
    { t: 0.65, ax: 0.55, ay: -0.42 },
    { t: 1.88, ax: 0.8, ay: -0.52 },
    { t: 2.95, ax: 0.5, ay: -0.42 },
    { t: 3.28, ax: 0.4, ay: -0.38 },
    { t: 3.75, ax: -0.2, ay: 0.3 },
    { t: 4.3, ax: 0.38, ay: -0.35 },
    { t: 4.85, ax: -0.18, ay: 0.32 },
    { t: 5.38, ax: 0.45, ay: -0.4 },
    { t: 5.95, ax: -0.2, ay: 0.36 },
    { t: 6.45, ax: 0.42, ay: -0.35 }
  ];

  const drawFace = (ex, cx = 0, cy = -100, scale = 1) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = "#3b201d";
    ctx.fillStyle = "#2a1718";
    ctx.lineCap = "round";
    if (ex === "dizzy") {
      ctx.lineWidth = 2.6;
      for (const x of [-18, 17]) {
        line(x - 6, -7, x + 6, 5, "#3b201d", 2.5);
        line(x + 6, -7, x - 6, 5, "#3b201d", 2.5);
      }
    } else if (ex === "flat" || ex === "inhale") {
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(-17, -2, 7, 0.15, Math.PI - 0.15); ctx.stroke();
      ctx.beginPath(); ctx.arc(17, -2, 7, 0.15, Math.PI - 0.15); ctx.stroke();
    } else {
      const panic = ex === "panic";
      ctx.fillStyle = "#fff8df";
      ctx.beginPath(); ctx.ellipse(-17, -4, panic ? 10 : 8, panic ? 12 : 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(17, -4, panic ? 10 : 8, panic ? 12 : 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#281719";
      ctx.beginPath(); ctx.arc(-14, -3, panic ? 4 : 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(20, -3, panic ? 4 : 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#3b201d";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-28, -18); ctx.lineTo(-8, -22 + (ex === "smug" ? 5 : 0));
      ctx.moveTo(8, -21); ctx.lineTo(28, ex === "smug" ? -14 : -22);
      ctx.stroke();
    }
    ctx.strokeStyle = "#4a231e";
    ctx.lineWidth = 3;
    if (ex === "smug") {
      ctx.beginPath(); ctx.arc(2, 13, 17, 0.12, Math.PI * 0.85); ctx.stroke();
    } else if (ex === "inhale" || ex === "panic" || ex === "strain") {
      ctx.fillStyle = "#5b2523";
      ctx.beginPath();
      ctx.ellipse(3, 17, ex === "inhale" ? 11 : 9, ex === "inhale" ? 14 : 10, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath(); ctx.moveTo(-12, 18); ctx.quadraticCurveTo(2, 12, 16, 19); ctx.stroke();
    }
    ctx.restore();
  };

  const drawLying = (st, time) => {
    const inhale = time >= 8.2 && time <= 10 ? (0.5 + 0.5 * Math.sin((time - 8.2) * 5.2)) * smooth((time - 8.2) / 0.6) : 0;
    const lift = T > 6.45 && T < 7.05 ? Math.sin((T - 6.45) * 20) * pulse(T, 6.45, 4, 0.6) * 12 : 0;
    ctx.save();
    ctx.translate(st.x, st.y - lift);
    ctx.rotate(Math.sin(time * 2.1) * 0.012);

    // 影子
    ctx.fillStyle = "rgba(26,10,13,.34)";
    ctx.beginPath();
    ctx.ellipse(5, 30, 190, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    const limb = (x1, y1, x2, y2, color, w) => {
      line(x1, y1, x2, y2, "#2b1818", w + 9);
      line(x1, y1, x2, y2, color, w);
    };
    limb(-45, -12, -108, -61 - inhale * 5, "#e8ad26", 22);
    limb(-45, 12, -105, 58 + inhale * 5, "#e8ad26", 22);
    limb(48, -10, 118, -56, "#d99a20", 25);
    limb(48, 10, 122, 52, "#d99a20", 25);
    for (const [x, y, r] of [[-112, -63, -0.5], [-110, 60, 0.5], [123, -59, -0.3], [128, 54, 0.3]]) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(r);
      ctx.fillStyle = "#5c2925";
      rr(ctx, -16, -10, 35, 20, 8); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = "#f2bd32";
    ctx.strokeStyle = "#342018";
    ctx.lineWidth = 4;
    rr(ctx, -70, -24 - inhale * 4, 132, 48 + inhale * 8, 20);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255,238,145,.3)";
    rr(ctx, -52, -17, 95, 10, 5); ctx.fill();

    ctx.save();
    ctx.translate(-116, -4);
    ctx.rotate(-0.12);
    ctx.fillStyle = "#f5c887";
    ctx.strokeStyle = "#342018";
    ctx.lineWidth = 4;
    rr(ctx, -37, -34, 74, 66, 10);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#4a2921";
    ctx.beginPath();
    ctx.moveTo(-36, -23); ctx.lineTo(-32, -36); ctx.lineTo(33, -34); ctx.lineTo(37, -20);
    ctx.lineTo(20, -24); ctx.lineTo(8, -19); ctx.lineTo(-5, -25); ctx.lineTo(-19, -20); ctx.closePath();
    ctx.fill();
    drawFace(inhale > 0.2 ? "inhale" : "flat", 0, 0, 0.85);
    ctx.restore();
    ctx.restore();

    // 吸气：空气、微尘向嘴里收束
    if (time > 8.1 && time < 10) {
      const mouthX = st.x - 118, mouthY = st.y - 5;
      const local = (time - 8.1) / 1.9;
      for (let i = 0; i < 14; i++) {
        const phase = fract(local * (1.4 + (i % 3) * 0.17) + rnd(i) * 2);
        const side = i % 2 ? 1 : -1;
        const x = mouthX - 230 + phase * 215;
        const y = mouthY + side * (20 + (1 - phase) * (65 + rnd(i + 9) * 85));
        ctx.fillStyle = `rgba(255,237,190,${Math.sin(phase * Math.PI) * 0.48})`;
        ctx.beginPath(); ctx.arc(x, y, 2.5 + (1 - phase) * 2, 0, Math.PI * 2); ctx.fill();
      }
      for (let k = 0; k < 3; k++) {
        const p = fract(local * 1.8 + k / 3);
        ctx.strokeStyle = `rgba(255,236,190,${Math.sin(p * Math.PI) * 0.22})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(mouthX - 210 * (1 - p), mouthY - 70 * (1 - p));
        ctx.quadraticCurveTo(mouthX - 90 * (1 - p), mouthY - 20, mouthX, mouthY);
        ctx.stroke();
      }
    }
  };

  const drawPerson = (st, time, alpha = 1) => {
    if (st.mode === "lie") {
      drawLying(st, time);
      return;
    }
    ctx.save();
    ctx.globalAlpha = alpha;

    // 地面投影
    const height = Math.max(0, FLOOR - st.y - 90);
    ctx.fillStyle = `rgba(30,12,14,${0.3 * clamp(1 - height / 650)})`;
    ctx.beginPath();
    ctx.ellipse(st.x, FLOOR + 2, 72 * clamp(1 - height / 850, 0.35, 1) * Math.max(0.7, st.sx), 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(st.x, st.y);
    ctx.rotate(st.rot);
    ctx.scale(st.sx * (st.f || 1), st.sy);

    const sitting = st.mode === "sit";
    const flail = Math.sin(time * 29);
    const limb = (x1, y1, x2, y2, color, w) => {
      line(x1, y1, x2, y2, "#2c1918", w + 8);
      line(x1, y1, x2, y2, color, w);
    };

    if (sitting) {
      limb(10, 52, 85, 64, "#d79920", 24);
      limb(-8, 54, 66, 89, "#e2a724", 24);
      for (const [x, y] of [[92, 65], [73, 92]]) {
        ctx.fillStyle = "#5c2925";
        ctx.beginPath(); ctx.ellipse(x, y, 20, 11, 0.2, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      let lx = -23, ly = 112, rx = 24, ry = 112;
      if (st.mode === "jump" || st.mode === "wave" || st.mode === "toss") {
        lx += flail * 22; ly -= 28 + Math.abs(flail) * 20;
        rx -= flail * 25; ry -= 12 + Math.abs(flail) * 30;
      } else if (st.mode === "butt" || st.mode === "buttPrep") {
        lx = -42; ly = 106; rx = 12; ry = 112;
      }
      limb(-16, 50, lx, ly, "#e3a623", 24);
      limb(17, 50, rx, ry, "#d99b1f", 24);
      for (const [x, y] of [[lx, ly], [rx, ry]]) {
        ctx.fillStyle = "#5b2724";
        ctx.strokeStyle = "#2b1717";
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(x + 6, y + 3, 22, 11, -0.05, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }

    // 手臂
    let hands = [[-68, 35], [68, 30]];
    if (st.mode === "belly") hands = [[88, -12], [92, 18]];
    else if (st.mode === "head") hands = [[-55, 78], [58, 82]];
    else if (st.mode === "butt" || st.mode === "buttPrep") hands = [[-78, -10], [-64, 24]];
    else if (st.mode === "jump" || st.mode === "wave" || st.mode === "toss") hands = [[-75, -58 + flail * 30], [78, -45 - flail * 25]];
    else if (sitting) hands = [[-68, 90], [68, 96]];
    else if (st.mode === "ready" || st.mode === "land") hands = [[-55, 22], [72, -5]];

    limb(-32, -30, hands[0][0], hands[0][1], "#e9b12c", 20);
    limb(32, -30, hands[1][0], hands[1][1], "#f2bd32", 20);
    for (const [x, y] of hands) {
      ctx.fillStyle = "#f3c582";
      ctx.strokeStyle = "#321d19";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // 黄衣躯干
    const torsoG = ctx.createLinearGradient(-40, -50, 42, 65);
    torsoG.addColorStop(0, "#ffe064");
    torsoG.addColorStop(0.5, "#f5be2c");
    torsoG.addColorStop(1, "#cc8d18");
    ctx.fillStyle = torsoG;
    ctx.strokeStyle = "#321d18";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-36, -48); ctx.quadraticCurveTo(0, -60, 36, -48);
    ctx.lineTo(st.mode === "belly" ? 52 : 42, 50);
    ctx.quadraticCurveTo(0, 70, -42, 50);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = "#6e3d22";
    ctx.fillRect(-40, 42, 82, 10);
    ctx.fillStyle = "#f5cf6b";
    ctx.fillRect(-6, 40, 14, 14);
    ctx.fillStyle = "#7d481e";
    for (const y of [-20, 2, 24]) {
      ctx.beginPath(); ctx.arc(3, y, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#fff0a2";
    ctx.beginPath(); ctx.moveTo(-24, -48); ctx.lineTo(0, -27); ctx.lineTo(-4, -52); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(24, -48); ctx.lineTo(0, -27); ctx.lineTo(5, -52); ctx.closePath(); ctx.fill();

    // 方头
    ctx.fillStyle = "#f5c887";
    ctx.strokeStyle = "#321d19";
    ctx.lineWidth = 4.5;
    rr(ctx, -45, -145, 90, 90, 10);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#4a2921";
    ctx.beginPath();
    ctx.moveTo(-44, -122); ctx.lineTo(-40, -148); ctx.lineTo(42, -146);
    ctx.lineTo(45, -121); ctx.lineTo(26, -128); ctx.lineTo(10, -120);
    ctx.lineTo(-4, -130); ctx.lineTo(-22, -121); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,220,.28)";
    rr(ctx, -34, -112, 9, 40, 4); ctx.fill();
    drawFace(st.ex, 0, -99, 1);

    ctx.restore();
  };

  // 红球轨迹
  const segs = [
    { t0: -1, t1: 0.12, x0: 1330, y0: 235, x1: 1360, y1: FLOOR - BR, h: 0, drop: true },
    { t0: 0.12, t1: 0.65, x0: 1360, y0: FLOOR - BR, x1: 590, y1: 586, h: 185 },
    { t0: 0.65, t1: 1.30, x0: 590, y0: 586, x1: 1290, y1: FLOOR - BR, h: 560 },
    { t0: 1.30, t1: 1.88, x0: 1290, y0: FLOOR - BR, x1: 480, y1: 426, h: 175 },
    { t0: 1.88, t1: 2.50, x0: 480, y0: 426, x1: 1320, y1: FLOOR - BR, h: 710 },
    { t0: 2.50, t1: 2.95, x0: 1320, y0: FLOOR - BR, x1: 690, y1: 620, h: 210 },
    { t0: 2.95, t1: 3.28, x0: 690, y0: 620, x1: 1240, y1: FLOOR - BR, h: 980 },
    { t0: 3.28, t1: 3.75, x0: 1240, y0: FLOOR - BR, x1: 930, y1: 492, h: 240 },
    { t0: 3.75, t1: 4.30, x0: 930, y0: 492, x1: 1130, y1: FLOOR - BR, h: 520 },
    { t0: 4.30, t1: 4.85, x0: 1130, y0: FLOOR - BR, x1: 840, y1: 450, h: 240 },
    { t0: 4.85, t1: 5.38, x0: 840, y0: 450, x1: 1060, y1: FLOOR - BR, h: 500 },
    { t0: 5.38, t1: 5.95, x0: 1060, y0: FLOOR - BR, x1: 720, y1: 425, h: 220 },
    { t0: 5.95, t1: 6.45, x0: 720, y0: 425, x1: 980, y1: FLOOR - BR, h: 410 },
    { t0: 6.45, t1: 7.35, x0: 980, y0: FLOOR - BR, x1: 940, y1: 330, h: 240 },
    { t0: 7.35, t1: 8.75, x0: 940, y0: 330, x1: 965, y1: 245, h: 35 },
    { t0: 8.75, t1: 9.78, x0: 965, y0: 245, x1: 1040, y1: 235, h: 0 },
    { t0: 9.78, t1: 10.0, x0: 1040, y0: 235, x1: 1040, y1: 688, h: 0, drop: true }
  ];

  const ballPos = time => {
    if (time < 10) {
      let s = segs[0];
      for (const q of segs) if (time >= q.t0 && time <= q.t1) { s = q; break; }
      const u = clamp((time - s.t0) / (s.t1 - s.t0));
      const yu = s.drop ? u * u : u;
      let x = lerp(s.x0, s.x1, u);
      let y = lerp(s.y0, s.y1, yu) - s.h * 4 * u * (1 - u);
      if (time >= 3 && time < 6.7 && y > 704) {
        const lineY = lerp(FLOOR, staffY(x, 2, time), waveEnvelope);
        const targetY = lineY - BR * 0.88;
        const k = smooth((y - 704) / 36);
        y = lerp(y, targetY, k);
      }
      return { x, y };
    }
    if (time < 10.36) {
      const u = clamp((time - 10) / 0.36);
      const x = lerp(1040, 1120, u);
      const y = lerp(688, FLOOR - BR, u) - Math.sin(u * Math.PI) * 125;
      return { x, y };
    }
    return { x: 1120, y: FLOOR - BR };
  };

  const drawBall = (time, options = {}) => {
    const p = ballPos(time);
    let bx = options.scaleX || 1, by = options.scaleY || 1;
    const hits = [0.12, 1.3, 2.5, 3.28, 4.3, 5.38, 6.45, 10];
    for (const h of hits) {
      const q = pulse(time, h, 18, 0.3);
      bx += q * 0.27;
      by -= q * 0.25;
    }
    if (time >= 10.36 && time < 14) {
      let spring = 0;
      const springTimes = [10.32, 10.88, 11.36, 11.77, 12.12, 12.43, 12.70, 12.93, 13.13, 13.29, 13.43, 13.56, 13.67, 13.77, 13.85, 13.92, 13.98];
      for (const h of springTimes) spring += pulse(time, h, 22, 0.2);
      spring = Math.min(1.2, spring);
      by *= 1 - spring * 0.085 - 0.025;
      bx *= 1 + spring * 0.07 + 0.02;
    }
    if (time >= 15) {
      bx = 1; by = 1;
    }
    const glow = options.glow || 0;
    ctx.save();
    ctx.translate(p.x, p.y);

    // 微陷木面的暗槽
    if (time >= 10.36) {
      ctx.fillStyle = `rgba(48,16,15,${0.28 + glow * 0.12})`;
      ctx.beginPath();
      ctx.ellipse(0, BR + 2, 47 + glow * 5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (glow > 0) {
      const gg = ctx.createRadialGradient(0, 0, 22, 0, 0, 155 + glow * 80);
      gg.addColorStop(0, `rgba(255,245,200,${0.35 + glow * 0.25})`);
      gg.addColorStop(0.22, `rgba(255,106,65,${0.28 + glow * 0.2})`);
      gg.addColorStop(0.6, `rgba(255,52,45,${glow * 0.13})`);
      gg.addColorStop(1, "rgba(255,40,40,0)");
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(0, 0, 155 + glow * 80, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = `rgba(24,8,14,${time > 7 && time < 10 ? 0.13 : 0.3})`;
    const groundNear = time < 10 ? clamp(1 - (FLOOR - p.y - BR) / 650) : 1;
    ctx.beginPath();
    ctx.ellipse(0, FLOOR - p.y + 4, 39 * groundNear, 8 * groundNear, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(bx, by);
    const rg = ctx.createRadialGradient(-12, -15, 3, 0, 0, BR * 1.25);
    rg.addColorStop(0, glow > 0.7 ? "#ffb095" : "#ff765d");
    rg.addColorStop(0.28, "#ee302b");
    rg.addColorStop(0.76, "#b91522");
    rg.addColorStop(1, "#6d101d");
    ctx.fillStyle = rg;
    ctx.strokeStyle = "#4b0d19";
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, 0, BR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    const rot = time < 10.36 ? time * 2.4 : 0.25;
    ctx.rotate(rot);
    ctx.strokeStyle = "rgba(112,8,25,.42)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, BR * 0.74, -1.1, 1.05); ctx.stroke();
    ctx.rotate(-rot);

    ctx.fillStyle = `rgba(255,255,238,${0.82 + glow * 0.18})`;
    ctx.beginPath();
    ctx.ellipse(-12, -15, 9 + glow * 3, 5.5 + glow * 2, -0.55, 0, Math.PI * 2);
    ctx.fill();
    if (glow > 0.4) {
      ctx.fillStyle = `rgba(255,255,255,${(glow - 0.4) * 0.8})`;
      ctx.beginPath(); ctx.arc(-13, -15, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  };

  // 弹簧乱序加速的路径
  const flyKeys = [
    { t: 10.0, x: 1040, y: 704 },
    { t: 10.1, x: 1040, y: 704 },
    { t: 10.32, x: 990, y: 330 },
    { t: 10.88, x: 1680, y: 300 },
    { t: 11.36, x: 1420, y: 610 },
    { t: 11.77, x: 230, y: 430 },
    { t: 12.12, x: 650, y: 330 },
    { t: 12.43, x: 1690, y: 260 },
    { t: 12.70, x: 1280, y: 610 },
    { t: 12.93, x: 225, y: 350 },
    { t: 13.13, x: 880, y: 330 },
    { t: 13.29, x: 1690, y: 490 },
    { t: 13.43, x: 990, y: 610 },
    { t: 13.56, x: 225, y: 250 },
    { t: 13.67, x: 1080, y: 330 },
    { t: 13.77, x: 1690, y: 410 },
    { t: 13.85, x: 1180, y: 610 },
    { t: 13.92, x: 230, y: 330 },
    { t: 13.98, x: 940, y: 330 },
    { t: 14.0, x: 1030, y: 460 }
  ];
  const flyPos = time => {
    let a = flyKeys[0], b = flyKeys[1];
    for (let i = 0; i < flyKeys.length - 1; i++) {
      if (time >= flyKeys[i].t && time <= flyKeys[i + 1].t) {
        a = flyKeys[i]; b = flyKeys[i + 1]; break;
      }
    }
    if (time >= flyKeys[flyKeys.length - 1].t) {
      a = flyKeys[flyKeys.length - 2]; b = flyKeys[flyKeys.length - 1];
    }
    const u = clamp((time - a.t) / (b.t - a.t));
    const arc = Math.min(95, Math.hypot(b.x - a.x, b.y - a.y) * 0.09);
    return {
      x: lerp(a.x, b.x, u),
      y: lerp(a.y, b.y, u) - Math.sin(u * Math.PI) * arc * (a.y < b.y ? -0.4 : 1)
    };
  };

  const drawSpringTrails = time => {
    for (let i = 0; i < flyKeys.length; i++) {
      const h = flyKeys[i].t;
      const a = time - h;
      if (a < 0 || a > 0.42) continue;
      const p = flyKeys[i];
      const q = a / 0.42;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.strokeStyle = `rgba(255,224,102,${(1 - q) * 0.75})`;
      ctx.lineWidth = 4 * (1 - q) + 1;
      ctx.beginPath();
      const turns = 2 + (i % 4);
      for (let s = 0; s <= 50; s++) {
        const u = s / 50;
        const ang = u * Math.PI * 2 * turns + i * 1.7;
        const rad = (22 + u * 65) * (1 + q * 1.8);
        const x = Math.cos(ang) * rad;
        const y = Math.sin(ang) * rad * 0.7;
        if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
  };

  // 角色与球的主要层次
  if (T < 10) {
    const st = sampleState(T);
    let sx = st.sx, sy = st.sy;
    for (const h of squashHits) {
      const p = pulse(T, h.t, 15, 0.38);
      sx *= 1 + h.ax * p;
      sy *= 1 + h.ay * p;
    }
    if (T > 8.15 && T < 10) {
      const inh = 0.5 + 0.5 * Math.sin((T - 8.15) * 5.2);
      sy += inh * 0.025 * smooth((T - 8.15) / 0.5);
    }
    st.sx = sx; st.sy = sy;
    drawPerson(st, T);
    drawBall(T, { glow: T > 7 ? 0.05 : 0 });
  } else if (T < 14) {
    drawSpringTrails(T);
    const p = flyPos(T);
    const p0 = flyPos(T - 0.002), p1 = flyPos(T + 0.002);
    const vx = (p1.x - p0.x) / 0.004, vy = (p1.y - p0.y) / 0.004;
    const ang = Math.atan2(vx, -vy);
    const prog = clamp((T - 10) / 4);
    const speedStretch = clamp(Math.hypot(vx, vy) / 1500, 0.8, 2.2);
    const st = {
      x: p.x, y: p.y,
      sx: (0.88 - prog * 0.46) / Math.sqrt(speedStretch * 0.55),
      sy: (1.45 + prog * 1.35) * (0.75 + speedStretch * 0.25),
      rot: T < 10.1 ? 0 : ang,
      f: 1,
      mode: T < 10.1 ? "lie" : "jump",
      ex: "panic"
    };

    // 拉伸方向的速度线
    if (T >= 10.1) {
      const len = Math.hypot(vx, vy) || 1;
      const nx = vx / len, ny = vy / len;
      for (let i = 0; i < 12; i++) {
        const side = (rnd(i + Math.floor(T * 30) * 13) - 0.5) * 190;
        const back = 80 + rnd(i + 400) * 210;
        const x1 = p.x - nx * back - ny * side;
        const y1 = p.y - ny * back + nx * side;
        line(x1, y1, x1 - nx * (60 + rnd(i + 9) * 140), y1 - ny * (60 + rnd(i + 9) * 140),
          `rgba(255,226,130,${0.18 + rnd(i) * 0.3})`, 2 + rnd(i) * 3);
      }
    }
    drawPerson(st, T);
    drawBall(T, { glow: 0.12 + prog * 0.3 });
  } else if (T < 15) {
    // 黄影：高速闭合轨迹、重影和炽热残像
    const u = T - 14;
    const intensity = 1 + u * 0.5;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 42; i++) {
      const lag = i * 0.0085;
      const tt = Math.max(0, u - lag);
      const ang = tt * (27 + tt * 22) + i * 0.002;
      const radX = 360 - tt * 90 + Math.sin(tt * 19) * 70;
      const radY = 245 - tt * 45 + Math.cos(tt * 23) * 42;
      const x = 1050 + Math.cos(ang) * radX + Math.sin(tt * 41) * 65;
      const y = 465 + Math.sin(ang * 1.37) * radY;
      const a = (1 - i / 42) * (0.06 + u * 0.012);
      ctx.globalAlpha = a * 4;
      ctx.fillStyle = i % 3 ? "#ffbd22" : "#fff08b";
      ctx.beginPath();
      ctx.ellipse(x, y, 60 - tt * 12, 25 + Math.sin(ang) * 9, ang, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    for (let i = 0; i < 18; i++) {
      const ang = u * (33 + (i % 3) * 3) + i * 0.35;
      const x = 1050 + Math.cos(ang) * (420 - u * 110);
      const y = 450 + Math.sin(ang * 1.4) * (260 - u * 55);
      const st = { x, y, sx: 0.45, sy: 1.7, rot: ang + 1, f: 1, mode: "jump", ex: "panic" };
      drawPerson(st, T + i, 0.045);
    }

    const cx = 1050 + Math.cos(u * 43) * 240;
    const cy = 440 + Math.sin(u * 57) * 180;
    const blob = ctx.createRadialGradient(cx, cy, 10, cx, cy, 220);
    blob.addColorStop(0, "rgba(255,251,184,.96)");
    blob.addColorStop(0.25, "rgba(255,210,48,.88)");
    blob.addColorStop(0.65, "rgba(247,172,20,.34)");
    blob.addColorStop(1, "rgba(255,170,20,0)");
    ctx.fillStyle = blob;
    ctx.beginPath(); ctx.arc(cx, cy, 220, 0, Math.PI * 2); ctx.fill();

    drawBall(T, { glow: 0.75 + u * 0.25 });
  } else {
    // 球纹丝不动，只有球面本身稳定发亮
    drawBall(T, { glow: 0.55 });

    const u = clamp((T - 15) / 0.5);
    const gather = smooth(clamp((T - 15) / 0.2));
    const width = lerp(180, 1330, gather) - smooth(clamp((T - 15.24) / 0.2)) * 65;
    const thick = lerp(48, 11, gather);
    const trembleAmp = T < 15.28 ? 3.5 : 1.65;
    const yBase = 77 + lerp(16, 0, gather);

    // 挤入上沿的压缩速度线，骤静前迅速消失
    if (T < 15.32) {
      const a = (1 - smooth((T - 15.12) / 0.2)) * 0.7;
      for (let i = 0; i < 22; i++) {
        const x = 330 + i * 58 + Math.sin(i * 7) * 12;
        line(x, yBase + 20 + rnd(i) * 20, x, yBase + 65 + rnd(i + 5) * 40, `rgba(255,215,83,${a})`, 3);
      }
    }

    ctx.save();
    ctx.beginPath();
    const left = 960 - width / 2, right = 960 + width / 2;
    for (let x = left; x <= right + 1; x += 10) {
      const xx = Math.min(x, right);
      const y = yBase + Math.sin(xx * 0.075 + T * 86) * trembleAmp + Math.sin(xx * 0.19 - T * 121) * trembleAmp * 0.45;
      if (x === left) ctx.moveTo(xx, y - thick / 2);
      else ctx.lineTo(xx, y - thick / 2);
    }
    for (let x = right; x >= left - 1; x -= 10) {
      const xx = Math.max(x, left);
      const y = yBase + Math.sin(xx * 0.075 + T * 86) * trembleAmp + Math.sin(xx * 0.19 - T * 121) * trembleAmp * 0.45;
      ctx.lineTo(xx, y + thick / 2);
    }
    ctx.closePath();
    const lg = ctx.createLinearGradient(0, yBase - 12, 0, yBase + 14);
    lg.addColorStop(0, "#ffe66c");
    lg.addColorStop(0.55, "#f4bd29");
    lg.addColorStop(1, "#bd7d18");
    ctx.fillStyle = lg;
    ctx.strokeStyle = "#3b2019";
    ctx.lineWidth = 2.2;
    ctx.fill(); ctx.stroke();

    // 被压扁得几乎看不见的五官，随平线微颤
    const eyeY = yBase - 1 + Math.sin(left * 0.075 + T * 86) * trembleAmp;
    ctx.strokeStyle = "rgba(62,30,20,.8)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(left + 42, eyeY); ctx.lineTo(left + 48, eyeY);
    ctx.moveTo(left + 54, eyeY); ctx.lineTo(left + 60, eyeY);
    ctx.stroke();
    ctx.restore();
  }

  // 前景冲击碎屑与重鼓视觉震环
  for (const h of [...floorHits, ...bodyHits]) {
    const a = T - h.t;
    if (a < 0 || a > 0.8) continue;
    const isHeavy = h.t >= 3.28 && h.t <= 6.5 || h.t === 10;
    const q = a / 0.8;
    if (isHeavy) {
      ctx.strokeStyle = `rgba(255,188,94,${(1 - q) * 0.42})`;
      ctx.lineWidth = 6 * (1 - q) + 1;
      ctx.beginPath();
      ctx.arc(h.x, h.y || FLOOR, (60 + q * 330) * (h.p || 1), 0, Math.PI * 2);
      ctx.stroke();
    }
    const count = isHeavy ? 22 : 12;
    for (let i = 0; i < count; i++) {
      const ang = rnd(i + Math.round(h.t * 100)) * Math.PI * 2;
      const speed = 90 + rnd(i + 71) * 260 * (h.p || 1);
      const x = h.x + Math.cos(ang) * speed * a;
      const y = (h.y || FLOOR) + Math.sin(ang) * speed * a + 260 * a * a;
      ctx.fillStyle = i % 3 ? `rgba(255,203,92,${1 - q})` : `rgba(235,68,48,${1 - q})`;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang + a * 8);
      ctx.fillRect(-4, -2, 8 + (i % 4), 4);
      ctx.restore();
    }
  }

  // 吸气段几乎凝住的浮尘，其余时间轻轻浮动
  const dustFreeze = T >= 7 && T < 10 ? 0.12 : 1;
  const dt = T >= 7 && T < 10 ? 8.2 + (T - 7) * 0.08 : T;
  for (let i = 0; i < 55; i++) {
    const x = 210 + fract(rnd(i) + dt * 0.008 * dustFreeze * (rnd(i + 2) - 0.3)) * 1500;
    const y = 110 + fract(rnd(i + 30) - dt * 0.011 * dustFreeze) * 610;
    ctx.fillStyle = `rgba(255,224,166,${(0.08 + rnd(i + 50) * 0.16) * calm})`;
    ctx.beginPath(); ctx.arc(x, y, 1 + rnd(i + 80) * 2, 0, Math.PI * 2); ctx.fill();
  }

  // 暗角
  const vig = ctx.createRadialGradient(960, 520, 430, 960, 540, 1080);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(0.75, "rgba(5,2,10,.12)");
  vig.addColorStop(1, "rgba(4,1,8,.62)");
  ctx.fillStyle = vig;
  ctx.fillRect(-30, -30, 1980, 1140);

  ctx.restore();
};
```
~~~~~~
