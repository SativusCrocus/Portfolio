// Project a tube around a trefoil. Sorting the rings by depth keeps the
// crossings legible without requiring a WebGL context.
export function drawKnot(canvas, button) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { sin, cos, PI, hypot } = Math;
  const rings = Array.from({ length: 460 }, (_, i) => {
    const t = (i * PI * 2) / 460;
    return {
      x: sin(t) + 2 * sin(2 * t),
      y: cos(t) - 2 * cos(2 * t),
      z: -sin(3 * t),
      dx: cos(t) + 4 * cos(2 * t),
      dy: -sin(t) + 4 * sin(2 * t),
      dz: -3 * cos(3 * t),
    };
  });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !reduced.matches,
    visible = false,
    frame,
    phase = 0,
    last = 0;
  function render() {
    const a = 0.36 + 0.43 * sin(phase),
      b = -0.28 + 0.32 * cos(phase);
    const size = canvas.width;
    ctx.setTransform(size / 7.9, 0, 0, size / 7.9, size / 2, size * 0.46);
    ctx.clearRect(-5, -5, 10, 10);
    for (const r of rings) {
      const h = r.z * cos(a) + r.y * sin(a);
      const dh = r.dz * cos(a) + r.dy * sin(a);
      r.u = r.x * cos(b) + h * sin(b);
      r.v = r.y * cos(a) - r.z * sin(a);
      r.depth = h * cos(b) - r.x * sin(b);
      const du = r.dx * cos(b) + dh * sin(b),
        dv = r.dy * cos(a) - r.dz * sin(a);
      r.angle = Math.atan2(dv, du);
      r.squeeze =
        Math.abs(dh * cos(b) - r.dx * sin(b)) / hypot(r.dx, r.dy, r.dz) || 0.01;
    }
    rings.sort((p, q) => p.depth - q.depth);
    ctx.lineWidth = 0.013;
    for (const r of rings) {
      const radius = 0.69 + 0.09 * r.depth;
      ctx.beginPath();
      ctx.ellipse(
        r.u,
        r.v,
        radius * Math.min(1, r.squeeze),
        radius,
        r.angle,
        0,
        2 * PI,
      );
      ctx.fillStyle = '#100c2b44';
      ctx.fill();
      const glow = ctx.createLinearGradient(
        r.u - 0.56,
        r.v - 0.46,
        r.u + 0.56,
        r.v + 0.46,
      );
      glow.addColorStop(0, '#8583ff');
      glow.addColorStop(0.22, '#e1d6ff');
      glow.addColorStop(0.5, '#9562ff');
      glow.addColorStop(0.82, '#5133c7');
      glow.addColorStop(1, '#edacff');
      ctx.strokeStyle = glow;
      ctx.stroke();
    }
  }
  function tick(now) {
    if (now - last >= 40) {
      phase += Math.min(75, now - last) * 0.00039;
      last = now;
      render();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    button.textContent = playing ? 'Ⅱ' : '▶';
    button.setAttribute(
      'aria-label',
      playing ? 'Pause animation' : 'Play animation',
    );
    if (visible && playing && !document.hidden)
      frame = requestAnimationFrame(tick);
  }
  button.onclick = () => {
    playing = !playing;
    sync();
  };
  reduced.onchange = () => {
    playing = !reduced.matches;
    sync();
  };
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  new ResizeObserver(() => {
    canvas.width = canvas.height = Math.round(
      canvas.clientWidth * Math.min(devicePixelRatio, 2),
    );
    render();
  }).observe(canvas);
}
