"use client";

import React from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlanetConfig } from "@/constants/planet-data";
import { xrStore } from "./solar-system";
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Smartphone, 
  Eye, 
  EyeOff, 
  Info, 
  Sparkles, 
  X, 
  Compass,
  Minimize2,
  Maximize2
} from "lucide-react";

interface SolarSystemControlsProps {
  selectedPlanet: PlanetConfig | null;
  setSelectedPlanet: (planet: PlanetConfig | null) => void;
  speedMultiplier: number;
  setSpeedMultiplier: (speed: number) => void;
  showOrbits: boolean;
  setShowOrbits: (show: boolean) => void;
  isPaused: boolean;
  setIsPaused: (paused: boolean) => void;

  // AR States
  isArActive: boolean;
  setIsArActive: (active: boolean) => void;
  arTargetType: "all" | "planet";
  setArTargetType: (type: "all" | "planet") => void;
  arSelectedPlanetName: string;
  setArSelectedPlanetName: (name: string) => void;
  isArPlaced: boolean;
  setIsArPlaced: (placed: boolean) => void;
  isSurfaceDetected: boolean;
}

export default function SolarSystemControls({
  selectedPlanet,
  setSelectedPlanet,
  speedMultiplier,
  setSpeedMultiplier,
  showOrbits,
  setShowOrbits,
  isPaused,
  setIsPaused,
  isArActive,
  setIsArActive,
  arTargetType,
  setArTargetType,
  arSelectedPlanetName,
  setArSelectedPlanetName,
  isArPlaced,
  setIsArPlaced,
  isSurfaceDetected,
}: SolarSystemControlsProps) {

  const [isMobile, setIsMobile] = React.useState(false);
  const [isMinimized, setIsMinimized] = React.useState(false);

  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  React.useEffect(() => {
    if (selectedPlanet) {
      setIsMinimized(false);
    }
  }, [selectedPlanet]);

  // Formatting utility
  const formatNumber = (num: number) => {
    return num.toLocaleString("id-ID");
  };

  const handleStartRealAr = (type: "all" | "planet", planetName?: string) => {
    setArTargetType(type);
    if (type === "planet" && planetName) {
      setArSelectedPlanetName(planetName);
    }
    setIsArPlaced(false);
    setSelectedPlanet(null); // Close the planet details sheet

    // Request immersive-ar session using @react-three/xr store
    xrStore.enterAR().catch((err) => {
      console.error("Gagal memulai sesi AR nyata:", err);
      // Fallback: enter simulated AR on desktop for testing
      setIsArActive(true);
    });
  };

  const handleExitAr = () => {
    // End the active WebXR session programmatically via the store
    const session = xrStore.getState().session;
    if (session) {
      session.end().catch((err) => {
        console.error("Gagal mengakhiri sesi AR:", err);
      });
    }
    setIsArActive(false);
    setIsArPlaced(false);
  };

  return (
    <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-4 sm:p-6 select-none font-sans">
      
      {/* 1. TOP ROW: Title & Status (Left) | Direct AR Trigger (Right) */}
      {!isArActive ? (
        <div className="flex justify-between items-center w-full gap-3">
          {/* Title Card (Compact) */}
          <div className="flex items-center gap-1.5 p-3 rounded-xl bg-black/60 border border-zinc-800/50 backdrop-blur-md pointer-events-auto shadow-lg">
            <Compass className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500 animate-spin-slow" />
            <h1 className="text-xs sm:text-sm font-bold tracking-wider text-zinc-100 uppercase">
              Simulasi Tata Surya
            </h1>
          </div>

          {/* AR Mode Trigger (Direct launch for entire Solar System) */}
          <Button
            variant="outline"
            className="h-8 sm:h-9 px-2.5 sm:px-3 bg-orange-600 hover:bg-orange-500 text-white border-none rounded-lg font-semibold text-[10px] sm:text-xs flex items-center gap-1 sm:gap-1.5 shadow-[0_0_15px_rgba(249,115,22,0.3)] transition-all pointer-events-auto cursor-pointer"
            onClick={() => handleStartRealAr("all")}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>AR Tata Surya</span>
          </Button>
        </div>
      ) : (
        /* AR MODE HUD (TOP BAR) */
        <div className="flex justify-between items-center w-full gap-2">
          <div className="flex items-center gap-1.5 p-2 sm:p-3 rounded-lg bg-black/85 border border-zinc-800 backdrop-blur-md pointer-events-auto">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
            </span>
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-orange-400">
              WebXR AR Kamera Aktif
            </span>
          </div>

          <Button
            variant="outline"
            className="h-8 sm:h-9 px-2.5 sm:px-3 bg-zinc-900/80 hover:bg-zinc-800 border-zinc-800 text-zinc-100 hover:text-white pointer-events-auto rounded-lg text-[10px] sm:text-xs flex items-center gap-1 cursor-pointer"
            onClick={handleExitAr}
          >
            <X className="w-4 h-4" />
            <span>Keluar AR</span>
          </Button>
        </div>
      )}

      {/* 2. CENTER SCREEN: AR HUD TARGETING INSTRUCTIONS */}
      {isArActive && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-3 sm:gap-4 text-center max-w-[280px] sm:max-w-sm pointer-events-none px-4">
          {!isArPlaced ? (
            <>
              {/* Reticle / Scanning Rings */}
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border border-orange-500/20 animate-ping" />
                <div className="absolute w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-dashed border-orange-500/40 animate-spin-slow" />
                <div className="absolute w-6 h-6 sm:w-8 sm:h-8 rounded-full border border-orange-500/60" />
                <Smartphone className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500 animate-pulse" />
              </div>
              
              <div className="p-3 sm:p-4 rounded-xl bg-black/85 border border-orange-500/30 shadow-[0_0_20px_rgba(249,115,22,0.15)] backdrop-blur-md">
                <p className="text-[10px] sm:text-xs font-bold text-orange-400 uppercase tracking-wider mb-0.5">
                  {isSurfaceDetected ? "Permukaan Terdeteksi" : "Memindai Area..."}
                </p>
                <p className="text-xs text-zinc-300 font-medium leading-normal">
                  {isSurfaceDetected 
                    ? "Ketuk layar HP pada posisi reticle target untuk menaruh model." 
                    : "Gerakkan kamera HP perlahan ke arah lantai untuk mendeteksi permukaan."}
                </p>
              </div>
            </>
          ) : (
            <div className="p-3 sm:p-4 rounded-xl bg-black/85 border border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.15)] backdrop-blur-md animate-fade-in">
              <p className="text-[10px] sm:text-xs font-bold text-emerald-400 uppercase tracking-wider mb-0.5">
                Model Berhasil Ditempatkan
              </p>
              <p className="text-xs text-zinc-300 font-medium leading-normal">
                {arTargetType === "all" 
                  ? "Tata Surya miniatur telah dikunci pada ruangan nyata." 
                  : `Planet ${arSelectedPlanetName} telah dikunci pada ruangan nyata.`}
              </p>
            </div>
          )}
        </div>
      )}

      {/* 3. BOTTOM ROW: Unified Simulation Controls & Reset Placement */}
      <div className="flex flex-col items-center w-full gap-3">
        {isArActive && isArPlaced && (
          <Button
            variant="outline"
            className="pointer-events-auto bg-black/85 hover:bg-zinc-900 border-zinc-800 hover:border-zinc-700 text-white rounded-lg flex items-center gap-1.5 shadow-lg transition-all h-9 sm:h-10 px-3 sm:px-4 text-[10px] sm:text-xs font-medium cursor-pointer"
            onClick={() => setIsArPlaced(false)}
          >
            <RotateCcw className="w-3.5 h-3.5 text-orange-400" />
            <span>Atur Ulang Posisi (Reset)</span>
          </Button>
        )}

        {/* Combined Play, Pause, Orbit Toggle and Speed Tabs Panel */}
        {!isArActive && (
          <div className="flex items-center gap-1 sm:gap-2 p-1 sm:p-1.5 rounded-xl bg-black/75 border border-zinc-800 backdrop-blur-md pointer-events-auto shadow-xl max-w-full sm:max-w-fit mx-auto animate-in fade-in slide-in-from-bottom-4">
            
            {/* Show/Hide Orbits Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className={`h-8 w-8 text-zinc-300 hover:text-white dark:text-zinc-300 dark:hover:text-white rounded-lg hover:bg-zinc-800/50 dark:hover:bg-zinc-800/50 transition-all ${!showOrbits && "text-zinc-500 dark:text-zinc-500"}`}
              onClick={() => setShowOrbits(!showOrbits)}
              title={showOrbits ? "Sembunyikan Garis Orbit" : "Tampilkan Garis Orbit"}
            >
              {showOrbits ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </Button>

            {/* Separator */}
            <div className="w-px h-5 bg-zinc-800" />

            {/* Speed controller Tabs (Explicit light colored text for readability) */}
            <Tabs 
              value={
                speedMultiplier === 1 / 86400 ? "realtime" :
                speedMultiplier === 1 / 24 ? "1hour" :
                String(speedMultiplier)
              } 
              onValueChange={(val) => {
                if (val === "realtime") {
                  setSpeedMultiplier(1 / 86400);
                } else if (val === "1hour") {
                  setSpeedMultiplier(1 / 24);
                } else {
                  setSpeedMultiplier(Number(val));
                }
              }} 
              className="w-auto"
            >
              <TabsList className="bg-transparent border-0 text-zinc-400 p-0 rounded-lg flex gap-0.5 sm:gap-1">
                <TabsTrigger 
                  value="realtime" 
                  className="text-[10px] sm:text-xs py-1.5 px-2 sm:px-3 rounded-md text-zinc-300 hover:text-white dark:text-zinc-300 dark:hover:text-white data-[state=active]:bg-orange-600 data-[state=active]:text-white data-active:bg-orange-600 data-active:text-white dark:data-[state=active]:bg-orange-600 dark:data-[state=active]:text-white dark:data-active:bg-orange-600 dark:data-active:text-white transition-all font-semibold cursor-pointer"
                >
                  <span className="hidden sm:inline">Real-time</span>
                  <span className="inline sm:hidden">RT</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="1hour" 
                  className="text-[10px] sm:text-xs py-1.5 px-2 sm:px-3 rounded-md text-zinc-300 hover:text-white dark:text-zinc-300 dark:hover:text-white data-[state=active]:bg-orange-600 data-[state=active]:text-white data-active:bg-orange-600 data-active:text-white dark:data-[state=active]:bg-orange-600 dark:data-[state=active]:text-white dark:data-active:bg-orange-600 dark:data-active:text-white transition-all font-semibold cursor-pointer"
                >
                  <span className="hidden sm:inline">1 Jam/s</span>
                  <span className="inline sm:hidden">1J</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="1" 
                  className="text-[10px] sm:text-xs py-1.5 px-2 sm:px-3 rounded-md text-zinc-300 hover:text-white dark:text-zinc-300 dark:hover:text-white data-[state=active]:bg-orange-600 data-[state=active]:text-white data-active:bg-orange-600 data-active:text-white dark:data-[state=active]:bg-orange-600 dark:data-[state=active]:text-white dark:data-active:bg-orange-600 dark:data-active:text-white transition-all font-semibold cursor-pointer"
                >
                  <span className="hidden sm:inline">1 Hari/s</span>
                  <span className="inline sm:hidden">1H</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="7" 
                  className="text-[10px] sm:text-xs py-1.5 px-2 sm:px-3 rounded-md text-zinc-300 hover:text-white dark:text-zinc-300 dark:hover:text-white data-[state=active]:bg-orange-600 data-[state=active]:text-white data-active:bg-orange-600 data-active:text-white dark:data-[state=active]:bg-orange-600 dark:data-[state=active]:text-white dark:data-active:bg-orange-600 dark:data-active:text-white transition-all font-semibold cursor-pointer"
                >
                  <span className="hidden sm:inline">1 Minggu/s</span>
                  <span className="inline sm:hidden">1M</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="30" 
                  className="text-[10px] sm:text-xs py-1.5 px-2 sm:px-3 rounded-md text-zinc-300 hover:text-white dark:text-zinc-300 dark:hover:text-white data-[state=active]:bg-orange-600 data-[state=active]:text-white data-active:bg-orange-600 data-active:text-white dark:data-[state=active]:bg-orange-600 dark:data-[state=active]:text-white dark:data-active:bg-orange-600 dark:data-active:text-white transition-all font-semibold cursor-pointer"
                >
                  <span className="hidden sm:inline">1 Bulan/s</span>
                  <span className="inline sm:hidden">1B</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="365" 
                  className="text-[10px] sm:text-xs py-1.5 px-2 sm:px-3 rounded-md text-zinc-300 hover:text-white dark:text-zinc-300 dark:hover:text-white data-[state=active]:bg-orange-600 data-[state=active]:text-white data-active:bg-orange-600 data-active:text-white dark:data-[state=active]:bg-orange-600 dark:data-[state=active]:text-white dark:data-active:bg-orange-600 dark:data-active:text-white transition-all font-semibold cursor-pointer"
                >
                  <span className="hidden sm:inline">1 Tahun/s</span>
                  <span className="inline sm:hidden">1T</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {/* Separator */}
            <div className="w-px h-5 bg-zinc-800" />

            {/* Play / Pause Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className={`h-8 w-8 text-zinc-300 hover:text-white dark:text-zinc-300 dark:hover:text-white rounded-lg hover:bg-zinc-800/50 dark:hover:bg-zinc-800/50 transition-all ${isPaused && "text-orange-500 dark:text-orange-500"}`}
              onClick={() => setIsPaused(!isPaused)}
              title={isPaused ? "Mulai Simulasi" : "Hentikan Simulasi"}
            >
              {isPaused ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4 fill-current" />}
            </Button>
          </div>
        )}
      </div>

      {/* ========================================== */}
      {/* 4. SHEET PANEL: Selected Planet Information */}
      {/* ========================================== */}
      <Sheet 
        open={!!selectedPlanet && !isMinimized} 
        onOpenChange={(open) => !open && setSelectedPlanet(null)}
        modal={false}
      >
        <SheetContent 
          side={isMobile ? "bottom" : "right"} 
          showCloseButton={false}
          hideOverlay={true}
          onPointerDownOutside={(e) => e.preventDefault()}
          onInteractOutside={(e) => e.preventDefault()}
          className="w-full h-[45dvh] sm:h-full sm:max-w-md bg-zinc-950/95 border-t sm:border-t-0 sm:border-l border-zinc-800/80 rounded-t-2xl sm:rounded-t-none text-zinc-100 flex flex-col p-0 shadow-2xl backdrop-blur-md pointer-events-auto"
        >
          {selectedPlanet && (
            <div className="flex flex-col h-full overflow-y-auto">
              
              {/* Header Visual Block */}
              <div className="relative h-24 sm:h-44 bg-gradient-to-br from-zinc-800 to-zinc-950 flex flex-col justify-end p-4 sm:p-6 border-b border-zinc-800/80 overflow-hidden shrink-0">
                {/* Header Controls (Minimize & Close) */}
                <div className="absolute top-3 right-3 flex items-center gap-1 z-10">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-zinc-400 hover:text-white hover:bg-zinc-800/50 rounded-lg cursor-pointer transition-all pointer-events-auto"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsMinimized(true);
                    }}
                    title="Minimize Panel"
                  >
                    <Minimize2 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-zinc-400 hover:text-white hover:bg-zinc-800/50 rounded-lg cursor-pointer transition-all pointer-events-auto"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedPlanet(null);
                    }}
                    title="Batal Fokus"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                {/* Background ambient light based on planet */}
                <div 
                  className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full blur-3xl opacity-30" 
                  style={{
                    backgroundColor: 
                      selectedPlanet.name === "Sun" ? "#f97316" :
                      selectedPlanet.name === "Mercury" ? "#a1a1aa" :
                      selectedPlanet.name === "Venus" ? "#eab308" :
                      selectedPlanet.name === "Earth" ? "#3b82f6" :
                      selectedPlanet.name === "Mars" ? "#ef4444" :
                      selectedPlanet.name === "Jupiter" ? "#f59e0b" :
                      selectedPlanet.name === "Saturn" ? "#fbbf24" :
                      selectedPlanet.name === "Uranus" ? "#22d3ee" :
                      "#3b82f6" // Neptune
                  }}
                />

                <span className="text-[9px] sm:text-[10px] uppercase tracking-widest text-zinc-400 font-semibold mb-0.5 relative z-1">
                  {selectedPlanet.name === "Sun" ? "Bintang Pusat" : "Anggota Tata Surya"}
                </span>
                <SheetTitle className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-1.5 relative z-1">
                  {selectedPlanet.name}
                </SheetTitle>
                <div className="flex items-center gap-1.5 relative z-1 text-[11px] text-zinc-300">
                  <Info className="w-3.5 h-3.5 text-orange-400" />
                  <span>Detail Karakteristik Fisik & Orbit</span>
                </div>
              </div>

              {/* Description Body */}
              <div className="p-5 sm:p-6 flex flex-col gap-5 sm:gap-6 flex-1">
                <div>
                  <h3 className="text-[10px] sm:text-xs uppercase tracking-wider font-semibold text-zinc-400 mb-1.5">
                    Deskripsi
                  </h3>
                  <SheetDescription className="text-xs sm:text-sm text-zinc-300 leading-relaxed font-normal">
                    {selectedPlanet.description}
                  </SheetDescription>
                </div>

                {/* Direct Planet AR projection button */}
                <div className="mt-1">
                  <Button
                    className="w-full bg-orange-600 hover:bg-orange-500 text-white border-none rounded-lg font-bold text-xs h-9.5 flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(249,115,22,0.3)] transition-all cursor-pointer"
                    onClick={() => handleStartRealAr("planet", selectedPlanet.name)}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Proyeksikan Planet di AR</span>
                  </Button>
                </div>

                {/* Ring alert for Saturn */}
                {selectedPlanet.hasRing && (
                  <div className="flex gap-2.5 p-3 rounded-lg bg-orange-950/20 border border-orange-500/20 text-orange-300">
                    <Sparkles className="w-4 h-4 shrink-0 text-orange-400 mt-0.5" />
                    <p className="text-[11px] sm:text-xs leading-normal">
                      Memiliki sistem cincin yang spektakuler, terbuat terutama dari partikel es dengan sejumlah kecil puing berbatu dan debu.
                    </p>
                  </div>
                )}

                {/* Detail Parameters */}
                <div>
                  <h3 className="text-[10px] sm:text-xs uppercase tracking-wider font-semibold text-zinc-400 mb-2.5">
                    Parameter Fisik & Orbit
                  </h3>
                  <div className="grid grid-cols-1 gap-2">
                    
                    {/* Parameter Row */}
                    <div className="flex justify-between items-center py-1.5 sm:py-2 px-3 sm:px-3.5 rounded-lg bg-zinc-900/50 border border-zinc-900 text-xs sm:text-sm">
                      <span className="text-zinc-400">Diameter</span>
                      <span className="font-semibold text-zinc-100">
                        {formatNumber(selectedPlanet.diameterKm)} km
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-1.5 sm:py-2 px-3 sm:px-3.5 rounded-lg bg-zinc-900/50 border border-zinc-900 text-xs sm:text-sm">
                      <span className="text-zinc-400">Jarak dari Matahari</span>
                      <span className="font-semibold text-zinc-100">
                        {selectedPlanet.name === "Sun" 
                          ? "0 Mkm (Pusat)" 
                          : `${formatNumber(selectedPlanet.distanceMKm)} Mkm`
                        }
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-1.5 sm:py-2 px-3 sm:px-3.5 rounded-lg bg-zinc-900/50 border border-zinc-900 text-xs sm:text-sm">
                      <span className="text-zinc-400">Periode Orbit</span>
                      <span className="font-semibold text-zinc-100">
                        {selectedPlanet.name === "Sun" 
                          ? "N/A" 
                          : `${formatNumber(selectedPlanet.orbitalPeriodDays)} Hari Bumi`
                        }
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-1.5 sm:py-2 px-3 sm:px-3.5 rounded-lg bg-zinc-900/50 border border-zinc-900 text-xs sm:text-sm">
                      <span className="text-zinc-400">Kemiringan Sumbu</span>
                      <span className="font-semibold text-zinc-100">
                        {(selectedPlanet.axialTilt * 180 / Math.PI).toFixed(2)}°
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-1.5 sm:py-2 px-3 sm:px-3.5 rounded-lg bg-zinc-900/50 border border-zinc-900 text-xs sm:text-sm">
                      <span className="text-zinc-400">Kecepatan Rotasi</span>
                      <span className="font-semibold text-zinc-100">
                        {selectedPlanet.rotationSpeed} rad/s
                      </span>
                    </div>

                  </div>
                </div>
              </div>

              {/* Close Footer Action */}
              <div className="p-4 sm:p-6 border-t border-zinc-900 mt-auto bg-zinc-950 flex justify-end">
                <Button 
                  variant="secondary"
                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border-none rounded-lg text-xs"
                  onClick={() => setSelectedPlanet(null)}
                >
                  Tutup Panel
                </Button>
              </div>

            </div>
          )}
        </SheetContent>
      </Sheet>

      {selectedPlanet && isMinimized && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 sm:translate-x-0 w-[calc(100%-2rem)] sm:w-auto max-w-sm sm:max-w-none sm:bottom-6 sm:right-6 sm:left-auto pointer-events-auto bg-black/85 border border-zinc-800 backdrop-blur-md rounded-xl p-3 flex items-center justify-between sm:justify-start gap-3 shadow-2xl z-50 animate-in fade-in slide-in-from-bottom-2">
          <div className="flex flex-col">
            <span className="text-[9px] uppercase tracking-wider text-zinc-400 font-semibold">
              Fokus Kamera
            </span>
            <span className="text-xs font-bold text-white">
              {selectedPlanet.name}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              className="h-8 px-2.5 bg-orange-600 hover:bg-orange-500 text-white border-none rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer"
              onClick={() => setIsMinimized(false)}
            >
              <Maximize2 className="w-3 h-3" />
              <span>Buka Info</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800/50 transition-all cursor-pointer"
              onClick={() => {
                setSelectedPlanet(null);
                setIsMinimized(false);
              }}
              title="Batal Fokus"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

    </div>
  );
}
