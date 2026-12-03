import { useEffect, useRef, useState } from "react";
import { Renderer, Camera, Geometry, Program, Mesh } from "ogl";
import { sparkPalette } from "../../utils/theme/TokenUtility.js";
import useFrameLoop from "../../hooks/motion/useFrameLoop.js";
import { drawsInSoftware } from "../../services/rendering/SoftwareRendererService.js";

const STILL = "(prefers-reduced-motion: reduce)";

const hexToRgb = (hex) => {
  hex = hex.replace(/^#/, "");
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((c) => c + c)
      .join("");
  }
  const int = parseInt(hex, 16);
  const r = ((int >> 16) & 255) / 255;
  const g = ((int >> 8) & 255) / 255;
  const b = (int & 255) / 255;
  return [r, g, b];
};

const vertex = /* glsl */ `
  attribute vec3 position;
  attribute vec4 random;
  attribute vec3 color;

  uniform mat4 modelMatrix;
  uniform mat4 viewMatrix;
  uniform mat4 projectionMatrix;
  uniform float uTime;
  uniform float uSpread;
  uniform float uBaseSize;
  uniform float uSizeRandomness;

  varying vec4 vRandom;
  varying vec3 vColor;

  void main() {
    vRandom = random;
    vColor = color;

    vec3 pos = position * uSpread;
    pos.z *= 10.0;

    vec4 mPos = modelMatrix * vec4(pos, 1.0);
    float t = uTime;
    mPos.x += sin(t * random.z + 6.28 * random.w) * mix(0.1, 1.5, random.x);
    mPos.y += sin(t * random.y + 6.28 * random.x) * mix(0.1, 1.5, random.w);
    mPos.z += sin(t * random.w + 6.28 * random.y) * mix(0.1, 1.5, random.z);

    vec4 mvPos = viewMatrix * mPos;

    if (uSizeRandomness == 0.0) {
      gl_PointSize = uBaseSize;
    } else {
      gl_PointSize = (uBaseSize * (1.0 + uSizeRandomness * (random.x - 0.5))) / length(mvPos.xyz);
    }

    gl_Position = projectionMatrix * mvPos;
  }
`;

const fragment = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uAlphaParticles;
  varying vec4 vRandom;
  varying vec3 vColor;

  void main() {
    vec2 uv = gl_PointCoord.xy;
    float d = length(uv - vec2(0.5));

    if(uAlphaParticles < 0.5) {
      if(d > 0.5) {
        discard;
      }
      gl_FragColor = vec4(vColor + 0.2 * sin(uv.yxx + uTime + vRandom.y * 6.28), 1.0);
    } else {
      float circle = smoothstep(0.5, 0.4, d) * 0.8;
      gl_FragColor = vec4(vColor + 0.2 * sin(uv.yxx + uTime + vRandom.y * 6.28), circle);
    }
  }
`;

/**
 * A drifting field of points behind a section, drawn with WebGL.
 *
 * The shaders above are this component's own source, so a change to the drift
 * or the point shape is an edit here.
 *
 * The canvas fills its container and is decorative: it carries no information,
 * it is not in the tab order, and on a machine without WebGL the effect is
 * skipped and the section renders without it. A caller therefore does not need
 * a fallback, but it does need to give the container a size, since the canvas
 * measures its parent rather than declaring a height of its own.
 *
 * @param {number} particleCount - points in the field
 * @param {number} particleSpread - how far from centre they scatter
 * @param {number} speed - drift rate; the shader's time multiplier
 * @param {string[]} [particleColors] - hex colours to sample from; the spark tokens if absent
 * @param {boolean} moveParticlesOnHover - whether the field follows the pointer
 * @param {number} particleHoverFactor - how far it follows
 * @param {boolean} alphaParticles - soft-edged points rather than round ones
 * @param {number} particleBaseSize - point size before randomness
 * @param {number} sizeRandomness - 0 for uniform points, 1 for a wide spread
 * @param {number} cameraDistance - distance from the field, which sets its depth
 * @param {boolean} disableRotation - hold the field still instead of turning it
 * @param {number} pixelRatio - device pixel ratio to render at; 1 keeps it cheap
 */
const Particles = ({
  particleCount = 200,
  particleSpread = 10,
  speed = 0.1,
  particleColors,
  moveParticlesOnHover = false,
  particleHoverFactor = 1,
  alphaParticles = false,
  particleBaseSize = 100,
  sizeRandomness = 1,
  cameraDistance = 20,
  disableRotation = false,
  pixelRatio = 1,
  className = "",
}) => {
  const containerRef = useRef(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const onScreen = useFrameLoop(containerRef);
  /*
   * Whether the field is on screen decides whether the loop runs, and nothing
   * more. It is read through a ref so that scrolling past the section starts
   * and stops the drawing of a field that is already set up, rather than
   * building a second one: a browser lends a page a small, fixed number of
   * drawing contexts, and a field rebuilt on every scroll spends them all.
   */
  const onScreenRef = useRef(onScreen);
  onScreenRef.current = onScreen;
  const fieldRef = useRef(null);
  /* A context the browser took back and then offered again is a field worth
     building a second time, and the only thing that asks for one. */
  const [generation, setGeneration] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new Renderer({
        dpr: pixelRatio,
        depth: false,
        alpha: true,
      });
    } catch {
      // WebGL unavailable (no GPU, GPU disabled, context limit reached).
      // Particles are decorative, so the page works fine without them.
      return;
    }
    const gl = renderer.gl;
    const software = drawsInSoftware(gl);
    container.appendChild(gl.canvas);
    gl.clearColor(0, 0, 0, 0);

    let frame;
    let live = true;

    const stop = () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = undefined;
    };

    /*
     * A context the browser has taken back - a phone short of memory, a tab
     * sent to the background, one page asking for more contexts than the
     * browser lends - answers every question about a shader with null and
     * every draw with nothing. Drawing into one is the whole of this fault:
     * the library reports the null, prints both shaders after it, and the
     * frame after that throws. So the field lets go of the context at the
     * first sign of that and leaves an empty transparent canvas, which is a
     * decoration nobody can tell is missing.
     */
    const retire = () => {
      live = false;
      stop();
      fieldRef.current = null;
    };

    const onLost = (event) => {
      // Asking for it back: a browser only offers a restore to a page that does.
      event.preventDefault();
      retire();
    };
    const onRestored = () => setGeneration((n) => n + 1);
    gl.canvas.addEventListener("webglcontextlost", onLost, false);
    gl.canvas.addEventListener("webglcontextrestored", onRestored, false);

    const camera = new Camera(gl, { fov: 15 });
    camera.position.set(0, 0, cameraDistance);

    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      renderer.setSize(width, height);
      camera.perspective({ aspect: gl.canvas.width / gl.canvas.height });
    };
    window.addEventListener("resize", resize, false);
    resize();

    const handleMouseMove = (e) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      mouseRef.current = { x, y };
    };

    if (moveParticlesOnHover) {
      container.addEventListener("mousemove", handleMouseMove);
    }

    const teardown = () => {
      retire();
      window.removeEventListener("resize", resize);
      gl.canvas.removeEventListener("webglcontextlost", onLost);
      gl.canvas.removeEventListener("webglcontextrestored", onRestored);
      if (moveParticlesOnHover) {
        container.removeEventListener("mousemove", handleMouseMove);
      }
      if (container.contains(gl.canvas)) {
        container.removeChild(gl.canvas);
      }
      /* Handing the context back as the field goes away, rather than waiting
         for the collector to notice, is what keeps a page's count of them
         under the browser's limit. Past that limit a browser takes the oldest
         context from whoever still holds it. */
      const release = gl.getExtension("WEBGL_lose_context");
      if (release && !gl.isContextLost()) release.loseContext();
    };

    const count = particleCount;
    const positions = new Float32Array(count * 3);
    const randoms = new Float32Array(count * 4);
    const colors = new Float32Array(count * 3);
    const palette =
      particleColors && particleColors.length > 0
        ? particleColors
        : sparkPalette();

    for (let i = 0; i < count; i++) {
      let x, y, z, len;
      do {
        x = Math.random() * 2 - 1;
        y = Math.random() * 2 - 1;
        z = Math.random() * 2 - 1;
        len = x * x + y * y + z * z;
      } while (len > 1 || len === 0);
      const r = Math.cbrt(Math.random());
      positions.set([x * r, y * r, z * r], i * 3);
      randoms.set(
        [Math.random(), Math.random(), Math.random(), Math.random()],
        i * 4,
      );
      const col = hexToRgb(palette[Math.floor(Math.random() * palette.length)]);
      colors.set(col, i * 3);
    }

    const geometry = new Geometry(gl, {
      position: { size: 3, data: positions },
      random: { size: 4, data: randoms },
      color: { size: 3, data: colors },
    });

    /* A context handed over already dead compiles nothing, so asking it to
       is what prints both shaders and a null to the console. Nothing is
       asked of it. */
    if (gl.isContextLost()) {
      retire();
      return teardown;
    }

    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms: {
        uTime: { value: 0 },
        uSpread: { value: particleSpread },
        uBaseSize: { value: particleBaseSize * pixelRatio },
        uSizeRandomness: { value: sizeRandomness },
        uAlphaParticles: { value: alphaParticles ? 1 : 0 },
      },
      transparent: true,
      depthTest: false,
    });

    /* A program that did not link has no uniform locations to set, and the
       first draw that reaches for them throws. There is no field to draw
       either way, so the layer stays empty and the page carries on. */
    if (
      gl.isContextLost() ||
      !gl.getProgramParameter(program.program, gl.LINK_STATUS)
    ) {
      retire();
      return teardown;
    }

    const particles = new Mesh(gl, { mode: gl.POINTS, geometry, program });

    let lastTime = performance.now();
    let elapsed = 0;

    const draw = () => {
      if (!live) return false;
      if (gl.isContextLost()) {
        retire();
        return false;
      }
      renderer.render({ scene: particles, camera });
      return true;
    };

    const update = (t) => {
      frame = undefined;
      const delta = t - lastTime;
      lastTime = t;
      elapsed += delta * speed;

      program.uniforms.uTime.value = elapsed * 0.001;

      if (moveParticlesOnHover) {
        particles.position.x = -mouseRef.current.x * particleHoverFactor;
        particles.position.y = -mouseRef.current.y * particleHoverFactor;
      } else {
        particles.position.x = 0;
        particles.position.y = 0;
      }

      if (!disableRotation) {
        particles.rotation.x = Math.sin(elapsed * 0.0002) * 0.1;
        particles.rotation.y = Math.cos(elapsed * 0.0005) * 0.15;
        particles.rotation.z += 0.01 * speed;
      }

      /* The next frame is asked for after this one drew, never before it, so
         a draw that fails for a reason nothing here anticipated is reported
         once and the loop ends there instead of repeating it every frame for
         the rest of the visit. */
      if (draw()) frame = requestAnimationFrame(update);
    };

    /*
     * A field nobody can see, a field a reader asked to hold still, and a
     * field a machine with no GPU would have to draw in software are all
     * drawn once and left. The layer looks the way it did and costs nothing
     * for the rest of the visit.
     */
    const animates = !software && !window.matchMedia(STILL).matches;

    fieldRef.current = {
      animates,
      start: () => {
        if (!live || frame !== undefined) return;
        lastTime = performance.now();
        frame = requestAnimationFrame(update);
      },
      stop,
      draw,
    };

    if (animates && onScreenRef.current) {
      fieldRef.current.start();
    } else {
      draw();
    }

    return teardown;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    particleCount,
    particleSpread,
    speed,
    moveParticlesOnHover,
    particleHoverFactor,
    alphaParticles,
    particleBaseSize,
    sizeRandomness,
    cameraDistance,
    disableRotation,
    pixelRatio,
    generation,
  ]);

  /* Scrolling the section out of view, or sending the tab to the background,
     stops the loop on the field that is already there. */
  useEffect(() => {
    const field = fieldRef.current;
    if (!field) return;
    if (field.animates && onScreen) field.start();
    else {
      field.stop();
      field.draw();
    }
  }, [onScreen]);

  return (
    <div ref={containerRef} className={`relative w-full h-full ${className}`} />
  );
};

export default Particles;
