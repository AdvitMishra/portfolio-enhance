export interface WebGLCapabilities {
  supported: boolean;
  isSoftwareGl: boolean;
}

let cachedCapabilities: WebGLCapabilities | null = null;

export function detectWebGLCapabilities(): WebGLCapabilities {
  if (cachedCapabilities) return cachedCapabilities;
  if (typeof document === 'undefined') {
    cachedCapabilities = { supported: false, isSoftwareGl: false };
    return cachedCapabilities;
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

    if (!gl) {
      cachedCapabilities = { supported: false, isSoftwareGl: false };
      return cachedCapabilities;
    }

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    const isSoftwareGl =
      /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);

    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedCapabilities = { supported: true, isSoftwareGl };
    return cachedCapabilities;
  } catch {
    cachedCapabilities = { supported: false, isSoftwareGl: false };
    return cachedCapabilities;
  }
}

export function hasFineHoverPointer(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(pointer: fine) and (hover: hover)').matches;
}
