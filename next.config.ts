import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: [
    "10.101.9.240",
    "192.168.8.176",
    "10.101.10.184",
    "10.50.151.230",
    "192.168.0.131",
    "192.168.1.102",
  ],
};

export default nextConfig;
