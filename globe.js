(() => {
  "use strict";

  const canvas = document.getElementById("globe");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const features = window.FACUSECX_LAND?.features || [];

  const polygons = [];

  features.forEach(feature => {
    const geometry = feature.geometry;
    if (!geometry) return;

    if (geometry.type === "Polygon") {
      polygons.push(geometry.coordinates);
    } else if (geometry.type === "MultiPolygon") {
      polygons.push(...geometry.coordinates);
    }
  });

  const landShapes = polygons.map(rings => {
    const outer = rings[0];
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    outer.forEach(point => {
      minX = Math.min(minX, point[0]);
      maxX = Math.max(maxX, point[0]);
      minY = Math.min(minY, point[1]);
      maxY = Math.max(maxY, point[1]);
    });

    return { rings, minX, maxX, minY, maxY };
  });

  function insideRing(x, y, ring) {
    let inside = false;

    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0];
      const yi = ring[i][1];
      const xj = ring[j][0];
      const yj = ring[j][1];

      if (
        (yi > y) !== (yj > y) &&
        x < (xj - xi) * (y - yi) / (yj - yi) + xi
      ) {
        inside = !inside;
      }
    }

    return inside;
  }

  function isLand(latitude, longitude) {
    return landShapes.some(shape => {
      if (
        longitude < shape.minX || longitude > shape.maxX ||
        latitude < shape.minY || latitude > shape.maxY
      ) return false;

      if (!insideRing(longitude, latitude, shape.rings[0])) return false;

      return !shape.rings.slice(1).some(
        hole => insideRing(longitude, latitude, hole)
      );
    });
  }

  function coordinates(latitude, longitude) {
    const lat = latitude * Math.PI / 180;
    const lon = longitude * Math.PI / 180;

    return {
      x: Math.cos(lat) * Math.sin(lon),
      y: -Math.sin(lat),
      z: Math.cos(lat) * Math.cos(lon)
    };
  }

  const dots = [];

  let latitudeRow = 0;

  for (let latitude = -88; latitude <= 88; latitude += 2.4) {
    const step = 2.4 / Math.max(
      0.12,
      Math.cos(latitude * Math.PI / 180)
    );

    let longitudeColumn = 0;

    for (let longitude = -180; longitude < 180; longitude += step) {
      const land = isLand(latitude, longitude);

      if (
        land ||
        (latitudeRow % 3 === 0 && longitudeColumn % 3 === 0)
      ) {
        dots.push({
          ...coordinates(latitude, longitude),
          land
        });
      }

      longitudeColumn++;
    }

    latitudeRow++;
  }

  const nodes = [
    coordinates(-34.6, -58.38),
    coordinates(40.71, -74.01),
    coordinates(51.5, -0.12),
    coordinates(50.11, 8.68),
    coordinates(35.7, 139.7),
    coordinates(1.35, 103.82),
    coordinates(-33.87, 151.2)
  ];

  const routes = [
    [0, 1],
    [0, 2],
    [1, 2],
    [1, 4],
    [2, 3],
    [2, 5],
    [3, 4],
    [5, 6]
  ];

  let size = 400;
  let angle = 1.0472;
  let clock = 0;
  let lastFrame = 0;
  let frameId = 0;
  let visible = true;

  function project(point, lift = 1) {
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    const x = point.x * cosine + point.z * sine;
    const z = -point.x * sine + point.z * cosine;
    const tilt = -0.13;
    const y = point.y * Math.cos(tilt) - z * Math.sin(tilt);
    const depth = point.y * Math.sin(tilt) + z * Math.cos(tilt);
    const radius = size * 0.34;

    return {
      x: size * 0.5 + x * radius * lift,
      y: size * 0.48 + y * radius * lift,
      z: depth
    };
  }

  function arcPoint(a, b, t) {
    const dot = Math.max(-1, Math.min(1, a.x*b.x + a.y*b.y + a.z*b.z));
    const omega = Math.acos(dot);
    const divisor = Math.sin(omega);

    let first = 1 - t;
    let second = t;

    if (Math.abs(divisor) > 0.001) {
      first = Math.sin((1 - t) * omega) / divisor;
      second = Math.sin(t * omega) / divisor;
    }

    const point = {
      x: a.x * first + b.x * second,
      y: a.y * first + b.y * second,
      z: a.z * first + b.z * second
    };

    return project(point, 1 + Math.sin(t * Math.PI) * 0.16);
  }

  function drawGlobe() {
    const dark = document.documentElement.dataset.theme !== "light";
    const rgb = dark ? "181,137,255" : "112,62,193";
    const cx = size * 0.5;
    const cy = size * 0.48;
    const radius = size * 0.34;
    const scale = size / 450;

    ctx.clearRect(0, 0, size, size);

    // Halo localizado en el borde.
    const halo = ctx.createRadialGradient(
      cx, cy, radius * 0.94,
      cx, cy, radius * 1.2
    );

    halo.addColorStop(0, `rgba(${rgb},0)`);
    halo.addColorStop(0.35, `rgba(${rgb},${dark ? 0.085 : 0.05})`);
    halo.addColorStop(1, `rgba(${rgb},0)`);

    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, size, size);

    // Contorno fino con iluminación suave.
    const rim = ctx.createLinearGradient(
      cx - radius, cy - radius,
      cx + radius, cy + radius
    );

    rim.addColorStop(0, `rgba(${rgb},0.5)`);
    rim.addColorStop(0.5, `rgba(${rgb},0.2)`);
    rim.addColorStop(1, `rgba(${rgb},0.1)`);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = rim;
    ctx.lineWidth = 1;
    ctx.shadowColor = `rgba(${rgb},0.3)`;
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.restore();

    // Continentes definidos por puntos.
    dots.forEach(dot => {
      const point = project(dot);
      if (point.z < 0) return;

      const depth = Math.max(0, point.z);
      const opacity = dot.land
        ? 0.34 + depth * 0.60
        : 0.035 + depth * 0.05;

      const dotRadius = dot.land
        ? (0.9 + depth * 0.45) * scale
        : 0.55 * scale;

      ctx.beginPath();
      ctx.arc(point.x, point.y, dotRadius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb},${opacity})`;
      ctx.fill();
    });

    // Ocho conexiones, con pulsos en tres rutas.
    routes.forEach((route, index) => {
      const a = nodes[route[0]];
      const b = nodes[route[1]];

      ctx.beginPath();
      let penDown = false;

      for (let step = 0; step <= 65; step++) {
        const point = arcPoint(a, b, step / 65);

        if (point.z < 0) {
          penDown = false;
          continue;
        }

        if (penDown) ctx.lineTo(point.x, point.y);
        else ctx.moveTo(point.x, point.y);

        penDown = true;
      }

      ctx.strokeStyle = `rgba(${rgb},0.22)`;
      ctx.lineWidth = 1;
      ctx.stroke();

      const progress = (clock * 0.12 + index * 0.31) % 1;
      const pulse = arcPoint(a, b, progress);

      if (pulse.z > 0 && index % 3 === 0) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(pulse.x, pulse.y, 2.1 * scale, 0, Math.PI * 2);
        ctx.fillStyle = dark ? "#eee4ff" : "#713bd1";
        ctx.shadowColor = `rgba(${rgb},0.9)`;
        ctx.shadowBlur = 9;
        ctx.fill();
        ctx.restore();
      }
    });

    nodes.forEach(node => {
      const point = project(node);
      if (point.z < 0) return;

      ctx.beginPath();
      ctx.arc(point.x, point.y, 5.5 * scale, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb},0.14)`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(point.x, point.y, 2 * scale, 0, Math.PI * 2);
      ctx.fillStyle = dark ? "#dfcbff" : "#713bd1";
      ctx.fill();
    });
  }

  function resizeGlobe() {
    size = Math.max(1, canvas.getBoundingClientRect().width);
    const ratio = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(size * ratio);
    canvas.height = Math.round(size * ratio);

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawGlobe();
  }

  function animate(now) {
    frameId = requestAnimationFrame(animate);

    if (document.hidden || !visible) {
      lastFrame = now;
      return;
    }

    if (now - lastFrame < 32) return;

    const delta = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;

    angle += delta * 0.1;
    clock += delta;
    drawGlobe();
  }

  function updateAnimation() {
    cancelAnimationFrame(frameId);
    drawGlobe();

    if (!reduced.matches) {
      lastFrame = performance.now();
      frameId = requestAnimationFrame(animate);
    }
  }

  if ("ResizeObserver" in window) {
    new ResizeObserver(resizeGlobe).observe(canvas);
  } else {
    window.addEventListener("resize", resizeGlobe);
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
    }).observe(canvas);
  }

  window.addEventListener("facusecx-theme-change", drawGlobe);
  reduced.addEventListener("change", updateAnimation);

  resizeGlobe();
  updateAnimation();
})();