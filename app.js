// Theme persistence via localStorage
const STORAGE_KEY = 'vc-portfolio-theme';
const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');

function setThemeIcon(theme) {
  themeIcon.innerHTML = theme === 'dark'
    ? '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>'
    : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
}

const savedTheme = localStorage.getItem(STORAGE_KEY) || 'light';
root.setAttribute('data-theme', savedTheme);
setThemeIcon(savedTheme);

themeToggle.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  localStorage.setItem(STORAGE_KEY, next);
  setThemeIcon(next);
});

// Mumbai IST live clock
const clockEl = document.getElementById('liveClock');
const renderClock = () => {
  const t = new Date().toLocaleTimeString('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
  clockEl.textContent = `${t} IST`;
};
renderClock();
setInterval(renderClock, 1000);

// Copy email
const copyBtn = document.getElementById('copyEmail');
copyBtn?.addEventListener('click', async () => {
  await navigator.clipboard?.writeText('vanshchauhand@gmail.com');
  copyBtn.textContent = 'Copied';
  setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1500);
});

// Active pill nav link on scroll
const navLinks = document.querySelectorAll('.nav-pill a');
const sections = [...navLinks].map((a) => document.querySelector(a.getAttribute('href')));
window.addEventListener('scroll', () => {
  const pos = window.scrollY + 140;
  sections.forEach((sec, idx) => {
    if (!sec) return;
    const active = pos >= sec.offsetTop && pos < sec.offsetTop + sec.offsetHeight;
    navLinks[idx].classList.toggle('active', active);
  });
}, { passive: true });

// WebGL + GLSL Iridescent Glass Discs Shader
const canvas = document.getElementById('glCanvas');
const gl = canvas.getContext('webgl', { antialias: true, alpha: true });

if (gl) {
  const vertSrc = `
    attribute vec2 aPos;
    void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
  `;

  const fragSrc = `
    precision highp float;
    uniform vec2 uRes;
    uniform float uTime;
    uniform vec2 uMouse;
    uniform float uDark;

    float ringSDF(vec2 p, vec2 c, float r, float thick) {
      float d = abs(length(p - c) - r);
      return smoothstep(thick, 0.0, d);
    }

    void main() {
      vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
      vec2 m = (uMouse - 0.5) * 0.25;

      vec3 baseLight = vec3(0.96, 0.96, 0.95);
      vec3 baseDark  = vec3(0.04, 0.04, 0.06);
      vec3 col = mix(baseLight, baseDark, uDark);

      float acc = 0.0;
      for (int i = 0; i < 7; i++) {
        float fi = float(i) - 3.0;
        vec2 center = vec2(fi * 0.34, sin(uTime * 0.7 + fi) * 0.07) + m * (0.4 + 0.1 * abs(fi));
        vec2 p = uv - center;
        float angle = uTime * 0.25 + fi * 0.9;
        mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
        p = rot * p;

        float disc = smoothstep(0.18, 0.15, length(p * vec2(1.18, 0.92)));
        float rim  = ringSDF(p * vec2(1.18, 0.92), vec2(0.0), 0.165, 0.022);
        vec3 irid = 0.5 + 0.5 * cos(uTime * 0.8 + fi * 1.4 + uv.xyx * 5.0 + vec3(0.0, 2.0, 4.0));
        vec3 glass = mix(irid, vec3(0.96, 0.77, 0.09), uDark * 0.55);

        col = mix(col, glass, disc * 0.24);
        col += glass * rim * 0.42;
        acc += rim;
      }

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  };

  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vertSrc));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fragSrc));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);

  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uTime = gl.getUniformLocation(prog, 'uTime');
  const uMouse = gl.getUniformLocation(prog, 'uMouse');
  const uDark = gl.getUniformLocation(prog, 'uDark');

  let mouse = [0.5, 0.5];
  window.addEventListener('pointermove', (e) => {
    mouse = [e.clientX / window.innerWidth, 1.0 - e.clientY / window.innerHeight];
  }, { passive: true });

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resize();
  window.addEventListener('resize', resize);

  const start = performance.now();
  const loop = (now) => {
    const isDark = root.getAttribute('data-theme') === 'dark' ? 1.0 : 0.0;
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, (now - start) * 0.001);
    gl.uniform2f(uMouse, mouse[0], mouse[1]);
    gl.uniform1f(uDark, isDark);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}