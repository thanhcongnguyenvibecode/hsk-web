import { meaning } from '../../js/sentences.js';

const STOP_WORDS = new Set('的 了 是 我 你 他 她 它 们 我们 你们 他们 在 不 吗 呢 吧 也 都 很 和 一 个 这 那 有'.split(' '));
const CONFUSABLES = [
  ['在', '再'], ['的', '得', '地'], ['做', '作'], ['那', '哪'], ['二', '两'],
  ['次', '遍'], ['就', '才'], ['又', '再', '还'], ['从', '离'], ['以后', '后来'],
  ['认识', '知道'], ['一点儿', '有点儿'], ['会', '能'], ['对', '向', '往']
];
const pinyinKey = pinyin => pinyin.toLowerCase().normalize('NFC').replace(/[\s'’]/g, '');
const meaningKey = text => text.toLowerCase().replace(/\s/g, '');
const length = text => [...text].length;

function shuffled(items, rng) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function learnerLevel(S, enabledLevels, levelOf, levelSize) {
  const counts = new Map();
  for (const word of Object.keys(S)) {
    const level = levelOf(word);
    counts.set(level, (counts.get(level) || 0) + 1);
  }
  const levels = [...enabledLevels].sort((a, b) => a - b);
  return levels.find(level => (counts.get(level) || 0) < levelSize(level)) ?? levels.at(-1);
}

export const nearCount = level => level <= 2 ? 1 : level === 3 ? 2 : 3;

export function toneless(pinyin) {
  // Preserve ü before removing tone marks, including decomposed spellings such as ǜ.
  return pinyinKey(pinyin).normalize('NFD').replace(/u\u0308|u:/g, 'v').replace(/[\u0300-\u036f]/g, '');
}

export function listenOptions(sentence, pool, word, near, rng = Math.random) {
  const answer = meaning(sentence);
  const answerTokens = new Set(sentence.tokens.map(([token]) => token));
  const answerSounds = new Map();
  const answerChars = new Set();
  for (const [token, pinyin] of sentence.tokens) {
    const sound = toneless(pinyin);
    // Function words (的 shì le…) sound like half the corpus: only content words count as homophones.
    if (sound && !STOP_WORDS.has(token) && /\p{Script=Han}/u.test(token)) {
      if (!answerSounds.has(sound)) answerSounds.set(sound, []);
      answerSounds.get(sound).push([token, pinyinKey(pinyin)]);
    }
    if (length(token) > 1) for (const char of token) {
      if (/\p{Script=Han}/u.test(char)) answerChars.add(char);
    }
  }
  function score(candidate) {
    const tokens = new Set(candidate.tokens.map(([token]) => token));
    const shared = new Set([...tokens].filter(token => token !== word &&
      answerTokens.has(token) && !STOP_WORDS.has(token) && /\p{Script=Han}/u.test(token)));
    let soundScore = 0, overlap = false;
    for (const [token, pinyin] of candidate.tokens) {
      if (STOP_WORDS.has(token)) continue;
      const homophones = (answerSounds.get(toneless(pinyin)) || []).filter(([hanzi]) => hanzi !== token);
      if (homophones.length) {
        // A two-syllable homophone (会议/回忆) is a real trap; a single syllable much less so.
        const base = length(token) > 1 ? 4 : 2;
        soundScore = Math.max(soundScore, base + Number(homophones.some(([, sound]) => sound === pinyinKey(pinyin))));
      }
      if (token !== word && !shared.has(token) && !homophones.length &&
          [...token].some(char => answerChars.has(char))) overlap = true;
    }
    const related = (tokens.has(word) ? 6 : 0) + soundScore + 2 * Math.min(2, shared.size) + Number(overlap);
    // Similar length only breaks ties between related sentences; it never makes one "near" on its own.
    return related ? related + Number(Math.abs(length(candidate.chinese) - length(sentence.chinese)) <= 3) : 0;
  }
  const seenChinese = new Set([sentence.chinese]);
  const seenMeanings = new Set([meaningKey(answer)]);
  const ranked = shuffled(pool.filter(candidate => candidate.chinese !== sentence.chinese &&
    Boolean(candidate.vi) === Boolean(sentence.vi) && meaningKey(meaning(candidate)) !== meaningKey(answer)), rng)
    .map(candidate => ({ sentence: candidate, text: meaning(candidate), score: score(candidate) }))
    .sort((a, b) => b.score - a.score)
    .filter(candidate => {
      const key = meaningKey(candidate.text);
      if (seenChinese.has(candidate.sentence.chinese) || seenMeanings.has(key)) return false;
      seenChinese.add(candidate.sentence.chinese);
      seenMeanings.add(key);
      return true;
    });
  if (ranked.length < 3) return null;
  const selected = shuffled(ranked.filter(candidate => candidate.score >= 3).slice(0, 8), rng).slice(0, near);
  const fallback = shuffled(ranked.filter(candidate => !selected.includes(candidate)), rng)
    .sort((a, b) => Math.abs(a.sentence.hskLevel - sentence.hskLevel) - Math.abs(b.sentence.hskLevel - sentence.hskLevel));
  const options = [answer, ...selected.map(candidate => candidate.text),
    ...fallback.slice(0, 3 - selected.length).map(candidate => candidate.text)];
  return { answer, options: shuffled(options, rng) };
}

export function fillDecoys(answerWord, sentence, words, near, rng = Math.random) {
  const { w: answer, p: pinyin, l: level } = answerWord;
  const size = length(answer);
  const chars = new Set(answer);
  const confusable = new Set(CONFUSABLES.filter(group => group.includes(answer)).flat());
  const seen = new Set([answer, ...sentence.tokens.map(([token]) => token)]);
  const candidates = shuffled(words.filter(word => {
    if (seen.has(word.w) || sentence.chinese.includes(word.w)) return false;
    seen.add(word.w);
    return true;
  }), rng);
  function priority(word) {
    if (confusable.has(word.w)) return 0;
    if (toneless(word.p) === toneless(pinyin)) return pinyinKey(word.p) === pinyinKey(pinyin) ? 1 : 2;
    if (length(word.w) === size && [...word.w].some(char => chars.has(char))) return 3;
    return 4;
  }
  const ranked = candidates.map(word => ({ word, rank: priority(word) }))
    .filter(candidate => candidate.rank < 4)
    .sort((a, b) => a.rank - b.rank || Number(length(a.word.w) !== size) - Number(length(b.word.w) !== size));
  const decoys = ranked.slice(0, near).map(candidate => candidate.word.w);
  for (const word of candidates) {
    if (decoys.length === 3) break;
    if (word.l === level && length(word.w) === size && !decoys.includes(word.w)) decoys.push(word.w);
  }
  return decoys.length === 3 ? decoys : null;
}
