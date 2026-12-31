/* Transparent particle stage. Scene coordinates are in CSS pixels.
   Both renderers use the same clock, including a burst that survives the reveal. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let canvas, mode = 'idle', power = 0, started = 0, burst = -1e5, strength = 0;
  let width, height, scale, render, dirty = true;
  const tau = Math.PI * 2;
  const now = () => performance.now() / 1000;
  window.fx = (next, amount = 1) => {
    if (mode !== next) started = now();
    power = Math.min(1, Math.max(0, Number(amount) || 0));
    mode = next;
    if (mode === 'burst') {
      burst = now();
      strength = power;
    } else if (mode !== 'result') burst = -1e5;
    dirty = true;
  };

  // Each instance describes one light, foil sliver, beam or expanding shock wave.
  const data = new Float32Array(12 * 4096);
  const gold = [1, .63, .13], pearl = [1, .94, .66], pink = [1, .15, .5];
  const spectrum = Array.from({length: 256}, (_, i) =>
    [0, -1, 1].map(p => .56 + .44 * Math.cos(tau * (i / 256 + p / 3))));
  const rainbow = t => spectrum[Math.floor(t * 256) & 255];
  let count = 0;
  function sprite(x, y, w, h, a, color, alpha, kind = 0, detail = 0) {
    if (alpha < .008 || count >= 4096) return;
    const i = count++ * 12;
    data[i] = x; data[i+1] = y; data[i+2] = w; data[i+3] = h;
    data[i+4] = Math.cos(a); data[i+5] = Math.sin(a);
    data[i+6] = kind; data[i+7] = detail;
    data[i+8] = color[0]; data[i+9] = color[1]; data[i+10] = color[2];
    data[i+11] = alpha;
  }
  let seed = 2027;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const points = Array.from({length: 680}, () => [random(), random(), random(), random(), random()]);
  function scene(time, lite) {
    count = 0;
    const still = reduced.matches;
    const t = still ? 0 : time;
    const age = still ? 100 : time - burst;
    const charge = !still && mode === 'charge' ? .25 + .75 * power : 0;
    const blast = Math.max(0, 1 - age / .86);
    const result = mode === 'result' || mode === 'burst';
    const glow = result ? .35 + power * .65 : 0;
    const size = Math.min(width, height);
    const reach = Math.hypot(width, height) * .5;
    const unit = Math.min(1.4, Math.max(.72, size / 620));
    const halo = Math.min(size * .84, 640);
    sprite(0, 0, halo, halo, 0, [1, .17, .52], .24 + .35 * charge + .14 * glow, 1);
    sprite(0, 0, halo * .8, halo * .8, 0, gold, .3 + .45 * charge + blast, 1);

    // Fine and broad rays accelerate inwards before the seam splits.
    const energy = charge + blast;
    const rays = energy ? (lite ? 90 : 220) : 46;
    for (let i = 0; i < rays; i++) {
      const [u, v, z, r, s] = points[i];
      const a = u * tau + t * .034;
      const phase = (s + (t - started) * (1.1 + z * 1.2)) % 1;
      const pos = charge ? 1 - phase : blast ? (age * 1.85 + s) % 1 : .51;
      const d = reach * (.12 + pos * 1.02);
      const broad = i < 46;
      const w = broad ? reach * .67 : reach * (.067 + v * .28);
      const h = broad ? reach * (.012 + r * .11) : (.4 + r ** 4 * 4.2) * unit;
      const tint = blast || (glow > .78 && z < .6) ? rainbow(u + t * .12) : z < .42 ? pink : gold;
      const opacity = broad ? (.034 + .04 * s + .056 * glow + .14 * energy) : energy * (.25 + .74 * z);
      sprite(d*Math.cos(a), d*Math.sin(a), w, h, a, tint, opacity, 2);
    }
    if (blast) {
      for (let i = 0; i < 3; i++) {
        const radius = reach * (age * 2.15 - i * .115);
        if (radius > 4 && radius < reach * 1.18) {
          sprite(0, 0, radius, radius, 0, i ? pearl : gold, blast, 3, i ? .009 : .05);
        }
      }
    }

    const density = Math.min(lite ? 180 : 520, Math.floor(width * height / 3400 + 100));
    for (let i = 0; i < density; i++) {
      const [u, v, z, r, s] = points[i];
      const x = (u - .5) * width + Math.sin(t * .6 + s * tau) * 16;
      const y = (.5 - (v + t * (.013 + z * .044)) % 1) * height;
      const twinkle = (.5 + .5 * Math.sin(t * (2 + r * 3) + u * 36)) ** 3;
      const rad = unit * (2 + r ** 4 * (7 + 15 * twinkle) + z * 2);
      const tint = s < .08 ? [ .35, .88, 1 ] : s < .34 ? pearl : gold;
      sprite(x, y, rad, rad * 1.24, Math.sin(t + r * 8) * .3, tint, .38 + twinkle * .62);
    }

    if (age > 2.65) return;
    // Tumbling two-tone foil follows ballistic paths.
    for (let i = 0; i < (lite ? 110 : 320); i++) {
      const [u, v, z, r, s] = points[i];
      const a = u * tau;
      const dist = reach * (.16 + v * .98) * (1 - Math.exp(-age * 3.2));
      const x = Math.cos(a) * dist;
      const y = Math.sin(a) * dist + height * age * (.37 * age - .47);
      const flip = Math.cos(s * tau + age * (5 + r * 11));
      const tint = z < .25 + strength * .38 ? rainbow(s) : flip > 0 ? gold : pearl;
      sprite(x, y, unit * (3 + 8 * r), unit * (1 + 3 * Math.abs(flip)), a + s * age * 6,
             tint, Math.min(1, 2.65 - age) * (.56 + Math.abs(flip) * .44), 4);
    }
    for (let j = 0; j < 6; j++) {
      const dt = age - j * .192;
      if (dt < 0 || dt > 1.45) continue;
      const x = (j % 2 ? 1 : -1) * width * [.31, .34, .42, .26, .38, .39][j];
      const y = height * [-.22, .16, .1, -.29, -.1, -.04][j];
      const tint = j % 3 === 0 ? gold : rainbow(j * .28 + .3);
      const n = lite ? 32 : 94;
      for (let i = 0; i < n; i++) {
        const a = tau * i / n;
        const [u, v, r] = points[i + j * n];
        const maxRadius = size * (.08 + u * .16);
        for (let k = 0; k < (lite ? 1 : 5); k++) {
          const d = Math.max(0, dt - k * .021);
          const rad = maxRadius * (1 - Math.exp(-4 * d));
          const w = unit * (k ? 3.8 : 7 + 6 * r);
          sprite(x + Math.cos(a) * rad, y + Math.sin(a) * rad + d * d * size * .092,
                 w, w, a, v < .19 ? pearl : tint, (1 - dt / 1.45) * (1 - k / 5));
        }
      }
    }
  }

  const shader = `
    struct In {
      @location(0) rect: vec4f,
      @location(1) options: vec4f,
      @location(2) tint: vec4f,
    };
    struct Out {
      @builtin(position) position: vec4f,
      @location(0) uv: vec2f,
      @location(1) tint: vec4f,
      @location(2) kind: vec2f,
    };
    @group(0) @binding(0) var<uniform> projection: vec2f;
    @vertex fn vs(input: In, @builtin(vertex_index) index: u32) -> Out {
      let uv = vec2f(f32(index & 1u), f32(index >> 1u)) * 2.0 - 1.0;
      let rot = input.options.xy;
      let p = input.rect.xy + mat2x2f(rot, vec2f(-rot.y,rot.x)) * (uv * input.rect.zw);
      return Out(vec4f(p * projection, 0, 1), uv, input.tint, input.options.zw);
    }
    @fragment fn fs(input: Out) -> @location(0) vec4f {
      let p = abs(input.uv);
      let r2 = dot(p,p);
      var color = input.tint.rgb;
      var intensity: f32;
      switch i32(input.kind.x) {
        case 0: {
          let spike = max(0.0, 1.0 - (p.x+p.y+13.0*p.x*p.y));
          intensity = 0.48 * exp(-5.0*r2) + spike + exp(-55.0*r2);
          color = mix(color, vec3f(1.0), exp(-36.0*r2));
        }
        case 1: { intensity = pow(max(0.0, 1.0 - r2), 2.6); }
        case 2: {
          let x = input.uv.x * 0.5 + 0.5;
          let edge = 1.0 - smoothstep(x * 0.38, x + 0.003, p.y);
          intensity = edge * 4.0*x*(1.0-x);
        }
        case 3: {
          let d = (sqrt(r2) - 0.9) / input.kind.y;
          intensity = (1.0 - smoothstep(0.95, 1.0, r2)) * (exp(-d*d) + 0.4*exp(-0.06*d*d));
          color = 0.55 + 0.45*cos(vec3f(0.0,2.094,4.189) + d + atan2(input.uv.y,input.uv.x)*3.0);
        }
        default: {
          color = mix(color, vec3f(1.0), smoothstep(-0.3, 0.0, input.uv.y) * 0.45);
          intensity = 1.0;
        }
      }
      let alpha = min(1.0, intensity * input.tint.a);
      return vec4f(color * alpha, alpha);
    }`;

  async function webgpu() {
    const adapter = await navigator.gpu?.requestAdapter();
    if (!adapter) return false;
    const device = await adapter.requestDevice();
    const format = navigator.gpu.getPreferredCanvasFormat();
    const module = device.createShaderModule({code: shader});
    const additive = {srcFactor:'one', dstFactor:'one', operation:'add'};
    const pipeline = await device.createRenderPipelineAsync({
      layout:'auto',
      vertex:{module, entryPoint:'vs', buffers:[{arrayStride:48, stepMode:'instance',
        attributes:[0,1,2].map(i => ({shaderLocation:i, offset:16*i, format:'float32x4'}))}]},
      primitive:{topology:'triangle-strip'},
      fragment:{module, entryPoint:'fs', targets:[{format, blend:{color:additive, alpha:additive}}]}
    });
    const projection = device.createBuffer({size:16, usage:GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST});
    const vertices = device.createBuffer({size:data.byteLength, usage:GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST});
    const group = device.createBindGroup({layout:pipeline.getBindGroupLayout(0), entries:[{binding:0, resource:{buffer:projection}}]});
    const context = canvas.getContext('webgpu');
    context.configure({device, format, alphaMode:'premultiplied'});
    render = () => {
      device.queue.writeBuffer(projection, 0, new Float32Array([2/width, -2/height]));
      device.queue.writeBuffer(vertices, 0, data, 0, count * 12);
      const enc = device.createCommandEncoder();
      const pass = enc.beginRenderPass({colorAttachments:[{view:context.getCurrentTexture().createView(),
        loadOp:'clear', clearValue:[0,0,0,0], storeOp:'store'}]});
      pass.setPipeline(pipeline);
      pass.setBindGroup(0, group);
      pass.setVertexBuffer(0, vertices);
      pass.draw(4, count);
      pass.end();
      device.queue.submit([enc.finish()]);
    };
    canvas.dataset.renderer = 'webgpu';
    device.lost.then(fallback);
    return true;
  }

  function fallback() {
    let ctx = canvas.getContext('2d');
    if (!ctx) {
      const next = canvas.cloneNode(false);
      canvas.replaceWith(next);
      canvas = next;
      ctx = canvas.getContext('2d');
    }
    canvas.dataset.renderer = 'canvas2d';
    dirty = true;
    render = () => {
      ctx.resetTransform();
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < count * 12; i += 12) {
        const w = data[i+2], h = data[i+3], c = scale*data[i+4], s = scale*data[i+5];
        ctx.setTransform(c,s,-s,c,(data[i]+width*.5)*scale,(data[i+1]+height*.5)*scale);
        ctx.globalAlpha = Math.min(1, data[i+11]);
        const color = 'rgb(' + [8,9,10].map(k=>Math.round(data[i+k]*255)).join(',') + ')';
        ctx.fillStyle = color;
        ctx.beginPath();
        switch (data[i+6]) {
          case 0:
            ctx.moveTo(-w,0); ctx.lineTo(0,-h*.23); ctx.lineTo(w,0); ctx.lineTo(0,h*.23);
            ctx.moveTo(0,-h); ctx.lineTo(w*.2,0); ctx.lineTo(0,h); ctx.lineTo(-w*.2,0);
            ctx.fill();
            break;
          case 1: {
            const g = ctx.createRadialGradient(0,0,0,0,0,w);
            g.addColorStop(0,color); g.addColorStop(1,'transparent');
            ctx.fillStyle = g; ctx.fillRect(-w,-w,w*2,w*2);
            break;
          }
          case 2:
            ctx.moveTo(-w,0); ctx.lineTo(w,-h*.55); ctx.lineTo(w,h*.55); ctx.fill();
            break;
          case 3:
            ctx.strokeStyle = color; ctx.lineWidth = w * data[i+7];
            ctx.arc(0,0,w*.9,0,tau); ctx.stroke();
            break;
          default: ctx.fillRect(-w,-h,w*2,h*2);
        }
      }
    };
  }

  async function init() {
    canvas = document.getElementById('fx');
    if (!canvas) return;
    try { if (!await webgpu()) fallback(); }
    catch (error) { console.warn('WebGPU unavailable', error); fallback(); }
    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      scale = Math.min(devicePixelRatio, 2, Math.sqrt(2500000 / (width * height)));
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      dirty = true;
    };
    resize();
    new ResizeObserver(resize).observe(canvas);
    reduced.addEventListener('change', () => {dirty = true;});
    let last = -1;
    function tick(ms) {
      requestAnimationFrame(tick);
      if (!width || !height || document.body.classList.contains('stopped')) return;
      const time = ms / 1000;
      const lite = canvas.dataset.renderer === 'canvas2d';
      if (!dirty && (reduced.matches || time - last < (lite || mode === 'idle' || time-burst>3 && mode === 'result' ? .03 : .014))) return;
      scene(time, lite);
      render();
      dirty = false;
      last = time;
    }
    requestAnimationFrame(tick);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

