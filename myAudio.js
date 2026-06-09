// AUDIO

function startAudio() {
  userStartAudio();

  if (!arpSound.isPlaying()) {
    arpSound.loop();
  }

  if (!instrumentSounds.isPlaying()) {
    instrumentSounds.loop();
    instrumentSounds.setVolume(0);
  }
}

function updateArpAudio() {
  if (mouseIsPressed) {
    arpVolume = lerp(arpVolume, CONFIG.arp.clickVolume, CONFIG.arp.ease);

    if (!arpSound.isPlaying()) {
      arpSound.loop();
    }
  } else {
    arpVolume = lerp(arpVolume, 0, CONFIG.arp.ease);
  }

  arpSound.setVolume(arpVolume);

  if (arpVolume < 0.005) {
    arpSound.pause();
  }
}

function updateZoneAudio() {
  if (!instrumentSounds.isPlaying()) return;

  const targets = Array(CONFIG.zones.labels.length).fill(0);

  if (!mouseIsPressed) {
    for (const c of placedCircles) {
      targets[getZoneIndex(c.x)] = CONFIG.zones.volume;
    }
  }

  for (let i = 0; i < targets.length; i++) {
    zoneVolumes[i] = lerp(zoneVolumes[i], targets[i], CONFIG.zones.ease);

    instrumentSounds.setVolumeAtIndex(i, zoneVolumes[i]);
  }
}

// SOUND GROUP

function createSoundGroup(sounds) {
  return {
    sounds,

    isPlaying() {
      return this.sounds.some((s) => s.isPlaying());
    },

    setVolume(volume) {
      this.sounds.forEach((s) => s.setVolume(volume));
    },

    setVolumeAtIndex(index, volume) {
      this.sounds[index]?.setVolume(volume);
    },

    loop() {
      this.sounds.forEach((s) => s.loop());
    },
  };
}
