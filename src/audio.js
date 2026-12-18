import { $, clamp, icon } from './data.js';
import { active } from './ui.js';
import { save, persist } from './main.js';

// Modüler çalma listesi: assets/music/ klasörüne ilgili .mp3 dosyalarını ekleyip
// `preferExternal: true` (veya parça bazında `external: true`) yapıldığında
// gerçek ses dosyaları çalınır; dosya yoksa Web Audio sentez döngüsüne düşer.
export const RADIO_CONFIG = {
 basePath: './assets/music/',
 preferExternal: false
};

export const RADIO_TRACKS = [
 { id: 'lofi-morning', title: 'Sabah Kahvesi', genre: 'Lo-fi', bpm: 76, src: './assets/music/sabah-kahvesi.mp3', external: false, synth: 'lofi' },
 { id: 'velvet-jazz', title: 'Kadife Gece', genre: 'Jazz', bpm: 92, src: './assets/music/kadife-gece.mp3', external: false, synth: 'jazz' },
 { id: 'pink-clouds', title: 'Pembe Bulutlar', genre: 'Pop', bpm: 108, src: './assets/music/pembe-bulutlar.mp3', external: false, synth: 'pop' },
 { id: 'moonlight-chill', title: 'Ay Işığı', genre: 'Chill', bpm: 70, src: './assets/music/ay-isigi.mp3', external: false, synth: 'chill' },
 { id: 'paris-bossa', title: 'Paris Sokağı', genre: 'Bossa Nova', bpm: 96, src: './assets/music/paris-sokagi.mp3', external: false, synth: 'bossa' },
 { id: 'rose-garden', title: 'Gül Bahçesi', genre: 'Akustik', bpm: 84, src: './assets/music/gul-bahcesi.mp3', external: false, synth: 'acoustic' },
 { id: 'midnight-soul', title: 'Gece Yarısı', genre: 'Neo-Soul', bpm: 80, src: './assets/music/gece-yarisi.mp3', external: false, synth: 'neosoul' }
];

let audio, master, musicGain, sfxGain;
let playing = false;
let timer = null;
let beat = 0;
let trackIndex = 0;
let radioVolume = 0.72;
let mediaEl = null;
let mediaNode = null;
let usingExternal = false;
const listeners = new Set();

const hz = n => 440 * 2 ** ((n - 69) / 12);

function ensureAudio() {
 if (!audio) {
  audio = new AudioContext();
  master = audio.createGain();
  master.gain.value = 0.88;
  master.connect(audio.destination);
  musicGain = audio.createGain();
  musicGain.gain.value = playing ? radioVolume : 0;
  musicGain.connect(master);
  sfxGain = audio.createGain();
  sfxGain.gain.value = 0.78;
  sfxGain.connect(master);
 }
 return audio;
}

function notifyRadio() {
 const state = getRadioState();
 for (const button of [$('#music'), $('#salonMusic')]) {
  if (!button) continue;
  button.innerHTML = icon(playing ? 'music' : 'muted');
  active(button, playing);
 }
 for (const fn of listeners) {
  try { fn(state); } catch {}
 }
}

function tone(freq, when = 0, len = .35, gain = .055) {
 if (!playing || !audio) return;
 const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + when;
 o.type = 'sine';
 o.frequency.value = freq;
 g.gain.setValueAtTime(.0001, t);
 g.gain.exponentialRampToValueAtTime(gain, t + .035);
 g.gain.exponentialRampToValueAtTime(.0001, t + len);
 o.connect(g).connect(sfxGain || master);
 o.start(t);
 o.stop(t + len + .05);
}

// A soft rising meow or two short yips through the existing effects bus.
export function petWarning(cat){
 if(!playing||!audio)return;
 const duration=cat?.48:.67,t=audio.currentTime;
 const sound=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
 const buffer=audio.createBuffer(1,Math.ceil(audio.sampleRate*duration),audio.sampleRate);
 const data=buffer.getChannelData(0);
 for(let i=0;i<data.length;i++){
  const sec=i/audio.sampleRate;
  data[i]=(Math.random()*2-1)*(cat?1:.65+.35*Math.sin(sec*137))
 }
 sound.buffer=buffer;filter.type='bandpass';
 filter.frequency.setValueAtTime(cat?6300:360,t);
 filter.frequency.exponentialRampToValueAtTime(cat?3100:130,t+duration);
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(cat?.12:.46,t+.06);
 gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
 sound.connect(filter).connect(gain).connect(sfxGain||master);sound.start()
}
export function petSound(cat){
 if(!playing||!audio)return;
 const start=audio.currentTime;
 for(let i=0;i<(cat?1:2);i++){
  const osc=audio.createOscillator(),gain=audio.createGain();
  const t=start+i*.175,end=t+(cat?.47:.14);
  osc.type='triangle';
  osc.frequency.setValueAtTime(cat?490:270+i*45,t);
  osc.frequency.exponentialRampToValueAtTime(cat?820:495,t+(cat?.15:.035));
  osc.frequency.exponentialRampToValueAtTime(cat?560:225,end);
  gain.gain.setValueAtTime(.0001,t);
  gain.gain.exponentialRampToValueAtTime(.065,t+.03);
  gain.gain.exponentialRampToValueAtTime(.0001,end);
  osc.connect(gain).connect(sfxGain);osc.start(t);osc.stop(end);
 }
}
function voice(midi, when = 0, len = 1.4, gain = 0.032, type = 'sine', cutoff = 1600, detune = 0) {
 if (!playing || !audio) return;
 const t = audio.currentTime + when;
 const o = audio.createOscillator();
 const f = audio.createBiquadFilter();
 const g = audio.createGain();
 o.type = type;
 o.frequency.value = hz(midi);
 if (detune) o.detune.value = detune;
 f.type = 'lowpass';
 f.frequency.value = cutoff;
 f.Q.value = 0.7;
 const attack = Math.min(0.06, len * 0.22);
 g.gain.setValueAtTime(0.0001, t);
 g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + attack);
 g.gain.exponentialRampToValueAtTime(0.0001, t + len);
 o.connect(f).connect(g).connect(musicGain);
 o.start(t);
 o.stop(t + len + 0.06);
}

function softPerc(when = 0, kind = 'hat', gain = 0.014) {
 if (!playing || !audio) return;
 const t = audio.currentTime + when;
 if (kind === 'kick') {
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(118, t);
  o.frequency.exponentialRampToValueAtTime(46, t + 0.11);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  o.connect(g).connect(musicGain);
  o.start(t);
  o.stop(t + 0.19);
  return;
 }
 if (!noiseBuffer) {
  noiseBuffer = audio.createBuffer(1, Math.floor(audio.sampleRate * .32), audio.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
 }
 const src = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
 src.buffer = noiseBuffer;
 f.type = 'highpass';
 f.frequency.value = kind === 'brush' ? 3800 : 5600;
 g.gain.setValueAtTime(0.0001, t);
 g.gain.linearRampToValueAtTime(gain, t + 0.006);
 g.gain.exponentialRampToValueAtTime(0.0001, t + (kind === 'brush' ? 0.095 : 0.045));
 src.connect(f).connect(g).connect(musicGain);
 src.start(t, Math.random() * 0.1, 0.12);
}

function melody() {
 const track = RADIO_TRACKS[trackIndex] || RADIO_TRACKS[0];
 const step = beat % 8;
 const bar = Math.floor(beat / 8) % 4;
 const style = track.synth;

 if (style === 'lofi') {
  const chords = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]];
  const c = chords[bar];
  if (step === 0) {
   c.forEach((n, i) => voice(n, i * 0.07, 3.2, 0.028, 'triangle', 980, (i - 1.5) * 4));
   voice(c[0] - 12, 0, 2.8, 0.036, 'sine', 420);
  }
  if (step === 0 || step === 4) softPerc(0, 'kick', 0.028);
  if (step % 2 === 1) softPerc(0.03, 'hat', 0.009);
  if ([2, 5, 7].includes(step)) voice(c[(step + bar) % 4] + 12, 0.02, 1.35, 0.018, 'sine', 1300);
 } else if (style === 'jazz') {
  const chords = [[50, 53, 57, 60], [55, 59, 62, 65], [48, 52, 55, 59], [45, 49, 52, 55]];
  const bassWalk = [[38, 41, 45, 43], [43, 47, 50, 48], [36, 40, 43, 41], [33, 37, 40, 43]];
  const c = chords[bar];
  if (step % 2 === 0) voice(bassWalk[bar][step / 2], 0, 0.75, 0.042, 'triangle', 480);
  if (step === 0 || step === 5) c.forEach((n, i) => voice(n, i * 0.035, 1.55, 0.021, 'sine', 1450));
  if (step % 2 === 1) softPerc(0.04, 'brush', 0.011);
  if ([1, 3, 6].includes(step)) voice(c[(step + 1) % 4] + 12, 0.05, 0.85, 0.017, 'sine', 1800);
 } else if (style === 'pop') {
  const chords = [[48, 52, 55, 60], [43, 47, 50, 55], [45, 48, 52, 57], [41, 45, 48, 53]];
  const c = chords[bar];
  if (step === 0) {
   c.forEach((n, i) => voice(n, i * 0.04, 2.2, 0.022, 'sine', 1900));
   voice(c[0] - 12, 0, 1.9, 0.03, 'triangle', 520);
  }
  const arp = [0, 1, 2, 3, 2, 1, 3, 2][step];
  voice(c[arp] + 12, 0, 0.55, 0.021, 'triangle', 2100);
  if (step === 0 || step === 4) softPerc(0, 'kick', 0.024);
  if (step === 2 || step === 6) softPerc(0, 'hat', 0.01);
 } else if (style === 'chill') {
  const chords = [[45, 52, 55, 59, 64], [41, 48, 52, 57, 60], [48, 55, 59, 62, 64], [43, 50, 55, 59, 62]];
  const c = chords[bar];
  if (step === 0) c.forEach((n, i) => voice(n, i * 0.14, 4.8, 0.022, 'sine', 1050, (i % 2 ? 5 : -5)));
  if (step === 2 || step === 6) voice(c[(step + bar) % c.length] + 12, 0, 2.6, 0.015, 'sine', 1650);
 } else if (style === 'bossa') {
  const chords = [[48, 52, 55, 59], [45, 49, 52, 55], [50, 53, 57, 60], [43, 47, 50, 53]];
  const c = chords[bar];
  if (step === 0 || step === 4) voice(c[0] - 12 + (step === 4 ? 7 : 0), 0, 0.9, 0.036, 'sine', 500);
  if ([0, 3, 6].includes(step)) c.forEach((n, i) => voice(n, i * 0.025, 0.95, 0.02, 'triangle', 1350));
  if (step % 2 === 0) softPerc(0, 'brush', 0.008);
  if ([2, 5].includes(step)) voice(c[(step + bar) % 4] + 12, 0.02, 0.8, 0.016, 'sine', 1700);
 } else if (style === 'acoustic') {
  const chords = [[43, 50, 55, 59, 62], [40, 47, 52, 55, 59], [48, 52, 55, 60, 64], [50, 54, 57, 60, 66]];
  const c = chords[bar];
  const pattern = [0, 1, 2, 3, 4, 3, 2, 1][step];
  voice(c[pattern] + (step === 4 ? 12 : 0), 0, 1.35, 0.025, 'triangle', 1550);
  if (step === 0) voice(c[0], 0, 2.8, 0.03, 'sine', 640);
 } else {
  // neosoul
  const chords = [[51, 55, 58, 62, 65], [48, 51, 55, 58, 62], [53, 56, 60, 63, 67], [46, 50, 53, 56, 60]];
  const c = chords[bar];
  if (step === 0 || step === 6) {
   c.forEach((n, i) => voice(n, i * 0.045, step === 0 ? 2.6 : 1.1, 0.023, 'triangle', 1150, (i - 2) * 3));
  }
  if (step === 0 || step === 3) voice(c[0] - 12, 0, 1.2, 0.038, 'sine', 420);
  if (step === 0 || step === 5) softPerc(0, 'kick', 0.024);
  if ([2, 4, 7].includes(step)) softPerc(0.02, 'brush', 0.009);
 }

 beat++;
}

function stopPlaybackLoops() {
 clearInterval(timer);
 timer = null;
 if (mediaEl) {
  try { mediaEl.pause(); } catch {}
 }
 usingExternal = false;
}

function startSynthLoop(track) {
 clearInterval(timer);
 usingExternal = false;
 const stepMs = Math.max(240, Math.round((60000 / (track.bpm || 84)) / 2));
 melody();
 timer = setInterval(melody, stepMs);
}

function startCurrentTrack() {
 stopPlaybackLoops();
 if (!playing) return;
 ensureAudio();
 audio.resume();
 musicGain.gain.setTargetAtTime(radioVolume, audio.currentTime, 0.04);
 sfxGain.gain.setTargetAtTime(0.78, audio.currentTime, 0.04);

 const track = RADIO_TRACKS[trackIndex] || RADIO_TRACKS[0];
 const tryExternal = (RADIO_CONFIG.preferExternal || track.external) && track.src;

 if (tryExternal) {
  if (!mediaEl) {
   mediaEl = new Audio();
   mediaEl.loop = true;
   mediaEl.preload = 'auto';
   mediaEl.crossOrigin = 'anonymous';
   try {
    mediaNode = audio.createMediaElementSource(mediaEl);
    mediaNode.connect(musicGain);
   } catch {
    mediaNode = null;
   }
  }
  usingExternal = true;
  mediaEl.volume = mediaNode ? 1 : radioVolume;
  mediaEl.src = track.src;
  const playPromise = mediaEl.play();
  if (playPromise && typeof playPromise.catch === 'function') {
   playPromise.catch(() => {
    if (playing && usingExternal) startSynthLoop(track);
   });
  }
  mediaEl.onerror = () => {
   if (playing && usingExternal) startSynthLoop(track);
  };
 } else {
  startSynthLoop(track);
 }
}

function setRadioPlaying(next) {
 ensureAudio();
 playing = !!next;
 if (playing) {
  startCurrentTrack();
 } else {
  stopPlaybackLoops();
  if (musicGain && audio) musicGain.gain.setTargetAtTime(0, audio.currentTime, 0.03);
  if (sfxGain && audio) sfxGain.gain.setTargetAtTime(0, audio.currentTime, 0.03);
 }
 notifyRadio();
}

function toggleRadio() {
 setRadioPlaying(!playing);
}

function selectTrack(index, autoPlay = true) {
 trackIndex = ((index % RADIO_TRACKS.length) + RADIO_TRACKS.length) % RADIO_TRACKS.length;
 beat = 0;
 if (save) {
  save.radioTrack = trackIndex;
  persist();
 }
 if (autoPlay) {
  playing = true;
  startCurrentTrack();
 } else if (playing) {
  startCurrentTrack();
 }
 notifyRadio();
}

function nextTrack() {
 selectTrack(trackIndex + 1, playing);
}

function prevTrack() {
 selectTrack(trackIndex - 1, playing);
}

function setRadioVolume(v) {
 radioVolume = clamp(Number(v) || 0, 0, 1);
 if (save) {
  save.radioVolume = Math.round(radioVolume * 100) / 100;
  persist();
 }
 if (audio && musicGain && playing) {
  musicGain.gain.setTargetAtTime(radioVolume, audio.currentTime, 0.03);
 }
 if (mediaEl && !mediaNode) {
  mediaEl.volume = radioVolume;
 }
 notifyRadio();
}

function getRadioState() {
 return {
  playing,
  trackIndex,
  track: RADIO_TRACKS[trackIndex] || RADIO_TRACKS[0],
  volume: radioVolume,
  tracks: RADIO_TRACKS,
  usingExternal
 };
}

function onRadioChange(fn) {
 listeners.add(fn);
 return () => listeners.delete(fn);
}

let noiseBuffer, lastRustle = -1;
function brushNoise(length, action) {
 if (!playing || !audio) return;
 const t = audio.currentTime;
 if (length < 1.2 || t - lastRustle < .052) return;
 lastRustle = t;
 if (!noiseBuffer) {
  noiseBuffer = audio.createBuffer(1, Math.floor(audio.sampleRate * .32), audio.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
 }
 const pencil = [5, 7, 15].includes(action.id), spray = action.point === 2;
 const level = clamp(length / 28, .15, 1) * (spray ? .078 : pencil ? .04 : .055);
 const source = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
 source.buffer = noiseBuffer;
 filter.type = 'bandpass';
 filter.Q.value = spray ? .58 : 1.2;
 filter.frequency.value = (spray ? 5800 : pencil ? 2100 : action.id === 8 ? 590 : 1120) * (1 + Math.min(length * .009, .45));
 gain.gain.setValueAtTime(.00001, t);
 gain.gain.linearRampToValueAtTime(level, t + .013);
 gain.gain.exponentialRampToValueAtTime(.00001, t + .127);
 source.connect(filter).connect(gain).connect(sfxGain || master);
 source.start(t, Math.random() * .1, .14);
}

export function salonSound(dryer){
 if(!playing||!audio)return;
 const t=audio.currentTime;
 if(t-lastRustle<.09)return;
 lastRustle=t;
 const buffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.5),audio.sampleRate);
 const samples=buffer.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
 source.buffer=buffer;filter.type='bandpass';
 filter.frequency.value=dryer?650:4200;filter.Q.value=dryer?.8:.42;
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.13,t+.04);
 gain.gain.linearRampToValueAtTime(0,t+.49);
 source.connect(filter).connect(gain).connect(sfxGain||master);source.start();
 if(dryer)tone(175,0,.43,.04)
}

function footfall(step) {
 if (!playing) return;
 const level = save.shop.floor ? .039 : .066;
 tone(step % 2 ? 107 : 124, 0, .094, level);
 tone(280 + step % 3 * 22, .025, .074, .013);
}

function doorChime() {
 for (const [i, hzVal] of [1174, 1568, 2093].entries()) tone(hzVal, i * .079, .78, .024 / (1 + i));
}

export function coffeeBrewSound() {
 if (!playing || !audio) return;
 const t = audio.currentTime, dur = 1.15;
 // Soft espresso pump hum + pressurized steam hiss + ready chime
 const hum = audio.createOscillator(), humG = audio.createGain();
 hum.type = 'triangle';
 hum.frequency.setValueAtTime(112, t);
 hum.frequency.linearRampToValueAtTime(126, t + .75);
 humG.gain.setValueAtTime(.0001, t);
 humG.gain.linearRampToValueAtTime(.034, t + .12);
 humG.gain.linearRampToValueAtTime(.026, t + .85);
 humG.gain.exponentialRampToValueAtTime(.0001, t + dur);
 hum.connect(humG).connect(sfxGain || master);
 hum.start(t); hum.stop(t + dur + .04);
 const buf = audio.createBuffer(1, Math.ceil(audio.sampleRate * dur), audio.sampleRate);
 const data = buf.getChannelData(0);
 for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (.7 + .3 * Math.sin(i / 480));
 const hiss = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
 hiss.buffer = buf; f.type = 'bandpass'; f.Q.value = 1.1;
 f.frequency.setValueAtTime(2200, t);
 f.frequency.exponentialRampToValueAtTime(4200, t + .55);
 f.frequency.exponentialRampToValueAtTime(1700, t + dur);
 g.gain.setValueAtTime(.0001, t);
 g.gain.linearRampToValueAtTime(.095, t + .18);
 g.gain.linearRampToValueAtTime(.075, t + .82);
 g.gain.exponentialRampToValueAtTime(.0001, t + dur);
 hiss.connect(f).connect(g).connect(sfxGain || master);
 hiss.start(t);
 tone(880, 1.05, .24, .03);
 tone(1174, 1.18, .3, .026);
}

export function coffeeSipSound() {
 if (!playing || !audio) return;
 const t = audio.currentTime, dur = .42;
 const buf = audio.createBuffer(1, Math.ceil(audio.sampleRate * dur), audio.sampleRate);
 const data = buf.getChannelData(0);
 for (let i = 0; i < data.length; i++) {
  const p = i / data.length;
  data[i] = (Math.random() * 2 - 1) * Math.sin(p * Math.PI);
 }
 const src = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
 src.buffer = buf; f.type = 'bandpass'; f.Q.value = 2.6;
 f.frequency.setValueAtTime(860, t);
 f.frequency.exponentialRampToValueAtTime(1950, t + .22);
 f.frequency.exponentialRampToValueAtTime(620, t + dur);
 g.gain.setValueAtTime(.0001, t);
 g.gain.linearRampToValueAtTime(.085, t + .09);
 g.gain.exponentialRampToValueAtTime(.0001, t + dur);
 src.connect(f).connect(g).connect(sfxGain || master);
 src.start(t);
 // Soft ceramic saucer clink right after the sip
 tone(1520, .34, .11, .016);
}

export function initAudioControls() {
 if (save) {
  if (typeof save.radioTrack === 'number') {
   trackIndex = ((save.radioTrack % RADIO_TRACKS.length) + RADIO_TRACKS.length) % RADIO_TRACKS.length;
  }
  if (typeof save.radioVolume === 'number') {
   radioVolume = clamp(save.radioVolume, 0, 1);
  }
 }
 $('#salonMusic').onclick = () => $('#music').click();
 $('#music').onclick = () => toggleRadio();
 notifyRadio();
}

export {
 playing, tone, melody, brushNoise, footfall, doorChime,
 getRadioState, setRadioPlaying, toggleRadio, selectTrack, nextTrack, prevTrack,
 setRadioVolume, onRadioChange
};
