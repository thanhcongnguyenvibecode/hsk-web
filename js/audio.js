import { $ } from './ui.js';
import { cfg } from './store.js';

let zhVoice = null;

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
}

export function canSpeak() {
  return Boolean(zhVoice);
}

export function speak(text) {
  if (!zhVoice) return;
  try {
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = zhVoice;
    utterance.lang = zhVoice.lang;
    utterance.rate = +cfg.rate;
    speechSynthesis.speak(utterance);
  } catch {}
}

export const SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
