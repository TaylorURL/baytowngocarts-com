// Renderer names that mean no GPU (SwiftShader, llvmpipe, and similar).
// They draw shaders on the page's main thread.
export const SOFTWARE_RENDERER =
  /swiftshader|llvmpipe|softpipe|software|basic render/i;

/* True when WebGL draws in software; callers then draw one frame and stop animating. */
export function drawsInSoftware(gl) {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = info
    ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL)
    : gl.getParameter(gl.RENDERER);
  return SOFTWARE_RENDERER.test(String(renderer || ""));
}
