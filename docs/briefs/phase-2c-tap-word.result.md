Implemented Phase 2C. Revealed sentences in Learn, Dictionary, Practice, and Grammar now have tappable words that show pronunciation, meaning, audio, and a study action. Practice keeps word lookups hidden until the learner answers and hides the hint after three uses.

**Sổ từ của tôi** lists saved words with their source sentences and audio. Due words join all four review modes without using the daily new-word allowance. The word book supports backup and import, and deletions sync through Firestore.

### Gloss build

Two builds produced identical SHA-256 hashes. All eight generated JSON files parsed successfully. Across HSK 1–6, there are **3,995 distinct out-of-list tokens**, with Vietnamese meanings for **3,936**.

| File | Tokens | Vietnamese meanings | Bytes |
|---|---:|---:|---:|
| `1.json` | 124 | 122 | 11,425 |
| `2.json` | 185 | 184 | 16,741 |
| `3.json` | 414 | 410 | 38,044 |
| `4.json` | 829 | 820 | 75,750 |
| `5.json` | 1,797 | 1,770 | 168,595 |
| `6.json` | 2,681 | 2,638 | 251,481 |

The grammar companion covers 101 sentences and takes 30,932 bytes. The source index covers 5,580 sentences and takes 78,234 bytes.

### Popover samples

| Word | Pinyin | Badge | Meaning and Hán Việt |
|---|---|---|---|
| 球队 | qiú duì | Ngoài HSK 2.0 | đội thể thao (bóng rổ, bóng đá, bóng bầu dục, v.v.) |
| 奏响 | zòu xiǎng | Two source tokens | **奏** · Ngoài HSK 2.0 · chơi nhạc, đạt được, dâng sớ lên hoàng đế (xưa). **响** · HSK 4 · tiếng, vang, âm thanh, phát ra âm thanh · hưởng |
| 凯歌 | kǎi gē | Ngoài HSK 2.0 | bài thánh ca khải hoàn, bài hát chiến thắng, khúc khải hoàn |
| 向 | xiàng | HSK 2 | hướng, về phía, quay về, phương hướng · hướng |
| 儿童 | ér tóng | HSK 4 | trẻ em · nhi đồng |
| 遥控 | yáo kòng | HSK 6 | quản lý hoạt động từ xa, điều khiển từ xa · diêu khống |

The source dataset splits `奏响` into `奏` and `响`, so each opens its own popover.

**Verification.** All 25 JavaScript files passed `node --check`. Headless Chrome verified the four sentence views, all save states, keyboard handling, the 360 px bottom sheet, all four review modes, backup and legacy import, and a warm offline reload. Mocked Firestore verified pull, merge, write, and deletion, including a concurrent write. The browser checks reported no console errors. Live Firestore and live CDN audio were outside the verification run.

**Files.** Added [the gloss builder](<D:/Claude Workspace/hsk-web/tools/build-gloss.mjs>), [generated gloss data](<D:/Claude Workspace/hsk-web/data/gloss/hsk2>), and [the popover module](<D:/Claude Workspace/hsk-web/js/word-popover.js>). Updated the views, review and sync modules, app shell, service worker, README, and PLAN. Firebase config and rules were untouched. No commit or push was made.