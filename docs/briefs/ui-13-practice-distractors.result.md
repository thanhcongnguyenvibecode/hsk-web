# UI-13 — Kết quả

Đã thêm `views/practice/distractors.js`: cấp người học theo tiến độ SRS, số đáp án gần 1/2/3 theo cấp, chuẩn hóa pinyin (giữ phân biệt ü/u), xếp hạng câu nghe và từ điền nhiễu. Ưu tiên từ dễ nhầm, đồng âm cùng thanh rồi khác thanh, từ chung chữ; phần còn thiếu dùng cách chọn cũ. Loại câu/nghĩa trùng và từ đã xuất hiện trong câu.

`practice.js` tính độ khó một lần mỗi lượt và gọi module mới. Giữ nguyên ba dạng bài, hiển thị, phím tắt, âm thanh, metadata và logic `used`. Không sửa cache/service worker, không commit.

Kiểm tra đã đạt: `node --check` cả hai tệp, `node tools/check-practice-meta.mjs`, `git diff --check`; kiểm tra Node cho tiến độ, bỏ dấu pinyin, số đáp án gần, thứ tự ưu tiên, loại trùng, thiếu ứng viên trả `null`, RNG có seed và không sửa dữ liệu đầu vào.

## Tái tạo mẫu

Chạy đoạn sau từ gốc repo bằng `node --input-type=module` (stdin). Nạp trực tiếp JSON, in ba câu có `hskLevel` tương ứng mỗi cấp 2/3/4; từ điền cũng thuộc cấp đó. `listen.answer` là đáp án đúng; `fill` chỉ gồm ba từ sai.

```js
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { listenOptions, fillDecoys, nearCount } from './views/practice/distractors.js';
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const words = [], sentences = new Map();
for (let level = 1; level <= 6; level++) {
  words.push(...json(`data/hsk2/${level}.json`).map(([w, p, l]) => ({ w, p, l })));
  for (const [id, [chinese, , tokens, en, vi, hskLevel]] of Object.entries(json(`data/sentences/hsk2/${level}.json`).sentences))
    sentences.set(id, { id, chinese, tokens, en, vi, hskLevel });
}
const pool = [...sentences.values()];
let seed = 13;
const rng = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 2 ** 32;
for (const level of [2, 3, 4]) {
  let count = 0;
  for (const sentence of pool.filter(s => s.hskLevel === level)) {
    const word = words.find(w => w.l === level && sentence.tokens.some(([token]) => token === w.w));
    if (!word) continue;
    const listen = listenOptions(sentence, pool, word.w, nearCount(level), rng);
    const fill = fillDecoys(word, sentence, words, nearCount(level), rng);
    if (!listen || !fill) continue;
    assert.equal(listen.options.length, 4);
    assert.equal(new Set(fill).size, 3);
    assert(fill.every(w => w !== word.w && !sentence.chinese.includes(w)));
    console.log(JSON.stringify({ level, chinese: sentence.chinese, word: word.w, listen, fill }));
    if (++count === 3) break;
  }
  assert.equal(count, 3);
}
```

## Mẫu đã chạy (seed 13)

Trong cột nghe, đáp án đúng in đậm; thứ tự giữ nguyên đầu ra của đoạn Node trên.

| Cấp | Câu / từ điền | Bốn lựa chọn nghe | Ba từ nhiễu |
| --- | --- | --- | --- |
| 2 | 那时候我们还不认识。 / 还 | **Lúc đó chúng tôi chưa quen nhau.** · Mạng ở nhà hỏng rồi. · Tôi không lấy tiền của bạn, đừng đổ oan cho tôi. · Mình đi sai hướng rồi. | 再, 近, 每 |
| 2 | 我的表慢了五分钟。 / 慢 | **Đồng hồ của tôi chậm năm phút.** · Anh ấy keo kiệt lắm, một xu cũng không nỡ tiêu. · Hôm nay tôi mời, mọi người cứ ăn thoải mái. · Bạn đếm xem có bao nhiêu người nhé. | 满, 吧, 快 |
| 2 | 它是我家的猫，它们是我家的狗。 / 它 | **Đây là mèo nhà tôi, còn kia là mấy con chó nhà tôi.** · Nhà anh ấy ở trong một con hẻm trong thành phố. · Qua đường phải cẩn thận, an toàn là quan trọng nhất. · Cẩn thận, cốc sắp rơi kìa! | 他, 药, 要 |
| 3 | 她有一双漂亮的鞋。 / 双 | Đây là sự nghiệp cả đời của anh ấy. · **Cô ấy có một đôi giày đẹp.** · Anh ấy có địa vị rất cao. · Tạp chí ngày càng có nhiều độc giả. | 骑, 秋, 种 |
| 3 | 苹果和香蕉都很有营养。 / 香蕉 | Món mẹ nấu vừa ngon vừa bổ. · Điền biểu mẫu thì nhớ ghi giới tính. · **Táo và chuối đều rất bổ.** · Con sông này dài lắm, chảy về phía đông. | 客人, 一般, 太阳 |
| 3 | 会议正式开始。 / 会议 | Quản lý triệu tập mọi người họp khẩn. · **Cuộc họp chính thức bắt đầu.** · Kỷ niệm này rất quý giá. · Anh ấy đã tới sân bay. | 回忆, 宴会, 面条 |
| 4 | 他个子矮，但是很勇敢。 / 勇敢 | Cô ấy phụ trách tư vấn tâm lý toàn thời gian ở trường. · **Anh ấy thấp người nhưng rất gan dạ.** · Bà là một người mẹ tuyệt vời. · Cô ấy học võ để tự vệ. | 勇气, 勇于, 英勇 |
| 4 | 我肚子疼，可能吃坏了。 / 肚子 | **Tôi đau bụng, chắc ăn phải đồ hỏng.** · Chú chim làm tổ ở một chỗ rất kín. · Cô ấy một mình nuôi con nhiều năm nhưng hiếm khi kể với ai về những vất vả trong cuộc sống. · Anh ấy thà chịu đói chứ nhất quyết không cúi đầu cầu xin ai, rất có khí phách. | 叉子, 盘子, 嗓子 |
| 4 | 两地的距离很远。 / 距离 | Chỉ còn một tuần nữa là đến cuộc thi, mọi người đang dốc sức tập luyện. · Chúng ta cần đánh giá khách quan. · **Hai nơi cách nhau rất xa.** · Anh ấy buồn bã lắc đầu. | 离婚, 差距, 隔离 |

Mẫu dùng toàn bộ sáu cấp trong pool, tương ứng bật đủ cấp; đáp án gần có thể lấy từ cấp khác và chỉ gần về âm/chữ. Khi không đủ ứng viên gần, hàm bù theo quy tắc cũ.

## Claude cần duyệt

- Độ hợp lý của từ/câu nhiễu ở cả ba mức; cùng pinyin nhưng khác thanh, các nhóm như 在/再 và 认识/知道.
- Lượt 10 câu, trộn đủ ba dạng, phím 1–4/Enter/Space, âm thanh và ôn từ sai; giao diện mobile 375×812 chưa kiểm tra trong lượt này.
- Khi phát hành, Claude thêm module mới vào shell và tăng cache theo quy trình repo.
