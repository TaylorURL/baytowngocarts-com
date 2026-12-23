// Renderer names that mean no GPU (SwiftShader, llvmpipe, and similar).
// They draw shaders on the page's main thread.
export const SOFTWARE_RENDERER =
  /swiftshader|llvmpipe|softpipe|software|basic render/i;
