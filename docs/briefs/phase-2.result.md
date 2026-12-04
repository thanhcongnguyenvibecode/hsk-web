Implemented Phase 2. Learn cards and dictionary entries now show highlighted example sentences with normal and slow audio. The new **Luyện câu** tab mixes listening, sentence ordering, and fill-in-the-word exercises in 10-item sessions. Missed words enter today’s review queue only when the learner chooses to add them.

### Sentence coverage

| HSK 2.0 | Sentences | Vietnamese |
|---|---:|---:|
| 1 | 204 | 204 |
| 2 | 255 | 255 |
| 3 | 531 | 531 |
| 4 | 1,030 | 1,030 |
| 5 | 1,994 | 496 |
| 6 | 2,664 | 245 |

All **1,761 distinct Level 1–4 sentences** were translated, plus one optional batch of **175** Level 5 sentences. The table counts shared sentences in each level that uses them. The remaining Level 5–6 sentences use the labelled English fallback.

### Files and verification

- Added the [sentence builder](<D:/Claude Workspace/hsk-web/tools/build-sentences.mjs>), six generated datasets, and eleven translation batches.
- Added [shared sentence rendering](<D:/Claude Workspace/hsk-web/js/sentences.js>) and the [practice view](<D:/Claude Workspace/hsk-web/js/views/practice.js>). Updated the learn, dictionary, settings, audio, and review flows.
- Updated [service-worker caching](<D:/Claude Workspace/hsk-web/sw.js>), the UI and footer, the README, and the licence table in `PLAN.md`.

All JavaScript passed `node --check`, all 17 JSON files parsed, and two builds produced byte-identical datasets. Headless Chrome verified example reveals, all three exercise types with mouse and keyboard, review scheduling without a lapse or daily-new charge, the 360 px layout, and offline reload. Both playback speeds worked with a local audio fixture, and the cache checks passed at the 400-entry limit.

The sandbox blocked live jsDelivr, Google Fonts, and Firebase requests. Boot had zero console errors with fixtures, but live CDN playback and Firebase sync remain unverified. Autoplay is stored locally per account, and practice uses the last card update as an approximation for lapse recency. No commits or pushes were made.

### Random translation sample

| Chinese | Vietnamese |
|---|---|
| 建房子需要材料。 | Xây nhà cần vật liệu. |
| 世界上没有完美的人。 | Trên đời chẳng có ai hoàn hảo. |
| 我们小组讨论了这个难题。 | Nhóm chúng tôi đã bàn về vấn đề khó này. |
| 公园周围有很多商店。 | Quanh công viên có nhiều cửa hàng. |
| 每个人都有优点和缺点。 | Ai cũng có điểm mạnh và điểm yếu. |
| 考试及格了，答案都对。 | Tôi thi đỗ rồi, các câu đều đúng. |
| 要长期坚持运动。 | Cần duy trì việc tập thể dục lâu dài. |
| 给婴儿洗澡前，要先用手试一试水温。 | Trước khi tắm cho em bé, nhớ lấy tay thử nhiệt độ nước. |
| 他绝不放弃。 | Anh ấy sẽ không bao giờ bỏ cuộc. |
| 你的声音真好听。 | Giọng bạn hay thật. |
| 湖水很深。 | Nước hồ sâu lắm. |
| 外面风太大，她用围巾捂着嘴。 | Gió bên ngoài mạnh quá, cô ấy lấy khăn quàng che miệng. |
| 电话响了，请接一下。 | Điện thoại reo kìa, bạn nghe máy giúp nhé. |
| 这本书里收集了很多有趣的寓言。 | Cuốn sách này tập hợp nhiều truyện ngụ ngôn thú vị. |
| 我们中午一起吃午饭。 | Trưa nay mình ăn cùng nhau nhé. |