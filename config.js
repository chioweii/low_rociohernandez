// CONFIG

const CONFIG = {
  gridSize: 40,

  circles: {
    max: 15, //this is the quzentity of circles i add on my screen when i click down
    damping: 0.94,
    maxSpeed: 3.2,
    influenceRadius: 80,
    flowStrength: 0.12,
    flowMemory: 0.34,
    fadeIn: 0.035,
    stopThreshold: 0.008,
    fadeOutTime: 0, // my fade out time

    //this is what calculates the birst distances of my circlwe it usually is calculated with the radious
    // and the min and max distances while being multiplied
    burst: {
      interval: 180,
      minDistance: 1.8,
      maxDistance: 5,
    },

    //my two type of circles that are being generated at the burst
    presets: [
      {
        radius: 12,
        fill: "rgba(209,109,154,0.18)",
        stroke: "rgba(209,109,154,0.90)",
      },
      {
        radius: 20,
        fill: "rgba(209,109,154,0.12)",
        stroke: "rgba(209,109,154,0.95)",
      },
    ],
  },

  zones: {
    labels: ["ORGAN", "PAD", "GTR 3"],
    volume: 0.5,
    ease: 0.08,
  },

  arp: {
    idleVolume: 0.12,
    clickVolume: 0.1,
    ease: 0.08,
  },
};
