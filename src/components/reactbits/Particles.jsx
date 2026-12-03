import { useEffect, useRef, useState } from "react";
import { Renderer, Camera, Geometry, Program, Mesh } from "ogl";
import { sparkPalette } from "../../utils/themes/TokenUtility.js";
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

/* Decorative WebGL particles; skipped without WebGL. The caller must size the container:
   the canvas measures its parent. */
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
  /* Visibility only starts and stops the loop. Rebuilding on scroll would use up the browser's few WebGL contexts. */
  const onScreenRef = useRef(onScreen);
  onScreenRef.current = onScreen;
  const fieldRef = useRef(null);
  /* Bumped when a lost context is restored, to build the field again. */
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
      // No WebGL: the particles are decorative, so the page works without them.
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

    /* A lost context returns null for everything and the next frame throws,
       so the field lets go at the first sign and leaves a blank canvas. */
    const retire = () => {
      live = false;
      stop();
      fieldRef.current = null;
    };

    const onLost = (event) => {
      // A browser only offers a restore to a page that asks for one.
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
      /* Release the context now, not at garbage collection, to stay under the browser's limit. */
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

    /* A dead context compiles nothing and logs both shaders, so it is not asked to. */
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

    /* An unlinked program has no uniforms and the first draw would throw. */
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

      /* Asked after a successful draw, so an unexpected failure is reported once, not every frame. */
      if (draw()) frame = requestAnimationFrame(update);
    };

    /* Off-screen, reduced-motion and software-rendered fields are drawn once and left still. */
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
