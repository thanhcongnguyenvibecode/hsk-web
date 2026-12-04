import { $ } from './ui.js';
import { cfg } from './store.js';

let zhVoice = null;
let player, playback, objectUrl, toastTimer;
const sentenceBase = 'https://cdn.jsdelivr.net/gh/no7z/hsk-sentences-audio@v1.2.2/dist/audio/';

export function stopAudio() {
  playback?.abort();
  playback = null;
  try { window.speechSynthesis?.cancel(); } catch {}
  if (objectUrl) {
    player.pause();
    player.removeAttribute('src');
    URL.revokeObjectURL(objectUrl);
    objectUrl = null;
  }
}

export async function playSentence(id, { slow = false } = {}) {
  stopAudio();
  const active = new AbortController();
  playback = active;
  try {
    const response = await fetch(sentenceBase + encodeURIComponent(id) + (slow ? '_slow' : '') + '.mp3',
      { mode: 'cors', signal: active.signal });
    if (!response.ok) throw new Error();
    const blob = await response.blob();
    if (active.signal.aborted) return;
    player ||= new Audio();
    objectUrl = URL.createObjectURL(blob);
    player.src = objectUrl;
    await player.play();
  } catch {
    if (active.signal.aborted) return;
    stopAudio();
    const toast = $('#audio-toast');
    toast.textContent = 'Không tải được âm thanh';
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2800);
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
  $('#voiceNote').textContent = zhVoice ? 'Giọng đọc: ' + zhVoice.name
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

export function speak(text) {
  if (!zhVoice) return;
  stopAudio();
  try {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = zhVoice;
    utterance.lang = zhVoice.lang;
    utterance.rate = +cfg.rate;
    speechSynthesis.speak(utterance);
  } catch {}
}

export const SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
