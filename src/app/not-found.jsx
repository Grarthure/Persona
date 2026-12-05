"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";

const FLOOR_OFFSET = 56; // distance from the bottom of the screen to the ground
const STEP = 1000 / 60; // fixed physics step: same speed on 60Hz and 120Hz screens
const GRAVITY = 0.55;
const OUTLINE = "#4a2008";
const BODY = 20; // height of the squirrel's centre above its feet
const EDGE = 40; // side walls
const MAX_JUMPS = 2; // jump + one more in mid-air

// sound files live in public/sounds/
// loudness (0..1): change these to taste
const VOLUME = { music: 0.16, musicDucked: 0.06, scream: 0.5, ambulance: 0.22, effects: 0.7 };
const MUSIC_URL = "/sounds/christmas-music.mp3";
const CLIPS = { scream: "/sounds/santa-scream.mp3", ambulance: "/sounds/ambulance.mp3" };
// ambulance timeline, in physics steps (60 = 1 second) after Santa lands
const FAR = 0.7; // size of things on the hill behind (further away = smaller)
const AMB = { enter: 30, stop: 180, reach: 270, lift: 300, loaded: 390, gone: 580 };
const FALL_STEPS = 175; // about 2.9s, the length of the scream
const FALL_RATIO = 65 / 35; // 65% horizontal, 35% vertical

const canJump = (sq) => !sq.celebrating && (sq.grounded || sq.jumps < MAX_JUMPS);

/* ---------- aiming ---------- */

// The point the jump will pass through: the pointer, kept inside the screen
function getTarget(mouse, width, floorY) {
  return {
    x: Math.min(width - EDGE, Math.max(EDGE, mouse.x)),
    y: Math.min(floorY - BODY, Math.max(24, mouse.y)),
  };
}

// Velocity that puts the squirrel's centre exactly on the target after n physics steps
function getJump(sq, target) {
  const startY = sq.y - BODY;
  const n = Math.max(14, Math.round(Math.sqrt((2 * Math.max(0, startY - target.y)) / GRAVITY)));
  return {
    vx: (target.x - sq.x) / n,
    vy: (target.y - startY - (GRAVITY * n * (n - 1)) / 2) / n,
  };
}

// Dashed path (same maths as the physics) plus a crosshair on the target
function drawAim(ctx, sq, target, floorY, charge, time) {
  let { vx, vy } = getJump(sq, target);
  let x = sq.x;
  let y = sq.y;
  const points = [[x, y - BODY]];
  for (let i = 0; i < 300; i++) {
    x += vx;
    y += vy;
    vy += GRAVITY;
    if (y >= floorY) break;
    points.push([x, y - BODY]);
  }

  ctx.save();
  ctx.lineCap = "round";
  ctx.beginPath();
  points.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  ctx.setLineDash([2, 11]);
  ctx.lineDashOffset = -time * 0.03; // dots flow toward the target
  ctx.shadowColor = "#38bdf8";
  ctx.shadowBlur = 8;
  ctx.strokeStyle = "#e0f6ff";
  ctx.lineWidth = 4;
  ctx.stroke();

  // crosshair; the yellow ring fills up while charging
  ctx.setLineDash([]);
  ctx.translate(target.x, target.y);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(([dx, dy]) => {
    ctx.moveTo(dx * 8, dy * 8);
    ctx.lineTo(dx * 20, dy * 20);
  });
  ctx.stroke();
  ctx.shadowColor = "#facc15";
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 19, -Math.PI / 2, -Math.PI / 2 + (charge / 100) * Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/* ---------- drawing helpers ---------- */

// Fills (and optionally outlines) whatever path `build` creates
function shape(ctx, fill, build, lineWidth = 1.5) {
  ctx.beginPath();
  build();
  ctx.fillStyle = fill;
  ctx.fill();
  if (lineWidth) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();
  }
}

function oval(ctx, fill, x, y, rx, ry, rot = 0, lineWidth = 0) {
  shape(ctx, fill, () => ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2), lineWidth);
}

function drawShadow(ctx, x, y, floorY, width) {
  const k = Math.max(0.3, 1 - Math.max(0, floorY - y) / 300);
  oval(ctx, `rgba(70, 115, 170, ${0.4 * k})`, x, floorY + 3, width * k, 5 * k);
}

// Squirrel. Origin = between the feet, drawn facing right
function drawSquirrel(ctx, sq, floorY, isHolding, charge) {
  drawShadow(ctx, sq.x, sq.y, floorY, 26);

  ctx.save();
  ctx.translate(sq.x, sq.y);
  ctx.scale(sq.facing * 1.15, 1.15);
  if (isHolding) {
    const k = charge / 100;
    ctx.scale(1 + k * 0.08, 1 - k * 0.2);
  }
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const run = sq.grounded ? Math.sin(sq.walkCycle) : -0.6;

  // Big round bushy tail
  ctx.save();
  ctx.translate(-7, -9);
  ctx.rotate(Math.sin(sq.walkCycle * 0.8) * 0.08);
  const tail = ctx.createRadialGradient(-14, -24, 3, -13, -18, 24);
  tail.addColorStop(0, "#d9822f");
  tail.addColorStop(0.65, "#b4601f");
  tail.addColorStop(1, "#8a400f");
  shape(ctx, tail, () => {
    ctx.moveTo(1, 3);
    ctx.bezierCurveTo(-18, 8, -31, -9, -27, -23);
    ctx.bezierCurveTo(-24, -37, -4, -41, 3, -29);
    ctx.bezierCurveTo(8, -20, 3, -13, -3, -12);
    ctx.bezierCurveTo(-7, -8, -3, -3, 1, 3);
  });
  oval(ctx, "#f6d3a4", -10, -29.5, 8.5, 4.8, 0.1);
  ctx.strokeStyle = "rgba(110, 48, 10, 0.55)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-5, 0);
  ctx.bezierCurveTo(-20, -4, -23, -20, -12, -24);
  ctx.stroke();
  ctx.restore();

  // Far foot and far arm
  oval(ctx, "#7c380d", 6 - run * 4, -1.5, 5.5, 2.4, 0, 1.3);
  oval(ctx, "#7c380d", 10, -13 + run, 5, 2.2, 0.35, 1.3);

  // Body
  oval(ctx, "#b4601f", 0, -13, 9.5, 11.5, 0.4, 1.6);
  oval(ctx, "#f6d3a4", 4.5, -12.5, 4.2, 7.8, 0.45);

  // Haunch and near foot
  oval(ctx, "#a4531a", -4, -8, 7, 7.5, -0.2, 1.5);
  oval(ctx, "#8c3f0c", -1 + run * 4, -1, 7, 2.8, 0, 1.4);

  // Ears
  const ear = (x, tipX, tipY) =>
    shape(ctx, "#b4601f", () => {
      ctx.moveTo(x - 3, -30);
      ctx.quadraticCurveTo(tipX - 3, tipY + 3, tipX, tipY);
      ctx.quadraticCurveTo(tipX + 4, tipY + 4, x + 4, -30);
    });
  ear(3, 2, -41);
  ear(10, 11, -42);
  oval(ctx, "#f3ad8c", 10.5, -34.5, 1.5, 3.6, 0.1);

  // Head and snout
  shape(ctx, "#bf6a24", () => {
    ctx.moveTo(0, -26);
    ctx.bezierCurveTo(1, -35, 12, -36, 17, -29);
    ctx.quadraticCurveTo(20, -26, 24, -24.5);
    ctx.quadraticCurveTo(25, -20, 20, -19);
    ctx.bezierCurveTo(13, -16, 0, -17, 0, -26);
  }, 1.6);
  oval(ctx, "#f6d3a4", 15, -20.5, 6, 2.6, -0.1);

  // Eye, nose, mouth, tooth
  oval(ctx, "#fff", 11, -27.5, 4, 4.6, -0.1, 1.3);
  oval(ctx, "#111827", 12.3, -27.3, 2, 2.3);
  oval(ctx, "#fff", 13, -28.3, 0.8, 0.8);
  oval(ctx, "#2b1104", 24, -23.5, 2.4, 2.2);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(22, -20.5);
  ctx.quadraticCurveTo(18, -18.5, 15, -20);
  ctx.stroke();
  shape(ctx, "#fff", () => ctx.rect(18, -19.5, 2.2, 2.8), 0.8);

  // Near arm reaching forward
  oval(ctx, "#bf6a24", 10, -11 - run, 6.5, 2.7, 0.15, 1.4);

  ctx.restore();
}

function drawAcorn(ctx, acorn, floorY) {
  drawShadow(ctx, acorn.x, acorn.y, floorY, 15);

  ctx.save();
  ctx.translate(acorn.x, acorn.y);
  ctx.rotate(0.25 + Math.sin(acorn.bobAngle) * 0.18);
  ctx.scale(1.15, 1.15);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  // Nut
  const nut = ctx.createLinearGradient(-8, 0, 8, 10);
  nut.addColorStop(0, "#e08a1e");
  nut.addColorStop(0.55, "#b45309");
  nut.addColorStop(1, "#6f300b");
  shape(ctx, nut, () => {
    ctx.moveTo(-8, -3);
    ctx.bezierCurveTo(-9, 6, -4, 10, 0, 14);
    ctx.bezierCurveTo(4, 10, 9, 6, 8, -3);
    ctx.closePath();
  }, 1.6);
  oval(ctx, "rgba(255,255,255,0.45)", -3.8, 2.5, 1.5, 4, -0.15);

  // Cap
  shape(ctx, "#6b3513", () => {
    ctx.moveTo(-10, -2);
    ctx.bezierCurveTo(-9, -11, 9, -11, 10, -2);
    ctx.quadraticCurveTo(0, 1.5, -10, -2);
  }, 1.6);
  ctx.strokeStyle = "#3b1a07";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  [-5, 0, 5].forEach((x) => {
    ctx.moveTo(x - 2, -7);
    ctx.lineTo(x + 2, -1.5);
    ctx.moveTo(x + 2, -7);
    ctx.lineTo(x - 2, -1.5);
  });
  ctx.stroke();

  // Stem
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.quadraticCurveTo(0, -13, 4.5, -14);
  ctx.stroke();

  ctx.restore();
}

/* ---------- snow ---------- */

const createFlake = (width, height) => {
  const depth = Math.random(); // 0 = far away, 1 = close
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    r: 1 + depth * 3,
    speed: 0.35 + depth * 1.1,
    phase: Math.random() * Math.PI * 2,
    spin: Math.random() * Math.PI,
    crystal: depth > 0.9, // a few big six-armed flakes
  };
};

function drawSnow(ctx, flakes) {
  flakes.forEach((f) => {
    if (f.crystal) {
      ctx.strokeStyle = "rgba(225, 242, 255, 0.85)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = f.spin + (i * Math.PI) / 3;
        const dx = Math.cos(a) * f.r * 1.8;
        const dy = Math.sin(a) * f.r * 1.8;
        ctx.moveTo(f.x - dx, f.y - dy);
        ctx.lineTo(f.x + dx, f.y + dy);
      }
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      ctx.fill();
    }
  });
}

const CSS = `
.nf{position:fixed;inset:0;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:crosshair;color:#fff;
  background:linear-gradient(180deg,#0b1535 0%,#1c3a6b 48%,#5b8fc2 82%,#a9cdea 100%)}
.nf-aurora{position:absolute;left:-20%;right:-20%;top:-10%;height:55%;filter:blur(50px);opacity:.55;pointer-events:none;
  background:radial-gradient(40% 35% at 30% 45%,#2dd4bf,transparent 70%),radial-gradient(35% 30% at 70% 35%,#818cf8,transparent 70%);animation:nf-glow 9s ease-in-out infinite alternate}
@keyframes nf-glow{to{transform:translateX(7%) scaleY(1.2)}}
.nf-moon{position:absolute;top:84px;right:8%;width:54px;height:54px;border-radius:50%;background:#fdf6d8;box-shadow:0 0 40px 12px rgba(253,246,216,.35)}
.nf-hills{position:absolute;left:0;bottom:${FLOOR_OFFSET - 2}px;width:100%;height:34vh;pointer-events:none}
.nf-ground{position:absolute;left:0;right:0;bottom:0;height:${FLOOR_OFFSET}px;background:linear-gradient(#fff,#cfe4f7);box-shadow:0 -4px 18px rgba(255,255,255,.5)}
.nf-hud{position:absolute;z-index:30;top:16px;left:50%;transform:translateX(-50%);display:flex;gap:6px;padding:6px;white-space:nowrap;
  border-radius:999px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(10px);font-size:13px;font-weight:700}
.nf-hud span,.nf-hud button{padding:6px 12px;border-radius:999px;font:inherit;color:inherit;border:0;background:rgba(255,255,255,.1)}
.nf-hud button{cursor:pointer}
.nf-hud button:hover{background:rgba(255,255,255,.28)}
.nf-hero{position:relative;z-index:10;display:flex;flex-direction:column;align-items:center;text-align:center;padding:12vh 20px 0;pointer-events:none}
.nf-hero h1{margin:0;font-size:clamp(96px,24vw,190px);line-height:1;font-weight:900;letter-spacing:-.05em;
  background:linear-gradient(#fff 35%,#9fd4ff);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 8px 24px rgba(125,200,255,.45))}
.nf-hero h2{margin:8px 0 0;font-size:clamp(19px,4.5vw,28px);font-weight:800;text-wrap:balance}
.nf-hero p{margin:12px 0 0;max-width:420px;font-size:14px;line-height:1.6;color:#d3e6fa;text-wrap:balance}
.nf-hero b{color:#fde047}
.nf-home{pointer-events:auto;cursor:pointer;margin-top:22px;display:inline-block;padding:13px 28px;border-radius:999px;background:#fff;color:#12305c;
  font-size:14px;font-weight:800;text-decoration:none;box-shadow:0 10px 30px rgba(8,20,50,.35);transition:transform .2s,box-shadow .2s}
.nf-home:hover{transform:translateY(-2px);box-shadow:0 14px 36px rgba(8,20,50,.45)}
.nf-back{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.nf-canvas{position:absolute;inset:0;width:100%;height:100%;z-index:20;pointer-events:none}
@media (prefers-reduced-motion:reduce){.nf-aurora{animation:none}}
`;

/* ---------- Santa ---------- */

// Top edge of the hill behind (same curve as the SVG path), in screen pixels
const HILL = [
  [[0, 230], [200, 180], [420, 225]],
  [[420, 225], [640, 270], [820, 220]],
  [[820, 220], [1000, 170], [1200, 215]],
];

function getHillY(x, width, height) {
  const scale = Math.max(width / 1200, (height * 0.34) / 300);
  const vx = Math.min(1200, Math.max(0, (x - (width - 1200 * scale) / 2) / scale));
  const [a, b, c] = HILL.find((seg) => vx <= seg[2][0]) || HILL[2];
  const t = (vx - a[0]) / (c[0] - a[0]); // control points are near the middle, so x is almost linear
  const vy = (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t ** 2 * c[1];
  return height - (FLOOR_OFFSET - 2) - (300 - vy) * scale;
}

// The fall angle follows the screen width: 65/35 when there is room,
// steeper on narrow screens, always one straight line with no bouncing
function getFallPlan(santa, width, height) {
  const margin = Math.max(40, width * 0.14);
  const dir = santa.x < width / 2 ? 1 : -1; // fall toward the side with more room
  const room = Math.max(0, dir > 0 ? width - margin - santa.x : santa.x - margin);
  const scale = Math.max(width / 1200, (height * 0.34) / 300);
  const deepest = height - (FLOOR_OFFSET - 2) - 70 * scale - santa.y; // lowest point of the hill
  const ratio = Math.min(FALL_RATIO, room / Math.max(1, deepest));

  let drop = 0;
  while (drop < height && santa.y + drop < getHillY(santa.x + dir * drop * ratio, width, height) - 12) drop += 2;
  return { dir, ratio, drop, startX: santa.x, startY: santa.y };
}

const newSanta = () => ({ mode: "away", timer: 90, x: -200, y: 130, dir: 1, angle: 0, scale: 1 });

// Sleigh + Santa + reindeer. Origin = centre of the sleigh, drawn facing right
function drawSanta(ctx, santa, time) {
  if (santa.mode === "away") return;
  const flying = santa.mode === "flying";

  ctx.save();
  ctx.translate(santa.x, santa.y);
  ctx.scale(santa.dir * santa.scale, santa.scale);
  ctx.rotate(santa.angle);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  // reindeer with reins (it flies away when Santa is hit)
  if (flying) {
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(8, -8);
    ctx.quadraticCurveTo(32, 4, 56, -6);
    ctx.stroke();
    const leg = Math.sin(time * 0.012) * 6;
    ctx.strokeStyle = "#6b3a18";
    ctx.lineWidth = 3;
    ctx.beginPath();
    [[50, leg], [57, -leg], [70, leg], [76, -leg]].forEach(([x, swing]) => {
      ctx.moveTo(x, 4);
      ctx.lineTo(x + swing, 17);
    });
    ctx.moveTo(78, -16); // antlers
    ctx.lineTo(74, -29);
    ctx.lineTo(68, -31);
    ctx.moveTo(74, -26);
    ctx.lineTo(79, -33);
    ctx.stroke();
    oval(ctx, "#9a5b2c", 63, 0, 17, 9, 0, 1.3);
    oval(ctx, "#9a5b2c", 77, -9, 5, 10, 0.6, 1.3);
    oval(ctx, "#a8682f", 83, -15, 9, 6, 0.3, 1.3);
    oval(ctx, "#ef4444", 91, -13, 3, 3);
    oval(ctx, "#111827", 83, -17, 1.5, 1.5);
  }

  // gift sack
  oval(ctx, "#3f7d4e", -21, -13, 13, 14, -0.3, 1.5);

  // Santa
  const wave = flying ? 0 : Math.sin(time * 0.02) * 0.8; // arms flail while falling
  ctx.save();
  ctx.translate(2, -17);
  ctx.rotate(-0.7 + wave);
  oval(ctx, "#dc2626", 11, 0, 11, 4, 0, 1.3);
  oval(ctx, "#1f2937", 22, 0, 4, 4, 0, 1);
  ctx.restore();
  oval(ctx, "#dc2626", -2, -14, 11, 13, 0, 1.5);
  oval(ctx, "#f5c39a", 0, -31, 8, 8, 0, 1.3);
  oval(ctx, "#fff", 3, -24, 8, 7, 0.2, 1);
  shape(ctx, "#dc2626", () => {
    ctx.moveTo(-8, -35);
    ctx.quadraticCurveTo(-2, -52, -17, -45);
    ctx.quadraticCurveTo(-6, -41, 8, -36);
  });
  oval(ctx, "#fff", 0, -36, 9.5, 3, 0.05, 1);
  oval(ctx, "#fff", -17, -45, 3.5, 3.5, 0, 1);
  oval(ctx, "#111827", 3, -32, 1.2, 1.5);
  oval(ctx, "#ef8a80", 7.5, -29, 2.5, 2.2);

  // sleigh
  shape(ctx, "#b91c1c", () => {
    ctx.moveTo(-34, -10);
    ctx.quadraticCurveTo(-30, 13, -8, 13);
    ctx.lineTo(17, 13);
    ctx.quadraticCurveTo(31, 9, 29, -13);
    ctx.quadraticCurveTo(20, 2, 4, -3);
    ctx.quadraticCurveTo(-18, 0, -34, -10);
  }, 1.8);
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-26, 13);
  ctx.lineTo(-24, 20);
  ctx.moveTo(14, 13);
  ctx.lineTo(16, 20);
  ctx.moveTo(-34, 20);
  ctx.lineTo(24, 20);
  ctx.quadraticCurveTo(38, 19, 34, 8);
  ctx.stroke();

  ctx.restore();
}

/* ---------- ambulance ---------- */

const ease = (p) => 1 - (1 - Math.min(1, Math.max(0, p))) ** 2;

// Where the ambulance is at time t. It parks with its back door toward Santa
function getAmbulance(santa, t, width) {
  const dir = santa.x < width / 2 ? 1 : -1;
  const park = santa.x + dir * 105 * FAR;
  const edge = dir > 0 ? -90 : width + 90;
  let x = park;
  if (t < AMB.stop) x = edge + (park - edge) * ease((t - AMB.enter) / (AMB.stop - AMB.enter));
  if (t > AMB.loaded) {
    const exit = dir > 0 ? width + 90 : -90;
    x = park + (exit - park) * ((t - AMB.loaded) / (AMB.gone - AMB.loaded)) ** 2;
  }
  return { x, dir, park };
}

function drawMedic(ctx, x, y, step) {
  ctx.strokeStyle = "#1e3a8a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 10);
  ctx.lineTo(x - step, y);
  ctx.moveTo(x, y - 10);
  ctx.lineTo(x + step, y);
  ctx.stroke();
  oval(ctx, "#f8fafc", x, y - 17, 5, 9, 0, 1.2);
  oval(ctx, "#f5c39a", x, y - 30, 5, 5, 0, 1.2);
  oval(ctx, "#ef4444", x, y - 34, 5.5, 2.5);
}

// Ambulance, two medics and the stretcher
function drawRescue(ctx, santa, width, height, time) {
  const t = santa.timer;
  if (santa.mode !== "landed" || t < AMB.enter) return;
  const { x, dir, park } = getAmbulance(santa, t, width);
  const y = getHillY(x, width, height) + 10;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.translate(x, y);
  ctx.scale(FAR, FAR);

  // flashing light
  const red = Math.floor(time / 180) % 2 === 0;
  ctx.save();
  ctx.shadowColor = red ? "#ef4444" : "#3b82f6";
  ctx.shadowBlur = 22;
  oval(ctx, ctx.shadowColor, dir * 12, -51, 7, 5);
  ctx.restore();

  ctx.save();
  ctx.scale(dir, 1); // front of the van points in the driving direction
  shape(ctx, "#fff", () => {
    ctx.moveTo(-46, -8);
    ctx.lineTo(-46, -48);
    ctx.lineTo(20, -48);
    ctx.lineTo(32, -34);
    ctx.lineTo(46, -28);
    ctx.lineTo(46, -8);
    ctx.closePath();
  }, 1.8);
  shape(ctx, "#bae6fd", () => {
    ctx.moveTo(19, -43);
    ctx.lineTo(28, -31);
    ctx.lineTo(13, -31);
    ctx.lineTo(13, -43);
    ctx.closePath();
  }, 1.2);
  ctx.fillStyle = "#ef4444";
  ctx.fillRect(-45, -22, 90, 6);
  [-27, 27].forEach((wx) => {
    oval(ctx, "#1f2937", wx, -7, 9, 9, 0, 1.2);
    oval(ctx, "#cbd5e1", wx, -7, 3.5, 3.5);
  });
  ctx.restore();

  ctx.fillStyle = "#dc2626";
  ctx.font = "bold 17px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("103", -dir * 13, -28);
  ctx.restore();

  // medics: walk out, put Santa on the stretcher, carry him back
  if (t < AMB.stop || t > AMB.loaded) return;
  const door = park - dir * 50 * FAR;
  let out = ease((t - AMB.stop) / (AMB.reach - AMB.stop));
  if (t > AMB.lift) out = 1 - (t - AMB.lift) / (AMB.loaded - AMB.lift);
  const cx = door + (santa.x - door) * out;
  const cy = getHillY(cx, width, height) + 10;
  const step = t > AMB.reach && t < AMB.lift ? 2 : Math.sin(t * 0.3) * 4;

  ctx.save();
  ctx.lineCap = "round";
  ctx.translate(cx, cy);
  ctx.scale(FAR, FAR);
  ctx.translate(-cx, -cy);
  drawMedic(ctx, cx - 27, cy, step);
  drawMedic(ctx, cx + 27, cy, -step);
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 25, cy - 15);
  ctx.lineTo(cx + 25, cy - 15);
  ctx.stroke();
  if (t >= AMB.lift) {
    // Santa lying on the stretcher
    oval(ctx, "#dc2626", cx - 2, cy - 21, 14, 6, 0, 1.2);
    oval(ctx, "#f5c39a", cx + 15, cy - 23, 5.5, 5.5, 0, 1);
    oval(ctx, "#fff", cx + 14, cy - 19, 5, 4, 0, 1);
    oval(ctx, "#dc2626", cx + 20, cy - 27, 4, 3.5, 0.5, 1);
    oval(ctx, "#111827", cx - 17, cy - 21, 4, 4);
  }
  ctx.restore();
}

/* ---------- component ---------- */

export default function NotFound() {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);

  const canvasRef = useRef(null);
  const backRef = useRef(null); // layer behind the pine trees
  const audioCtxRef = useRef(null);
  const soundRef = useRef(true);
  const scoreRef = useRef(0);
  const clipsRef = useRef({}); // loaded mp3 files and what is playing

  const stateRef = useRef({
    squirrel: { x: 150, y: 0, vx: 0, vy: 0, grounded: true, facing: 1, celebrating: false, celebrateTimer: 0, walkCycle: 0, jumps: 0 },
    acorn: { x: 360, y: 160, vx: 1.6, bobAngle: 0, cooldown: 0 },
    mouse: { x: 300, y: 200, isHolding: false, charge: 0 },
    particles: [],
    santa: newSanta(),
    rockets: [], // delayed firework bursts
    snowflakes: [],
    lastStepTime: 0,
    lastChargeTime: 0,
  });

  useEffect(() => {
    soundRef.current = soundEnabled;
    if (!soundEnabled) Object.values(clipsRef.current).forEach((clip) => clip.source?.stop());
  }, [soundEnabled]);

  const getAudioCtx = useCallback(() => {
    if (!soundRef.current) return null;
    if (!audioCtxRef.current) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      audioCtxRef.current = new AudioContextClass();
    }
    if (audioCtxRef.current.state === "suspended") audioCtxRef.current.resume();
    return audioCtxRef.current;
  }, []);

  const playSound = useCallback(
    (type, level = 0) => {
      // no sound until the visitor has clicked (browser autoplay rule)
      if (!audioCtxRef.current) return;
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;

      const tone = (wave, from, to, volume, duration, delay = 0) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + delay;
        osc.type = wave;
        osc.frequency.setValueAtTime(from, start);
        osc.frequency.exponentialRampToValueAtTime(to, start + duration);
        gain.gain.setValueAtTime(volume * VOLUME.effects, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration);
      };

      if (type === "step") tone("triangle", 140 + Math.random() * 40, 50, 0.025, 0.04);
      if (type === "happy") {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone("sine", f, f, 0.07, 0.18, i * 0.06));
      }
      if (type === "pop") tone("triangle", 500 + Math.random() * 500, 60, 0.07, 0.25);
      if (type === "thud") tone("sine", 120, 35, 0.2, 0.3);
      if (type === "sad") tone("sine", 360, 180, 0.06, 0.35);
      if (type === "charge") tone("sine", 180 + level * 4.5, 180 + level * 4.5, 0.02, 0.06);
      if (type === "boom") {
        tone("sawtooth", 160 + level * 1.5, 32, 0.16, 0.45);
        const size = Math.floor(ctx.sampleRate * 0.22);
        const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1;
        const noise = ctx.createBufferSource();
        const gain = ctx.createGain();
        noise.buffer = buffer;
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        noise.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
      }
    },
    [getAudioCtx]
  );

  // download the mp3 files early; each is decoded on first use
  useEffect(() => {
    const clips = clipsRef.current;
    Object.entries(CLIPS).forEach(([name, url]) => {
      clips[name] ||= {};
      fetch(url)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((data) => {
          clips[name].data = data;
        })
        .catch(() => {});
    });
    return () => Object.values(clips).forEach((clip) => clip.source?.stop());
  }, []);

  const musicRef = useRef({ el: null, gain: null });

  const duckMusic = useCallback((quiet) => {
    const { gain } = musicRef.current;
    const ctx = audioCtxRef.current;
    if (gain && ctx) gain.gain.setTargetAtTime(quiet ? VOLUME.musicDucked : VOLUME.music, ctx.currentTime, 0.3);
  }, []);

  // Browsers only allow sound after the visitor has tapped or pressed a key
  const startMusic = useCallback(() => {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const music = musicRef.current;
    if (!music.el) {
      music.el = new Audio(MUSIC_URL);
      music.el.loop = true;
      // routed through a gain node, because iPhones ignore audio.volume
      music.gain = ctx.createGain();
      music.gain.gain.value = VOLUME.music;
      ctx.createMediaElementSource(music.el).connect(music.gain);
      music.gain.connect(ctx.destination);
    }
    if (music.el.paused) music.el.play().catch(() => {});
  }, [getAudioCtx]);

  useEffect(() => {
    const onVisibility = () => {
      const { el } = musicRef.current;
      if (document.hidden) {
        el?.pause();
        audioCtxRef.current?.suspend();
      } else if (el && soundRef.current) {
        startMusic();
      }
    };
    window.addEventListener("pointerup", startMusic);
    window.addEventListener("keydown", startMusic);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pointerup", startMusic);
      window.removeEventListener("keydown", startMusic);
      document.removeEventListener("visibilitychange", onVisibility);
      musicRef.current.el?.pause(); // stop the music when leaving the 404 page
    };
  }, [startMusic]);

  // the speaker button mutes and unmutes the music too
  useEffect(() => {
    if (!soundEnabled) musicRef.current.el?.pause();
    else if (musicRef.current.el) startMusic();
  }, [soundEnabled, startMusic]);

  const stopClip = useCallback((name) => {
    const clip = clipsRef.current[name];
    if (!clip) return;
    clip.wanted = false;
    clip.source?.stop();
    clip.source = null;
    duckMusic(false);
  }, [duckMusic]);

  const playClip = useCallback(
    async (name) => {
      const ctx = audioCtxRef.current && getAudioCtx();
      const clip = clipsRef.current[name];
      if (!ctx || !clip?.data) return;
      clip.wanted = true;
      try {
        if (!clip.buffer) {
          clip.buffer = await ctx.decodeAudioData(clip.data.slice(0));
          // even out the volume: some recordings are very quiet
          let peak = 0;
          clip.buffer.getChannelData(0).forEach((v) => (peak = Math.max(peak, Math.abs(v))));
          clip.volume = (peak ? Math.min(12, 1 / peak) : 1) * VOLUME[name];
        }
        if (!soundRef.current || !clip.wanted) return;
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, ctx.currentTime); // short fade-in, no click
        gain.gain.linearRampToValueAtTime(clip.volume, ctx.currentTime + (name === "ambulance" ? 1.5 : 0.05));
        if (name === "ambulance") {
          // fades away as the van drives off
          const end = ctx.currentTime + clip.buffer.duration;
          gain.gain.setValueAtTime(clip.volume, end - 2.5);
          gain.gain.linearRampToValueAtTime(0.001, end);
        }
        source.buffer = clip.buffer;
        source.connect(gain);
        gain.connect(ctx.destination);
        source.start();
        clip.source = source;
        duckMusic(true); // music steps back while this plays
        source.onended = () => {
          if (clip.source !== source) return;
          clip.source = null;
          duckMusic(false);
        };
      } catch {
        // a broken audio file must not stop the game
      }
    },
    [getAudioCtx, duckMusic]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;
    const back = backRef.current;
    const bctx = back.getContext("2d");

    const st = stateRef.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let floorY = 0;

    const resize = () => {
      const widthChanged = width !== canvas.clientWidth;
      const dpr = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      floorY = height - FLOOR_OFFSET;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // sharp on retina screens
      back.width = canvas.width;
      back.height = canvas.height;
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (st.squirrel.grounded) st.squirrel.y = floorY;
      st.acorn.x = Math.min(st.acorn.x, width - 46);
      const count = reduceMotion ? 30 : Math.min(180, Math.max(60, Math.floor(width / 9)));
      if (widthChanged) st.snowflakes = Array.from({ length: count }, () => createFlake(width, height));
      if (widthChanged && st.santa.mode !== "flying") {
        stopClip("ambulance");
        st.santa = newSanta();
      }
    };
    resize();

    const burst = (x, y, power) => {
      const colors = ["#38bdf8", "#818cf8", "#bae6fd", "#facc15", "#ffffff"];
      for (let i = 0; i < Math.floor(15 + power * 0.3); i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * (4 + power * 0.08);
        st.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          life: 1,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: 2 + Math.random() * 3,
        });
      }
    };

    const firework = (x, y) => {
      const palette = ["#f87171", "#fde047", "#4ade80", "#38bdf8", "#e879f9"];
      const color = palette[Math.floor(Math.random() * palette.length)];
      for (let i = 0; i < 46; i++) {
        const angle = (i / 46) * Math.PI * 2;
        const speed = i % 2 ? 4.5 : 2.5 + Math.random();
        st.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, g: 0.07, fade: 0.016, life: 1, color: i % 7 ? color : "#fff", size: 2.4 });
      }
      playSound("pop");
    };

    const hitSanta = () => {
      const santa = st.santa;
      Object.assign(santa, getFallPlan(santa, width, height), { mode: "falling", timer: 0 });

      firework(santa.x, santa.y);
      for (let i = 1; i <= 7; i++) {
        st.rockets.push({ wait: i * 18, x: width * (0.12 + Math.random() * 0.76), y: height * (0.1 + Math.random() * 0.35) });
      }
      playClip("scream");
    };

    const updateSanta = () => {
      const santa = st.santa;
      if (santa.mode === "away") {
        if (--santa.timer <= 0) {
          const dir = Math.random() < 0.5 ? 1 : -1;
          Object.assign(santa, { mode: "flying", dir, x: dir > 0 ? -100 : width + 100, baseY: Math.max(100, height * (0.14 + Math.random() * 0.12)), angle: 0, scale: 1 });
          santa.y = santa.baseY;
        }
      } else if (santa.mode === "flying") {
        santa.x += santa.dir * 1.8;
        santa.y = santa.baseY + Math.sin(santa.x * 0.02) * 10;
        if (santa.x < -110 || santa.x > width + 110) Object.assign(santa, { mode: "away", timer: 150 });
      } else if (santa.mode === "falling") {
        santa.timer += 1;
        const p = santa.timer / FALL_STEPS;
        const drop = santa.drop * p ** 1.5; // speeds up as he falls
        santa.x = santa.startX + santa.dir * drop * santa.ratio;
        santa.y = santa.startY + drop;
        santa.angle += 0.13;
        santa.scale = 1 - 0.3 * p; // gets smaller: he is going into the distance
        st.particles.push({ x: santa.x, y: santa.y, vx: Math.random() - 0.5, vy: -Math.random(), life: 0.7, color: "#fde68a", size: 2.5 });
        if (santa.timer >= FALL_STEPS) {
          Object.assign(santa, { mode: "landed", timer: 0, angle: 2.4 }); // head first in the snow
          for (let i = 0; i < 40; i++) {
            st.particles.push({ x: santa.x, y: santa.y + 10, vx: (Math.random() - 0.5) * 7, vy: -Math.random() * 5, g: 0.2, life: 1, color: "#fff", size: 2 + Math.random() * 4 });
          }
          playSound("thud");
        }
      } else {
        santa.timer += 1;
        if (santa.timer === AMB.enter) playClip("ambulance");
        if (santa.timer >= AMB.gone) {
          stopClip("ambulance");
          st.santa = { ...newSanta(), timer: 180 };
        }
      }
    };

    const jump = () => {
      const { squirrel: sq, mouse } = st;
      if (canJump(sq)) {
        // leaving the ground uses jump 1, a jump in mid-air uses the last one
        sq.jumps = sq.grounded ? 1 : MAX_JUMPS;
        const charge = Math.max(20, mouse.charge);
        Object.assign(sq, getJump(sq, getTarget(mouse, width, floorY)), { grounded: false });
        sq.facing = mouse.x >= sq.x ? 1 : -1;
        playSound("boom", charge);
        burst(sq.x, sq.y, charge);
      }
      mouse.isHolding = false;
      mouse.charge = 0;
    };

    const onDown = (e) => {
      if (e.button !== 0 || e.target.closest("button, a")) return;
      Object.assign(st.mouse, { x: e.clientX, y: e.clientY, isHolding: true, charge: 0 });
      getAudioCtx();
    };
    const onMove = (e) => {
      st.mouse.x = e.clientX;
      st.mouse.y = e.clientY;
    };
    const onUp = (e) => {
      if (!st.mouse.isHolding) return;
      onMove(e);
      jump();
    };
    const onCancel = () => {
      st.mouse.isHolding = false;
      st.mouse.charge = 0;
    };

    // long-press on phones must not open the context menu
    const onMenu = (e) => e.preventDefault();

    window.addEventListener("contextmenu", onMenu);
    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);

    const update = (time) => {
      const { squirrel: sq, acorn, mouse } = st;

      // Snow
      const wind = Math.sin(time * 0.0002) * 0.35;
      st.snowflakes.forEach((f) => {
        const slow = reduceMotion ? 0.3 : 1;
        f.y += f.speed * slow;
        f.x += (Math.sin(time * 0.001 + f.phase) * 0.35 + wind) * slow;
        f.spin += 0.01 * slow;
        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x > width + 6) f.x = -6;
        if (f.x < -6) f.x = width + 6;
      });

      if (mouse.isHolding && canJump(sq)) {
        mouse.charge = Math.min(100, mouse.charge + 1.8);
        if (mouse.charge < 100 && time - st.lastChargeTime > 90) {
          playSound("charge", mouse.charge);
          st.lastChargeTime = time;
        }
      }

      // Acorn
      acorn.bobAngle += 0.06;
      if (acorn.cooldown > 0) {
        acorn.cooldown -= 1;
      } else {
        acorn.x += acorn.vx;
        acorn.y += Math.sin(acorn.bobAngle) * 0.9;
        if (acorn.x < 45) acorn.vx = Math.abs(acorn.vx);
        if (acorn.x > width - 45) acorn.vx = -Math.abs(acorn.vx);
        acorn.y = Math.min(floorY - 65, Math.max(floorY - 260, 90, acorn.y));
      }

      // Squirrel
      if (sq.celebrating) {
        sq.celebrateTimer -= 1;
        sq.vx *= 0.9;
        if (sq.celebrateTimer <= 0) {
          sq.celebrating = false;
          const offset = 65 + Math.random() * 160;
          acorn.x = sq.x > width / 2 ? offset : width - offset;
          acorn.y = floorY - (90 + Math.random() * 140);
          acorn.cooldown = 25;
        }
      } else if (sq.grounded && mouse.isHolding) {
        sq.vx = 0;
        sq.facing = mouse.x >= sq.x ? 1 : -1;
      } else if (sq.grounded) {
        const dx = acorn.x - sq.x;
        if (Math.abs(dx) > 16) {
          sq.facing = dx > 0 ? 1 : -1;
          sq.vx = sq.facing * 3.2;
          sq.walkCycle += 0.28;
          if (time - st.lastStepTime > 180) {
            playSound("step");
            st.lastStepTime = time;
          }
        } else {
          sq.vx *= 0.7;
          if (Math.random() < 0.04) {
            sq.vy = -12.5;
            sq.grounded = false;
          }
        }
      }

      // slow motion while aiming in mid-air, so there is time for the second jump
      const aimingInAir = mouse.isHolding && !sq.grounded && canJump(sq);
      const pace = aimingInAir ? 0.12 : 1;
      if (aimingInAir) sq.facing = mouse.x >= sq.x ? 1 : -1;

      sq.x += sq.vx * pace;
      sq.y += sq.vy * pace;

      if (!sq.grounded) {
        sq.vy += GRAVITY * pace;
        if (Math.hypot(sq.vx, sq.vy) > 8) {
          st.particles.push({ x: sq.x, y: sq.y - 18, vx: Math.random() - 0.5, vy: Math.random() - 0.5, life: 0.6, color: "#38bdf8", size: 2.5 });
        }
      }

      if (sq.y >= floorY) {
        if (!sq.grounded && sq.vy > 9 && !sq.celebrating) playSound("sad");
        sq.y = floorY;
        sq.vy = 0;
        sq.grounded = true;
        sq.jumps = 0;
      }
      if (sq.x < EDGE || sq.x > width - EDGE) {
        sq.x = Math.min(width - EDGE, Math.max(EDGE, sq.x));
        sq.vx *= -0.5;
      }

      // Catch
      const dist = Math.hypot(sq.x - acorn.x, sq.y - BODY - acorn.y);
      if (dist < 34 && !sq.celebrating && acorn.cooldown === 0) {
        Object.assign(sq, { celebrating: true, celebrateTimer: 50, vx: 0, vy: -6.5, grounded: false });
        const next = (scoreRef.current += 1);
        setScore(next);
        setBestScore((best) => Math.max(best, next));
        acorn.vx = (acorn.vx >= 0 ? 1 : -1) * Math.min(4.2, 1.6 + next * 0.15);
        playSound("happy");
        burst(acorn.x, acorn.y, 45);
      }

      // Santa: the squirrel knocks him out of the sky
      updateSanta();
      const santa = st.santa;
      if (santa.mode === "flying" && !sq.grounded && Math.abs(sq.x - santa.x) < 52 && Math.abs(sq.y - BODY - (santa.y - 10)) < 40) {
        hitSanta();
        sq.vx *= -0.3;
        sq.vy = -3;
      }
      st.rockets.forEach((r) => {
        if (--r.wait === 0) firework(r.x, r.y);
      });
      st.rockets = st.rockets.filter((r) => r.wait > 0);

      // Particles
      st.particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.g || 0;
        p.life -= p.fade || 0.035;
      });
      st.particles = st.particles.filter((p) => p.life > 0);
    };

    const draw = () => {
      const { squirrel: sq, acorn, mouse } = st;
      ctx.clearRect(0, 0, width, height);

      if (mouse.isHolding && canJump(sq)) {
        drawAim(ctx, sq, getTarget(mouse, width, floorY), floorY, mouse.charge, last);
      }

      // Santa is only ever drawn on this one canvas, so a phone can't keep
      // a stale copy of him on another layer when he starts to fall
      bctx.clearRect(0, 0, width, height);
      // once on the stretcher, he is no longer drawn in the snow
      if (!(st.santa.mode === "landed" && st.santa.timer >= AMB.lift)) drawSanta(bctx, st.santa, last);
      drawRescue(bctx, st.santa, width, height, last);
      if (!sq.celebrating) drawAcorn(ctx, acorn, floorY);
      drawSquirrel(ctx, sq, floorY, mouse.isHolding, mouse.charge);

      st.particles.forEach((p) => {
        ctx.globalAlpha = p.life;
        oval(ctx, p.color, p.x, p.y, p.size, p.size);
      });
      ctx.globalAlpha = 1;

      drawSnow(ctx, st.snowflakes); // snow falls in front of everything
    };

    let frame;
    let last;
    let pending = 0;
    const loop = (time) => {
      pending += Math.min(100, time - (last ?? time - STEP));
      last = time;
      while (pending >= STEP) {
        update(time);
        pending -= STEP;
      }
      draw();
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("contextmenu", onMenu);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
    };
  }, [getAudioCtx, playSound, playClip, stopClip]);

  const handleReset = () => {
    scoreRef.current = 0;
    setScore(0);
    stateRef.current.acorn.vx = 1.6;
  };

  return (
    <div className="nf">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="nf-aurora" />
      <div className="nf-moon" />

      {/* Mountains and pines */}
      <svg aria-hidden="true" className="nf-hills" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice">
        <path d="M0 220 L170 90 L300 190 L470 60 L660 210 L850 80 L1010 190 L1120 120 L1200 170 V300 H0Z" fill="#5f86b5" />
        <path d="M430 91 L470 60 L512 93 L490 88 L472 102 L454 87Z M816 105 L850 80 L888 106 L866 101 L850 114 L836 100Z" fill="#e8f4ff" />
        <path d="M0 230 Q200 180 420 225 T820 220 T1200 215 V300 H0Z" fill="#a8c9e8" />
      </svg>
      <canvas ref={backRef} className="nf-back" />

      {/* Pine trees and the near snow: in front of the ambulance */}
      <svg aria-hidden="true" className="nf-hills" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice">
        {[28, 75, 390, 815, 1125, 1172].map((x, i) => (
          <g key={x} transform={`translate(${x} ${264 + (i % 2) * 4}) scale(${i % 2 ? 0.85 : 0.65})`}>
            <path d="M0-70 L18-40 H8 L26-14 H14 L32 12 H-32 L-14-14 H-26 L-8-40 H-18Z" fill="#274d72" />
            <path d="M0-70 L12-50 L4-53 L0-47 L-5-53 L-12-50Z" fill="#e8f4ff" />
          </g>
        ))}
        <path d="M0 272 Q260 250 560 276 T1200 266 V300 H0Z" fill="#fff" />
      </svg>
      <div className="nf-ground" />

      <div className="nf-hud">
        <span>🌰 {score}</span>
        <span>🏆 {bestScore}</span>
        <button type="button" onClick={handleReset}>Reset</button>
        <button type="button" aria-label="Ovoz" aria-pressed={soundEnabled} onClick={() => {
            soundRef.current = !soundEnabled;
            setSoundEnabled(!soundEnabled);
          }}>
          {soundEnabled ? "🔊" : "🔇"}
        </button>
      </div>

      <div className="nf-hero">
        <h1>404</h1>
        <h2>Sahifa topilmadi, lekin yong‘oq shu yerda!</h2>
        <p>
          <b>Bosib turing</b>, nishonni yong‘oqqa olib boring va <b>qo‘yib yuboring</b> — sincap aynan o‘sha joyga sakraydi. Havoda yana bir marta sakrash mumkin. Santani urib ko‘ring! 🎅
        </p>
        <Link href="/" className="nf-home">← Bosh sahifaga qaytish</Link>
      </div>

      <canvas ref={canvasRef} className="nf-canvas" />
    </div>
  );
}
