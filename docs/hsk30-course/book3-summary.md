# 新HSK教程3 — Tóm tắt cấu trúc và nội dung quyển 3

Claude viết (Codex dừng vì hết hạn giấy phép trước khi viết tóm tắt). Nguồn: `book3-text.txt` (OCR 212 trang). Từ vựng: bài 1–15 do Codex gõ từ 生词 kèm nghĩa Anh (tệp gốc hỏng mã hoá, Claude khôi phục chữ Hán qua pinyin + danh sách HSK 3.0, 63 mục chọn tay theo nghĩa); bài 16–18 lấy bằng `tools/index-vocab.mjs`.

## 1. Thông tin sách
- **Tên:** 新HSK教程3 / *New HSK Course 3*, FLTRP. Chủ biên 郭凤岚; biên soạn có 解妮妮, 于淼.
- **Cấp:** HSK 3 (HSK 3.0). **18 bài** (OCR 013–185), bảng từ OCR 186–194, phần cuối có bảng đáp án/ghi chép.
- **Cấu trúc một bài (9–11 trang):** 目标 (3–4 mục, có mục ngữ pháp) → 热身 → **4 课文**: thường T1–T3 là hội thoại (2 người, 6–10 lượt ngắn), T4 là nhật ký/thư/email/bài nói ngắn (~150–200 chữ); mỗi 课文 có "听两遍对话/课文，选择正确答案" (nghe 2 lần, chọn đáp án) → 生词 → đọc phân vai, trả lời câu hỏi → 小语讲堂 (3–4 điểm/bài) → 综合练习. Ô 小语助力 chú thích cách nói.
- **Track:** dạng `bài-track` (1-1, 1-3, 1-5, 1-7 cho 4 课文; số chẵn cho 生词).
- **Bối cảnh:** chuyển sang **Bắc Kinh**: 白家月 và 李文 sang Bắc Kinh (bài 1), gia đình 王一雪–刘明 chuyển nhà mới, 王一飞–杨同乐 đi du lịch thảo nguyên, 安妮–陈天中 ở trường.

## 2. Bảng 18 bài
| Bài | Tiêu đề — nghĩa | Tình huống T1 → T4 | Mẫu câu/khung ngắn |
|---|---|---|---|
| 1 | 我们去机场接你们 — Chúng tôi ra sân bay đón các bạn | Nhầm người trong ảnh, tả ngoại hình (cao 1m8, gầy hơn) → nhận hành lý, lấy nhầm vali → đón ở sảnh sân bay → nhật ký: tìm vali ở quầy dịch vụ | 他们看上去有点儿像；比……高/瘦一点儿；我去机场接他们 |
| 2 | 你们想吃什么就点什么 — Muốn ăn gì cứ gọi | Gọi món, đồ uống → xin thêm đũa, thìa; quán tặng trái cây khách quen → gọi đồ ăn qua điện thoại, giao tận nơi → nhật ký | 想吃什么就点什么；又饿又渴；再给我们拿一双筷子 |
| 3 | 这个小区挺好的 — Khu này khá tốt | Xem khu nhà mới → nhà mới: tủ lạnh không chạy, máy giặt, chưa dọn → làm thẻ tín dụng ở ngân hàng → bàn kế hoạch chuyển nhà, thuê công ty chuyển nhà | 挺好的；忙坏了；最多一天就能搬完；办张信用卡 |
| 4 | 这家宾馆跟别的都不一样 — Khách sạn này khác hẳn | Chọn nơi nghỉ lễ (biển hay thảo nguyên) → mua vé máy bay, chọn khách sạn → gặp tài xế kiêm hướng dẫn viên, máy bay trễ → nhật ký | 你想去哪儿，咱们就去哪儿；跟……不一样；让您久等了；除了……以外 |
| 5 | 这样的照片才好看 — Ảnh thế này mới đẹp | Trời nắng, rủ leo núi → xem ảnh trên taxi → chụp ảnh ngoài trời, điện thoại hết pin → tin nhắn cảm ơn, tặng vé hoà nhạc | 好得很；张张都很好看；树上飞来了几只鸟 |
| 6 | 高铁上还可以点外卖 — Trên tàu cao tốc còn gọi được đồ ăn | (T1–T2: mua vé, chuẩn bị đi tàu) → xếp hàng an ninh, quẹt hộ chiếu soát vé, sạc dự phòng → gọi điện kể chuyến tàu Bắc Kinh–Thượng Hải | 该……了；如果……就……；刷护照就能检票进站；越来越多 |
| 7 | 那条裙子比短裤更好看 — Cái váy đẹp hơn quần soóc | (T1: mua xe đạp) → chọn quần áo, so giá → mua dưa hấu, chuối, mặc cả → chọn mua TV mới online | A比B更……；贵多少？；五块钱一公斤；不甜不要钱；便宜点儿吧 |
| 8 | 今天我出院了 — Hôm nay tôi xuất viện | (T1) → đau tai sau khi bơi, sốt nhẹ → thăm bạn nằm viện, đau chân → nhật ký xuất viện: cách uống thuốc | 你怎么了？；发低烧了；我送你去医院；饭后吃，每天三次 |
| 9 | 打不好没关系 — Đánh không giỏi cũng không sao | Trả thẻ sinh viên, tập bóng, đăng ký thi tennis → (T2–T3: thi đấu, cổ vũ) → bài nói về Olympic, 刘长春 | 为了……；打不好；越……越…… |
| 10 | 你明天再把书还给我 — Mai trả sách cho tôi | (T1: mượn sách) → bàn chuyện thi cử → hỏi bài thầy giáo → email kể chuyện học | 把书还给我；考得怎么样？；再给你们讲一遍 |
| 11 | 看来我没办法解决这个问题 — Xem ra tôi không giải quyết được | Đổi giờ, phòng họp → máy tính phòng họp hỏng, phải nhờ người → đồng nghiệp xin nghỉ, việc dồn → nhật ký: có nên chuyển công tác sang Thượng Hải | 还是/或者；看来……；把电脑接好；对……来说 |
| 12 | 这个季节天气变化很快 — Mùa này thời tiết đổi nhanh | Hoa nở, hẹn đi chèo thuyền → trời đổi gió, mưa, cho mượn ô → trú mưa, nói về khí hậu → nhật ký bốn mùa | 或者……，或者……；就今天没带；刮起风来了 |
| 13 | 我的新邻居来自英国 — Hàng xóm mới đến từ Anh | Mời đồng nghiệp ăn món miền Nam → (T2) → tiệc sinh nhật con, tặng quà → nhật ký về hàng xóm người Anh | 今天我请客；……的话，就……；一边……一边…… |
| 14 | 这本书被别人借走了 — Sách bị người khác mượn rồi | Nhờ trả từ điển, mượn sách thư viện → mất thẻ sinh viên → tiết mục văn nghệ, hồi hộp → nhật ký đêm hội năm mới | 被别人借走了；先……，再……，然后……；忙得很 |
| 15 | 我是半个南京人 — Tôi là nửa người Nam Kinh | Khu chung cư, mua nhà đón bố mẹ → giới thiệu Nam Kinh, điểm du lịch → hỏi con về sông Hoàng Hà → nhật ký: con sông tuổi thơ | 根据……；在……看来；不一会儿；过马路就是超市 |
| 16 | 我听说有的熊猫出国了 — Nghe nói có gấu trúc ra nước ngoài | Cửa hàng nhận nuôi thú cưng → vườn thú: hỏi về gấu trúc → xem gấu trúc → nhật ký: giờ mở cửa vườn thú Bắc Kinh | 一会儿……一会儿……；关于……；一般来说 |
| 17 | 我要多向认真的人学习 — Tôi phải học người cẩn thận | Sợ gặp thầy vì làm sai → (thư viện, ôn thi) → hỏi chuyện du học tiếp → nhật ký | 向……学习；不是……吗？；只有……才…… |
| 18 | 我学会了包饺子 — Tôi đã biết gói sủi cảo | Trên máy bay nói về Tết (gói sủi cảo, xem Xuân vãn, nghỉ 7–8 ngày) → (T2–T3: ăn Tết ở nhà 李文) → nhật ký: gặp bố mẹ 李文 | 大概七八天；只要……就……；刚才/刚刚；从……起 |

T1–T3 các bài 6–10 và 17–18 có phần OCR mất tên người nói/đầu đoạn; tình huống trong ngoặc là suy từ câu hỏi nghe và phần sau.

## 3. Điểm ngữ pháp (theo 小语讲堂, OCR có chỗ đứt)
1 看上去/看起来；疑问代词的非疑问用法(1)；多项定语 · 2 又……又……；疑问代词的非疑问用法(2) · 3 程度副词"挺"；程度补语(1)；"就"和"才" · 4 比较句"跟……一样/不一样"；比较句；除了……(以外) · 5 程度补语(2)；量词重叠；存现句(3) · 6 该……了；如果……就…… · 7 连动句(2)；比较句(10)；程度补语(3)；不但……而且…… · 8 趋向补语的引申用法(1)；离合词(2)；时量补语(2) · 9 为了……；可能补语；越……越…… · 10 "把"字句(1)(2) · 11 "还是"和"或者"；看来；"把"字句(3)；对……来说 · 12 或者……，或者……；范围副词"就"；趋向补语的引申用法 · 13 ……的话，就……；"把"字句(4)；一边……一边…… · 14 被动句(1)；先……，再……，然后……；×什么(啊) · 15 介词"根据"；数量重叠；在……看来；不一会儿 · 16 一会儿……一会儿……；介词"关于"；一般来说；比较句(11) · 17 介词"向"；反问句"不是……吗？"；递进复句；只有……才…… · 18 概数表达；"刚才"和"刚刚"；从……起；只要……就……

## 4. Từ vựng
`book3-vocab.json`: 474 mục. Bài 1–15: 409 mục `{lesson, hanzi, pinyin, pos, en}` (7 tên riêng); bài 16–18: 65 mục `{lesson, hanzi, pinyin, pos, hsk}` không có nghĩa, có thể thiếu khoảng 15 từ so với sách (cách lấy tự động bỏ sót khoảng 7% ở 4A).

## 5. Nhận xét cho Phase 4
- Độ khó vừa phải với người học chính, hợp làm phần ôn nhanh. Hội thoại ngắn, nhiều lượt, khẩu ngữ đời thường.
- Tình huống thực tế: sân bay (đón người, lấy nhầm hành lý, quầy dịch vụ), gọi món và gọi giao đồ ăn, chuyển nhà và làm thẻ ngân hàng, khách sạn, tàu cao tốc (an ninh, soát vé bằng hộ chiếu), mua bán và mặc cả, đi khám/nằm viện/uống thuốc, họp hành nơi công sở, thời tiết, thư viện.
