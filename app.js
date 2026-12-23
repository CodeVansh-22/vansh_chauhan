/* ========================================
   DOM SELECTORS & ROOT
======================================== */

const $ = (selector) => document.querySelector(selector);
const root = document.documentElement;

/* ========================================
   THEME ICONS
======================================== */

const sun = `
  <svg class="i" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="4" />
    <path d="
      M12 2v3
      M12 19v3
      M2 12h3
      M19 12h3
      M5 5l2 2
      M17 17l2 2
      M5 19l2-2
      M17 7l2-2
    " />
  </svg>
`;

const moon = `
  <svg class="i" viewBox="0 0 24 24">
    <path d="
      M20 14.5A8.5 8.5 0 0 1 9.5 4
      8.5 8.5 0 1 0 20 14.5z
    " />
  </svg>
`;

/* ========================================
   THEME TOGGLE
======================================== */

const icon = () => {
  $("#theme").innerHTML = root.dataset.theme === "dark" ? sun : moon;
};

$("#theme").onclick = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";

  try {
    localStorage.setItem("theme", root.dataset.theme);
  } catch (e) {}

  icon();
};

icon();

/* ========================================
   MOBILE NAVIGATION
======================================== */

$("#menu").onclick = () => {
  $("#nav").classList.toggle("open");
};

$("#nav").onclick = () => {
  $("#nav").classList.remove("open");
};

/* ========================================
   HEADER SCROLL EFFECT
======================================== */

addEventListener(
  "scroll",
  () => {
    $("header").classList.toggle("scrolled", scrollY > 40);
  },
  { passive: true },
);

/* ========================================
   LIVE CLOCK (INDIA)
======================================== */

const tick = () => {
  $("#clock").textContent = new Date().toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
};

tick();

setInterval(tick, 15000);

/* ========================================
   SCROLL REVEAL ANIMATION
======================================== */

const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
      }
    });
  },
  {
    threshold: 0.05,
  },
);

document.querySelectorAll(".reveal").forEach((element) => {
  io.observe(element);
});

/* ========================================
   ACTIVE NAVIGATION / SCROLL SPY
======================================== */

const spy = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        document.querySelectorAll("nav a").forEach((link) => {
          link.classList.toggle("on", link.hash === "#" + entry.target.id);
        });
      }
    });
  },
  {
    rootMargin: "-45% 0px -50%",
  },
);

document.querySelectorAll("section").forEach((section) => {
  spy.observe(section);
});

/* ========================================
   WEBGL GLASS DISCS ANIMATION
======================================== */

(() => {
  const c = $("#gl");

  const gl = c.getContext("webgl", {
    premultipliedAlpha: true,
    antialias: true,
  });

  if (!gl) return;

  /* ----------------------------------------
     VERTEX SHADER
  ---------------------------------------- */

  const VS = `
    attribute vec3 p, n;

    uniform mat4 M, P;

    varying vec3 N, W, L;

    void main() {
      vec4 w = M * vec4(p, 1.0);

      W = w.xyz;
      N = mat3(M) * n;
      L = p;

      gl_Position = P * w;
    }
  `;

  /* ----------------------------------------
     FRAGMENT SHADER
  ---------------------------------------- */

  const FS = `
    precision mediump float;

    varying vec3 N, W, L;

    uniform float dark, t, id;

    vec3 env(vec3 r) {
      vec3 base = mix(
        mix(
          vec3(.55, .5, .75),
          vec3(1.),
          r.y * .5 + .5
        ),
        mix(
          vec3(.03, .02, .08),
          vec3(.2, .14, .4),
          r.y * .5 + .5
        ),
        dark
      );

      base += vec3(.9, .35, .85) *
        pow(
          max(dot(r, normalize(vec3(-.8, .2, .5))), 0.),
          5.
        );

      base += vec3(.2, .6, 1.) *
        pow(
          max(dot(r, normalize(vec3(.8, -.3, .4))), 0.),
          5.
        );

      base += vec3(1.) *
        pow(
          max(sin(r.x * 7. + r.y * 4. + id), 0.),
          24.
        ) * .7;

      return base;
    }

    void main() {
      vec3 n = normalize(N);
      vec3 v = normalize(vec3(0., 0., 9.) - W);

      if (dot(n, v) < 0.) {
        n = -n;
      }

      float f = pow(
        1. - max(dot(n, v), 0.),
        2.
      );

      vec3 film = .5 + .5 * cos(
        6.283 * (
          f * 1.3 +
          length(L.xy) * .45 +
          id * .13 +
          t * .03
        ) +
        vec3(0., 2.1, 4.2)
      );

      vec3 col = mix(
        vec3(.32, .16, .62),
        env(reflect(-v, n)),
        .35 + .65 * f
      );

      col = mix(col, film, .3);

      float ring = smoothstep(
        .04,
        0.,
        abs(length(L.xy) - .86)
      );

      col += ring * .35 +
        pow(
          max(dot(n, normalize(v + vec3(-.4, .7, .6))), 0.),
          60.
        );

      float a = clamp(
        .52 + f * .45 + ring * .2,
        0.,
        .95
      );

      gl_FragColor = vec4(col * a, a);
    }
  `;

  /* ----------------------------------------
     SHADER COMPILATION
  ---------------------------------------- */

  const sh = (type, src) => {
    const shader = gl.createShader(type);

    gl.shaderSource(shader, src);
    gl.compileShader(shader);

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader));
    }

    return shader;
  };

  /* ----------------------------------------
     WEBGL PROGRAM
  ---------------------------------------- */

  const pr = gl.createProgram();

  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));

  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));

  gl.linkProgram(pr);
  gl.useProgram(pr);

  /* ----------------------------------------
     DISC GEOMETRY
     Rotated profile with rounded edges
  ---------------------------------------- */

  const prof = [
    [0, 0.14, 0, 1],
    [0.9, 0.14, 0, 1],
  ];

  for (let i = 0; i <= 10; i++) {
    const a = Math.PI / 2 - (i * Math.PI) / 10;

    prof.push([
      0.9 + 0.1 * Math.cos(a),
      0.14 * Math.sin(a),
      Math.cos(a),
      Math.sin(a),
    ]);
  }

  prof.push([0.9, -0.14, 0, -1], [0, -0.14, 0, -1]);

  /* ----------------------------------------
     VERTEX DATA GENERATION
  ---------------------------------------- */

  const d = [];
  const S = 72;

  const vert = (k, s) => {
    const a = (s / S) * 6.2832;
    const [r, z, nr, nz] = prof[k];

    d.push(
      r * Math.cos(a),
      r * Math.sin(a),
      z,

      nr * Math.cos(a),
      nr * Math.sin(a),
      nz,
    );
  };

  for (let k = 0; k < prof.length - 1; k++) {
    for (let s = 0; s < S; s++) {
      vert(k, s);
      vert(k + 1, s);
      vert(k + 1, s + 1);

      vert(k, s);
      vert(k + 1, s + 1);
      vert(k, s + 1);
    }
  }

  /* ----------------------------------------
     BUFFER & ATTRIBUTE SETUP
  ---------------------------------------- */

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());

  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW);

  ["p", "n"].forEach((name, i) => {
    const l = gl.getAttribLocation(pr, name);

    gl.enableVertexAttribArray(l);

    gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 24, i * 12);
  });

  /* ----------------------------------------
     UNIFORM LOCATIONS
  ---------------------------------------- */

  const U = (name) => gl.getUniformLocation(pr, name);

  const uM = U("M");
  const uP = U("P");
  const uD = U("dark");
  const uT = U("t");
  const uI = U("id");

  /* ----------------------------------------
     BLENDING & RENDER SETTINGS
  ---------------------------------------- */

  gl.enable(gl.BLEND);

  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  gl.enable(gl.CULL_FACE);

  /* ----------------------------------------
     ANIMATION SETTINGS
  ---------------------------------------- */

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let mx = 0;
  let visible = true;

  /* ----------------------------------------
     MOUSE / POINTER INTERACTION
  ---------------------------------------- */

  addEventListener("pointermove", (e) => {
    mx = e.clientX / innerWidth - 0.5;
  });

  /* ----------------------------------------
     VISIBILITY OBSERVER
  ---------------------------------------- */

  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
  }).observe(c);

  /* ----------------------------------------
     MAIN DRAW FUNCTION
  ---------------------------------------- */

  function draw(ms) {
    requestAnimationFrame(draw);

    if (!visible) return;

    const t = still ? 0 : ms / 1000;

    const dpr = Math.min(devicePixelRatio, 2);

    const w = (c.clientWidth * dpr) | 0;
    const h = (c.clientHeight * dpr) | 0;

    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }

    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const asp = w / h;
    const F = 1 / Math.tan(0.35);

    /* ----------------------------------------
       PROJECTION MATRIX
    ---------------------------------------- */

    gl.uniformMatrix4fv(uP, false, [
      F / asp,
      0,
      0,
      0,
      0,
      F,
      0,
      0,
      0,
      0,
      -1.02,
      -1,
      0,
      0,
      -0.2,
      0,
    ]);

    gl.uniform1f(uD, root.dataset.theme === "dark" ? 1 : 0);

    gl.uniform1f(uT, t);

    /* ----------------------------------------
       DISC POSITIONING
    ---------------------------------------- */

    const half = Math.max(asp, 0.75) * 3.3;
    const list = [];

    for (let i = 0; i < 11; i++) {
      const u = ((i / 11 + t * 0.015) % 1) * 2 - 1;

      list.push({
        i,

        x: u * half * 1.25,

        y: -1.7 + u * u * 2.1 + Math.sin(t * 0.8 + i) * 0.07,

        z: u * u * 1.6 - 1,

        ry: (1 - Math.abs(u)) * 1.25 * (u < 0 ? 1 : 1) + 0.25 + mx * 0.4,

        rz: -u * 0.45,

        s: 0.82 + u * u * 0.3,
      });
    }

    list.sort((a, b) => a.z - b.z);

    /* ----------------------------------------
       RENDER EACH GLASS DISC
    ---------------------------------------- */

    for (const o of list) {
      const a = Math.cos(o.ry);
      const b = Math.sin(o.ry);

      const C = Math.cos(o.rz);
      const Sn = Math.sin(o.rz);

      const s = o.s;

      /* ----------------------------------------
         MODEL MATRIX
      ---------------------------------------- */

      gl.uniformMatrix4fv(uM, false, [
        C * a * s,
        Sn * a * s,
        -b * s,
        0,
        -Sn * s,
        C * s,
        0,
        0,
        C * b * s,
        Sn * b * s,
        a * s,
        0,
        o.x,
        o.y,
        o.z - 0,
        1,
      ]);

      gl.uniform1f(uI, o.i);

      /* ----------------------------------------
         CAMERA / VIEW PROJECTION
      ---------------------------------------- */

      gl.uniformMatrix4fv(uP, false, [
        F / asp,
        0,
        0,
        0,
        0,
        F,
        0,
        0,
        0,
        0,
        -1.02,
        -1,
        0,
        0,
        9 * 1.02 - 0.2,
        9,
      ]);

      /* ----------------------------------------
         FRONT & BACK FACE RENDERING
      ---------------------------------------- */

      gl.cullFace(gl.FRONT);

      gl.drawArrays(gl.TRIANGLES, 0, d.length / 6);

      gl.cullFace(gl.BACK);

      gl.drawArrays(gl.TRIANGLES, 0, d.length / 6);
    }
  }

  /* ----------------------------------------
     START ANIMATION
  ---------------------------------------- */

  requestAnimationFrame(draw);
})();
