/* Vantuz 5.3 — Интерактивный 3D-логотип (бесшовная 3D-геометрия, сглаженные фаски, HDRI-стекло, 7 тем) */
(function () {
  'use strict';

  const LOGO_PALETTES = {
    sunset: {
      leftLo:  [0.48, 0.08, 0.16], leftHi:  [0.98, 0.36, 0.22],
      rightLo: [0.88, 0.20, 0.18], rightMid:[1.00, 0.50, 0.22], rightHi: [1.00, 0.84, 0.44],
      orbLo:   [1.00, 0.38, 0.16], orbHi:   [1.00, 0.92, 0.58],
      rim:     [1.00, 0.74, 0.54], envBot:  [0.18, 0.06, 0.14], envTop:  [1.00, 0.78, 0.56]
    },
    jade: {
      leftLo:  [0.04, 0.24, 0.18], leftHi:  [0.14, 0.66, 0.46],
      rightLo: [0.06, 0.42, 0.30], rightMid:[0.20, 0.80, 0.54], rightHi: [0.60, 0.98, 0.80],
      orbLo:   [0.14, 0.72, 0.48], orbHi:   [0.82, 1.00, 0.92],
      rim:     [0.36, 0.89, 0.64], envBot:  [0.04, 0.14, 0.10], envTop:  [0.64, 0.98, 0.84]
    },
    matcha: {
      leftLo:  [0.10, 0.28, 0.16], leftHi:  [0.28, 0.56, 0.35],
      rightLo: [0.16, 0.38, 0.23], rightMid:[0.32, 0.62, 0.40], rightHi: [0.62, 0.84, 0.62],
      orbLo:   [0.30, 0.60, 0.38], orbHi:   [0.92, 0.97, 0.86],
      rim:     [0.44, 0.74, 0.50], envBot:  [0.12, 0.20, 0.14], envTop:  [0.92, 0.96, 0.88]
    },
    sakura: {
      leftLo:  [0.34, 0.08, 0.22], leftHi:  [0.82, 0.34, 0.56],
      rightLo: [0.58, 0.16, 0.38], rightMid:[0.90, 0.52, 0.68], rightHi: [1.00, 0.80, 0.89],
      orbLo:   [0.88, 0.46, 0.66], orbHi:   [1.00, 0.93, 0.96],
      rim:     [0.95, 0.65, 0.76], envBot:  [0.18, 0.06, 0.14], envTop:  [1.00, 0.86, 0.92]
    },
    ice: {
      leftLo:  [0.06, 0.18, 0.34], leftHi:  [0.24, 0.58, 0.84],
      rightLo: [0.12, 0.34, 0.58], rightMid:[0.42, 0.76, 0.95], rightHi: [0.78, 0.94, 1.00],
      orbLo:   [0.36, 0.74, 0.94], orbHi:   [0.92, 0.98, 1.00],
      rim:     [0.60, 0.85, 0.96], envBot:  [0.05, 0.10, 0.18], envTop:  [0.82, 0.95, 1.00]
    },
    amber: {
      leftLo:  [0.34, 0.16, 0.04], leftHi:  [0.84, 0.48, 0.12],
      rightLo: [0.58, 0.28, 0.06], rightMid:[0.94, 0.64, 0.20], rightHi: [1.00, 0.88, 0.52],
      orbLo:   [0.92, 0.56, 0.16], orbHi:   [1.00, 0.94, 0.70],
      rim:     [0.94, 0.71, 0.36], envBot:  [0.16, 0.10, 0.04], envTop:  [1.00, 0.88, 0.64]
    },
    graphite: {
      leftLo:  [0.12, 0.12, 0.14], leftHi:  [0.44, 0.46, 0.50],
      rightLo: [0.22, 0.23, 0.26], rightMid:[0.58, 0.60, 0.65], rightHi: [0.92, 0.94, 0.97],
      orbLo:   [0.48, 0.50, 0.55], orbHi:   [0.97, 0.98, 1.00],
      rim:     [0.93, 0.93, 0.95], envBot:  [0.06, 0.06, 0.08], envTop:  [0.92, 0.94, 0.98]
    }
  };

  function sampleQuad(p0, p1, p2, steps) {
    const out = [];
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, u = 1 - t;
      out.push([
        u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
        u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]
      ]);
    }
    return out;
  }

  function buildContour(segs) {
    const pts = [];
    let cur = segs[0].slice();
    pts.push(cur);
    for (let i = 1; i < segs.length; i++) {
      const s = segs[i];
      if (s.length === 2) {
        pts.push(s);
        cur = s;
      } else {
        const q = sampleQuad(cur, [s[0], s[1]], [s[2], s[3]], 20);
        for (const p of q) pts.push(p);
        cur = [s[2], s[3]];
      }
    }
    if (pts.length > 2) {
      const a = pts[0], b = pts[pts.length - 1];
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.25) pts.pop();
    }
    return pts.map(([x, y]) => [(x - 60) / 56, -(y - 60) / 56]);
  }

  function polyArea(pts) {
    let a = 0;
    for (let i = 0, n = pts.length; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      a += p[0] * q[1] - q[0] * p[1];
    }
    return a * 0.5;
  }

  function pointInTri(px, py, ax, ay, bx, by, cx, cy) {
    const v0x = cx - ax, v0y = cy - ay;
    const v1x = bx - ax, v1y = by - ay;
    const v2x = px - ax, v2y = py - ay;
    const dot00 = v0x * v0x + v0y * v0y;
    const dot01 = v0x * v1x + v0y * v1y;
    const dot02 = v0x * v2x + v0y * v2y;
    const dot11 = v1x * v1x + v1y * v1y;
    const dot12 = v1x * v2x + v1y * v2y;
    const inv = 1 / (dot00 * dot11 - dot01 * dot01 + 1e-12);
    const u = (dot11 * dot02 - dot01 * dot12) * inv;
    const v = (dot00 * dot12 - dot01 * dot02) * inv;
    return u >= -1e-5 && v >= -1e-5 && u + v <= 1 + 1e-5;
  }

  function triangulate(pts) {
    const idx = [];
    for (let i = 0; i < pts.length; i++) idx.push(i);
    const tris = [];
    let guard = 0;
    while (idx.length > 3 && guard++ < 15000) {
      let cut = false;
      for (let i = 0; i < idx.length; i++) {
        const i0 = idx[(i + idx.length - 1) % idx.length];
        const i1 = idx[i];
        const i2 = idx[(i + 1) % idx.length];
        const a = pts[i0], b = pts[i1], c = pts[i2];
        const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        if (cross <= 1e-8) continue;
        let inside = false;
        for (let j = 0; j < idx.length; j++) {
          const k = idx[j];
          if (k === i0 || k === i1 || k === i2) continue;
          if (pointInTri(pts[k][0], pts[k][1], a[0], a[1], b[0], b[1], c[0], c[1])) {
            inside = true;
            break;
          }
        }
        if (!inside) {
          tris.push(i0, i1, i2);
          idx.splice(i, 1);
          cut = true;
          break;
        }
      }
      if (!cut) break;
    }
    if (idx.length === 3) tris.push(idx[0], idx[1], idx[2]);
    return tris;
  }

  // Smooth vertex outward normals for a CCW 2D contour
  function compute2DNormals(pts) {
    const n = pts.length;
    const norms = [];
    for (let i = 0; i < n; i++) {
      const prev = pts[(i + n - 1) % n];
      const cur = pts[i];
      const next = pts[(i + 1) % n];
      let dx1 = cur[0] - prev[0], dy1 = cur[1] - prev[1];
      let l1 = Math.hypot(dx1, dy1) || 1; dx1 /= l1; dy1 /= l1;
      let dx2 = next[0] - cur[0], dy2 = next[1] - cur[1];
      let l2 = Math.hypot(dx2, dy2) || 1; dx2 /= l2; dy2 /= l2;
      // Outward normal for CCW polygon is (dy, -dx)
      const n1x = dy1, n1y = -dx1;
      const n2x = dy2, n2y = -dx2;
      let bx = n1x + n2x, by = n1y + n2y;
      let bl = Math.hypot(bx, by);
      if (bl < 1e-4) { bx = n1x; by = n1y; bl = 1; }
      bx /= bl; by /= bl;
      const miter = Math.min(1.65, 1.0 / Math.max(0.55, bx * n1x + by * n1y));
      norms.push([bx, by, miter]);
    }
    return norms;
  }

  function pushTri(verts, p0, p1, p2, n0, n1, n2, partId) {
    verts.push(
      p0[0], p0[1], p0[2], n0[0], n0[1], n0[2], partId,
      p1[0], p1[1], p1[2], n1[0], n1[1], n1[2], partId,
      p2[0], p2[1], p2[2], n2[0], n2[1], n2[2], partId
    );
  }

  function pushQuadSmooth(verts, a, b, c, d, na, nb, nc, nd, partId) {
    pushTri(verts, a, b, c, na, nb, nc, partId);
    pushTri(verts, a, c, d, na, nc, nd, partId);
  }

  /* Smooth rounded-fillet 3D extrusion (5-step quarter-circle bevel + smooth vertex normals!) */
  function extrudeFillet(verts, rawPts, zCenter, depth, radius, partId) {
    const outer = polyArea(rawPts) < 0 ? rawPts.slice().reverse() : rawPts.slice();
    const norms2D = compute2DNormals(outer);
    const n = outer.length;
    const bevelSteps = 5;
    const halfD = depth * 0.5;
    const flatHalf = Math.max(0.01, halfD - radius);

    // Build profile rings from front cap -> front fillet -> back fillet -> back cap
    // Each ring: { inset, z, nxy, nz }
    const rings = [];
    for (let s = 0; s <= bevelSteps; s++) {
      const ang = (s / bevelSteps) * (Math.PI * 0.5); // 0 = front face, PI/2 = side
      rings.push({
        inset: radius * (1.0 - Math.sin(ang)),
        z: zCenter + flatHalf + radius * Math.cos(ang),
        nxy: Math.sin(ang),
        nz: Math.cos(ang)
      });
    }
    for (let s = 0; s <= bevelSteps; s++) {
      const ang = (s / bevelSteps) * (Math.PI * 0.5); // 0 = side, PI/2 = back face
      rings.push({
        inset: radius * (1.0 - Math.cos(ang)),
        z: zCenter - flatHalf - radius * Math.sin(ang),
        nxy: Math.cos(ang),
        nz: -Math.sin(ang)
      });
    }

    const ringPts = rings.map(r => {
      const pts = [];
      const nms = [];
      for (let i = 0; i < n; i++) {
        const [ox, oy] = outer[i];
        const [nx, ny, miter] = norms2D[i];
        const off = r.inset * miter;
        pts.push([ox - nx * off, oy - ny * off, r.z]);
        const gx = nx * r.nxy, gy = ny * r.nxy, gz = r.nz;
        const gl = Math.hypot(gx, gy, gz) || 1;
        nms.push([gx / gl, gy / gl, gz / gl]);
      }
      return { pts, nms };
    });

    // Front & back flat caps (triangulated from innermost ring)
    const cap2D = ringPts[0].pts.map(p => [p[0], p[1]]);
    const tris = triangulate(cap2D);
    const zFront = rings[0].z;
    const zBack = rings[rings.length - 1].z;
    for (let i = 0; i < tris.length; i += 3) {
      const a = cap2D[tris[i]], b = cap2D[tris[i + 1]], c = cap2D[tris[i + 2]];
      pushTri(verts, [a[0], a[1], zFront], [b[0], b[1], zFront], [c[0], c[1], zFront],
        [0, 0, 1], [0, 0, 1], [0, 0, 1], partId);
      pushTri(verts, [a[0], a[1], zBack], [c[0], c[1], zBack], [b[0], b[1], zBack],
        [0, 0, -1], [0, 0, -1], [0, 0, -1], partId);
    }

    // Connect adjacent fillet/side rings smoothly
    for (let r = 0; r < ringPts.length - 1; r++) {
      const rA = ringPts[r], rB = ringPts[r + 1];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        pushQuadSmooth(
          verts,
          rB.pts[i], rB.pts[j], rA.pts[j], rA.pts[i],
          rB.nms[i], rB.nms[j], rA.nms[j], rA.nms[i],
          partId
        );
      }
    }
  }

  function addSphere(verts, cx, cy, cz, r, latSteps, lonSteps, partId) {
    for (let lat = 0; lat < latSteps; lat++) {
      const th0 = (lat / latSteps) * Math.PI;
      const th1 = ((lat + 1) / latSteps) * Math.PI;
      for (let lon = 0; lon < lonSteps; lon++) {
        const ph0 = (lon / lonSteps) * Math.PI * 2;
        const ph1 = ((lon + 1) / lonSteps) * Math.PI * 2;
        const pt = (th, ph) => {
          const nx = Math.sin(th) * Math.cos(ph);
          const ny = Math.cos(th);
          const nz = Math.sin(th) * Math.sin(ph);
          return [[cx + r * nx, cy + r * ny, cz + r * nz], [nx, ny, nz]];
        };
        const [p00, n00] = pt(th0, ph0);
        const [p10, n10] = pt(th1, ph0);
        const [p11, n11] = pt(th1, ph1);
        const [p01, n01] = pt(th0, ph1);
        pushTri(verts, p00, p10, p11, n00, n10, n11, partId);
        pushTri(verts, p00, p11, p01, n00, n11, n01, partId);
      }
    }
  }

  function buildVantuzMesh() {
    const verts = [];
    // Seamless interlocking V geometry:
    // Right wing forms the complete smooth rounded bottom tip of the V (thicker, proud front+back).
    // Left wing terminates cleanly INSIDE the body of the right wing (x=54..66, y=82..97)
    // and is slightly slimmer in Z so it NEVER pokes through the bottom or back of the right wing!
    const leftWing = buildContour([
      [9, 19],
      [30, 19],
      [35, 19, 38, 24],
      [63, 74],
      [65, 84, 59, 94],
      [55, 96, 50, 91],
      [6, 26],
      [3, 19, 9, 19]
    ]);
    const rightWing = buildContour([
      [53, 102],
      [48, 95, 53, 83],
      [83, 24],
      [86, 19, 91, 19],
      [112, 19],
      [118, 19, 115, 26],
      [69, 102],
      [61, 113, 53, 102]
    ]);

    extrudeFillet(verts, leftWing, -0.02, 0.25, 0.055, 0.0);
    extrudeFillet(verts, rightWing, 0.02, 0.34, 0.068, 1.0);
    // Smooth high-poly floating orb inside the V notch
    addSphere(verts, 0.0, (60 - 31) / 56, 0.04, 15.2 / 56, 28, 40, 2.0);
    return new Float32Array(verts);
  }

  function matMul(a, b) {
    const o = new Float32Array(16);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        o[c * 4 + r] =
          a[0 * 4 + r] * b[c * 4 + 0] +
          a[1 * 4 + r] * b[c * 4 + 1] +
          a[2 * 4 + r] * b[c * 4 + 2] +
          a[3 * 4 + r] * b[c * 4 + 3];
      }
    }
    return o;
  }

  function matPerspective(fovRad, aspect, near, far) {
    const f = 1 / Math.tan(fovRad * 0.5);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }

  function matTranslate(x, y, z) {
    return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  }

  function matRotX(a) {
    const c = Math.cos(a), s = Math.sin(a);
    return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
  }

  function matRotY(a) {
    const c = Math.cos(a), s = Math.sin(a);
    return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
  }

  const VS = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    attribute float aPart;
    uniform mat4 uProj;
    uniform mat4 uModel;
    varying vec3 vNorm;
    varying vec3 vWorldPos;
    varying vec3 vLocalPos;
    varying float vPart;
    void main() {
      vec4 wp = uModel * vec4(aPos, 1.0);
      vWorldPos = wp.xyz;
      vLocalPos = aPos;
      vNorm = normalize(mat3(uModel) * aNorm);
      vPart = aPart;
      gl_Position = uProj * wp;
    }
  `;

  /* Blender-grade PBR Liquid Glass & Studio HDRI shader */
  const FS = `
    precision highp float;
    varying vec3 vNorm;
    varying vec3 vWorldPos;
    varying vec3 vLocalPos;
    varying float vPart;

    uniform vec3 uLeftLo, uLeftHi;
    uniform vec3 uRightLo, uRightMid, uRightHi;
    uniform vec3 uOrbLo, uOrbHi;
    uniform vec3 uRim, uEnvBot, uEnvTop;
    uniform float uTime;

    // Procedural HDRI studio reflection (overhead softbox + side strip light + horizon gradient)
    vec3 sampleStudioEnv(vec3 R) {
      float y = clamp(R.y * 0.5 + 0.5, 0.0, 1.0);
      vec3 env = mix(uEnvBot, uEnvTop, smoothstep(0.12, 0.88, y));
      // Overhead softbox reflection band
      float topBox = smoothstep(0.58, 0.90, R.y) * smoothstep(-0.6, 0.35, -R.x);
      env += vec3(1.0, 0.98, 0.95) * topBox * 1.15;
      // Sharp diagonal studio light strip (creates sweeping glossy glint as you rotate!)
      float strip = exp(-pow((R.x * 0.72 + R.y * 0.68 - 0.52) * 5.2, 2.0));
      env += mix(vec3(1.0), uRim, 0.25) * strip * 0.85;
      // Secondary opposing rim panel
      float rimStrip = exp(-pow((R.x * -0.82 + R.y * 0.36 - 0.44) * 4.5, 2.0));
      env += uRim * rimStrip * 0.65;
      // Dark crisp studio horizon band for glass depth contrast
      float horizon = exp(-pow((R.y + 0.08) * 6.0, 2.0));
      env *= (1.0 - 0.42 * horizon);
      return env;
    }

    void main() {
      vec3 N = normalize(vNorm);
      vec3 V = normalize(-vWorldPos);
      float NoV = max(dot(N, V), 0.0);

      // Rich theme-driven base crystal gradient
      float yGrad = clamp((vLocalPos.y + 0.95) * 0.55, 0.0, 1.0);
      vec3 base;
      if (vPart < 0.5) {
        base = mix(uLeftLo, uLeftHi, smoothstep(0.0, 1.0, yGrad));
      } else if (vPart < 1.5) {
        base = yGrad < 0.5
          ? mix(uRightLo, uRightMid, yGrad * 2.0)
          : mix(uRightMid, uRightHi, (yGrad - 0.5) * 2.0);
      } else {
        base = mix(uOrbLo, uOrbHi, smoothstep(0.05, 0.95, yGrad));
      }

      // Three-point studio lighting (key + fill + back rim)
      vec3 L1 = normalize(vec3(-0.58, 0.78, 0.88));
      vec3 L2 = normalize(vec3(0.84, -0.28, 0.52));
      vec3 L3 = normalize(vec3(-0.10, 0.55, -0.92));

      float d1 = max(dot(N, L1), 0.0);
      float d2 = max(dot(N, L2), 0.0);
      float d3 = max(dot(N, L3), 0.0);
      // Soft wrapped subsurface scatter through translucent glass
      float sss = clamp((dot(N, L1) + 0.55) / 1.55, 0.0, 1.0);

      // Internal glass refraction tint + subtle dispersion
      vec3 R = reflect(-V, N);
      vec3 envRefl = sampleStudioEnv(R);
      vec3 refrDir = refract(-V, N, 0.69);
      vec3 envRefr = sampleStudioEnv(length(refrDir) > 0.01 ? refrDir : -V);

      // Schlick Fresnel for realistic optical glass
      float fresnel = 0.06 + 0.94 * pow(1.0 - NoV, 3.6);
      float rimGlow = pow(1.0 - NoV, 2.2);

      // Dual-lobe specular: broad glossy sheen + razor-sharp clearcoat highlight
      vec3 H1 = normalize(L1 + V);
      vec3 H2 = normalize(L2 + V);
      vec3 H3 = normalize(L3 + V);
      float gloss1 = pow(max(dot(N, H1), 0.0), 28.0);
      float coat1  = pow(max(dot(N, H1), 0.0), 170.0);
      float coat2  = pow(max(dot(N, H2), 0.0), 96.0);
      float coat3  = pow(max(dot(N, H3), 0.0), 64.0);

      // Subtle contact shadow & warm bounce from the floating central orb
      float orbDist = length(vLocalPos - vec3(0.0, 0.52, 0.04));
      float orbBounce = exp(-orbDist * 2.9) * (vPart < 1.5 ? 0.34 : 0.0);

      // Combine deep colored glass interior + bright studio reflections + clearcoat glints
      vec3 interior = base * (0.24 + 0.62 * d1 + 0.24 * sss + 0.16 * d2 + 0.24 * d3);
      interior += base * envRefr * 0.36;
      interior += mix(uOrbHi, uRim, 0.35) * orbBounce;

      // Subtle chromatic glass edge shimmer
      vec3 prism = vec3(
        envRefl.r * 1.06,
        envRefl.g,
        envRefl.b * 1.08
      );

      vec3 col = mix(interior, prism, clamp(fresnel * 0.62, 0.08, 0.72));
      col += mix(base, vec3(1.0), 0.65) * gloss1 * 0.32;
      col += vec3(1.0, 0.99, 0.96) * (coat1 * 1.25 + coat3 * 0.42);
      col += uRim * (coat2 * 0.52 + rimGlow * 0.32);

      if (vPart > 1.5) {
        // Inner pearl-glass caustic glow in the floating sphere
        float core = pow(NoV, 1.8);
        col += mix(uOrbLo, uOrbHi, 0.75) * (0.18 + 0.16 * core + 0.05 * sin(uTime * 1.6));
      }

      // ACES filmic tone map for rich, glossy, non-muddy colors
      col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 0.995);
    }
  `;

  function lerpVec3(cur, dst, k) {
    cur[0] += (dst[0] - cur[0]) * k;
    cur[1] += (dst[1] - cur[1]) * k;
    cur[2] += (dst[2] - cur[2]) * k;
  }

  function clonePal(p) {
    const o = {};
    for (const k in p) o[k] = p[k].slice();
    return o;
  }

  /* Software 3D fallback on 2D Canvas (also theme-aware & glossy!) */
  function startCanvas2D3D(canvas, resetBtn, mesh, getThemeId, isReducedMotion) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const tris = [];
    for (let i = 0; i < mesh.length; i += 21) {
      tris.push({
        a: [mesh[i], mesh[i + 1], mesh[i + 2]],
        b: [mesh[i + 7], mesh[i + 8], mesh[i + 9]],
        c: [mesh[i + 14], mesh[i + 15], mesh[i + 16]],
        n: [
          (mesh[i + 3] + mesh[i + 10] + mesh[i + 17]) / 3,
          (mesh[i + 4] + mesh[i + 11] + mesh[i + 18]) / 3,
          (mesh[i + 5] + mesh[i + 12] + mesh[i + 19]) / 3
        ],
        part: mesh[i + 6],
        yc: (mesh[i + 1] + mesh[i + 8] + mesh[i + 15]) / 3
      });
    }

    let rotY = -0.34, rotX = 0.14, velY = 0, velX = 0;
    let dragging = false, lastX = 0, lastY = 0, moved = 0, lastInteract = 0;
    const curPal = clonePal(LOGO_PALETTES[getThemeId()] || LOGO_PALETTES.sunset);

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    }
    resize();
    window.addEventListener('resize', resize);

    canvas.addEventListener('pointerdown', e => {
      dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY;
      velY = 0; velX = 0; lastInteract = performance.now();
      try { canvas.setPointerCapture(e.pointerId); } catch {}
      canvas.classList.add('grabbing');
    });
    canvas.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY; moved += Math.hypot(dx, dy);
      rotY += dx * 0.011; rotX = Math.max(-1.25, Math.min(1.25, rotX + dy * 0.0095));
      velY = dx * 0.011; velX = dy * 0.0095; lastInteract = performance.now();
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false; canvas.classList.remove('grabbing');
      if (moved < 6) velY = 0.20;
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    if (resetBtn) resetBtn.addEventListener('click', () => { velY = 0; velX = 0; rotY = -0.34; rotX = 0.14; lastInteract = performance.now(); });

    let prevTs = performance.now();
    function frame(ts) {
      const dt = Math.min(0.05, Math.max(0.001, (ts - prevTs) / 1000));
      prevTs = ts;
      resize();
      const reduced = isReducedMotion();
      if (!dragging) {
        rotY += velY * (dt * 60);
        rotX = Math.max(-1.25, Math.min(1.25, rotX + velX * (dt * 60)));
        const damp = Math.pow(0.93, dt * 60);
        velY *= damp; velX *= damp;
        if (!reduced && Math.abs(velY) < 0.002 && ts - lastInteract > 2200) {
          rotY += dt * 0.42;
          rotX += (0.14 + Math.sin(ts * 0.0009) * 0.07 - rotX) * dt * 2.0;
        }
      }
      const dstPal = LOGO_PALETTES[getThemeId()] || LOGO_PALETTES.sunset;
      const pk = Math.min(1, dt * 7);
      for (const key in curPal) lerpVec3(curPal[key], dstPal[key], pk);

      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const cy = Math.cos(rotY), sy = Math.sin(rotY);
      const cx = Math.cos(rotX), sx = Math.sin(rotX);
      const bobY = reduced ? 0 : Math.sin(ts * 0.0016) * 0.045;
      const fov = Math.min(w, h) * 1.48;

      const xform = p => {
        const x1 = p[0] * cy + p[2] * sy;
        const z1 = -p[0] * sy + p[2] * cy;
        const y2 = p[1] * cx - z1 * sx + bobY;
        const z2 = p[1] * sx + z1 * cx - 3.55;
        return [x1, y2, z2];
      };
      const xnorm = n => {
        const x1 = n[0] * cy + n[2] * sy;
        const z1 = -n[0] * sy + n[2] * cy;
        const y2 = n[1] * cx - z1 * sx;
        const z2 = n[1] * sx + z1 * cx;
        return [x1, y2, z2];
      };

      const drawList = [];
      for (let i = 0; i < tris.length; i++) {
        const t = tris[i];
        const a = xform(t.a), b = xform(t.b), c = xform(t.c);
        const cz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        if (cz <= 0) continue;
        const n = xnorm(t.n);
        const nl = Math.hypot(n[0], n[1], n[2]) || 1;
        const nx = n[0] / nl, ny = n[1] / nl, nz = n[2] / nl;
        const d1 = Math.max(0, nx * -0.48 + ny * 0.62 + nz * 0.62);
        const d2 = Math.max(0, nx * 0.70 - ny * 0.25 + nz * 0.45);
        const spec = Math.pow(Math.max(0, nx * -0.26 + ny * 0.36 + nz * 0.89), 48);
        const fres = Math.pow(Math.max(0, 1 - Math.max(0, nz)), 2.5);
        const yg = Math.max(0, Math.min(1, (t.yc + 0.95) * 0.56));
        let lo, hi;
        if (t.part < 0.5) { lo = curPal.leftLo; hi = curPal.leftHi; }
        else if (t.part < 1.5) { lo = curPal.rightLo; hi = curPal.rightHi; }
        else { lo = curPal.orbLo; hi = curPal.orbHi; }
        const lit = 0.32 + 0.78 * d1 + 0.20 * d2;
        const ch = j => {
          let v = (lo[j] + (hi[j] - lo[j]) * yg) * lit + curPal.rim[j] * fres * 0.45 + spec * 0.95;
          v = (v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14);
          return Math.min(255, Math.max(0, Math.round(v * 255)));
        };
        drawList.push({
          z: (a[2] + b[2] + c[2]) / 3,
          ax: w * 0.5 + (a[0] / -a[2]) * fov, ay: h * 0.5 - (a[1] / -a[2]) * fov,
          bx: w * 0.5 + (b[0] / -b[2]) * fov, by: h * 0.5 - (b[1] / -b[2]) * fov,
          cx: w * 0.5 + (c[0] / -c[2]) * fov, cy: h * 0.5 - (c[1] / -c[2]) * fov,
          col: `rgb(${ch(0)},${ch(1)},${ch(2)})`
        });
      }
      drawList.sort((p, q) => p.z - q.z);
      for (let i = 0; i < drawList.length; i++) {
        const d = drawList[i];
        ctx.fillStyle = d.col;
        ctx.strokeStyle = d.col;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(d.ax, d.ay); ctx.lineTo(d.bx, d.by); ctx.lineTo(d.cx, d.cy);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return { spin: () => { velY = 0.24; } };
  }

  window.initVantuzLogo3D = function (canvas, resetBtn, getThemeId, isReducedMotion) {
    if (!canvas) return null;
    const mesh = buildVantuzMesh();
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true })
      || canvas.getContext('experimental-webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) return startCanvas2D3D(canvas, resetBtn, mesh, getThemeId, isReducedMotion);

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(sh));
        return null;
      }
      return sh;
    }

    const vs = compile(gl.VERTEX_SHADER, VS);
    const fs = compile(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return startCanvas2D3D(canvas, resetBtn, mesh, getThemeId, isReducedMotion);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      return startCanvas2D3D(canvas, resetBtn, mesh, getThemeId, isReducedMotion);
    }
    gl.useProgram(prog);

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);

    const stride = 7 * 4;
    const aPos = gl.getAttribLocation(prog, 'aPos');
    const aNorm = gl.getAttribLocation(prog, 'aNorm');
    const aPart = gl.getAttribLocation(prog, 'aPart');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(aNorm);
    gl.vertexAttribPointer(aNorm, 3, gl.FLOAT, false, stride, 12);
    gl.enableVertexAttribArray(aPart);
    gl.vertexAttribPointer(aPart, 1, gl.FLOAT, false, stride, 24);

    const uProj = gl.getUniformLocation(prog, 'uProj');
    const uModel = gl.getUniformLocation(prog, 'uModel');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uPal = {
      leftLo:   gl.getUniformLocation(prog, 'uLeftLo'),
      leftHi:   gl.getUniformLocation(prog, 'uLeftHi'),
      rightLo:  gl.getUniformLocation(prog, 'uRightLo'),
      rightMid: gl.getUniformLocation(prog, 'uRightMid'),
      rightHi:  gl.getUniformLocation(prog, 'uRightHi'),
      orbLo:    gl.getUniformLocation(prog, 'uOrbLo'),
      orbHi:    gl.getUniformLocation(prog, 'uOrbHi'),
      rim:      gl.getUniformLocation(prog, 'uRim'),
      envBot:   gl.getUniformLocation(prog, 'uEnvBot'),
      envTop:   gl.getUniformLocation(prog, 'uEnvTop')
    };

    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);

    let rotY = -0.34, rotX = 0.14;
    let velY = 0, velX = 0;
    let dragging = false, lastX = 0, lastY = 0, moved = 0;
    let lastInteract = 0;
    const curPal = clonePal(LOGO_PALETTES[getThemeId()] || LOGO_PALETTES.sunset);

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    }
    resize();
    window.addEventListener('resize', resize);

    canvas.addEventListener('pointerdown', e => {
      dragging = true;
      moved = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = 0;
      velX = 0;
      lastInteract = performance.now();
      try { canvas.setPointerCapture(e.pointerId); } catch {}
      canvas.classList.add('grabbing');
    });

    canvas.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      moved += Math.hypot(dx, dy);
      rotY += dx * 0.011;
      rotX = Math.max(-1.25, Math.min(1.25, rotX + dy * 0.0095));
      velY = dx * 0.011;
      velX = dy * 0.0095;
      lastInteract = performance.now();
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      canvas.classList.remove('grabbing');
      if (moved < 6) velY = 0.22;
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        velY = 0; velX = 0;
        rotY = -0.34; rotX = 0.14;
        lastInteract = performance.now();
      });
    }

    const vertCount = mesh.length / 7;
    let prevTs = performance.now();

    function frame(ts) {
      const dt = Math.min(0.05, Math.max(0.001, (ts - prevTs) / 1000));
      prevTs = ts;
      resize();

      const reduced = isReducedMotion();
      if (!dragging) {
        rotY += velY * (dt * 60);
        rotX = Math.max(-1.25, Math.min(1.25, rotX + velX * (dt * 60)));
        const damp = Math.pow(0.93, dt * 60);
        velY *= damp;
        velX *= damp;
        if (!reduced && Math.abs(velY) < 0.002 && ts - lastInteract > 2200) {
          rotY += dt * 0.42;
          rotX += (0.14 + Math.sin(ts * 0.0009) * 0.07 - rotX) * dt * 2.0;
        }
      }

      // Smooth 300ms color morph across all 7 themes!
      const dstPal = LOGO_PALETTES[getThemeId()] || LOGO_PALETTES.sunset;
      const pk = Math.min(1, dt * 8.5);
      for (const key in curPal) {
        lerpVec3(curPal[key], dstPal[key], pk);
        gl.uniform3fv(uPal[key], curPal[key]);
      }

      const aspect = canvas.width / Math.max(1, canvas.height);
      const proj = matPerspective(0.68, aspect, 0.1, 20.0);
      const bobY = reduced ? 0 : Math.sin(ts * 0.0016) * 0.045;
      let model = matTranslate(0, bobY, -3.55);
      model = matMul(model, matRotX(rotX));
      model = matMul(model, matRotY(rotY));

      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(uProj, false, proj);
      gl.uniformMatrix4fv(uModel, false, model);
      gl.uniform1f(uTime, ts * 0.001);
      gl.drawArrays(gl.TRIANGLES, 0, vertCount);

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
    return {
      spin: () => { velY = 0.24; }
    };
  };
})();
