"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";

export default function PlaytimeAcornWidget() {
  const [isActive, setIsActive] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [score, setScore] = useState(0);

  const canvasRef = useRef(null);
  const audioCtxRef = useRef(null);

  const stateRef = useRef({
    squirrel: {
      x: 120,
      y: 0,
      vx: 0,
      vy: 0,
      grounded: true,
      facing: 1,
      celebrating: false,
      celebrateTimer: 0,
      walkCycle: 0,
    },
    acorn: {
      x: 320,
      y: 120,
      vx: 1.4,
      bobAngle: 0,
      cooldown: 0,
    },
    mouse: {
      x: 300,
      y: 200,
      isHolding: false,
      charge: 0,
    },
    particles: [],
    lastStepTime: 0,
  });

  const getAudioCtx = useCallback(() => {
    if (!soundEnabled || typeof window === "undefined") return null;
    if (!audioCtxRef.current) {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;
      audioCtxRef.current = new AudioContextClass();
    }
    if (audioCtxRef.current?.state === "suspended") {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, [soundEnabled]);

  const playSound = useCallback(
    (type, chargeLevel = 0) => {
      const ctx = getAudioCtx();
      if (!ctx) return;

      const now = ctx.currentTime;

      if (type === "step") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(140 + Math.random() * 40, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.04);
        gain.gain.setValueAtTime(0.025, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.04);
      } else if (type === "happy") {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + i * 0.06);
          gain.gain.setValueAtTime(0.07, now + i * 0.06);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.18);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.06);
          osc.stop(now + i * 0.06 + 0.18);
        });
      } else if (type === "sad") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(360, now);
        osc.frequency.linearRampToValueAtTime(180, now + 0.35);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.35);
      } else if (type === "charge") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(180 + chargeLevel * 4.5, now);
        gain.gain.setValueAtTime(0.02, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.06);
      } else if (type === "boom") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(160 + chargeLevel * 1.5, now);
        osc.frequency.exponentialRampToValueAtTime(32, now + 0.45);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.45);

        const bufferSize = ctx.sampleRate * 0.22;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.1, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        noise.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        noise.start(now);
      }
    },
    [getAudioCtx]
  );

  const spawnNitroParticles = (x, y, power) => {
    const colors = ["#38bdf8", "#818cf8", "#f472b6", "#facc15", "#ffffff"];
    const count = Math.floor(14 + power * 0.3);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * (4 + power * 0.08);
      stateRef.current.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        life: 1.0,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 2 + Math.random() * 3,
      });
    }
  };

  const triggerNitroJump = useCallback(() => {
    const st = stateRef.current;
    const charge = Math.max(20, st.mouse.charge);
    const dx = st.mouse.x - st.squirrel.x;
    const dy = st.mouse.y - st.squirrel.y;
    const dist = Math.hypot(dx, dy) || 1;

    const speedMultiplier = 10 + (charge / 100) * 17;
    st.squirrel.vx = (dx / dist) * speedMultiplier;
    st.squirrel.vy = Math.min(-10, (dy / dist) * speedMultiplier - 4);
    st.squirrel.grounded = false;
    st.squirrel.facing = dx >= 0 ? 1 : -1;

    playSound("boom", charge);
    spawnNitroParticles(st.squirrel.x, st.squirrel.y, charge);

    st.mouse.isHolding = false;
    st.mouse.charge = 0;
  }, [playSound]);

  useEffect(() => {
    if (!isActive) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (stateRef.current.squirrel.grounded) {
        stateRef.current.squirrel.y = canvas.height - 18;
      }
    };
    resize();
    window.addEventListener("resize", resize);

    const handlePointerDown = (e) => {
      const target = e.target;
      if (
        target &&
        target.closest("button, a, input, textarea, select, [role='button']")
      ) {
        return;
      }
      stateRef.current.mouse.x = e.clientX;
      stateRef.current.mouse.y = e.clientY;
      stateRef.current.mouse.isHolding = true;
      stateRef.current.mouse.charge = 5;
      getAudioCtx();
    };

    const handlePointerMove = (e) => {
      stateRef.current.mouse.x = e.clientX;
      stateRef.current.mouse.y = e.clientY;
    };

    const handlePointerUp = () => {
      if (stateRef.current.mouse.isHolding) {
        triggerNitroJump();
      }
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    let animationFrameId;

    const render = (time) => {
      const st = stateRef.current;
      const floorY = canvas.height - 16;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Charge buildup while holding
      if (st.mouse.isHolding) {
        st.mouse.charge = Math.min(100, st.mouse.charge + 1.7);
        if (Math.floor(st.mouse.charge) % 6 === 0) {
          playSound("charge", st.mouse.charge);
        }
      }

      // 2. Acorn floating movement
      st.acorn.bobAngle += 0.06;
      if (st.acorn.cooldown > 0) {
        st.acorn.cooldown -= 1;
      } else {
        st.acorn.x += st.acorn.vx;
        st.acorn.y += Math.sin(st.acorn.bobAngle) * 0.85;

        if (st.acorn.x < 40 || st.acorn.x > canvas.width - 40) {
          st.acorn.vx *= -1;
        }
        const minAcornY = Math.max(80, floorY - 260);
        const maxAcornY = floorY - 55;
        if (st.acorn.y < minAcornY) st.acorn.y = minAcornY;
        if (st.acorn.y > maxAcornY) st.acorn.y = maxAcornY;
      }

      // 3. Squirrel physics & grounded movement
      const sq = st.squirrel;
      const gravity = 0.55;

      if (sq.celebrating) {
        sq.celebrateTimer -= 1;
        if (sq.celebrateTimer <= 0) {
          sq.celebrating = false;
          st.acorn.x =
            sq.x > canvas.width / 2
              ? 60 + Math.random() * 160
              : canvas.width - 60 - Math.random() * 160;
          st.acorn.y = floorY - (80 + Math.random() * 140);
          st.acorn.cooldown = 25;
        }
      } else if (sq.grounded && !st.mouse.isHolding) {
        const distToAcornX = st.acorn.x - sq.x;
        if (Math.abs(distToAcornX) > 15) {
          sq.facing = distToAcornX > 0 ? 1 : -1;
          sq.vx = sq.facing * 3.1;
          sq.walkCycle += 0.25;

          if (time - st.lastStepTime > 190) {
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
      } else if (st.mouse.isHolding && sq.grounded) {
        sq.vx *= 0.5;
        sq.facing = st.mouse.x >= sq.x ? 1 : -1;
      }

      sq.x += sq.vx;
      sq.y += sq.vy;

      if (!sq.grounded) {
        sq.vy += gravity;
        if (Math.hypot(sq.vx, sq.vy) > 8) {
          st.particles.push({
            x: sq.x,
            y: sq.y,
            vx: (Math.random() - 0.5) * 1.5,
            vy: (Math.random() - 0.5) * 1.5,
            life: 0.6,
            color: "#38bdf8",
            size: 2.2,
          });
        }
      }

      // Floor collision
      if (sq.y >= floorY) {
        if (!sq.grounded && sq.vy > 9 && !sq.celebrating) {
          playSound("sad");
        }
        sq.y = floorY;
        sq.vy = 0;
        sq.grounded = true;
      }

      // Wall collision
      if (sq.x < 20) {
        sq.x = 20;
        sq.vx *= -0.5;
      }
      if (sq.x > canvas.width - 20) {
        sq.x = canvas.width - 20;
        sq.vx *= -0.5;
      }

      // 4. Catch detection (non-looping)
      const distToAcorn = Math.hypot(sq.x - st.acorn.x, sq.y - st.acorn.y);
      if (distToAcorn < 25 && !sq.celebrating && st.acorn.cooldown === 0) {
        sq.celebrating = true;
        sq.celebrateTimer = 50;
        sq.vx = 0;
        sq.vy = -6;
        sq.grounded = false;
        setScore((s) => s + 1);
        playSound("happy");
        spawnNitroParticles(st.acorn.x, st.acorn.y, 40);
      }

      // 5. Charge Aura & Aim Line
      if (st.mouse.isHolding) {
        const chargeRatio = st.mouse.charge / 100;
        const grad = ctx.createRadialGradient(
          sq.x,
          sq.y,
          4,
          sq.x,
          sq.y,
          18 + chargeRatio * 26
        );
        grad.addColorStop(0, "rgba(56, 189, 248, 0.85)");
        grad.addColorStop(0.6, "rgba(168, 85, 247, 0.45)");
        grad.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(sq.x, sq.y, 18 + chargeRatio * 26, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.3 + chargeRatio * 0.6})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(sq.x, sq.y);
        ctx.lineTo(st.mouse.x, st.mouse.y);
        ctx.stroke();
        ctx.restore();
      }

      // 6. Draw Acorn
      if (!sq.celebrating) {
        ctx.save();
        ctx.translate(st.acorn.x, st.acorn.y);
        ctx.rotate(Math.sin(st.acorn.bobAngle) * 0.2);
        ctx.fillStyle = "#b45309";
        ctx.beginPath();
        ctx.ellipse(0, 2, 6, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#78350f";
        ctx.beginPath();
        ctx.ellipse(0, -4, 7.5, 4, 0, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#451a03";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(2, -11);
        ctx.stroke();
        ctx.restore();
      }

      // 7. Draw Squirrel
      ctx.save();
      ctx.translate(sq.x, sq.y);
      ctx.scale(sq.facing, 1);

      if (st.mouse.isHolding) {
        const squash = 1 - (st.mouse.charge / 100) * 0.25;
        ctx.scale(1 + (1 - squash) * 0.4, squash);
      }

      // Tail
      ctx.fillStyle = "#9ca3af";
      ctx.beginPath();
      ctx.ellipse(
        -9,
        -4,
        8,
        4.5,
        -0.5 + Math.sin(sq.walkCycle) * 0.15,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Body
      ctx.fillStyle = "#6b7280";
      ctx.beginPath();
      ctx.ellipse(0, -2, 7.5, 9.5, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Snout
      ctx.fillStyle = "#d1d5db";
      ctx.beginPath();
      ctx.ellipse(8.5, -5, 5.5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Nose
      ctx.fillStyle = "#111827";
      ctx.beginPath();
      ctx.arc(14, -5, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Eye
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(4.5, -7.5, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.arc(5.5, -7.5, 1.3, 0, Math.PI * 2);
      ctx.fill();

      // Sabre Tooth
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(9.5, -2);
      ctx.lineTo(10.5, 1.8);
      ctx.lineTo(12, -2);
      ctx.fill();

      ctx.restore();

      // 8. Particles
      for (let i = st.particles.length - 1; i >= 0; i--) {
        const p = st.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.035;
        if (p.life <= 0) {
          st.particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [isActive, getAudioCtx, playSound, triggerNitroJump]);

  return (
    <>
      {isActive && (
        <canvas
          ref={canvasRef}
          className="fixed inset-0 z-50 pointer-events-none"
        />
      )}

      {/* Floating Playtime Pill */}
      <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border border-slate-700/60 bg-slate-900/90 px-3.5 py-1.5 text-xs text-white shadow-lg backdrop-blur-md">
        <button
          onClick={() => setIsActive((prev) => !prev)}
          className="flex cursor-pointer items-center gap-1.5 transition hover:text-sky-400"
          title="Toggle Playtime Mode"
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isActive ? "animate-pulse bg-emerald-400" : "bg-slate-500"
            }`}
          />
          <span>Playtime {isActive ? "ON" : "OFF"}</span>
        </button>

        {isActive && (
          <>
            <span className="text-slate-600">|</span>
            <span className="font-medium text-amber-400">🌰 {score}</span>
            <button
              onClick={() => setSoundEnabled((prev) => !prev)}
              className="cursor-pointer rounded-full bg-slate-800 px-2 py-0.5 text-[11px] transition hover:bg-slate-700"
              title="Toggle ASMR & Sound Effects"
            >
              {soundEnabled ? "🔊" : "🔇"}
            </button>
          </>
        )}
      </div>
    </>
  );
}
