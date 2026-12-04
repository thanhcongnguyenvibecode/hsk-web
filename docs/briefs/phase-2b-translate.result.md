Translated all **3,630** remaining distinct HSK 2.0 level 5–6 example sentences into Vietnamese. **No untranslated IDs remain.**

Added 20 source batches in [vi-src](<D:/Claude Workspace/hsk-web/data/sentences/vi-src>), covering `hsk2-L5-02.json` through `hsk2-L5-09.json` and `hsk2-L6-01.json` through `hsk2-L6-12.json`. The regenerated [level 5](<D:/Claude Workspace/hsk-web/data/sentences/hsk2/5.json>) and [level 6](<D:/Claude Workspace/hsk-web/data/sentences/hsk2/6.json>) files are ready for review.

| HSK 2.0 level | Sentences | With Vietnamese |
|---|---:|---:|
| 1 | 204 | 204 |
| 2 | 255 | 255 |
| 3 | 531 | 531 |
| 4 | 1,030 | 1,030 |
| 5 | 1,994 | 1,994 |
| 6 | 2,664 | 2,664 |

All 37 JSON files parsed successfully. Every Vietnamese value passed the checks for blank text, Han characters, and `(EN)`. Two runs of `node tools/build-sentences.mjs` produced byte-identical output across all six levels.

**Source wording to review:** `hsk4-0749`, `hsk5-0037`, `hsk6-0006`, `hsk6-0089`, `hsk6-0457`, `hsk6-0998`, `hsk7-4741`.

### 20 random spot checks

The sample includes 17 sentences from the source dataset’s `hsk_level: 7` band.

| ID | Chinese | Vietnamese |
|---|---|---|
| `hsk7-3146` | 学校新买了一批体育器材，供学生课外使用。 | Trường vừa mua một lô dụng cụ thể thao để học sinh dùng ngoài giờ. |
| `hsk7-1035` | 他交上了坏朋友以后，一天比一天堕落。 | Từ khi chơi với bạn xấu, anh ấy ngày càng sa ngã. |
| `hsk7-2400` | 他一边洗车，一边吹着口哨。 | Anh ấy vừa rửa xe vừa huýt sáo. |
| `hsk7-4816` | 这个软件可以让用户在线时隐身。 | Phần mềm này cho phép người dùng ẩn trạng thái khi đang trực tuyến. |
| `hsk7-0756` | 门卫上下打量了他一番，才让他进去。 | Bảo vệ nhìn anh ấy từ đầu đến chân rồi mới cho vào. |
| `hsk7-3162` | 父母不能什么事都迁就孩子，该拒绝的时候要拒绝。 | Cha mẹ không thể chiều con mọi chuyện, lúc cần từ chối thì phải từ chối. |
| `hsk7-5323` | 老师着重讲解了这道题的解法。 | Thầy giáo tập trung giảng cách giải bài này. |
| `hsk7-1288` | 看着老照片，奶奶感慨时间过得太快了。 | Nhìn những bức ảnh cũ, bà nội bồi hồi vì thời gian trôi nhanh quá. |
| `hsk7-1796` | 回首往事，他觉得最对不起的是自己的父母。 | Nhìn lại chuyện cũ, anh ấy thấy mình có lỗi với cha mẹ nhất. |
| `hsk5-0721` | 这个礼物上有珍珠。 | Món quà này có đính ngọc trai. |
| `hsk7-2227` | 走进久违的家乡小院，他心里感慨万千。 | Bước vào khoảng sân nhỏ ở quê đã lâu không về, anh ấy thấy lòng trào dâng bao cảm xúc. |
| `hsk7-1530` | 法院大门上方挂着庄严的国徽。 | Quốc huy được treo trang nghiêm phía trên cổng tòa án. |
| `hsk7-2241` | 他毕业后在一家外资企业就职。 | Sau khi tốt nghiệp, anh ấy làm việc tại một doanh nghiệp có vốn nước ngoài. |
| `hsk5-0222` | 他不时看看表。 | Thỉnh thoảng anh ấy lại nhìn đồng hồ. |
| `hsk7-1985` | 为了方便群众，政府简化了办事手续。 | Chính phủ đã đơn giản hóa thủ tục để người dân dễ làm hơn. |
| `hsk7-4603` | 看完比赛，他的嗓子都喊哑了。 | Xem xong trận đấu, anh ấy đã hò hét đến khản giọng. |
| `hsk4-0346` | 课程分为三个阶段。 | Khóa học chia làm ba giai đoạn. |
| `hsk7-0499` | 这座古城曾经是好几个朝代的都城。 | Thành phố cổ này từng là kinh đô của mấy triều đại. |
| `hsk7-3368` | 图书馆的书可以任意借阅，但要按时归还。 | Có thể mượn bất kỳ cuốn sách nào ở thư viện, nhưng phải trả đúng hạn. |
| `hsk7-3972` | 工程师正在调试新安装的机器。 | Kỹ sư đang chạy thử và hiệu chỉnh máy mới lắp. |