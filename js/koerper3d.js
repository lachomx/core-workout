/* ===== 3D body: small WebGL renderer without a library =====
   Body3D.mount(canvas, {colors: region → '#hex', onPick(region)}) – drag turns, tap picks. Returns null without WebGL (then the list below the figure is enough). */
const Body3D = (() => {
  const bytes = b64 => { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };
  const VS = `attribute vec3 p; attribute vec3 n; attribute float g; uniform float a, t, s, r, oy; uniform vec2 pan; varying vec3 N; varying float G;
    void main(){ vec3 q = p * 1.024; q.y -= oy; float c = cos(a), d = sin(a); q = vec3(c*q.x + d*q.z, q.y, -d*q.x + c*q.z); vec3 m = vec3(c*n.x + d*n.z, n.y, -d*n.x + c*n.z);
      float e = cos(t), f = sin(t); q = vec3(q.x, e*q.y - f*q.z, f*q.y + e*q.z); N = vec3(m.x, e*m.y - f*m.z, f*m.y + e*m.z); G = g;
      float w = 1. - q.z * .16; gl_Position = vec4(q.x * s / r, q.y * s, -q.z * .4, w); }`;
  const FS = `precision mediump float; varying vec3 N; varying float G; uniform sampler2D C; uniform float pick; uniform float dark;
    void main(){ if (pick > .5) { gl_FragColor = vec4((floor(G + .5) + 1.) / 255., 0., 0., 1.); return; }
      vec3 n = normalize(N); vec3 c = texture2D(C, vec2((floor(G + .5) + .5) / 32., .5)).rgb;
      float k = max(0., dot(n, normalize(vec3(-.45, .7, .75)))), f = max(0., dot(n, normalize(vec3(.8, .1, .35)))), rim = pow(1. - max(0., n.z), 2.6);
      vec3 o = c * (.56 + .46 * k + .12 * f) + vec3(.07) * pow(k, 14.); o = mix(o, mix(c * .62, vec3(.86), dark), rim * .5); gl_FragColor = vec4(o, 1.); }`;
  let data;
  function mount(cv, opt) {
    const gl = cv.getContext('webgl', { antialias: true, alpha: true, preserveDrawingBuffer: false, premultipliedAlpha: false }); if (!gl || typeof BODY_MESH === 'undefined') return null;
    data = data || { p: new Int16Array(bytes(BODY_MESH.p)), n: new Int8Array(bytes(BODY_MESH.n)), g: new Uint8Array(bytes(BODY_MESH.g)), i: new Uint16Array(bytes(BODY_MESH.i)) };
    const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); return s; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    const at = (nm, arr, size, type, norm) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, nm); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, type, norm, 0, 0); };
    at('p', data.p, 3, gl.SHORT, true); at('n', data.n, 3, gl.BYTE, true); at('g', data.g, 1, gl.UNSIGNED_BYTE, false);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.i, gl.STATIC_DRAW);
    const u = k => gl.getUniformLocation(pr, k), U = { a: u('a'), t: u('t'), s: u('s'), r: u('r'), oy: u('oy'), pick: u('pick'), dark: u('dark') };
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(x => gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]));
    gl.enable(gl.DEPTH_TEST);
    let a = opt.angle || 0, goal = null, tilt = 0, raf = 0, dead = false, vel = 0;
    function colors(f) { const px = new Uint8Array(32 * 4).fill(255); BODY_MESH.r.forEach((r, i) => { const h = f(r); for (let k = 0; k < 3; k++) px[i * 4 + k] = parseInt(h.slice(1 + 2 * k, 3 + 2 * k), 16); }); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 32, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); draw(); }
    function paint(pick) {
      const d = Math.min(2.5, window.devicePixelRatio || 1), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (!w || !h) return;
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(U.a, a); gl.uniform1f(U.t, tilt); gl.uniform1f(U.s, Math.min(1.06, 1.85 * w / h)); gl.uniform1f(U.r, w / h); gl.uniform1f(U.oy, 0); gl.uniform1f(U.pick, pick ? 1 : 0); gl.uniform1f(U.dark, opt.dark ? 1 : 0);
      gl.drawElements(gl.TRIANGLES, data.i.length, gl.UNSIGNED_SHORT, 0);
    }
    function frame() { raf = 0; if (dead || !cv.isConnected) return; if (goal != null) { const d = goal - a; a += d * .16; if (Math.abs(d) < .004) { a = goal; goal = null; } } else if (vel) { a += vel; vel *= .93; if (Math.abs(vel) < .0006) vel = 0; } paint(false); if (goal != null || vel) draw(); }
    function draw() { if (!raf) raf = requestAnimationFrame(frame); }
    function pickAt(x, y) {
      paint(true); const d = cv.width / cv.clientWidth, px = new Uint8Array(4), at = (i, j) => { gl.readPixels(Math.round((x + i) * d), cv.height - Math.round((y + j) * d), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return px[3] ? px[0] : 0; };
      let id = 0; for (const [i, j] of [[0, 0], [7, 0], [-7, 0], [0, 7], [0, -7], [12, 0], [-12, 0]]) { id = at(i, j); if (id) break; } paint(false); return id ? BODY_MESH.r[id - 1] : null;
    }
    let st = null;
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointerdown', e => { st = { x: e.clientX, y: e.clientY, a, moved: false, lx: e.clientX }; vel = 0; goal = null; try { cv.setPointerCapture(e.pointerId); } catch (x) { } });
    cv.addEventListener('pointermove', e => { if (!st) return; const dx = e.clientX - st.x; if (Math.abs(dx) > 6) st.moved = true; if (st.moved) { a = st.a + dx * .011; vel = (e.clientX - st.lx) * .006; st.lx = e.clientX; draw(); } });
    cv.addEventListener('pointerup', e => { if (!st) return; const m = st.moved, dy = Math.abs(e.clientY - st.y); st = null; if (m) { draw(); opt.onTurn && opt.onTurn(a); return; } if (dy > 10) return; const r = pickAt(...pos(e)); if (r && r !== 'head') opt.onPick(r); });
    cv.addEventListener('pointercancel', () => { st = null; });
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (dead) return; dead = true; opt.onLost && opt.onLost(); });
    const ro = window.ResizeObserver ? new ResizeObserver(draw) : null; if (ro) ro.observe(cv);
    colors(opt.colors);
    return { colors, pickAt, draw, get angle() { return a; }, turn(to) { const two = Math.PI * 2; goal = to + Math.round((a - to) / two) * two; draw(); }, destroy() { dead = true; if (ro) ro.disconnect(); const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } };
  }
  return { mount };
})();
