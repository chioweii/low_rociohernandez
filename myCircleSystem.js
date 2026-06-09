// CIRCLES

function updateCircles(pulse) {
  for (const c of placedCircles) {
    const flow = getFlowVector(c.x, c.y);

    if (flow.mag() > 0.01) {
      c.flow.lerp(flow, CONFIG.circles.flowMemory);
    } else {
      c.flow.mult(0.985);
    }

    c.vel.lerp(flow, CONFIG.circles.flowStrength);
    c.vel.add(c.flow.copy().mult(0.16));

    c.vel.mult(CONFIG.circles.damping);

    c.x += c.vel.x;
    c.y += c.vel.y;

    c.fade = min(1, c.fade + CONFIG.circles.fadeIn);
  }

  separateCircles();
}

function drawCircles(pulse) {
  for (const c of placedCircles) {
    const speed = c.vel.mag();
    const zone = getZoneIndex(c.x);

    let drawX = c.x;
    let drawY = c.y;
    let sizeEffect = 1;
    let opacityEffect = 1;
    //my circles reactions to zones
    // ORGAN area: circles shake a little
    // ORGAN area: circles appear and disappear
    if (zone === 0) {
      opacityEffect = map(sin(frameCount * 0.06 + c.x * 0.02), -1, 1, 0, 1);
    }

    // PAD area: circles get bigger and smaller
    if (zone === 1) {
      sizeEffect = map(sin(frameCount * 0.03), -1, 1, 0.85, 2.35);
    }

    // GTR 3 area: circles become lighter and darker pink
    let pinkShift = 0;

    //this makes the circle get stretched like guitar cords
    let stretchX = 1;
    let stretchY = 1;
    let rotationEffect = 0;

    if (zone === 2) {
      opacityEffect = map(sin(frameCount * 0.08), -1, 1, 0.4, 1);

      pinkShift = map(sin(frameCount * 0.08), -1, 1, 0, 80);

      //this is the speed and the amount of the stretch
      stretchX = map(sin(frameCount * 0.03 + c.x * 0.02), -1, 1, 0.2, 3.0);

      stretchY = map(sin(frameCount * 0.08 + c.y * 0.02), -1, 1, 1.6, 0.45);

      rotationEffect = atan2(c.vel.y, c.vel.x);
    }

    const halo = c.radius * (1.12 + pulse * 0.08 + speed * 0.06) * sizeEffect;

    const glow = map(speed, 0, CONFIG.circles.maxSpeed, 0.08, 0.26, true);

    stroke(
      red(c.fillColor),
      green(c.fillColor),
      blue(c.fillColor),
      220 * c.fade * opacityEffect,
    );
    strokeWeight(2);

    fill(
      min(255, red(c.fillColor) + pinkShift),
      min(255, green(c.fillColor) + pinkShift),
      min(255, blue(c.fillColor) + pinkShift),
      alpha(c.fillColor) * (1 + glow) * c.fade * opacityEffect,
    );

    push();
    translate(drawX, drawY);
    rotate(rotationEffect);
    ellipse(0, 0, halo * 2 * stretchX, halo * 2 * stretchY);
    pop();
  }
}

function removeFinishedCircles() {
  for (let i = placedCircles.length - 1; i >= 0; i--) {
    const c = placedCircles[i];

    const margin = c.radius * 3;

    if (c.vel.mag() < CONFIG.circles.stopThreshold) {
      c.stoppedAt ||= millis();

      if (millis() - c.stoppedAt > CONFIG.circles.fadeOutTime) {
        placedCircles.splice(i, 1);
        continue;
      }
    } else {
      c.stoppedAt = 0;
    }

    const offscreen =
      c.x < -margin ||
      c.x > width + margin ||
      c.y < -margin ||
      c.y > height + margin;

    if (offscreen) {
      placedCircles.splice(i, 1);
    }
  }
}

// this is my circle burst ranges
function createBurstCircle() {
  const preset = random(CONFIG.circles.presets);

  const angle = random(TWO_PI);

  //my random distance for the burst check on confg for the min and max
  const distance = random(
    preset.radius * CONFIG.circles.burst.minDistance,
    preset.radius * CONFIG.circles.burst.maxDistance,
  );

  const x = burst.origin.x + cos(angle) * distance;

  const y = burst.origin.y + sin(angle) * distance;

  return {
    x,
    y,
    radius: preset.radius,
    fillColor: color(preset.fill),
    stroke: preset.stroke,

    vel: p5.Vector.fromAngle(angle).mult(random(1.4, 3.4)),

    flow: createVector(0, 0),

    fade: 0,
    stoppedAt: 0,
  };
}

// PHYSICS

function separateCircles() {
  for (let i = 0; i < placedCircles.length; i++) {
    for (let j = i + 1; j < placedCircles.length; j++) {
      const a = placedCircles[i];
      const b = placedCircles[j];

      const dx = b.x - a.x;
      const dy = b.y - a.y;

      const distance = sqrt(dx * dx + dy * dy);

      const minDistance = a.radius + b.radius + 4;

      if (distance > 0 && distance < minDistance) {
        const overlap = minDistance - distance;

        const pushX = (dx / distance) * overlap * 0.5;

        const pushY = (dy / distance) * overlap * 0.5;

        a.x -= pushX;
        a.y -= pushY;

        b.x += pushX;
        b.y += pushY;
      }
    }
  }
}
