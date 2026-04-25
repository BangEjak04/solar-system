"use client";

import dynamic from "next/dynamic";
import { Suspense } from "react";

const SolarSystem = dynamic(() => import("@/components/solar-system"), {
  ssr: false,
});

export default function Page() {
  return (
    <div className="h-dvh w-dvw">
      <Suspense>
        <SolarSystem />
      </Suspense>
    </div>
  );
}
