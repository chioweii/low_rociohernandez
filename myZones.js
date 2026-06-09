// ZONES

function drawZones(pulse) {
  const count = CONFIG.zones.labels.length;
  const zoneWidth = width / count; //this is going to be th ewidth of my zones

  noStroke();

  for (let i = 0; i < count; i++) {
    const x = i * zoneWidth;

    fill(255, 255, 255, 10 + pulse * 6);
    rect(x, 0, zoneWidth, height);

    fill(209, 109, 154, 10);
    rect(x, 0, zoneWidth, height);

    // fill(255, 255, 255, 140);

    textAlign(CENTER, TOP);
    textSize(12);

    text(CONFIG.zones.labels[i], x + zoneWidth / 2, 10);
  }

  // stroke(255, 255, 255, 70);

  for (let i = 1; i < count; i++) {
    line(zoneWidth * i, 0, zoneWidth * i, height);
  }
}

//HERE I DECIDED WHERE THE obejct belongs
function getZoneIndex(x) {
  return constrain(
    floor((x / width) * CONFIG.zones.labels.length),
    0,
    CONFIG.zones.labels.length - 1,
  );
}
