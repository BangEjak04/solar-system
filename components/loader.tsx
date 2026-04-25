"use client";

import { Html, useProgress } from "@react-three/drei";
import { useEffect, useState } from "react";

export function Loader() {
  const { progress } = useProgress();
  const [show, setShow] = useState(true);

  useEffect(() => {
    if (progress === 100) {
      const timer = setTimeout(() => setShow(false), 500);
      return () => clearTimeout(timer);
    }
  }, [progress]);

  if (!show) return null;

  return (
    <Html center>
      <div className="flex flex-col items-center justify-center w-screen h-screen bg-zinc-950 transition-opacity duration-1000">
        <div className="relative flex flex-col items-center">
          <span className="text-5xl font-black text-white italic tabular-nums mb-4 tracking-tighter">
            {progress.toFixed(0)}%
          </span>

          <div className="w-48 h-0.5 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 transition-all duration-300 ease-out shadow-[0_0_15px_rgba(99,102,241,0.5)]"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="mt-4 text-zinc-500 text-xs uppercase tracking-[0.2em] animate-pulse">
            Initializing Engine
          </p>
        </div>
      </div>
    </Html>
  );
}
