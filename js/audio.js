import { $ } from './ui.js';
import { cfg } from './store.js';

let zhVoice = null;
let player, playback, objectUrl, toastTimer;
// jsDelivr refuses files of this >50 MB package that are not already in its edge cache (403),
// so every file also has a GitHub raw copy at the same tag. Once jsDelivr fails, raw goes first.
const sentenceBases = [
  'https://cdn.jsdelivr.net/gh/no7z/hsk-sentences-audio@v1.2.2/dist/audio/',
  'https://raw.githubusercontent.com/no7z/hsk-sentences-audio/v1.2.2/dist/audio/'
];
let preferredBase = 0;

export function stopAudio() {
  playback?.abort();
  playback = null;
  clearTimeout(speakTimer);
  try { window.speechSynthesis?.cancel(); } catch {}
  if (objectUrl) {
    player.pause();
    player.removeAttribute('src');
    URL.revokeObjectURL(objectUrl);
    objectUrl = null;
  }
}

function showToast(text) {
  const toast = $('#audio-toast');
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2800);
}

async function fetchSentence(id, slow, signal) {
  const name = encodeURIComponent(id) + (slow ? '_slow' : '') + '.mp3';
  const order = [preferredBase, 1 - preferredBase];
  for (const i of order) {
    try {
      const response = await fetch(sentenceBases[i] + name, { mode: 'cors', signal });
      if (response.ok) {
        preferredBase = i;
        return await response.blob();
      }
    } catch (error) {
      if (signal.aborted) throw error;
    }
  }
  return null;
}

// Tries the asked speed from both sources, then the other speed, then the device voice (`text`).
export async function playSentence(id, { slow = false, text = '' } = {}) {
  stopAudio();
  const active = new AbortController();
  playback = active;
  try {
    const blob = await fetchSentence(id, slow, active.signal) || await fetchSentence(id, !slow, active.signal);
    if (active.signal.aborted) return;
    if (!blob) {
      if (text && zhVoice) return speak(text);
      throw new Error('load');
    }
    player ||= new Audio();
    objectUrl = URL.createObjectURL(blob);
    player.src = objectUrl;
    await player.play();
  } catch (error) {
    if (active.signal.aborted) return;
    stopAudio();
    // Autoplay blocked by the browser is not a loading failure: the ▶ button still works.
    showToast(error?.name === 'NotAllowedError' ? 'Chạm ▶ để nghe câu' : 'Không tải được âm thanh');
  }
}

function voiceHint() {
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) {
    return 'Trên Android: cài hoặc cập nhật Google TTS, rồi tải gói giọng đọc tiếng Trung.';
  }
  if (/iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    return 'Trên iPhone hoặc iPad: Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Trung.';
  }
  if (/Windows/i.test(ua)) {
    return 'Trên Windows: Cài đặt → Thời gian & ngôn ngữ → Giọng nói → thêm giọng Chinese (Simplified).';
  }
  return 'Hãy thêm giọng đọc tiếng Trung trong cài đặt của thiết bị.';
}

function pickVoice() {
  try {
    const voices = window.speechSynthesis?.getVoices() || [];
    zhVoice = voices.find(voice => /zh[-_]CN/i.test(voice.lang)) || voices.find(voice => /^zh/i.test(voice.lang)) || null;
  } catch {
    zhVoice = null;
  }
  const note = $('#voiceNote');
  if (note) note.textContent = zhVoice ? 'Giọng đọc: ' + zhVoice.name
    : 'Máy này chưa có giọng đọc tiếng Trung. ' + voiceHint();
}

export function initAudio() {
  window.speechSynthesis?.addEventListener('voiceschanged', pickVoice);
  pickVoice();
  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-sentence]');
    if (button) playSentence(button.dataset.sentence, { slow: button.hasAttribute('data-slow') });
  });
}

export function canSpeak() {
  return Boolean(zhVoice);
}

let utterance, speakTimer;
export function speak(text) {
  if (!zhVoice) pickVoice();
  if (!zhVoice) {
    showToast('Máy chưa có giọng đọc tiếng Trung (xem Cài đặt)');
    return;
  }
  const busy = window.speechSynthesis.speaking || window.speechSynthesis.pending;
  stopAudio();
  clearTimeout(speakTimer);
  const say = () => {
    try {
      // Keep a reference: Chrome can drop an utterance that is garbage-collected mid-speech.
      utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = zhVoice;
      utterance.lang = zhVoice.lang;
      utterance.rate = +cfg.rate;
      speechSynthesis.resume();
      speechSynthesis.speak(utterance);
    } catch {}
  };
  // Chrome on Android drops a speak() issued right after cancel(); wait a moment when we cancelled.
  if (busy) speakTimer = setTimeout(say, 80);
  else say();
}

export const SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
