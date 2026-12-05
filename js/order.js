import { shuffle, esc } from './ui.js';

const plain = text => text.replace(/[\p{P}\s]/gu, '');

export function makeOrder(tokens) {
  if (!tokens || tokens.length < 3 || tokens.length > 9 || new Set(tokens).size < 2) return null;
  const chips = shuffle(tokens.map((_, i) => i));
  if (chips.every((i, j) => tokens[i] === tokens[j])) {
    const swap = chips.findIndex(i => tokens[i] !== tokens[chips[0]]);
    [chips[0], chips[swap]] = [chips[swap], chips[0]];
  }
  return { tokens, chips, placed: [] };
}

export function orderMatches(item, sentence) {
  return item.placed.map(i => item.tokens[i]).join('') === plain(sentence);
}

export function moveChip(item, i) {
  const index = item.placed.indexOf(i);
  if (index < 0) item.placed.push(i);
  else item.placed.splice(index, 1);
}

export function orderChips(item) {
  const chip = i => `<button class="btn hz" lang="zh-CN" data-chip="${i}">${esc(item.tokens[i])}</button>`;
  return `<p class="qlabel">Chạm vào từng từ để xếp câu. Chạm lại để trả từ về.</p>
    <div class="sentence-chips placed" role="group" aria-label="Các từ đã xếp">${item.placed.map(chip).join('')}</div>
    <div class="sentence-chips" role="group" aria-label="Các từ để chọn">${item.chips.map(i => item.placed.includes(i)
      // Placed words leave an invisible gap so the remaining chips keep their positions.
      ? `<span class="btn hz sentence-chip-gap" aria-hidden="true">${esc(item.tokens[i])}</span>` : chip(i)).join('')}</div>`;
}
