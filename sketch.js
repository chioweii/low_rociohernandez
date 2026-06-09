// GLOBALS

let lowImage;
let lowMask;
let showLowIntro = true;
let lowIntroStartedAt = 0;
let lowIntroDuration = 5000;

let forces = [];
let flowPoints = [];
let placedCircles = [];

let arpSound;
let instrumentSounds;

let arpVolume = CONFIG.arp.idleVolume;
let zoneVolumes = Array(CONFIG.zones.labels.length).fill(0);

let burst = {
  active: false,
  origin: null,
  pending: 0,
  nextSpawn: 0,
  zone: 0,
};

// PRELOAD

function preload() {
  soundFormats("mp3", "wav");

  lowImage = loadImage(
    "low.png",
    () => console.log("low image loaded"),
    () => console.log("low image NOT loaded"),
  );

  arpSound = loadSound("sound/arp.mp3");

  instrumentSounds = createSoundGroup([
    loadSound("multi-track/apes/organ_07.wav"),
    loadSound("multi-track/apes/pad_60.wav"),
    loadSound("multi-track/apes/gtr3_32.wav"),
  ]);
}

// SETUP

function setup() {
  createCanvas(windowWidth, windowHeight);
  frameRate(60);

  // paint an initial background to avoid a white flash before draw() runs
  background(0, 0, 180);

  arpSound.playMode("restart");
  arpSound.setVolume(CONFIG.arp.idleVolume);

  buildForceGrid();

  createLowMask();
  lowIntroStartedAt = millis();
}

// DRAW

function draw() {
  const pulse = map(sin(frameCount * 0.04), -1, 1, 0.4, 1.2);

  background(0, 0, 180, 100 + pulse * 2);

  if (showLowIntro && millis() - lowIntroStartedAt > lowIntroDuration) {
    showLowIntro = false;
  }

  emitBurst();
  drawZones(pulse);

  updateForces(pulse);
  drawForces(pulse);

  updateCircles(pulse);
  drawCircles(pulse);

  removeFinishedCircles();

  updateArpAudio();
  updateZoneAudio();
}

//MY TEXT MASK
function createLowMask() {
  lowMask = createGraphics(width, height);
  lowMask.pixelDensity(1);
  lowMask.background(255);

  const imageWidth = width * 0.95; // the sizes of my low png // the rotation is in force.draw
  const imageHeight = imageWidth * (lowImage.height / lowImage.width);
  // this is where iincreased scale so the low.png appears larger on screen

  lowMask.imageMode(CENTER);
  lowMask.image(lowImage, width / 2, height / 2, imageWidth, imageHeight); //for the center of the canvas

  lowMask.loadPixels();
}

function isBlackPixelOnLowMask(x, y) {
  if (!lowMask) return false;

  const px = floor(constrain(x, 0, width - 1));
  const py = floor(constrain(y, 0, height - 1));

  const col = lowMask.get(px, py);

  const r = col[0];
  const g = col[1];
  const b = col[2];

  return r < 120 && g < 120 && b < 120;
}

// FORCE GRID
//here im creating my gride that is going to influence the movement of the circles created with the click
//it creates update and then draw

function buildForceGrid() {
  forces = [];

  const spacingX = width / CONFIG.gridSize;
  const spacingY = height / CONFIG.gridSize;

  for (let x = 0; x <= width; x += spacingX) {
    for (let y = 0; y <= height; y += spacingY) {
      forces.push(new Force(x, y));
    }
  }
}

function updateForces(pulse) {
  for (const force of forces) {
    force.update(pulse);
  }
}

function drawForces(pulse) {
  strokeWeight(3);

  for (const force of forces) {
    force.draw(pulse);
  }
}

// FLOW

function getFlowVector(x, y) {
  const total = createVector(0, 0);

  for (const force of forces) {
    const d = dist(x, y, force.pos.x, force.pos.y);

    if (d < CONFIG.circles.influenceRadius * 1.5) {
      const strength = map(
        d,
        0,
        CONFIG.circles.influenceRadius * 1.5,
        1,
        0,
        true,
      );

      total.add(force.mag.copy().mult(strength));
    }
  }

  if (total.mag() > CONFIG.circles.maxSpeed) {
    total.setMag(CONFIG.circles.maxSpeed);
  }

  return total;
}

// BURST

function startBurst(x, y) {
  burst.active = true;
  burst.origin = createVector(x, y);
  burst.pending = CONFIG.circles.max;
  burst.nextSpawn = millis();
  burst.zone = getZoneIndex(x);
}

function emitBurst() {
  if (!burst.active || !burst.origin) return;
  if (millis() < burst.nextSpawn) return;

  if (placedCircles.length >= CONFIG.circles.max) {
    burst.nextSpawn = millis() + CONFIG.circles.burst.interval;
    return;
  }

  if (burst.pending <= 0) {
    burst.pending = CONFIG.circles.max;
  }

  const circleItem = createBurstCircle();

  if (circleItem) {
    placedCircles.push(circleItem);
    burst.pending--;
  }

  burst.nextSpawn =
    millis() +
    random(
      CONFIG.circles.burst.interval * 0.85,
      CONFIG.circles.burst.interval * 1.15,
    );
}

// INTERACTION

function mousePressed() {
  showLowIntro = false;
  startAudio();

  placedCircles = [];

  startBurst(mouseX, mouseY);
}

function mouseReleased() {
  burst.active = false;
}

function mouseDragged() {
  startAudio();

  const dir = createVector(mouseX - pmouseX, mouseY - pmouseY);

  flowPoints.push({
    x: mouseX,
    y: mouseY,
    dir,
  });

  if (flowPoints.length > 300) {
    flowPoints.shift();
  }
}

function touchStarted() {
  startAudio();
}

// REsizing the window

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);

  buildForceGrid();

  createLowMask();

  for (const c of placedCircles) {
    c.x = constrain(c.x, c.radius, width - c.radius);

    c.y = constrain(c.y, c.radius, height - c.radius);
  }
}
