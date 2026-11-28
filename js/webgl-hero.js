/**
 * Subtle WebGL displacement on the hero image.
 * Progressive enhancement — skipped on reduced motion / weak devices.
 */
export async function initWebGLHero() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection?.saveData;
  const cores = navigator.hardwareConcurrency || 4;
  if (reduced || saveData || cores <= 4 || window.innerWidth < 992) return;

  const media = document.getElementById('heroMedia');
  const image = document.getElementById('heroImage');
  // Skip WebGL when the hero is a multi-slide carousel — crossfade imgs handle it.
  if (!media || !image || media.querySelectorAll('[data-hero-slide]').length > 1) return;

  try {
    const { Renderer, Program, Mesh, Triangle, Texture, Vec2 } = await import('../vendor/ogl/index.js');

    await new Promise((resolve, reject) => {
      if (image.complete && image.naturalWidth) resolve();
      else {
        image.addEventListener('load', () => resolve(), { once: true });
        image.addEventListener('error', reject, { once: true });
      }
    });

    const renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio, 1.5), alpha: true });
    const gl = renderer.gl;
    const canvas = gl.canvas;
    canvas.setAttribute('aria-hidden', 'true');
    media.appendChild(canvas);

    const texture = new Texture(gl, { generateMipmaps: false });
    texture.image = image;

    const geometry = new Triangle(gl);
    const mouse = new Vec2(0.5, 0.5);
    const program = new Program(gl, {
      vertex: /* glsl */ `
        attribute vec2 uv;
        attribute vec2 position;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position, 0.0, 1.0);
        }
      `,
      fragment: /* glsl */ `
        precision highp float;
        uniform sampler2D tMap;
        uniform float uTime;
        uniform vec2 uMouse;
        varying vec2 vUv;
        void main() {
          vec2 uv = vUv;
          float dist = distance(uv, uMouse);
          float ripple = sin(dist * 28.0 - uTime * 1.6) * 0.004 * smoothstep(0.45, 0.0, dist);
          uv += ripple;
          vec4 color = texture2D(tMap, uv);
          gl_FragColor = color;
        }
      `,
      uniforms: {
        tMap: { value: texture },
        uTime: { value: 0 },
        uMouse: { value: mouse },
      },
    });

    const mesh = new Mesh(gl, { geometry, program });

    function resize() {
      const { clientWidth: w, clientHeight: h } = media;
      renderer.setSize(w, h);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    media.addEventListener('pointermove', (e) => {
      const rect = media.getBoundingClientRect();
      mouse.set((e.clientX - rect.left) / rect.width, 1 - (e.clientY - rect.top) / rect.height);
    });

    let running = true;
    const io = new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting;
    }, { threshold: 0.05 });
    io.observe(media);

    requestAnimationFrame(() => canvas.classList.add('is-ready'));

    function update(t) {
      requestAnimationFrame(update);
      if (!running) return;
      program.uniforms.uTime.value = t * 0.001;
      renderer.render({ scene: mesh });
    }
    requestAnimationFrame(update);
  } catch (err) {
    console.info('WebGL hero skipped:', err?.message || err);
  }
}
