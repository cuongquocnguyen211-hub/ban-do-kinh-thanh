/* Song ngữ Việt / Anh: giao diện, nhãn trên bản đồ, phương pháp đọc. */
(function(){
const BD = window.BD;
BD.lang = localStorage.getItem('bd.lang') || 'vi';

/* ---- giao diện ---- */
BD.UI = {
 vi: {
  title:'Bản Đồ Thể Loại Kinh Thánh', tagline:'Nhận diện thể văn · vẽ bản đồ học thuật · dùng được khi không có mạng',
  online:'● Có mạng', offline:'● Không mạng', lib:'📚 Thư viện',
  pick:'Chọn đoạn Kinh Thánh', pickNote:'(bản Truyền Thống 1926, có sẵn trong app, không cần mạng)', book:'Sách', chapter:'Chương', vfrom:'Từ câu', vto:'Đến câu', fetch:'📖 Lấy bản văn',
  ref:'Tham chiếu', refNote:'(ví dụ: Ma-thi-ơ 17:1-13, Thi Thiên 1, Rô-ma 8:1-11)', refPh:'Sách chương:câu-câu',
  text:'Bản văn Kinh Thánh', textNote:'(tự điền khi chọn ở trên; hoặc dán vào, có số câu)', genre:'Thể loại', auto:'Tự động nhận diện',
  samples:'Thử mẫu:', wholeBook:'📖 Cả sách', wholeBookText:(n,c)=>`[Cả sách ${n}: ${c} chương. Bấm “Vẽ bản đồ” để vẽ bản đồ cho toàn bộ sách.]`, wholeBookReady:(n,c)=>`Đã chọn cả sách ${n} (${c} chương). Bấm “Vẽ bản đồ”.`, bookBusy:'Đang đọc cả sách và vẽ bản đồ… (vài giây)', drawOff:'✦ Vẽ bản đồ',
  back:'← Sửa bản văn', zoomIn:'🔍 Phóng to', zoomOut:'🔍 Thu nhỏ', save:'💾 Lưu', print:'🖨 In / PDF', export:'⬇︎ Xuất',
  loaded:(r,n)=>`Đã lấy ${r} (${n} câu). Bấm “Vẽ bản đồ”.`, loading:'Đang mở Kinh Thánh…', noText:'Hãy chọn đoạn Kinh Thánh hoặc dán bản văn trước.', badRef:'Không có chương/câu này.',
  versionName:'Kinh Thánh 1926'
 },
 en: {
  title:'Bible Genre Maps', tagline:'Identify the genre · draw a scholarly map · works offline',
  online:'● Online', offline:'● Offline', lib:'📚 Library',
  pick:'Choose a passage', pickNote:'(King James Version, built into the app, no internet needed)', book:'Book', chapter:'Chapter', vfrom:'From verse', vto:'To verse', fetch:'📖 Get text',
  ref:'Reference', refNote:'(e.g. Matthew 17:1-13, Psalm 1, Romans 8:1-11)', refPh:'Book chapter:verse-verse',
  text:'Bible text', textNote:'(filled in when you choose above, or paste it with verse numbers)', genre:'Genre', auto:'Detect automatically',
  samples:'Samples:', wholeBook:'📖 Whole book', wholeBookText:(n,c)=>`[Whole book of ${n}: ${c} chapters. Press “Draw map” to map the entire book.]`, wholeBookReady:(n,c)=>`Selected the whole book of ${n} (${c} chapters). Press “Draw map”.`, bookBusy:'Reading the whole book and drawing the map… (a few seconds)', drawOff:'✦ Draw map',
  back:'← Edit text', zoomIn:'🔍 Zoom in', zoomOut:'🔍 Zoom out', save:'💾 Save', print:'🖨 Print / PDF', export:'⬇︎ Export',
  loaded:(r,n)=>`Loaded ${r} (${n} verses). Press “Draw map”.`, loading:'Opening the Bible…', noText:'Choose a passage or paste the text first.', badRef:'That chapter/verse does not exist.',
  versionName:'KJV'
 }
};
BD.t = k => (BD.UI[BD.lang]||BD.UI.vi)[k];

/* ---- nhãn trên bản đồ (Việt → Anh), dùng khi bản đồ ở chế độ tiếng Anh ---- */
const PAIRS = [
 ['Dramatic Art: cảnh và đường cong diễn tiến','Dramatic Art: scenes and plotline'],['chia theo 7 dấu hiệu, rồi mới vẽ đường cong','divided by the 7 markers, then the curve is drawn'],
 ['Nền tảng học thuật cho từng phần của bản đồ','Scholarly basis for each part of the map'],
 ['lời nói còn tiếp diễn','speech continues'],['lời đáp nối tiếp','reply continues the dialogue'],['trạng ngữ chuyển cảnh','scene-shift adverbial'],['động từ cảm nhận mở phản ứng mới','verb of perception opens a new response'],['liên từ nối tiếp','continuative conjunction'],['từ nối chuyển tiếp','transitional connector'],['hành động trước đã xong','previous action completed'],['trợ từ nối tiếp (bèn / liền)','consecutive particle'],
 ['người tham gia','participants'],['chủ thể đổi','subject changes'],['nơi chốn','place'],['thời gian','time'],['lời nói mới bắt đầu','speech begins'],['từ đối thoại sang hành động','from dialogue to action'],['sự kiện mới','new event'],['di chuyển','movement'],['xuất hiện','enters'],
 ['tiếp nối bối cảnh trước','continues the previous setting'],['diễn tiến của hành động','the action develops'],['Không có đối thoại được ghi lại','No recorded dialogue'],['(ngầm hiểu)','(implied)'],
 ['Khởi phát câu chuyện (mở đầu, nêu vấn đề)','Opens the story (exposition, the question raised)'],['Phát triển xung đột','Develops the conflict'],['Đẩy xung đột lên cao','Raises the conflict'],['Kết thúc và chuyển tiếp','Closes and transitions'],['Một cảnh duy nhất','Single scene'],
 ['Khởi đầu','Opening'],['Cao hơn','Higher'],['Đỉnh điểm','Peak'],['Hạ xuống','Falling'],
 ['Cao trào (cảnh','Climax (scene'],['mục tiêu nêu ở cảnh mở đầu','the goal stated in the opening scene'],['được thực hiện ngay trong lời kể của cảnh này','is carried out in the narration of this scene'],['Đức Chúa Trời phán hoặc can thiệp; căng thẳng đổi chiều tại đây','God speaks or intervenes; the tension turns here'],
 ['nền tảng và giải kinh','foundations and exegesis'],['thần học, nguyên tắc, bài giảng','theology, principles, sermon'],
 ['I.4 Từ ngữ quan trọng: động từ, từ nối, hình ảnh','I.4 Key words: verbs, connectors, images'],['các từ khóa lặp lại xem ở trang 2','repeated keywords: see page 2'],
 ['Động từ chính (nguyên ngữ)','Main verbs (original language)'],['Từ nối và chức năng','Connectors and function'],['Hình ảnh','Images'],
 ['I.5 Chủ thể · hành động · kết quả','I.5 Subject · action · result'],['Kết quả / hệ quả','Result / consequence'],['Chủ thể','Subject'],['Hành động','Action'],
 ['II.5 Tổng hợp dòng tư tưởng và đỉnh điểm','II.5 Flow of thought and climax'],['Đỉnh điểm','Climax'],
 ['II.1 Giải kinh câu','II.1 Exegesis of verses'],['II.3 Hình ảnh, biểu tượng, tiên tri, vấn đề khó','II.3 Images, symbols, prophecy, difficulties'],
 ['Biểu tượng / hình ảnh','Symbols / images'],['Lời tiên tri và sự ứng nghiệm','Prophecy and fulfilment'],
 ['II.4 Ý định của tác giả và lẽ thật được bày tỏ','II.4 Author’s intent and truth revealed'],['Mục đích của sách:','Purpose of the book:'],['Đoạn này:','This passage:'],['Lẽ thật được bày tỏ:','Truth revealed:'],
 ['III. Thần học Kinh Thánh: các chủ đề chính','III. Biblical theology: main themes'],['theo dòng lịch sử cứu chuộc','along redemptive history'],
 ['Chủ đề','Theme'],['Trong Cựu Ước','In the Old Testament'],['Trong Tân Ước','In the New Testament'],['Phát triển trong chương trình cứu chuộc','Development in redemptive history'],['Lẽ thật tổng hợp','Synthesized truth'],
 ['IV. Thần học hệ thống (tiếp)','IV. Systematic theology (cont.)'],['IV. Thần học hệ thống','IV. Systematic theology'],['Grudem · Berkhof: chỉ dẫn chương, không trích nguyên văn','Grudem · Berkhof: chapter pointers, not quoted'],
 ['Tín lý','Doctrine'],['Nội dung trong phân đoạn','In this passage'],['Giải thích thần học','Theological explanation'],['Câu Kinh Thánh hỗ trợ','Supporting Scripture'],['Nguyên tắc thần học','Theological principle'],
 ['V. Nguyên tắc','V. Principles'],['bản nháp do máy soạn · Mục sư hiệu đính','machine draft · for the pastor to refine'],['Đối tượng','Audience'],['Kết quả','Result'],['Điều kiện / đáp ứng','Condition / response'],
 ['Nguyên tắc theo từng nhóm câu','Principle by verse group'],['Bản văn nói','The text says'],['Nguyên tắc phụ','Sub-principles'],
 ['VI. Định hướng soạn bài giảng','VI. Sermon direction'],['Đề tài','Topic'],['Phân đoạn','Passage'],['Mục đích','Purpose'],['Luận điểm chính (theo cấu trúc bản văn, xoay quanh cao trào)','Main points (following the text, centred on the climax)'],['Mệnh đề áp dụng','Application statement'],['Câu kết luận','Concluding sentence'],['Gợi ý cấu trúc bài giảng','Suggested sermon structure'],['VI.1 Bước 1–2 · Thể loại và cấu trúc bản văn','VI.1 Steps 1–2 · Genre and structure of the text'],['VI.2 Bước 3 · Ý định của tác giả','VI.2 Step 3 · The author’s intent'],['VI.3 Bước 4–5 · Đề tài (3–5 đề xuất) và Big Idea','VI.3 Steps 4–5 · Theme (3–5 options) and Big Idea'],['VI.4 Bước 6–7 · Dàn bài theo cấu trúc bản văn','VI.4 Steps 6–7 · Outline from the structure of the text'],['VI.5 Dramatic Art và dàn bài · Bảng kiểm 10 câu','VI.5 Dramatic Art and the outline · 10-point check'],['bản nháp · Mục sư hiệu đính','draft · for the pastor to revise'],['Các đơn vị cấu trúc của phân đoạn','Structural units of the passage'],['Bằng chứng trong bản văn','Evidence in the text'],['Tám câu hỏi bắt buộc','Eight required questions'],['Ba cấp độ ý nghĩa','Three levels of meaning'],['Đề tài được chọn','Chosen theme'],['Big Idea · dạng giải kinh','Big Idea · exegetical form'],['Big Idea · dạng giảng','Big Idea · homiletical form'],['Giải thích trong ngữ cảnh','Meaning in context'],['Căn cứ văn chương','Literary basis'],['Chân lý thần học','Theological truth'],['Liên hệ với Big Idea','Link to the Big Idea'],['Áp dụng hôm nay','Application today'],['Bước 7 · Tiêu đề và điệp âm (tùy chọn, sau cùng)','Step 7 · Headings and alliteration (optional, last)'],['Dramatic Art và dàn bài: liên hệ nhưng không trùng','Dramatic Art and the outline: related but not the same'],['Kiểm định dàn bài trước khi hoàn tất','Check the outline before finishing'],['Kết quả Dramatic Art','Dramatic Art result'],['Có thể đóng góp cho bài giảng','May contribute to the sermon'],['Không được mặc định','Must not be assumed'],['Căn cứ Kinh Thánh','Biblical basis'],['Liên hệ với ý định tác giả','Link to the author’s intent'],['Phù hợp thể loại','Genre fit'],['Vì sao phản ánh đúng thông điệp','Why it reflects the message'],['Bằng chứng','Evidence'],['Nội dung','Content'],['Cấp độ','Level'],['Trong phân đoạn này','In this passage'],['Đơn vị phân tích','Unit of analysis'],['Điều quyết định các ý lớn','What determines the main points'],['Cách truyền đạt','How it communicates'],['Dấu hiệu văn học','Literary markers'],['Vai trò nhân vật, hình ảnh, đối thoại, lập luận','Role of characters, images, dialogue, argument'],['Nguyên tắc giải thích','Interpretive principles'],['VI. Bài giảng theo ý định tác giả','VI. Sermon from the author’s intent'],['đi theo bản văn và thể loại','following the text and its genre'],['Diễn tiến kịch tính','Dramatic movement'],['Sơ đồ song đối','Parallelism diagram'],['Sơ đồ câu (mệnh đề chính · mệnh đề phụ)','Sentence diagram (main · subordinate clauses)'],['Tóm lược','Summary'],['Đề tài = ý cao trào','Topic = climactic idea'],['Cao trào · đề tài','Climax · topic'],['Bối cảnh cho đề tài','Setting for the topic'],['Dẫn lên đề tài','Leads up to the topic'],['Đáp ứng với đề tài','Response to the topic'],['Áp dụng của đề tài','Outworking of the topic'],['Bản văn:','Text:'],
 ['Bản đồ thể loại văn','Genre map'],['Kinh Thánh 1926','KJV'],['cấu trúc và kỹ thuật','structure and technique'],['thông điệp và cách giảng dạy','message and teaching'],
 ['Thể loại','Genre'],['rộng → hẹp','broad → narrow'],['độ chắc chắn của máy','machine confidence'],['Ý chính và bố cục','Big idea and outline'],['gợi ý tự động','automatic suggestion'],
 ['Ý chính: hãy tự viết một câu sau khi đọc bản đồ này.','Big idea: write one sentence after studying this map.'],
 ['Bối cảnh lịch sử – văn hóa.','Historical and cultural background.'],['Đoạn này','This passage'],
 ['Đường cốt truyện và hành trình cảm xúc','Plot line and emotional journey'],['cảnh theo thứ tự bản văn','scenes in textual order'],['căng thẳng ↑','tension ↑'],
 ['Đọc theo dòng thơ','Reading line by line'],['Song song: dòng B ','Parallelism: line B '],['lặp lại','repeats'],[' (đồng nghĩa), ',' (synonymous), '],['đối lại',"opposes"],[' (đối nghịch), ',' (antithetic), '],['đẩy tiếp','advances'],[' (tiến triển/tổng hợp) hoặc ',' (progressive/synthetic) or '],['so sánh','compares'],[' dòng A. Futato ch.1',' line A. Futato ch.1'],
 ['Loại thơ · hình ảnh · giọng','Psalm type · imagery · voice'],['Loại thơ','Type of poem'],['Hình ảnh','Imagery'],['Tương phản','Contrast'],['Giọng nói – ai nói với ai','Voice – who speaks to whom'],
 ['Bản đồ lời sấm','Oracle map'],['thể lời · người nói · nội dung','speech form · speaker · content'],['Bản đồ câu khôn ngoan','Wisdom sayings map'],['hình thức · hai con đường','forms · the two ways'],
 ['Biểu tượng → ý nghĩa','Symbol → meaning'],['tìm gốc Cựu Ước trước','look for the Old Testament roots first'],['Khải tượng và lời giải','Visions and interpretations'],['Khung khải tượng','Vision frame'],['Lời giải nghĩa ngay trong bản văn','Interpretation inside the text'],['Không tìm thấy biểu tượng quen thuộc.','No familiar symbols found.'],
 ['Mạch lập luận','Flow of argument'],['câu mệnh lệnh · màu vàng = mệnh lệnh','imperative verses · gold = imperative'],['Bản đồ luật','Law map'],['tuyệt đối · tình huống · lý do · hình phạt','apodictic · casuistic · motive · penalty'],['có lý do (vì ta là…)','motive clause'],['hình phạt','penalty'],
 ['Bốn lăng kính đọc','Four reading lenses'],['Cấu trúc đồng tâm (chiasm)','Concentric structure (chiasm)'],['Khung bao (inclusio)','Inclusio'],['Cấu trúc song song','Parallel structure'],['Cấu trúc tuyến tính','Linear structure'],['một đề xuất đọc','one proposed reading'],
 ['Quan hệ nhân vật','Character relationships'],['Nhân vật / người được nói đến','Characters / persons mentioned'],['Từ khóa lặp lại','Repeated key words'],
 ['Phân cảnh kịch tính','Dramatic scenes'],['sự kiện · xung đột · không khí · ý nghĩa','event · conflict · atmosphere · meaning'],['Sự kiện chính (theo bản văn)','Main event (per the text)'],['Xung đột · căng thẳng','Conflict · tension'],['Không khí','Atmosphere'],['Ý nghĩa thần học','Theological meaning'],['Câu','Verse'],
 ['Đối thoại','Dialogue'],['lời nói','speeches'],['% bản văn','% of the text'],['Ai nói, ai im lặng? Lời đầu tiên của nhân vật thường bày tỏ con người họ (Alter ch.4).','Who speaks, who is silent? A character’s first words often reveal who they are (Alter ch.4).'],
 ['Kỹ thuật văn chương','Literary techniques'],['Tiếng vọng trong Kinh Thánh','Echoes in Scripture'],['liên văn bản','intertextuality'],
 ['Bản văn nói rõ · bản văn im lặng','What the text says · where it is silent'],['Bản văn im lặng (khoảng trống)','Where the text is silent (gaps)'],['Bản văn nói rõ','What the text says'],
 ['Thông điệp thần học','Theological message'],['Về Đức Chúa Trời','About God'],['Về con người','About people'],['Nguyên tắc','Principle'],['Trong chương trình cứu chuộc','In the story of redemption'],
 ['Phương pháp đọc ','How to read: '],['✓ Nên','✓ Do'],['✕ Tránh','✕ Avoid'],['Câu hỏi học Kinh Thánh','Bible study questions'],['Dàn bài giảng đi theo bản văn','Sermon outline that follows the text'],
 ['Phân tích trên máy · tài liệu dự án','On-device analysis · project sources'],['Nguồn:','Sources:'],['Trang','Page'],
 ['Bản đồ cả sách','Whole-book map'],
 ['Thể loại văn theo từng chương','Genre by chapter'],
 ['mỗi ô là một chương · màu = thể loại','each box is a chapter · color = genre'],
 ['Ý chính và mục đích của sách','Big idea and purpose of the book'],
 ['Trong chương trình cứu chuộc:','In the history of redemption:'],
 ['Phần chính','Main parts'],
 ['Chỗ Tân Ước trích','NT quotations'],
 ['Bố cục cả sách','Outline of the book'],
 ['độ dài mỗi khối tỷ lệ với số chương','block length proportional to chapters'],
 ['câu then chốt','key verse'],
 ['Bối cảnh lịch sử của sách','Historical background of the book'],
 ['tác giả · thời điểm · hoàn cảnh','author · date · setting'],
 ['Đức Chúa Trời trong sách','God in the book'],
 ['số lần xuất hiện','occurrences'],
 ['Câu then chốt','Key verses'],
 ['được các sách khác tham chiếu nhiều nhất','most cross-referenced from other books'],
 ['Diễn tiến từng chương','Chapter by chapter'],
 ['Thuộc phần','Section'],
 ['Từ đặc trưng của chương','Distinctive words'],
 ['Câu then chốt (được tham chiếu nhiều nhất)','Key verse (most cross-referenced)'],
 ['Nhân vật chính','Main characters'],
 ['theo số câu có tên trong nguyên ngữ','by verses naming them in the original'],
 ['Địa danh và dân tộc','Places and peoples'],
 ['Dân tộc, nhóm người:','Peoples and groups:'],
 ['Từ then chốt của sách theo nguyên ngữ','Key words of the book in the original languages'],
 ['Trong sách:','In the book:'],
 ['số lần nằm trong sách này','of all occurrences are in this book'],
 ['Dày nhất ở chương:','Densest in chapters:'],
 ['Lần đầu trong sách:','First in the book:'],
 ['Liên kết với các sách khác','Links with other books'],
 ['tham chiếu chéo','cross-references'],
 ['Tân Ước trích sách này','NT quotations of this book'],
 ['Sách này trích Cựu Ước','This book quotes the OT'],
 ['Thông điệp thần học của sách','Theological message of the book'],
 ['Chủ đề và mục đích','Theme and purpose'],
 ['Giáo lý nổi bật','Prominent doctrines'],
 ['Loạt bài giảng gợi ý cho cả sách','Suggested sermon series for the book'],
 ['câu chìa khóa','key verse'],
 ['Tài liệu đọc thêm cho sách','Further reading for the book'],
 ['diễn tiến từng chương và nhân vật','chapter flow and characters'],
 ['nguyên ngữ, liên kết và cách giảng dạy','original languages, links and teaching'],
 ['Phân tích trên máy · tài liệu dự án','On-device analysis · project sources'],
 // nhãn do bộ phân tích offline tạo
 ['Từ được chọn vì lặp lại trong đoạn, hiếm trong Kinh Thánh hoặc mang nặng ý nghĩa thần học. Định nghĩa tiếng Việt soạn sẵn cho các từ then chốt; kèm tự điển tiếng Anh (STEP Bible) và chữ bản Truyền Thống thường dịch. Đào sâu thêm: HALOT (Hê-bơ-rơ), BDAG / Louw–Nida (Hy Lạp).','Words are chosen because they repeat in the passage, are rare in Scripture, or carry theological weight. Definitions from the STEP Bible lexicons (abridged BDB, Abbott-Smith). Go deeper with HALOT (Hebrew) and BDAG / Louw–Nida (Greek).'],
 ['Bối cảnh','Setting'],['Sự kiện mở đầu','Inciting event'],['Biến cố gây xung đột','Complication'],['Phát triển xung đột','Rising conflict'],['Cao trào','Climax'],['Giải quyết','Resolution'],['Kết quả','Outcome'],['Kết thúc','Conclusion'],
 ['Đồng nghĩa (lặp lại, nhấn mạnh)','Synonymous (restates)'],['Đối nghịch','Antithetic'],['Tổng hợp (lý do / mục đích)','Synthetic (reason / purpose)'],['So sánh (hình ảnh)','Emblematic (image)'],['Tiến triển (dòng B đẩy ý tiếp)','Progressive (B advances A)'],
 ['Nói với Chúa','Addressed to God'],['Lời người thờ phượng (tôi)','The worshiper speaks (I)'],['Kêu gọi cộng đồng','Call to the community'],['Mô tả / dạy dỗ','Description / teaching'],
 ['Ngợi khen','Praise (hymn)'],['Than thở','Lament'],['Cảm tạ','Thanksgiving'],['Tin cậy','Trust'],['Vương giả','Royal'],['Khôn ngoan / Luật pháp','Wisdom / Torah'],['Si-ôn','Zion'],['thường được xếp vào nhóm','is usually classed as'],['gợi ý từ từ khóa trong bài','suggested by key words in the poem'],
 ['Công thức sứ giả','Messenger formula'],['Khốn thay (woe)','Woe oracle'],['Buộc tội','Accusation'],['Tuyên án','Announcement of judgment'],['Kêu gọi ăn năn','Call to repent'],['Lời cứu rỗi / an ủi','Salvation / comfort'],['Ngày của Đức Giê-hô-va','Day of the LORD'],['Kiện tụng giao ước','Covenant lawsuit'],['Đức Chúa Trời (ngôi thứ nhất)','God (first person)'],['Nhà tiên tri','The prophet'],['Đơn vị','Unit'],
 ['Thà… hơn (so sánh giá trị)','Better-than saying'],['Số đếm','Numerical saying'],['Lời khuyên (con ơi)','Admonition (my son)'],['So sánh hình ảnh','Comparison'],['Câu hỏi suy ngẫm','Reflective question'],
 ['Kết luận / áp dụng','Conclusion / application'],['Kết luận','Conclusion'],['Lý do','Reason'],['Thêm ý','Addition'],['Xác nhận','Confirmation'],['Chuyển ý','Transition'],['Mục đích','Purpose'],['Trình bày (chỉ định)','Indicative'],['Mệnh lệnh','Imperative'],
 ['Luật tình huống (nếu…)','Casuistic law (if…)'],['Luật tuyệt đối (chớ / phải)','Apodictic law (you shall / not)'],['Mô tả / nghi thức','Description / ritual'],
 ['Cảnh','Scene'],['Khối','Block'],['Khổ','Stanza'],['lần nhắc tên','mentions'],['xuất hiện','appears'],['lần','times'],
 ['Đối thoại chiếm ưu thế','Dialogue dominates'],['“Nầy / Kìa” (hinneh)','“Behold” (hinneh)'],['Lời giải thích của người kể','Narrator’s explanation'],
 ['Sợ hãi','Fear'],['Kinh ngạc','Surprise'],['Vui mừng','Joy'],['Đau buồn','Grief'],['Giận dữ','Anger'],['Bình an / an ủi','Relief / comfort'],['Hy vọng','Hope'],['Suy ngẫm','Reflection'],
 ['Tham chiếu:','Reference:'],['thuộc nhóm','belongs to'],['dòng ngắn (dạng thơ)','short lines (poetic layout)'],['lời thoại được dẫn bằng “rằng:”','speeches introduced with a colon'],
 ['Câu đầu và câu cuối cùng có:','First and last verses share:'],['có thể là khung bao (inclusio). Gợi ý tự động, cần kiểm chứng.','possibly an inclusio. Automatic suggestion; verify it.'],['Hãy thử so các đơn vị đầu–cuối để tìm cấu trúc đảo ngược (chiasm).','Compare first and last units to look for a chiasm.'],
 ['nghĩa thường gặp (gốc Cựu Ước)','common meaning (OT roots)'],['câu','verses'],
 ['Đường tiến triển (không có xung đột)','Line of progression (no conflict)'],['nhịp tiến triển ↑','progression ↑'],['đơn vị','units'],['Đỉnh điểm · kết thúc','High point · end'],['Đơn vị','Unit'],['Đỉnh điểm','High point'],['Mở đầu','Opening'],['Tiến triển','Progression'],['Ngày thứ','Day'],['Điệp khúc (refrain)','Refrain'],['Công thức mở đầu lặp lại','Repeated opening formula'],['Bản văn được chia theo điệp khúc','The text is divided by the refrain'],['Hãy so các đơn vị với nhau để tìm cặp song song. Gợi ý tự động, cần kiểm chứng.','Compare the units to look for parallel pairs. Automatic suggestion; verify it.'],['lặp lại','repeats'],['Loài người','Humankind'],
 ['tự điền','fill in'],['tiếp theo','continued'],['Diễn tiến của bản văn','Movement of the text'],['Chia đoạn thành các đơn vị nhỏ. Ghi câu, ý chính và từ nối giữa các đơn vị.','Divide the passage into units. Note verses, main idea and connecting words.'],
 ['Bản văn được sắp xếp thế nào: tuyến tính, song song, khung bao hay đồng tâm? Ghi các đơn vị A, B, C…','How is the text arranged: linear, parallel, inclusio or chiasm? Note units A, B, C…'],['Cấu trúc','Structure'],
 ['Ai có mặt? Ai nói, ai im lặng? Quan hệ giữa họ ra sao?','Who is present? Who speaks, who is silent? How are they related?'],['Phân cảnh','Scenes'],['Mỗi cảnh: câu, sự kiện, xung đột, không khí, ý nghĩa thần học.','For each scene: verses, event, conflict, atmosphere, theological meaning.'],
 ['Từ nào lặp lại nhiều lần? Lặp ở đâu và có thay đổi không?','Which words repeat? Where, and do they change?'],['Đoạn này không có lời nói trực tiếp mà máy nhận ra. Vì sao người kể chỉ thuật lại mà không cho nhân vật nói?','No direct speech was detected. Why does the narrator report rather than let characters speak?'],
 ['Lặp lại, tương phản, điệp khúc, chơi chữ, chi tiết bất ngờ… Ghi câu và tác dụng.','Repetition, contrast, refrain, wordplay, surprising detail… Note the verse and its effect.'],['Tìm 3 chỗ khác trong Kinh Thánh nói cùng chủ đề hoặc dùng cùng hình ảnh. Ghi câu và điểm giống nhau.','Find 3 other passages on the same theme or image. Note the verse and the link.'],
 ['Điều gì được nói thẳng, nhấn mạnh hoặc lặp lại?','What is stated, stressed or repeated?'],['Điều gì không được kể? Đừng lấp bằng tưởng tượng (Alter ch.6).','What is left untold? Do not fill it with imagination (Alter ch.6).'],['Ý chính của đoạn (một câu):','Big idea (one sentence):'],
 ['Bối cảnh cần biết','Background you need'],['sách · vị trí · ngữ cảnh gần · văn hóa','book · position · near context · culture'],['Tác giả','Author'],['Thời điểm','Date'],['Hoàn cảnh & người nhận','Setting & audience'],['Mục đích & chủ đề của sách','Purpose & theme of the book'],['Vị trí của đoạn trong sách','Place in the book'],['Câu ngay trước','Verse before'],['Câu ngay sau','Verse after'],['Bố cục cả sách','Outline of the book'],['Bối cảnh văn hóa – lịch sử trong đoạn','Cultural & historical background'],['Nguồn bối cảnh:','Background sources:'],['Trước đó:','Before:'],['Sau đó:','After:'],['— nối với câu','— linked to verse'],
 ['Ngũ Kinh','the Pentateuch'],['Sách lịch sử','the Historical Books'],['Văn khôn ngoan','Wisdom Literature'],['Tiên tri lớn','the Major Prophets'],['Tiên tri nhỏ','the Minor Prophets'],['Phúc Âm','the Gospels'],['Công vụ','Acts'],['Thư Phao-lô','the Pauline Letters'],['Thư chung','the General Letters'],['Ví dụ (parable) trong','Parable in'],['Có dấu hiệu ví dụ (parable)','Signs of a parable'],
 ['Đức Chúa Cha (tiếng từ mây)','God the Father (voice from the cloud)'],['Đức Chúa Cha (tiếng từ trời)','God the Father (voice from heaven)'],['Đức Chúa Jêsus','Jesus'],['Chúa Jêsus','Jesus'],['Đức Giê-hô-va','the LORD'],['Đức Chúa Trời','God'],['Đức Thánh Linh','the Holy Spirit'],['Đức Chúa Cha','God the Father'],['Người kể chuyện','Narrator']
];
// thêm tên thể loại
BD.GENRE_ORDER.forEach(g => PAIRS.push([BD.GENRES[g].vi, BD.GENRES[g].en]));
const SORTED = PAIRS.slice().sort((a,b)=>b[0].length-a[0].length);
BD.translateDom = function(root){
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = []; while(walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n => { let s = n.nodeValue; if(!/[À-ỹĐđ]/.test(s)) return; SORTED.forEach(([a,b]) => { if(s.includes(a)) s = s.split(a).join(b); }); n.nodeValue = s; });
};

/* ---- phương pháp đọc bằng tiếng Anh ---- */
BD.METHOD_EN = {
 narrative:{ sources:['Bar-Efrat, Narrative Art in the Bible','Alter, The Art of Biblical Narrative','Powell, "Narrative Criticism"','Moloney, Mark as Story','Chisholm, Interpreting the Historical Books'],
  steps:['Read it whole, several times, once aloud','Boundaries & context: changes of place, time, characters','History & culture: what the first readers knew','Plot map: conflict → climax → resolution','Characters, narrator, dialogue: how do we know them?','Repetition, contrast, irony, gaps','Theology: God, people, the invitation'],
  lenses:[['Narrator','Omniscient and reliable; look for where he surfaces to evaluate (Bar-Efrat ch.1).'],['Point of view','Through whose eyes do we see? God’s point of view is the norm (Powell).'],['Dialogue','Direct speech is the main tool of characterization; note first words and silences (Alter ch.4).'],['Gaps','Where is the text silent? Do not fill gaps with imagination (Alter ch.6).']],
  dos:['Read what comes before and after, and the whole book','Look for the narrator’s evaluation','Watch key words and small changes in repetition','Ask what God is doing in the story'], donts:['Cut a passage out of the storyline','Treat everything narrated as something commanded','Fill gaps with imagination','Turn every character into a moral example'],
  questions:['What is the main conflict, and how is it resolved?','Where does the narrator slow down? Why?','Who speaks, who is silent? What are the main character’s first words?','Which key word repeats, and what changes the last time?','What does God reveal about himself?'] },
 poetry:{ sources:['Futato, Interpreting the Psalms','Alter (summary)'],
  steps:['Identify the type (praise, lament, thanksgiving, trust, royal, wisdom)','Divide the lines, notice parallelism','Find images and metaphors in their ancient culture','See the structure: inclusio, chiasm, refrain','Place it within the whole book','Hear the echoes toward Christ','Pray and sing the poem again'],
  lenses:[['Parallelism','Line B restates, opposes or advances line A: “A, and what’s more, B” (Futato ch.1).'],['Imagery','Images carry emotion and theology; read them in their ancient setting (Futato ch.1).'],['Voice','Who speaks to whom? A shift of person (I / You / He) marks a turn.'],['Type','Know the type to know what to expect (Futato ch.4).']],
  dos:['Read by poetic lines, not prose sentences','Let the images move the heart','Find the turning point','Read the psalm within the Psalter'], donts:['Read poetry like legal text','Force every detail of an image into doctrine','Skip the emotion of lament','Separate a line from its parallel partner'],
  questions:['What type of poem is this? What signals it?','Which parallel stands out, and what does line B add?','What is the central image? How did ancient readers hear it?','Where is the turning point?','How does this poem teach me to pray?'] },
 prophecy:{ sources:['Smith, Interpreting the Prophetic Books'],
  steps:['Set the prophet in history','Divide oracle units (the messenger formula marks boundaries)','Identify speech forms: accusation, judgment, salvation, woe, lawsuit','Who speaks? God (first person) or the prophet','Which covenant is broken or promised?','Distinguish near and far fulfillment','Draw principles for God’s people today'],
  lenses:[['Messenger formula','“Thus says the LORD” marks God’s word and unit boundaries.'],['Speech form','Judgment speeches often have two parts: accusation (because…) and announcement (therefore…).'],['Covenant','The prophet is the covenant’s prosecutor, calling the people back.'],['Time','Promises may be fulfilled in layers: near, in Christ, and at the end.']],
  dos:['Read in the prophet’s historical setting','Find the reason for judgment','Hear both judgment and hope','Connect to the covenant'], donts:['Read it as a detailed future timetable','Ignore Israel’s setting','Preach judgment without grace','Apply Israel’s promises to individuals mechanically'],
  questions:['Who speaks, to whom, in what situation?','What specific sin is charged?','What will God do, and why?','Is there hope running through the judgment?','Does the New Testament reuse this word?'] },
 wisdom:{ sources:['Curtis, Interpreting the Wisdom Books'],
  steps:['Identify the book: Proverbs, Job or Ecclesiastes','Recognize the form: proverb, admonition, better-than, numerical, dialogue','Find the two ways: wisdom and folly','Read within the whole book (Prov 1–9 is the frame)','Remember: proverbs are general principles, not absolute promises','Ground it in the fear of the LORD','Connect to Christ, the wisdom of God'],
  lenses:[['Form','Proverbs are short, compressed, often antithetic (but / whereas).'],['Two ways','The wise and the fool, the righteous and the wicked.'],['General truth','Proverbs describe what usually happens, not guarantees (Curtis).'],['Fear of the LORD','The beginning of wisdom (Prov 1:7).']],
  dos:['Read each saying within the book','Gather sayings on the same theme','Know the genre: a proverb is not a promise','Let Job and Ecclesiastes balance Proverbs'], donts:['Turn a proverb into a sure promise','Read Job’s friends as God’s word','Miss the humor and imagery','Separate wisdom from the fear of the LORD'],
  questions:['What form is this saying?','Which two ways are set side by side?','Is this true “usually” or “always”?','What other sayings address the same theme?','What does wise living look like here, concretely?'] },
 apocalyptic:{ sources:['Taylor, Interpreting Apocalyptic Literature','Pate, Interpreting Revelation'],
  steps:['Recognize the vision frame: “I saw”, an interpreting mediator','List the symbols: numbers, beasts, colors, horns, throne','Look first for interpretation inside the text','Find the Old Testament roots of the symbol','Read the setting: God’s people under pressure','Grasp the main message: God reigns and will win','Apply: faithfulness, endurance, worship'],
  lenses:[['Vision','A seer, an interpreter (angel), and an explanation.'],['Symbol','Symbols describe reality, not photographs; look for OT meaning.'],['Two realms','Heaven and earth; what happens in heaven decides what happens on earth.'],['Purpose','To encourage suffering believers: God will triumph.']],
  dos:['Find the interpretation inside the text','Trace OT roots of the symbols','Grasp the big picture before details','Preach hope and faithfulness'], donts:['Match symbols to today’s headlines','Read symbols literally','Calculate dates','Forget the first readers'],
  questions:['Who sees, who explains?','Which symbols are explained in the text?','Where does this symbol come from in the OT?','What does this vision say about God’s sovereignty?','How were the first readers encouraged?'] },
 epistle:{ sources:['General method for epistles'],
  steps:['Identify the situation: author, recipients, problem','Recognize the parts: greeting, thanksgiving, body, exhortation, closing','Follow the argument through connectors (for, therefore, but)','Distinguish indicative and imperative','Read each verse in its paragraph, each paragraph in the letter','Find the transcultural principle','Apply to the church today'],
  lenses:[['Occasion','A letter answers a concrete situation.'],['Argument','Connectors are the map: “therefore” links doctrine to life.'],['Indicative – imperative','What God has done grounds what we must do.'],['Culture','Distinguish the principle from its ancient application.']],
  dos:['Read the whole letter in one sitting','Trace the argument','Find the recipients’ situation','Tie commands to the grace that comes first'], donts:['Quote verses out of the argument','Ignore the occasion','Turn commands into law without grace','Apply cultural details mechanically'],
  questions:['What problem is the author answering?','What is the topic sentence of the paragraph?','Which connector drives the argument?','What doctrine grounds the command?','How does the church apply it today?'] },
 law:{ sources:['General method for Old Testament law'],
  steps:['Set the law within the Sinai covenant (after redemption)','Classify: apodictic (“you shall / not”) and casuistic (“if…”)','Ask whom the law protects and what value it guards','Compare with neighboring law codes','See how Jesus and the NT use the law','Draw the principle of holiness and love','Apply through Christ'],
  lenses:[['Covenant','Law is the gift of the God who redeemed (Ex 20:2).'],['Form','Apodictic (you shall / not) and casuistic (if a man…).'],['Purpose','It reveals God’s holiness and protects the weak.'],['Fulfillment','Christ fulfills the law (Matt 5:17).']],
  dos:['Read law within the covenant story','Find the value behind the law','See how the NT reuses it','Preach grace before law'], donts:['Dismiss law as “outdated”','Apply ritual literally','Make law a way of salvation','Separate law from love'],
  questions:['Is this apodictic or casuistic?','Whom does it protect, what value?','What does it reveal about God?','How does Christ fulfill it?','What principle applies to me today?'] },
 discourse:{ sources:['Powell, "Narrative Criticism"','Moloney, Mark as Story'],
  steps:['Set the speech in its narrative frame: who speaks, to whom, when','Divide the thematic blocks','Find the thesis and refrains','Recognize forms: blessings, woes, parables, antitheses','Follow the argument','Connect to the plot of the whole book','Apply to disciples today'],
  lenses:[['Narrative frame','The speech is part of the story; the hearers’ response matters.'],['Thesis','Often at the start or end, or repeated as a refrain.'],['Forms','Blessings, woes, parables, antitheses.'],['Hearers','Crowds, disciples, opponents each hear differently.']],
  dos:['Read the frame before and after','Find the block structure','Notice refrains','Connect to the book’s plot'], donts:['Separate teaching from its first hearers','Make it a new law without grace','Ignore imagery and hyperbole','Read only isolated verses'],
  questions:['Who speaks, to whom, in what situation?','How many blocks are there?','What is the thesis?','How do the hearers respond?','What does it call disciples to today?'] }
};
BD.methodFor = (g, lang) => ((lang||BD.lang)==='en' ? BD.METHOD_EN : BD.METHOD)[g];

/* ---- Kinh Thánh đóng gói sẵn ---- */
const POETIC = { PSA:[1,150], PRO:[1,31], SNG:[1,8], LAM:[1,5], JOB:[3,41] };
BD.loadXref = function(){
  if(window.XREF) return Promise.resolve(window.XREF);
  return new Promise(ok => { const s = document.createElement('script'); s.src = 'xref.js'; s.onload = () => ok(window.XREF); s.onerror = () => ok(null); document.head.appendChild(s); });
};
/* nạp sẵn Kinh Thánh + tham chiếu chéo trước khi phân tích, để app tự điền đủ mọi khung */
const loadJs = (src, name) => window[name] ? Promise.resolve(window[name]) : new Promise(ok => { const s = document.createElement('script'); s.src = src; s.onload = () => ok(window[name]); s.onerror = () => ok(null); document.head.appendChild(s); });
BD.ready = function(){ return Promise.all([BD.loadBible(BD.lang).catch(()=>null), BD.loadXref(), loadJs('orig-verses.js','ORIGV'), loadJs('orig-lex.js','ORIGLEX'), loadJs('otnt.js','OTNT')]); };
BD.loadBible = function(lang){
  const name = lang==='en' ? 'BIBLE_EN' : 'BIBLE_VI';
  if(window[name]) return Promise.resolve(window[name]);
  return new Promise((ok, fail) => { const s = document.createElement('script'); s.src = lang==='en' ? 'bible-en.js' : 'bible-vi.js'; s.onload = () => ok(window[name]); s.onerror = fail; document.head.appendChild(s); });
};
BD.passage = function(bible, bookIdx, ch, v1, v2, lang){
  const code = BD.BOOKS[bookIdx][0]; const chap = (bible[bookIdx]||[])[ch-1]; if(!chap) return null;
  v1 = Math.max(1, v1||1); v2 = Math.min(chap.length, v2||chap.length); if(v1>v2) return null;
  const poetic = lang!=='en' && POETIC[code] && ch>=POETIC[code][0] && ch<=POETIC[code][1];
  const lines = [];
  for(let v=v1; v<=v2; v++){
    let t = chap[v-1];
    if(poetic) t = t.replace(/([,;:!?.]) (?=(?!Đức |Chúa |Ngài |Đấng )\p{Lu}\p{Ll}*(?![\p{Ll}]*-))/gu, '$1\n');
    lines.push(v + ' ' + t);
  }
  const b = BD.BOOKS[bookIdx]; const nm = lang==='en' ? b[2] : b[1];
  return { ref: `${nm} ${ch}${(v1===1 && v2===chap.length) ? '' : ':'+v1+(v2>v1?'-'+v2:'')}`, text: lines.join(poetic?'\n':' '), count: v2-v1+1, total: chap.length };
};
})();
