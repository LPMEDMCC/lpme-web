/* LPME – Interactive keyboard
   Desktop: 3 octaves (C1..B3)
   Mobile:  1 octave C..C (C2..C3)
   Samples: /assets/pianokb/sounds/  e.g., C1.mp3, Db1.mp3 …
*/
document.addEventListener('DOMContentLoaded', () => {
  console.log('kb.js loaded (responsive: desktop 3 octaves, mobile 1 octave)');

  const root = document.getElementById('jpianoKB');
  if (!root) { console.warn('#jpianoKB not found'); return; }

  const wrap = root.querySelector('.kb-keys');
  if (!wrap) { console.warn('.kb-keys not found inside #jpianoKB'); return; }

  /* ====== CONFIG ====== */
  const SOUNDS_BASE = '/assets/pianokb/sounds';
  const TRANSPOSE_SEMITONES = +36;  // your chosen transpose
  const NOTE_DURATION = '2s';       // ring ≈2 seconds

  const DESKTOP_OCTAVES = [1,2,3];
  const MOBILE_OCTAVE = 2;          // C2..C3 on mobile

  const WHITE = ['C','D','E','F','G','A','B'];
  const BLACK_AFTER_WHITE_INDEXES = [0,1,3,4,5]; // blacks after C,D,F,G,A
  const SHARP_TO_FLAT = { 'C#':'Db', 'D#':'Eb', 'F#':'Gb', 'G#':'Ab', 'A#':'Bb' };

  const mq = window.matchMedia('(max-width: 768px)');
  const isMobile = () => mq.matches;

  /* ====== Build / Rebuild ====== */
  function clearKeys(){ while (wrap.firstChild) wrap.removeChild(wrap.firstChild); }

  function buildKeys(){
    clearKeys();

    const whites = [];
    const fragWhites = document.createDocumentFragment();

    if (isMobile()){
      // MOBILE: C..B in MOBILE_OCTAVE, plus high C to complete C..C
      WHITE.forEach(letter=>{
        const w = document.createElement('div');
        w.className = 'white-key';
        w.dataset.note = `${letter}${MOBILE_OCTAVE}`;
        whites.push(w);
        fragWhites.appendChild(w);
      });
      const highC = document.createElement('div');
      highC.className = 'white-key';
      highC.dataset.note = `C${MOBILE_OCTAVE+1}`;
      whites.push(highC);
      fragWhites.appendChild(highC);
    } else {
      // DESKTOP/TABLET: full whites for 3 octaves
      DESKTOP_OCTAVES.forEach(o=>{
        WHITE.forEach(letter=>{
          const w = document.createElement('div');
          w.className = 'white-key';
          w.dataset.note = `${letter}${o}`;
          whites.push(w);
          fragWhites.appendChild(w);
        });
      });
    }
    wrap.appendChild(fragWhites);

    // Blacks
    const fragBlacks = document.createDocumentFragment();
    if (isMobile()){
      BLACK_AFTER_WHITE_INDEXES.forEach((idx)=>{
        const sharp = WHITE[idx] + '#';
        const flat  = SHARP_TO_FLAT[sharp];
        const b = document.createElement('div');
        b.className = 'black-key';
        b.dataset.note = `${flat}${MOBILE_OCTAVE}`;
        fragBlacks.appendChild(b);
      });
    } else {
      DESKTOP_OCTAVES.forEach(o=>{
        BLACK_AFTER_WHITE_INDEXES.forEach((idx)=>{
          const sharp = WHITE[idx] + '#';
          const flat  = SHARP_TO_FLAT[sharp];
          const b = document.createElement('div');
          b.className = 'black-key';
          b.dataset.note = `${flat}${o}`;
          fragBlacks.appendChild(b);
        });
      });
    }
    wrap.appendChild(fragBlacks);

    // Position blacks after layout
    placeBlacks(whites);
    requestAnimationFrame(()=> placeBlacks(whites));
  }

  function placeBlacks(whites){
    const blackEls = Array.from(wrap.querySelectorAll('.black-key'));
    const wrapRect = wrap.getBoundingClientRect();

    blackEls.forEach((bk, i)=>{
      const posInOct = BLACK_AFTER_WHITE_INDEXES[i % 5];
      const octBase  = Math.floor(i/5) * 7;  // 7 whites per octave

      const leftW  = whites[octBase + posInOct];
      const rightW = whites[octBase + posInOct + 1];
      if (!leftW || !rightW) return;

      const l = leftW.getBoundingClientRect();
      const r = rightW.getBoundingClientRect();
      const mid = (l.right + r.left)/2 - wrapRect.left;
      bk.style.left = `${mid}px`;
    });
  }

  /* ====== Audio (Tone.Sampler) ====== */
  let sampler, audioReady = false;

  async function ensureAudio(){
    if (audioReady) return;
    if (typeof Tone === 'undefined') {
      console.error('Tone.js not loaded');
      return;
    }
    await Tone.start(); // unlock on first touch/click

    // collect currently rendered notes
    const keys = Array.from(wrap.querySelectorAll('.white-key, .black-key'));
    const noteNames = Array.from(new Set(keys.map(k => k.dataset.note)));

    const urls = {};
    noteNames.forEach(n => { urls[n] = `${SOUNDS_BASE}/${n}.mp3`; });

    sampler = new Tone.Sampler({ urls }).toDestination();

    // fully preload to avoid the “first wrong sound” issue
    await sampler.loaded;
    await Tone.loaded();

    // tiny silent warm-up (no sound) so next trigger is instant
    try{ sampler.triggerAttackRelease(noteNames[0], '4n', Tone.now() + 0.01, 0); }catch(_){}

    audioReady = true;
  }

  /* ====== Transpose helpers ====== */
  const NOTE_INDEX = { C:0, 'C#':1, Db:1, D:2, 'D#':3, Eb:3, E:4, F:5, 'F#':6, Gb:6, G:7, 'G#':8, Ab:8, A:9, 'A#':10, Bb:10, B:11 };
  function noteToMidi(note){
    const m = note.match(/^([A-G](?:#|b)?)(-?\d)$/);
    if (!m) return null;
    const name = m[1], oct = parseInt(m[2],10);
    return 12 * (oct + 1) + NOTE_INDEX[name];
  }
  function midiToNote(midi){
    const N = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
    const n = ((midi % 12) + 12) % 12, oct = Math.floor(midi/12) - 1;
    return `${N[n]}${oct}`;
  }
  function toFlatName(name){
    return name.replace('C#','Db').replace('D#','Eb')
               .replace('F#','Gb').replace('G#','Ab').replace('A#','Bb');
  }
  function transposeName(name, semitones){
    const midi = noteToMidi(name);
    if (midi == null) return name;
    return toFlatName(midiToNote(midi + semitones));
  }

  async function play(noteName){
    await ensureAudio();
    if (!sampler) return;
    const transposed = transposeName(noteName, TRANSPOSE_SEMITONES);
    sampler.triggerAttackRelease(transposed, NOTE_DURATION);
  }

  /* ====== Interactions ====== */
  wrap.addEventListener('pointerdown', (e)=>{
    const key = e.target.closest('.white-key, .black-key');
    if (!key) return;
    key.setPointerCapture?.(e.pointerId);
    key.classList.add('is-down');
    (async ()=>{ await play(key.dataset.note); })();
  });
  wrap.addEventListener('pointerup', (e)=>{
    const key = e.target.closest('.white-key, .black-key');
    if (!key) return;
    key.classList.remove('is-down');
  });

  /* ====== Init + responsive rebuild ====== */
  function rebuild(){ buildKeys(); }
  rebuild();

  // Rebuild when crossing the 768px boundary
  if (mq.addEventListener) mq.addEventListener('change', rebuild);
  else mq.addListener(rebuild);

  // Keep blacks centered on resize
  window.addEventListener('resize', ()=>{
    const whites = Array.from(wrap.querySelectorAll('.white-key'));
    placeBlacks(whites);
  }, {passive:true});
});