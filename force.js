// FORCE CLASS

class Force {
  constructor(x, y) {
    this.pos = createVector(x, y);
    this.mag = createVector(0, 0);
  }

  update(pulse) {
    const total = createVector(0, 0);

    if (showLowIntro) {
      const isBlack = isBlackPixelOnLowMask(this.pos.x, this.pos.y);

      if (isBlack) {
        total.set(0, 26 + pulse * 10);
      } else {
        total.set(0, 0);
      }

      this.mag.lerp(total, 0.2);
      return;
    }

    for (const p of flowPoints) {
      const d = dist(this.pos.x, this.pos.y, p.x, p.y);
      // this is the area of influence of the flow points radius
      const radius = 240;

      if (d < radius) {
        const strength = map(d, 0, radius, 1, 0);

        const v = p.dir.copy().normalize();

        v.mult(strength * (4 + pulse * 9));

        total.add(v);
      }
    }

    this.mag.lerp(total, 0.12);
  }

  draw(pulse) {
    let len = 4 + pulse * 13;

    const angle = atan2(this.mag.y, this.mag.x);

    const x2 = this.pos.x + cos(angle) * len;

    const y2 = this.pos.y + sin(angle) * len;

    const speed = this.mag.mag();
    //low mask degree
    // if (showLowIntro && isBlackPixelOnLowMask(this.pos.x, this.pos.y)) {
    //   // keep the same visual length as normal forces but point straight down
    //   const introAngle = PI / 2;

    //   const introX2 = this.pos.x + cos(introAngle) * len;
    //   const introY2 = this.pos.y + sin(introAngle) * len;

    //   stroke(243, 206, 51, 240);
    //   strokeWeight(4);
    //   noFill();

    //   circle(this.pos.x, this.pos.y, 5);
    //   line(this.pos.x, this.pos.y, introX2, introY2);

    //   return;
    // }

    if (speed < 0.05) {
      stroke(243, 206, 51, 180);
    } else {
      const mix = map(speed, 0, 34, 0, 1, true);

      const active = lerpColor(color(255), color(209, 109, 154), mix);

      stroke(
        red(active),
        green(active),
        blue(active),
        constrain(map(speed, 0, 34, 90, 220) + pulse * 20, 0, 255),
      );
    }

    noFill();

    circle(this.pos.x, this.pos.y, 4);

    line(this.pos.x, this.pos.y, x2, y2);
  }
}
