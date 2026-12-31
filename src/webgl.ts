/** three.js needs WebGL 2. Checked once, on a throwaway canvas. */
export const hasWebGL = (() => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    // Browsers limit how many of these can be open, so give it back
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return gl !== null
  } catch {
    return false
  }
})()
