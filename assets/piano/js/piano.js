console.log("piano.js is running");

window.addEventListener("DOMContentLoaded", () => {
  // Find the keys container
  const container =
    document.querySelector("#jpiano .piano") ||
    document.getElementById("jpiano");

  if (!container) {
    console.log("#jpiano not found");
    return;
  }

  // Notes you already use
  const notes = ["C4","D4","E4","F4","G4","A4","B4","C5"];

  // Render keys
  const frag = document.createDocumentFragment();
  notes.forEach(note => {
    const key = document.createElement("div");
    key.className = "key";
    key.dataset.note = note;
    // pointerdown so it also works on touch
    key.addEventListener("pointerdown", (e) => playNote(note, key, e));
    frag.appendChild(key);
  });
  container.appendChild(frag);

  // ===== Audio (Tone.js) =====
  let sampler = null;
  let toneStarted = false;

  async function ensureAudio() {
    // Make sure Tone exists
    if (typeof window.Tone === "undefined") {
      console.error("Tone.js not loaded yet");
      return;
    }

    // Unlock WebAudio after first user gesture
    if (!toneStarted) {
      try {
        await Tone.start();
      } catch (err) {
        console.warn("Tone.start() was blocked:", err);
      }
      toneStarted = true;
    }

    // Build the sampler once
    if (!sampler) {
      const urls = {};
      notes.forEach(n => { urls[n] = `/assets/piano/sounds/${n}.mp3`; });
      sampler = new Tone.Sampler({ urls }).toDestination();
      // Wait until buffers are ready
      try { await sampler.loaded; } catch(_) {}
      console.log("Sampler ready");
    }
  }

  async function playNote(note, keyEl, evt) {
    await ensureAudio();
    if (!sampler) return;

    // Visual press
    keyEl.classList.add("active");
    setTimeout(() => keyEl.classList.remove("active"), 180);

    // Let it ring a bit
    sampler.triggerAttackRelease(note, "1n");
  }
});