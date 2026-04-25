/**
 * Performance optimizer for adaptive rendering
 */

export type QualityTier = "low" | "mid" | "high";

export interface QualitySettings {
  pixelRatio: number;
  shadows: boolean;
  antialias: boolean;
  particleCount: number;
  asteroidCount: number;
  textureQuality: "1k" | "2k";
  powerPreference: WebGLPowerPreference;
  maxLights: number;
  enablePostProcessing: boolean;
  sphereSegments: number;
  shadowMapSize: number;
}

export interface DeviceCapabilities {
  isMobile: boolean;
  isLowEnd: boolean;
  devicePixelRatio: number;
  hardwareConcurrency: number;
  deviceMemory: number;
  gpuTier: QualityTier;
  gpuRenderer: string;
  supportsWebGL2: boolean;
}

/**
 * Detects device capabilities including GPU, mobile detection, and WebGL support
 */
export const getDeviceCapabilities = (): DeviceCapabilities => {
  if (typeof window === "undefined") {
    return {
      isMobile: false,
      isLowEnd: false,
      devicePixelRatio: 1,
      hardwareConcurrency: 2,
      deviceMemory: 4,
      gpuTier: "high",
      gpuRenderer: "",
      supportsWebGL2: false,
    };
  }

  const isMobile =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent,
    ) || window.innerWidth < 768;
  const devicePixelRatio = window.devicePixelRatio || 1;
  const hardwareConcurrency = navigator.hardwareConcurrency || 2;

  // Cast navigator to any because deviceMemory is non-standard (Chrome-only)
  const deviceMemory = (navigator as any).deviceMemory || 4;

  let gpuRenderer = "";
  let gpuTier: QualityTier = "high";
  let supportsWebGL2 = false;

  try {
    const canvas = document.createElement("canvas");
    const gl = (canvas.getContext("webgl2") || canvas.getContext("webgl")) as
      | WebGLRenderingContext
      | WebGL2RenderingContext
      | null;

    if (gl) {
      supportsWebGL2 = gl instanceof WebGL2RenderingContext;
      const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
      if (debugInfo) {
        gpuRenderer = gl
          .getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
          .toLowerCase();
      }

      const lowTierGPUs = [
        "intel",
        "mesa",
        "swiftshader",
        "llvmpipe",
        "virtualbox",
        "mali-4",
        "adreno 3",
        "adreno 4",
      ];
      const midTierGPUs = [
        "mali-g",
        "adreno 5",
        "adreno 6",
        "intel iris",
        "apple gpu",
      ];

      if (lowTierGPUs.some((g) => gpuRenderer.includes(g))) {
        gpuTier = "low";
      } else if (midTierGPUs.some((g) => gpuRenderer.includes(g))) {
        gpuTier = "mid";
      }

      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  } catch (e) {
    console.error("WebGL Detection Failed", e);
  }

  const isLowEnd =
    gpuTier === "low" || hardwareConcurrency <= 4 || deviceMemory <= 2;

  return {
    isMobile,
    isLowEnd,
    devicePixelRatio,
    hardwareConcurrency,
    deviceMemory,
    gpuTier,
    gpuRenderer,
    supportsWebGL2,
  };
};

const QUALITY_TIERS: Record<QualityTier, QualitySettings> = {
  low: {
    pixelRatio: 1,
    shadows: false,
    antialias: false,
    particleCount: 300,
    asteroidCount: 150,
    textureQuality: "1k",
    powerPreference: "low-power",
    maxLights: 1,
    enablePostProcessing: false,
    sphereSegments: 16,
    shadowMapSize: 512,
  },
  mid: {
    pixelRatio: 1.5,
    shadows: false,
    antialias: true,
    particleCount: 600,
    asteroidCount: 350,
    textureQuality: "2k",
    powerPreference: "default",
    maxLights: 2,
    enablePostProcessing: false,
    sphereSegments: 24,
    shadowMapSize: 1024,
  },
  high: {
    pixelRatio: 2,
    shadows: true,
    antialias: true,
    particleCount: 1500,
    asteroidCount: 800,
    textureQuality: "2k",
    powerPreference: "high-performance",
    maxLights: 3,
    enablePostProcessing: true,
    sphereSegments: 32,
    shadowMapSize: 2048,
  },
};

export const getOptimalSettings = () => {
  const capabilities = getDeviceCapabilities();
  let tier: QualityTier;

  if (capabilities.isLowEnd) {
    tier = "low";
  } else if (capabilities.isMobile || capabilities.gpuTier === "mid") {
    tier = "mid";
  } else {
    tier = "high";
  }

  const settings = { ...QUALITY_TIERS[tier] };
  settings.pixelRatio = Math.min(
    settings.pixelRatio,
    capabilities.devicePixelRatio,
  );

  return {
    ...settings,
    tier,
    capabilities,
  };
};

/**
 * Adaptive FPS monitor
 */
interface FPSMonitorOptions {
  targetFPS?: number;
  sampleSize?: number;
  onDowngrade?: (fps: number) => void;
  onUpgrade?: (fps: number) => void;
}

export class FPSMonitor {
  private targetFPS: number;
  private sampleSize: number;
  private frameTimes: number[] = [];
  private lastTime: number = 0;
  private cooldown: number = 0;
  private onDowngrade?: (fps: number) => void;
  private onUpgrade?: (fps: number) => void;

  constructor({
    targetFPS = 55,
    sampleSize = 60,
    onDowngrade,
    onUpgrade,
  }: FPSMonitorOptions = {}) {
    this.targetFPS = targetFPS;
    this.sampleSize = sampleSize;
    this.onDowngrade = onDowngrade;
    this.onUpgrade = onUpgrade;
  }

  tick(now: number) {
    if (this.lastTime > 0) {
      const delta = now - this.lastTime;
      if (delta > 0) {
        this.frameTimes.push(delta);
        if (this.frameTimes.length > this.sampleSize) {
          this.frameTimes.shift();
        }
      }
    }
    this.lastTime = now;

    if (this.cooldown > 0) {
      this.cooldown--;
      return;
    }

    if (this.frameTimes.length >= this.sampleSize) {
      const avgDelta =
        this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
      const avgFPS = avgDelta > 0 ? 1 / avgDelta : 60;

      if (avgFPS < this.targetFPS * 0.7 && this.onDowngrade) {
        this.onDowngrade(avgFPS);
        this.cooldown = 180;
        this.frameTimes = [];
      } else if (avgFPS > this.targetFPS * 1.1 && this.onUpgrade) {
        this.onUpgrade(avgFPS);
        this.cooldown = 300;
        this.frameTimes = [];
      }
    }
  }

  getAverageFPS(): number {
    if (this.frameTimes.length < 10) return 0;
    const avgDelta =
      this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
    return avgDelta > 0 ? 1 / avgDelta : 0;
  }
}
