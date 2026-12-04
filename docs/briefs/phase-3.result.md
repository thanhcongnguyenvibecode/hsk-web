Implemented Phase 3 in the working tree. The **Ngữ pháp** tab includes Vietnamese lessons, search and filters, quick marking, and three spaced-review exercises. Grammar cards sync through Firestore `srs/G`. The daily allowance and usage count are stored per account on the device.

| HSK 3.0 level | Points |
|---|---:|
| 1 | 49 |
| 2 | 82 |
| 3 | 70 |
| 4 | 75 |
| **Total** | **276** |

The lessons contain **105 examples with dataset audio** and **558 examples with self-written pinyin**. Of the dataset examples, 89 reuse existing Vietnamese translations.

- Added the [grammar data](<D:/Claude Workspace/hsk-web/data/grammar/hsk3>), its index and review data, and the [validator](<D:/Claude Workspace/hsk-web/tools/build-grammar.mjs>).
- Added the [grammar view](<D:/Claude Workspace/hsk-web/js/views/grammar.js>), [grammar scheduling](<D:/Claude Workspace/hsk-web/js/grammar.js>), and shared [sentence-ordering controls](<D:/Claude Workspace/hsk-web/js/order.js>). Updated the app shell, styles, Settings, backup and import, local storage, sync, service worker, and [README](<D:/Claude Workspace/hsk-web/README.md>).

`node --check` and the grammar validator passed. Headless Chromium verified lazy loading, search and filters, detail audio controls, quick marking, all three exercises, backup and import, 360 px layout, and offline reload. Mocked Firestore verified timestamp-based merges and writes to `G`, plus the existing `meta` document shape. No commits or pushes were made, and `data/sentences/`, `js/firebase-config.js`, and `firestore.rules` were left untouched.

**Editorial review** · `4-40` teaches the appearance construction illustrated by the cached examples. I could not confirm whether the official entry also covers disappearance. For `4-54`, I used 都/也 from the supplied examples to resolve a garbled source label. I also checked the level-2 phrase categories against the official appendix. [GF0025-2021 grammar appendix](https://www.moe.gov.cn/jyb_xwfb/gzdt_gzdt/s5987/202103/W020210329527301787356.pdf#page=190)

## Six randomly sampled points

**1-10 · Từ loại · Đều và cùng nhau 都、一起、一块儿**  
*Mẫu* · Chủ ngữ + 都 + động từ/tính từ hoặc chủ ngữ + 一起/一块儿 + động từ  
都 nói điều gì đúng với tất cả những người hoặc vật đã nhắc. 一起 và 一块儿 nói mọi người làm chung một việc.

- 她们**都**是学生。 · *tā men dōu shì xué shēng* · Họ đều là học sinh.
- 我们**一起**吃饭吧。 · *wǒ men yì qǐ chī fàn ba* · Mình ăn cơm cùng nhau nhé.
- 同学们**都**很认真。 · *Tóngxuémen dōu hěn rènzhēn.* · Các bạn học đều rất chăm chú.
- 我们常**一块儿**玩儿。 · *Wǒmen cháng yíkuàir wánr.* · Chúng tôi thường chơi cùng nhau.

**2-39 · Cụm từ · Cụm có vai trò như danh từ 我的朋友、三本书**  
*Mẫu* · Phần bổ nghĩa + danh từ hoặc số/chữ chỉ định + lượng từ  
Cả cụm cùng chỉ người hoặc vật và có thể đứng ở chỗ của một danh từ đơn. Nếu đã biết nói về sách hay áo, 两本 hoặc 这件 cũng có thể đứng riêng.

- **我的朋友**在北京。 · *Wǒ de péngyou zài Běijīng.* · Bạn tôi ở Bắc Kinh.
- 我买了**三本书**。 · *Wǒ mǎi le sān běn shū.* · Tôi mua ba quyển sách.

**3-41 · Mẫu cố định · Không một chút nào với 一⋯⋯也/都不/没**  
*Mẫu* · 一 + lượng từ + (danh từ) + 也/都 + 不/没 + động từ  
Đặt đơn vị nhỏ nhất ra trước để nhấn rằng ngay cả một cũng không. Dùng 没 khi kể việc đã không xảy ra, 不 khi nói khả năng hay thói quen.

- 他**一句中文****也不**会说。 · *Tā yí jù Zhōngwén yě bú huì shuō.* · Anh ấy không nói được một câu tiếng Trung nào.
- 我上午**一口水****也没**喝，现在渴极了。 · *Wǒ shàngwǔ yì kǒu shuǐ yě méi hē, xiànzài kě jí le.* · Cả buổi sáng tôi chẳng uống ngụm nước nào, giờ khát khô cả cổ.

**4-66 · Cách nhấn mạnh · Nhấn bằng “đến cả… cũng” 连⋯⋯也/都⋯⋯**  
*Mẫu* · 连 + trường hợp nổi bật + 也/都 + nhận xét  
连 kéo sự chú ý về trường hợp bất ngờ nhất. Có thể dùng trong cả câu khẳng định và câu phủ định.

- 他**连**这个作家的名字**也**没听说过。 · *Tā lián zhè ge zuòjiā de míngzi yě méi tīngshuōguo.* · Anh ấy đến tên nhà văn này cũng chưa từng nghe.
- 我**连**最简单的汉字**都**写不出来。 · *Wǒ lián zuì jiǎndān de Hànzì dōu xiě bu chūlái.* · Đến chữ Hán đơn giản nhất tôi cũng không viết ra được.

**1-40 · Trạng thái hành động · Thay đổi tình trạng với 了**  
*Mẫu* · Tình trạng mới + 了  
了 ở cuối báo một sự thay đổi, như đang khỏe rồi bị ốm. Mẫu này dùng được sau tính từ và không tự nó chỉ thời quá khứ.

- 她**病了**。 · *Tā bìng le.* · Cô ấy bị ốm rồi.
- 雨**小了**。 · *Yǔ xiǎo le.* · Mưa nhẹ hạt rồi.

**2-50 · Thành phần câu · Hướng của hành động 来、去、上、下、进、出、回**  
*Mẫu* · Động từ + 来/去/上/下/进/出/起/过/回/开  
来 hướng về người nói hoặc điểm đang lấy làm mốc, 去 hướng ra xa điểm đó. Có thể nói hướng cụ thể ngay sau động từ, như 跑进 “chạy vào” hoặc 走上 “đi lên”.

- 你快点儿**过来**！ · *nǐ kuài diǎnr guò lái* · Bạn mau qua đây đi!
- 我们**出去**玩儿吧。 · *wǒ men chū qù wánr ba* · Mình ra ngoài chơi nhé.
- 你看，他向这边**走来**了。 · *Nǐ kàn, tā xiàng zhèbiān zǒulái le.* · Bạn nhìn kìa, anh ấy đang đi về phía này.
- 小猫**跑进**屋里了。 · *Xiǎomāo pǎojìn wū lǐ le.* · Mèo con chạy vào nhà rồi.

Live jsDelivr audio was unreachable from this environment. The browser checks exercised the speech call with a stub and the recorded-audio playback path with a local fixture.