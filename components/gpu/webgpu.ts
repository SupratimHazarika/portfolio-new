import type { BackdropRenderer, FrameState } from './types';

const shader = /* wgsl */ `
struct U {
  res: vec2f, time: f32, warp: f32,
  ptr: vec2f, gear: vec2f,
  gearR: f32, line: f32, pad: vec2f,
  col: array<vec4f, 5>,
};
@group(0) @binding(0) var<uniform> u: U;

@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  var p = array<vec2f, 3>(vec2f(-1., -1.), vec2f(3., -1.), vec2f(-1., 3.));
  return vec4f(p[i], 0., 1.);
}

// Domain-warped field. Whole numbers are band edges.
fn field(p0: vec2f) -> f32 {
  var p = p0;
  let d = p - u.ptr;
  p += d * 0.55 * exp(-dot(d, d) * 9.);
  let t = u.time * 0.16;
  let amp = 0.22 + u.warp * 0.34;
  for (var i = 1; i < 5; i++) {
    let k = f32(i);
    p.x += amp / k * sin(k * 1.9 * p.y + t * (1. + k * .25) + k * 1.3);
    p.y += amp / k * cos(k * 1.6 * p.x - t * (.8 + k * .2) + k * 2.1);
  }
  return (p.x * 1.0 + p.y * 0.42) * (2.5 + u.warp * 0.9) + 20. - t * .35;
}

fn rot(a: f32) -> mat2x2f { let c = cos(a); let s = sin(a); return mat2x2f(c, s, -s, c); }

// x: distance, y: material (0 gear face, 1 gear side, 2 ball), z: distance to the nearest seam
fn scene(p: vec3f) -> vec3f {
  let a = atan2(p.y, p.x);
  let r = length(p.xy);
  let petals = 0.80 + 0.075 * cos(a * 12.);
  let w = vec2f(r - petals, abs(p.z) - 0.15);
  let gear = min(max(w.x, w.y), 0.) + length(max(w, vec2f(0.))) - 0.035;
  let ball = length(p - vec3f(0., 0., -0.10)) - 0.36;
  let seam = abs(ball - gear);
  if (ball < gear) { return vec3f(ball, 2., seam); }
  return vec3f(gear, select(1., 0., w.y > w.x), min(abs(w.y - w.x), seam));
}

fn normalAt(p: vec3f) -> vec3f {
  let e = vec2f(0.002, 0.);
  return normalize(vec3f(
    scene(p + e.xyy).x - scene(p - e.xyy).x,
    scene(p + e.yxy).x - scene(p - e.yxy).x,
    scene(p + e.yyx).x - scene(p - e.yyx).x));
}

@fragment fn fs(@builtin(position) frag: vec4f) -> @location(0) vec4f {
  let p = (frag.xy - 0.5 * u.res) / u.res.y;
  let ink = vec3f(0.035, 0.03, 0.04);

  let f = field(p);
  let grad = max(length(vec2f(dpdx(f), dpdy(f))), 1e-5);
  let fr = fract(f);
  let edge = min(fr, 1. - fr) / grad;
  let lw = u.line * (1.0 + 0.25 * sin(p.x * 3.1 + p.y * 4.7 + u.time * .2));
  var color = mix(ink, u.col[u32(floor(f)) % 5u].rgb, smoothstep(lw - .8, lw + .8, edge));

  // 3D gear, only marched inside its bounding circle
  let g = (frag.xy - u.gear) / u.gearR;
  if (dot(g, g) < 1.35) {
    let tilt = (u.ptr - (u.gear - 0.5 * u.res) / u.res.y);
    let rx = rot(clamp(tilt.y * 0.8, -.6, .6) + .22 * sin(u.time * .5) );
    let ry = rot(clamp(-tilt.x * 0.8, -.6, .6) + .28 * cos(u.time * .4) );
    let rz = rot(u.time * .12 + u.warp * 3.14);
    var t = 0.; var near = 10.; var hit = false; var m = vec3f(0.); var q = vec3f(0.);
    for (var i = 0; i < 56; i++) {
      q = vec3f(g, -1.5 + t);
      let yz = rx * q.yz; q = vec3f(q.x, yz);
      let xz = ry * q.xz; q = vec3f(xz.x, q.y, xz.y);
      let xy = rz * q.xy; q = vec3f(xy, q.z);
      m = scene(q);
      near = min(near, m.x);
      if (m.x < 0.0015) { hit = true; break; }
      t += m.x * 0.72;
      if (t > 3.2) { break; }
    }
    let px = u.line * 1.5 / u.gearR;
    if (hit) {
      let n = normalAt(q);
      let light = dot(n, normalize(vec3f(-.5, -.6, -.75)));
      if (m.y > 1.5) {
        color = u.col[4].rgb;
        if (light < .42) { color = u.col[3].rgb; }
        if (light < -.05) { color = u.col[2].rgb; }
        if (light > .965) { color = vec3f(1.); }
      } else if (m.y > .5) {
        color = select(u.col[0].rgb, u.col[1].rgb, light > .1);
      } else {
        color = u.col[2].rgb;
        let ring = length(q.xy);
        if (ring > .56 && ring < .56 + px * 1.2) { color = ink; }
      }
      if (m.z < px * 1.1) { color = ink; }
    } else if (near < px) {
      color = ink;
    }
  }
  return vec4f(color, 1.);
}`;

export async function createWebGPU(canvas: HTMLCanvasElement, onLost: () => void): Promise<BackdropRenderer | null> {
  if (!navigator.gpu) return null;
  const adapter = await Promise.race([
    navigator.gpu.requestAdapter({ powerPreference: 'low-power' }),
    new Promise<null>((r) => setTimeout(() => r(null), 2000)),
  ]);
  if (!adapter) return null;
  const device = await adapter.requestDevice();
  const context = canvas.getContext('webgpu');
  if (!context) { device.destroy(); return null; }

  let dead = false;
  void device.lost.then(() => { if (!dead) onLost(); });

  const format = navigator.gpu.getPreferredCanvasFormat();
  context.configure({ device, format, alphaMode: 'opaque' });
  const shaderModule = device.createShaderModule({ code: shader });
  let pipeline: GPURenderPipeline;
  try {
    pipeline = await device.createRenderPipelineAsync({
      layout: 'auto',
      vertex: { module: shaderModule, entryPoint: 'vs' },
      fragment: { module: shaderModule, entryPoint: 'fs', targets: [{ format }] },
      primitive: { topology: 'triangle-list' },
    });
  } catch (e) {
    console.warn('WebGPU pipeline failed, using Canvas 2D', e);
    dead = true;
    device.destroy();
    return null;
  }
  const data = new Float32Array(12 + 20);
  const buffer = device.createBuffer({ size: data.byteLength, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const bind = device.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer } }] });

  return {
    draw(s: FrameState) {
      if (dead) return;
      const w = Math.max(1, Math.round(s.width * s.dpr));
      const h = Math.max(1, Math.round(s.height * s.dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      data.set([
        w, h, s.time, s.warp,
        (s.px - s.width / 2) / s.height, (s.py - s.height / 2) / s.height, s.gear.x * s.dpr, s.gear.y * s.dpr,
        s.gear.r * s.dpr, 3.4 * s.dpr, 0, 0,
      ]);
      s.colors.forEach((c, i) => data.set([c[0], c[1], c[2], 1], 12 + i * 4));
      device.queue.writeBuffer(buffer, 0, data);
      const encoder = device.createCommandEncoder();
      const pass = encoder.beginRenderPass({
        colorAttachments: [{ view: context.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store' }],
      });
      pass.setPipeline(pipeline);
      pass.setBindGroup(0, bind);
      pass.draw(3);
      pass.end();
      device.queue.submit([encoder.finish()]);
    },
    destroy() {
      dead = true;
      buffer.destroy();
      device.destroy();
    },
  };
}
