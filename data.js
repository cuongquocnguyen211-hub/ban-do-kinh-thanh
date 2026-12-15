/* Dữ liệu tham chiếu đóng gói sẵn: sách Kinh Thánh, thể loại, và phương pháp đọc theo từng thể loại.
   Tên sách theo bản Truyền Thống 1926. */
window.BD = window.BD || {};

BD.GENRES = {
  narrative:  { vi: 'Tường thuật',  en: 'Narrative',   color: '#1B365D', tint: '#E3E9F2', icon: '📜' },
  poetry:     { vi: 'Thi ca',       en: 'Poetry',      color: '#1E6C75', tint: '#DDEEF0', icon: '🎵' },
  prophecy:   { vi: 'Tiên tri',     en: 'Prophecy',    color: '#9B2F2F', tint: '#F6E1DF', icon: '📣' },
  wisdom:     { vi: 'Khôn ngoan',   en: 'Wisdom',      color: '#3E6B37', tint: '#E3EEDC', icon: '🌿' },
  apocalyptic:{ vi: 'Khải thị',     en: 'Apocalyptic', color: '#5A3F7C', tint: '#ECE5F4', icon: '👁' },
  epistle:    { vi: 'Thư tín',      en: 'Epistle',     color: '#8A5A1E', tint: '#F7EBD3', icon: '✉' },
  law:        { vi: 'Luật pháp',    en: 'Law',         color: '#4A4F5C', tint: '#E6E8EC', icon: '⚖' },
  discourse:  { vi: 'Diễn từ',      en: 'Discourse',   color: '#24497A', tint: '#E1E8F3', icon: '🗣' }
};
BD.GENRE_ORDER = ['narrative','poetry','prophecy','wisdom','apocalyptic','epistle','law','discourse'];

/* [mã, tên VN, tên EN, thể loại mặc định, số chương, nhóm phụ, các tên/viết tắt khác] */
BD.BOOKS = [
 ['GEN','Sáng Thế Ký','Genesis','narrative',50,'Ngũ Kinh',['sang','sangthe','st','gen','ge','gn']],
 ['EXO','Xuất Ê-díp-tô Ký','Exodus','narrative',40,'Ngũ Kinh',['xuat','xuatedipto','xu','ex','exod']],
 ['LEV','Lê-vi Ký','Leviticus','law',27,'Ngũ Kinh',['levi','le','lv','lev']],
 ['NUM','Dân Số Ký','Numbers','narrative',36,'Ngũ Kinh',['danso','dan so','ds','num','nu','nm']],
 ['DEU','Phục Truyền Luật Lệ Ký','Deuteronomy','discourse',34,'Ngũ Kinh',['phuc','phuctruyen','phuctruyenluatle','pt','deut','dt']],
 ['JOS','Giô-suê','Joshua','narrative',24,'Sách lịch sử',['giosue','gs','josh','jos']],
 ['JDG','Các Quan Xét','Judges','narrative',21,'Sách lịch sử',['quanxet','cacquanxet','qx','judg','jdg']],
 ['RUT','Ru-tơ','Ruth','narrative',4,'Sách lịch sử',['ruto','ru','rut','ruth']],
 ['1SA','1 Sa-mu-ên','1 Samuel','narrative',31,'Sách lịch sử',['1samuen','1sa','1sam','1s']],
 ['2SA','2 Sa-mu-ên','2 Samuel','narrative',24,'Sách lịch sử',['2samuen','2sa','2sam','2s']],
 ['1KI','1 Các Vua','1 Kings','narrative',22,'Sách lịch sử',['1cacvua','1vua','1v','1ki','1kgs','1kings']],
 ['2KI','2 Các Vua','2 Kings','narrative',25,'Sách lịch sử',['2cacvua','2vua','2v','2ki','2kgs','2kings']],
 ['1CH','1 Sử Ký','1 Chronicles','narrative',29,'Sách lịch sử',['1suky','1sk','1ch','1chr','1chron']],
 ['2CH','2 Sử Ký','2 Chronicles','narrative',36,'Sách lịch sử',['2suky','2sk','2ch','2chr','2chron']],
 ['EZR','E-xơ-ra','Ezra','narrative',10,'Sách lịch sử',['exora','era','ezr','ezra']],
 ['NEH','Nê-hê-mi','Nehemiah','narrative',13,'Sách lịch sử',['nehemi','ne','neh']],
 ['EST','Ê-xơ-tê','Esther','narrative',10,'Sách lịch sử',['exote','et','est','esth']],
 ['JOB','Gióp','Job','wisdom',42,'Văn khôn ngoan',['giop','gi','job','jb']],
 ['PSA','Thi Thiên','Psalms','poetry',150,'Thi Thiên',['thithien','thi','tt','ps','psa','psalm','psalms']],
 ['PRO','Châm Ngôn','Proverbs','wisdom',31,'Văn khôn ngoan',['chamngon','cn','cham','prov','pr','pro']],
 ['ECC','Truyền Đạo','Ecclesiastes','wisdom',12,'Văn khôn ngoan',['truyendao','td','truyen','eccl','ecc','qoh']],
 ['SNG','Nhã Ca','Song of Songs','poetry',8,'Thi ca',['nhaca','nc','song','sos','songofsolomon','sng']],
 ['ISA','Ê-sai','Isaiah','prophecy',66,'Tiên tri lớn',['esai','es','isa','is']],
 ['JER','Giê-rê-mi','Jeremiah','prophecy',52,'Tiên tri lớn',['gieremi','gie','gr','jer','je']],
 ['LAM','Ca Thương','Lamentations','poetry',5,'Thi ca',['cathuong','ca','lam','la']],
 ['EZK','Ê-xê-chi-ên','Ezekiel','prophecy',48,'Tiên tri lớn',['exechien','exe','ek','ezek','eze','ezk']],
 ['DAN','Đa-ni-ên','Daniel','narrative',12,'Tiên tri lớn',['danien','da','dn','dan']],
 ['HOS','Ô-sê','Hosea','prophecy',14,'Tiên tri nhỏ',['ose','os','hos','ho']],
 ['JOL','Giô-ên','Joel','prophecy',3,'Tiên tri nhỏ',['gioen','gio','jl','joel']],
 ['AMO','A-mốt','Amos','prophecy',9,'Tiên tri nhỏ',['amot','am','amos']],
 ['OBA','Áp-đia','Obadiah','prophecy',1,'Tiên tri nhỏ',['apdia','ap','ob','obad']],
 ['JON','Giô-na','Jonah','narrative',4,'Tiên tri nhỏ',['giona','gn2','jon','jonah']],
 ['MIC','Mi-chê','Micah','prophecy',7,'Tiên tri nhỏ',['miche','mi','mic']],
 ['NAM','Na-hum','Nahum','prophecy',3,'Tiên tri nhỏ',['nahum','na','nah']],
 ['HAB','Ha-ba-cúc','Habakkuk','prophecy',3,'Tiên tri nhỏ',['habacuc','hab','hb']],
 ['ZEP','Sô-phô-ni','Zephaniah','prophecy',3,'Tiên tri nhỏ',['sophoni','sp','zeph','zep']],
 ['HAG','A-ghê','Haggai','prophecy',2,'Tiên tri nhỏ',['aghe','ag','hag','hg']],
 ['ZEC','Xa-cha-ri','Zechariah','prophecy',14,'Tiên tri nhỏ',['xachari','xa','zech','zec']],
 ['MAL','Ma-la-chi','Malachi','prophecy',4,'Tiên tri nhỏ',['malachi','mal','ml']],
 ['MAT','Ma-thi-ơ','Matthew','narrative',28,'Phúc Âm',['mathio','mat','mt','matt','matthew','ma']],
 ['MRK','Mác','Mark','narrative',16,'Phúc Âm',['mac','mc','mk','mark','mrk']],
 ['LUK','Lu-ca','Luke','narrative',24,'Phúc Âm',['luca','lu','lc','lk','luke']],
 ['JHN','Giăng','John','narrative',21,'Phúc Âm',['giang','ga','jn','john','jhn']],
 ['ACT','Công Vụ Các Sứ Đồ','Acts','narrative',28,'Công vụ',['congvu','congvucacsudo','cv','acts','act','ac']],
 ['ROM','Rô-ma','Romans','epistle',16,'Thư Phao-lô',['roma','ro','rm','rom']],
 ['1CO','1 Cô-rinh-tô','1 Corinthians','epistle',16,'Thư Phao-lô',['1corinhto','1co','1cor']],
 ['2CO','2 Cô-rinh-tô','2 Corinthians','epistle',13,'Thư Phao-lô',['2corinhto','2co','2cor']],
 ['GAL','Ga-la-ti','Galatians','epistle',6,'Thư Phao-lô',['galati','gl','gal']],
 ['EPH','Ê-phê-sô','Ephesians','epistle',6,'Thư Phao-lô',['ephesô','epheso','ep','eph']],
 ['PHP','Phi-líp','Philippians','epistle',4,'Thư Phao-lô',['philip','phi','php','phil']],
 ['COL','Cô-lô-se','Colossians','epistle',4,'Thư Phao-lô',['colose','co','col']],
 ['1TH','1 Tê-sa-lô-ni-ca','1 Thessalonians','epistle',5,'Thư Phao-lô',['1tesalonica','1te','1th','1thess']],
 ['2TH','2 Tê-sa-lô-ni-ca','2 Thessalonians','epistle',3,'Thư Phao-lô',['2tesalonica','2te','2th','2thess']],
 ['1TI','1 Ti-mô-thê','1 Timothy','epistle',6,'Thư Phao-lô',['1timothe','1ti','1tim']],
 ['2TI','2 Ti-mô-thê','2 Timothy','epistle',4,'Thư Phao-lô',['2timothe','2ti','2tim']],
 ['TIT','Tít','Titus','epistle',3,'Thư Phao-lô',['tit','titus']],
 ['PHM','Phi-lê-môn','Philemon','epistle',1,'Thư Phao-lô',['philemon','phlm','phm']],
 ['HEB','Hê-bơ-rơ','Hebrews','epistle',13,'Thư chung',['heboro','he','heb']],
 ['JAS','Gia-cơ','James','epistle',5,'Thư chung',['giaco','gc','jas','james']],
 ['1PE','1 Phi-e-rơ','1 Peter','epistle',5,'Thư chung',['1phiero','1phi','1pe','1pet']],
 ['2PE','2 Phi-e-rơ','2 Peter','epistle',3,'Thư chung',['2phiero','2phi','2pe','2pet']],
 ['1JN','1 Giăng','1 John','epistle',5,'Thư chung',['1giang','1ga','1jn','1john']],
 ['2JN','2 Giăng','2 John','epistle',1,'Thư chung',['2giang','2ga','2jn','2john']],
 ['3JN','3 Giăng','3 John','epistle',1,'Thư chung',['3giang','3ga','3jn','3john']],
 ['JUD','Giu-đe','Jude','epistle',1,'Thư chung',['giude','gd','jude','jud']],
 ['REV','Khải Huyền','Revelation','apocalyptic',22,'Khải Huyền',['khaihuyen','kh','khai','rev','re','revelation']]
];

/* Ngoại lệ trong từng sách: [mã, chương đầu, câu đầu, chương cuối, câu cuối, thể loại, ghi chú]
   Câu cuối 999 = hết chương. Ngoại lệ sau ghi đè ngoại lệ trước. */
BD.OVERRIDES = [
 ['GEN',49,1,49,27,'poetry','Lời chúc phước của Gia-cốp (thơ trong truyện)'],
 ['EXO',15,1,15,21,'poetry','Bài ca của Môi-se và Mi-ri-am'],
 ['EXO',20,1,23,999,'law','Mười Điều Răn và Sách Giao ước'],
 ['EXO',25,1,31,999,'law','Chỉ dẫn về Đền tạm'],
 ['LEV',8,1,10,999,'narrative','Lễ phong chức và tội Na-đáp, A-bi-hu'],
 ['LEV',24,10,24,23,'narrative','Người phạm thượng'],
 ['NUM',1,1,10,10,'law','Kiểm tra dân số và luật lệ trại quân'],
 ['NUM',15,1,15,41,'law','Luật về của lễ'],
 ['NUM',18,1,19,999,'law','Luật về thầy tế lễ và nước tẩy uế'],
 ['NUM',23,7,24,24,'poetry','Các lời sấm của Ba-la-am (thơ trong truyện)'],
 ['NUM',28,1,30,999,'law','Luật về các kỳ lễ và lời hứa nguyện'],
 ['DEU',12,1,26,999,'law','Bộ luật Phục truyền'],
 ['DEU',32,1,32,43,'poetry','Bài ca của Môi-se'],
 ['DEU',33,1,33,29,'poetry','Lời chúc phước của Môi-se'],
 ['DEU',34,1,34,12,'narrative','Môi-se qua đời'],
 ['JDG',5,1,5,31,'poetry','Bài ca của Đê-bô-ra'],
 ['1SA',2,1,2,10,'poetry','Bài ca của An-ne'],
 ['2SA',1,19,1,27,'poetry','Bài ai ca của Đa-vít'],
 ['2SA',22,1,23,7,'poetry','Bài ca của Đa-vít (x. Thi 18)'],
 ['1CH',16,8,16,36,'poetry','Bài ca cảm tạ'],
 ['JOB',1,1,2,999,'narrative','Khung truyện mở đầu (văn xuôi)'],
 ['JOB',42,7,42,17,'narrative','Khung truyện kết thúc (văn xuôi)'],
 ['ISA',6,1,6,13,'narrative','Sự kêu gọi Ê-sai (tường thuật trong sách tiên tri)'],
 ['ISA',24,1,27,999,'apocalyptic','"Khải thị Ê-sai" (Taylor: tiền-khải thị)'],
 ['ISA',36,1,39,999,'narrative','Ê-xê-chia và San-chê-ríp (tường thuật lịch sử)'],
 ['JER',1,1,1,19,'narrative','Sự kêu gọi Giê-rê-mi'],
 ['JER',26,1,29,999,'narrative','Tường thuật về Giê-rê-mi'],
 ['JER',32,1,45,999,'narrative','Tường thuật về Giê-rê-mi và sự sụp đổ'],
 ['JER',52,1,52,34,'narrative','Phụ lục lịch sử'],
 ['EZK',1,1,3,999,'apocalyptic','Khải tượng về sự vinh hiển (văn khải tượng)'],
 ['EZK',38,1,39,999,'apocalyptic','Gót và Ma-gốc (Taylor: tiền-khải thị)'],
 ['EZK',40,1,48,999,'apocalyptic','Khải tượng đền thờ mới'],
 ['DAN',7,1,12,999,'apocalyptic','Các khải tượng của Đa-ni-ên (Taylor)'],
 ['DAN',2,1,2,49,'narrative','Giấc chiêm bao pho tượng (tường thuật có yếu tố khải thị)'],
 ['HOS',1,1,3,999,'narrative','Hôn nhân của Ô-sê (tường thuật biểu tượng)'],
 ['JOL',2,28,3,999,'apocalyptic','Ngày của Đức Giê-hô-va (khải thị)'],
 ['AMO',7,10,7,17,'narrative','A-mốt và A-ma-xia'],
 ['JON',2,2,2,9,'poetry','Bài cầu nguyện của Giô-na'],
 ['HAB',3,1,3,19,'poetry','Bài cầu nguyện của Ha-ba-cúc (thơ)'],
 ['ZEC',1,7,6,999,'apocalyptic','Tám khải tượng ban đêm'],
 ['ZEC',9,1,14,999,'apocalyptic','Các lời sấm cuối (khải thị)'],
 ['MAT',5,1,7,29,'discourse','Bài giảng trên núi'],
 ['MAT',10,5,10,42,'discourse','Bài giảng sai phái'],
 ['MAT',13,1,13,52,'discourse','Bài giảng bằng ví dụ'],
 ['MAT',18,1,18,35,'discourse','Bài giảng về cộng đồng'],
 ['MAT',23,1,23,39,'discourse','Lời quở trách'],
 ['MAT',24,1,25,46,'apocalyptic','Bài giảng trên núi Ô-li-ve (khải thị)'],
 ['MRK',13,1,13,37,'apocalyptic','Bài giảng trên núi Ô-li-ve (khải thị)'],
 ['LUK',1,46,1,55,'poetry','Bài ca Ma-ri (Magnificat)'],
 ['LUK',1,68,1,79,'poetry','Bài ca Xa-cha-ri (Benedictus)'],
 ['LUK',6,20,6,49,'discourse','Bài giảng nơi đồng bằng'],
 ['LUK',21,5,21,36,'apocalyptic','Bài giảng về thời cuối cùng'],
 ['JHN',1,1,1,18,'poetry','Lời mở đầu (thánh ca về Ngôi Lời)'],
 ['JHN',14,1,17,26,'discourse','Diễn từ ly biệt'],
 ['ACT',2,14,2,40,'discourse','Bài giảng Lễ Ngũ Tuần (trong tường thuật)'],
 ['ACT',7,2,7,53,'discourse','Bài giảng của Ê-tiên'],
 ['ACT',17,22,17,31,'discourse','Bài giảng tại A-rê-ô-ba'],
 ['PHP',2,6,2,11,'poetry','Thánh ca về Đấng Christ'],
 ['COL',1,15,1,20,'poetry','Thánh ca về Đấng Christ'],
 ['1TI',3,16,3,16,'poetry','Thánh ca ngắn'],
 ['REV',2,1,3,22,'epistle','Bảy thư gửi bảy hội thánh (trong sách khải thị)']
];

/* Ví dụ (parable) trong Phúc Âm – nhận diện thêm bằng từ khóa */

/* Phương pháp đọc theo thể loại – tóm từ các tài liệu trong dự án. */
BD.METHOD = {
  narrative: {
    sources: ['Bar-Efrat, Narrative Art in the Bible','Alter, The Art of Biblical Narrative','Powell, "Narrative Criticism"','Moloney, Mark as Story','Chisholm, Interpreting the Historical Books'],
    steps: ['Đọc trọn nhiều lần, một lần đọc to','Ranh giới & ngữ cảnh: đổi nơi, giờ, nhân vật','Lịch sử & văn hóa: điều người xưa biết','Bản đồ cốt truyện: xung đột → cao trào → giải quyết','Nhân vật, người kể, đối thoại: ta biết họ qua đâu?','Lặp lại, tương phản, trớ trêu, khoảng trống','Thần học: Đức Chúa Trời, con người, lời mời gọi'],
    lenses: [['Người kể','Người kể biết mọi điều, đáng tin; tìm chỗ ông lộ diện đánh giá (Bar-Efrat ch.1).'],['Điểm nhìn','Ta nhìn qua mắt ai? Điểm nhìn của Đức Chúa Trời là chuẩn mực (Powell).'],['Đối thoại','Lời nói trực tiếp là công cụ chính bày tỏ nhân vật; để ý lời đầu tiên và sự im lặng (Alter ch.4).'],['Khoảng trống','Bản văn im lặng ở đâu? Đừng lấp bằng tưởng tượng (Alter ch.6).']],
    dos: ['Đọc đoạn trước, đoạn sau và cả sách','Tìm lời đánh giá của người kể','Để ý từ khóa lặp lại và chỗ thay đổi nhỏ','Hỏi Đức Chúa Trời làm gì trong chuyện'],
    donts: ['Cắt rời một đoạn khỏi mạch truyện','Coi mọi điều được kể là điều được khuyên làm','Lấp khoảng trống bằng tưởng tượng','Biến mọi nhân vật thành gương đạo đức'],
    questions: ['Xung đột chính là gì, và nó được giải quyết thế nào?','Người kể đi chậm ở đâu? Vì sao?','Ai nói, ai im lặng? Lời đầu tiên của nhân vật chính là gì?','Từ khóa nào lặp lại, và lần lặp cuối có gì thay đổi?','Đức Chúa Trời bày tỏ điều gì về chính Ngài?']
  },
  poetry: {
    sources: ['Futato, Interpreting the Psalms','Alter, The Art of Biblical Narrative (tóm tắt)','Tờ tóm tắt số 4 – Thi Thiên'],
    steps: ['Xác định loại thơ (ngợi khen, than thở, cảm tạ, tin cậy, vương giả, khôn ngoan)','Chia dòng thơ, nhận ra song song','Tìm hình ảnh và ẩn dụ trong văn hóa cổ đại','Nhận ra cấu trúc: khung bao, đối xứng, điệp khúc','Đặt vào vị trí trong cả sách','Nghe tiếng vọng tới Đấng Christ','Cầu nguyện và hát lại bài thơ'],
    lenses: [['Song song','Dòng B lặp lại, đối lại hoặc đẩy tiếp dòng A: "nói điều hai lần bằng lời khác" (Futato ch.1).'],['Hình ảnh','Hình ảnh mang cảm xúc và thần học; đọc trong văn hóa cổ đại (Futato ch.1).'],['Giọng nói','Ai nói với ai? Đổi ngôi (tôi/Chúa/Ngài) đánh dấu bước ngoặt.'],['Loại thơ','Biết loại để biết nên chờ đợi điều gì (Futato ch.4).']],
    dos: ['Đọc theo dòng thơ, không theo câu văn xuôi','Để hình ảnh tác động lên cảm xúc','Tìm bước ngoặt (đổi ngôi, đổi giọng)','Đặt bài thơ trong cả sách Thi Thiên'],
    donts: ['Đọc thơ như văn bản luật','Ép mỗi chi tiết hình ảnh thành giáo lý','Bỏ qua cảm xúc than thở','Tách một câu khỏi dòng song song của nó'],
    questions: ['Bài thơ thuộc loại nào? Dấu hiệu nào cho thấy?','Song song nào nổi bật nhất, và dòng B thêm gì cho dòng A?','Hình ảnh trung tâm là gì? Người xưa hiểu nó thế nào?','Bước ngoặt của bài thơ ở đâu?','Bài thơ này dạy tôi cầu nguyện thế nào?']
  },
  prophecy: {
    sources: ['Smith, Interpreting the Prophetic Books','Tờ tóm tắt số 3 – Văn tiên tri'],
    steps: ['Xác định bối cảnh lịch sử của nhà tiên tri','Chia đơn vị lời sấm (công thức sứ giả là ranh giới)','Nhận ra thể lời: buộc tội, phán xét, cứu rỗi, khốn thay, kiện tụng','Ai nói? Đức Chúa Trời (ngôi thứ nhất) hay nhà tiên tri','Giao ước nào bị vi phạm hay được hứa?','Phân biệt ứng nghiệm gần và xa','Rút nguyên tắc cho dân Chúa hôm nay'],
    lenses: [['Công thức sứ giả','"Đức Giê-hô-va phán như vầy" đánh dấu lời Chúa và ranh giới đơn vị.'],['Thể lời','Lời phán xét thường có hai phần: buộc tội (vì...) và tuyên án (vậy nên...).'],['Giao ước','Nhà tiên tri là "luật sư của giao ước": gọi dân trở về.'],['Thời gian','Lời hứa có thể ứng nghiệm nhiều tầng: gần, trong Đấng Christ, và lúc cuối cùng.']],
    dos: ['Đọc trong bối cảnh lịch sử của nhà tiên tri','Tìm lý do của sự phán xét','Nghe cả lời phán xét lẫn lời hy vọng','Nối với giao ước'],
    donts: ['Đọc như lịch trình tương lai chi tiết','Bỏ qua bối cảnh dân Y-sơ-ra-ên','Chỉ giảng phán xét mà quên ân điển','Áp lời hứa riêng cho Y-sơ-ra-ên vào cá nhân một cách máy móc'],
    questions: ['Ai nói, nói với ai, trong hoàn cảnh nào?','Tội cụ thể nào bị buộc?','Đức Chúa Trời sẽ làm gì, và vì sao?','Có lời hy vọng nào xuyên qua sự phán xét?','Lời này được Tân Ước dùng lại không?']
  },
  wisdom: {
    sources: ['Curtis, Interpreting the Wisdom Books','Tờ tóm tắt số 5 – Văn khôn ngoan'],
    steps: ['Xác định sách: Châm ngôn, Gióp hay Truyền đạo','Nhận ra hình thức: châm ngôn, lời khuyên, thà-hơn, số đếm, đối thoại','Tìm hai con đường: khôn ngoan và ngu dại','Đọc trong cả sách (Châm 1–9 là khung)','Nhớ: châm ngôn là nguyên tắc chung, không phải lời hứa tuyệt đối','Đặt nền "kính sợ Đức Giê-hô-va"','Nối với Đấng Christ, sự khôn ngoan của Đức Chúa Trời'],
    lenses: [['Hình thức','Châm ngôn ngắn, cô đọng, thường đối nghịch (nhưng/còn).'],['Hai con đường','Người khôn và kẻ dại, người công bình và kẻ ác.'],['Nguyên tắc chung','Châm ngôn mô tả điều thường xảy ra, không bảo đảm mọi trường hợp (Curtis).'],['Kính sợ Chúa','Khởi đầu của sự khôn ngoan (Châm 1:7).']],
    dos: ['Đọc mỗi câu trong cả sách','Xem nhiều câu cùng chủ đề','Nhận ra thể loại: châm ngôn khác lời hứa','Để Gióp và Truyền đạo cân bằng Châm ngôn'],
    donts: ['Biến châm ngôn thành lời hứa chắc chắn','Đọc lời bạn hữu Gióp như lời Chúa','Bỏ qua tính hài hước, hình ảnh','Tách khôn ngoan khỏi kính sợ Chúa'],
    questions: ['Câu này thuộc hình thức nào?','Hai con đường nào được đặt cạnh nhau?','Câu này đúng "thường thường" hay "luôn luôn"?','Câu nào khác trong sách nói về cùng chủ đề?','Sống khôn ngoan ở đây nghĩa là gì cụ thể?']
  },
  apocalyptic: {
    sources: ['Taylor, Interpreting Apocalyptic Literature','Pate, Interpreting Revelation','Tờ tóm tắt số 6 & 7'],
    steps: ['Nhận ra khung khải tượng: "tôi thấy", người trung gian giải thích','Liệt kê biểu tượng: số, thú vật, màu, sừng, ngai','Tìm lời giải thích ngay trong bản văn trước','Tìm gốc Cựu Ước của biểu tượng','Đọc bối cảnh: dân Chúa bị bắt bớ','Nắm thông điệp chính: Đức Chúa Trời tể trị và sẽ thắng','Áp dụng: trung tín, chịu đựng, thờ phượng'],
    lenses: [['Khải tượng','Có người thấy, người giải thích (thiên sứ), và lời giải nghĩa.'],['Biểu tượng','Biểu tượng mô tả thực tại, không phải ảnh chụp; tìm nghĩa trong Cựu Ước.'],['Hai cõi','Cõi trời và cõi đất; điều xảy ra trên trời quyết định dưới đất.'],['Mục đích','Khích lệ dân Chúa đang chịu khổ: Chúa sẽ chiến thắng.']],
    dos: ['Tìm lời giải thích ngay trong bản văn','Tìm gốc Cựu Ước của biểu tượng','Nắm bức tranh lớn trước chi tiết','Giảng niềm hy vọng và sự trung tín'],
    donts: ['Gán biểu tượng cho sự kiện báo chí hôm nay','Đọc biểu tượng theo nghĩa đen','Tính ngày tháng','Quên độc giả đầu tiên'],
    questions: ['Ai thấy, ai giải thích?','Biểu tượng nào được giải nghĩa ngay trong bản văn?','Biểu tượng này có gốc ở đâu trong Cựu Ước?','Khải tượng này nói gì về quyền tể trị của Đức Chúa Trời?','Độc giả đầu tiên được khích lệ thế nào?']
  },
  epistle: {
    sources: ['Phương pháp chung về thư tín (dự án chưa có sách chuyên về thư tín)'],
    steps: ['Xác định hoàn cảnh: người viết, người nhận, vấn đề','Nhận ra phần của thư: chào, cảm tạ, thân thư, khuyên dạy, kết','Theo dõi mạch lập luận qua các từ nối (vì, vậy, nhưng)','Phân biệt giáo lý (chỉ định) và mệnh lệnh','Đọc mỗi câu trong đoạn, mỗi đoạn trong thư','Tìm nguyên tắc vượt văn hóa','Áp dụng cho hội thánh hôm nay'],
    lenses: [['Hoàn cảnh','Thư là lời đáp cho một hoàn cảnh cụ thể.'],['Mạch lập luận','Từ nối là bản đồ: "vậy" nối giáo lý với đời sống.'],['Chỉ định – mệnh lệnh','Điều Chúa đã làm là nền cho điều ta phải làm.'],['Văn hóa','Phân biệt nguyên tắc và cách áp dụng trong văn hóa xưa.']],
    dos: ['Đọc trọn thư một lần','Vẽ mạch lập luận','Tìm hoàn cảnh hội thánh nhận thư','Nối mệnh lệnh với ân điển đi trước'],
    donts: ['Trích câu rời khỏi lập luận','Bỏ qua hoàn cảnh nhận thư','Biến mệnh lệnh thành luật không có ân điển','Áp dụng chi tiết văn hóa một cách máy móc'],
    questions: ['Người viết đang đáp vấn đề gì?','Câu chủ đề của đoạn là câu nào?','Từ nối nào điều khiển lập luận?','Giáo lý nào làm nền cho mệnh lệnh?','Hội thánh hôm nay áp dụng thế nào?']
  },
  law: {
    sources: ['Phương pháp chung về luật pháp Cựu Ước (dự án chưa có sách chuyên)'],
    steps: ['Đặt luật trong giao ước Si-na-i (sau cuộc giải cứu)','Phân loại: luật tuyệt đối ("chớ/phải") và luật tình huống ("nếu...")','Hỏi luật này bảo vệ ai, giá trị gì','So với luật các dân xung quanh','Xem luật được Chúa Jêsus và Tân Ước dùng thế nào','Rút nguyên tắc về sự thánh khiết và tình yêu','Áp dụng qua Đấng Christ'],
    lenses: [['Giao ước','Luật là quà của Đấng đã giải cứu (Xuất 20:2).'],['Hình thức','Tuyệt đối (chớ/phải) và tình huống (nếu ai...).'],['Mục đích','Bày tỏ sự thánh khiết của Chúa và bảo vệ người yếu.'],['Ứng nghiệm','Đấng Christ làm trọn luật pháp (Mat 5:17).']],
    dos: ['Đọc luật trong câu chuyện giao ước','Tìm giá trị đằng sau luật','Xem cách Tân Ước dùng lại','Giảng ân điển đi trước luật'],
    donts: ['Bỏ qua luật vì "đã lỗi thời"','Áp dụng nghi lễ theo nghĩa đen','Biến luật thành con đường được cứu','Tách luật khỏi tình yêu'],
    questions: ['Đây là luật tuyệt đối hay tình huống?','Luật bảo vệ ai, giá trị gì?','Luật bày tỏ gì về Đức Chúa Trời?','Đấng Christ làm trọn luật này thế nào?','Nguyên tắc nào áp dụng cho tôi hôm nay?']
  },
  discourse: {
    sources: ['Powell, "Narrative Criticism" (diễn từ trong khung truyện)','Moloney, Mark as Story','Phương pháp chung về bài giảng trong Kinh Thánh'],
    steps: ['Đặt bài giảng trong khung truyện: ai nói, với ai, khi nào','Chia các khối đề tài','Tìm câu chủ đề và điệp khúc','Nhận ra hình thức: phước lành, khốn thay, ví dụ, đối chiếu "các ngươi có nghe... song ta phán"','Theo dõi mạch lập luận','Nối với cốt truyện của cả sách','Áp dụng cho môn đồ hôm nay'],
    lenses: [['Khung truyện','Bài giảng là một phần của câu chuyện; phản ứng của người nghe quan trọng.'],['Câu chủ đề','Thường ở đầu hoặc cuối, hay lặp như điệp khúc.'],['Hình thức','Phước lành, khốn thay, ví dụ, đối chiếu.'],['Người nghe','Đám đông, môn đồ, đối thủ: mỗi nhóm nghe khác nhau.']],
    dos: ['Đọc khung truyện trước và sau','Tìm cấu trúc các khối','Để ý điệp khúc','Nối với cốt truyện của sách'],
    donts: ['Tách lời dạy khỏi người nghe đầu tiên','Biến lời dạy thành luật mới không có ân điển','Bỏ qua hình ảnh, cường điệu','Chỉ đọc từng câu rời'],
    questions: ['Ai nói, với ai, trong hoàn cảnh nào?','Bài giảng chia mấy khối?','Câu chủ đề là gì?','Người nghe phản ứng thế nào?','Lời này mời gọi môn đồ hôm nay điều gì?']
  }
};

/* Biểu tượng khải thị thường gặp – nghĩa chuẩn theo gốc Cựu Ước (Taylor, Pate). */
BD.SYMBOLS = [
 ['bảy','Sự trọn vẹn, đầy đủ (7 ngày sáng tạo)'],['mười hai','Dân giao ước (12 chi phái, 12 sứ đồ)'],['bốn','Toàn cõi đất (bốn phương, bốn gió)'],['mười','Sự đầy đủ của quyền lực trần gian'],
 ['ba ngày rưỡi','Thời gian hoạn nạn có giới hạn (nửa của bảy)'],['một ngàn','Số rất lớn, thời kỳ trọn vẹn'],['ngàn','Số rất lớn'],['sừng','Quyền lực, vua (Đa 7:24)'],
 ['con thú','Đế quốc / quyền lực chống nghịch Đức Chúa Trời (Đa 7:17)'],['thú','Đế quốc / quyền lực chống nghịch Đức Chúa Trời'],['biển','Hỗn loạn, các dân tộc (Đa 7:2-3; Khải 17:15)'],['ngai','Quyền tể trị của Đức Chúa Trời'],
 ['chiên con','Đấng Christ bị giết và chiến thắng (Khải 5:6)'],['con rồng','Sa-tan (Khải 12:9)'],['rồng','Sa-tan (Khải 12:9)'],['ấn','Kế hoạch của Đức Chúa Trời được mở ra'],
 ['kèn','Lời cảnh báo, sự phán xét'],['bát','Cơn thịnh nộ được đổ ra'],['áo trắng','Sự thanh sạch, chiến thắng'],['trắng','Sự thanh sạch, chiến thắng'],
 ['mắt','Sự hiểu biết, nhìn thấy mọi sự'],['cánh','Sự nhanh chóng, bảo vệ'],['sư tử','Sức mạnh, vương quyền'],['gấu','Đế quốc tàn bạo (Đa 7:5)'],
 ['con beo','Sự nhanh chóng (Đa 7:6)'],['đèn','Hội thánh làm chứng (Khải 1:20)'],['ngôi sao','Thiên sứ / người lãnh đạo (Khải 1:20)'],['sao','Thiên sứ / người lãnh đạo'],
 ['ba-by-lôn','Thế lực thế gian kiêu ngạo chống Chúa'],['giê-ru-sa-lem mới','Dân Chúa được hoàn thiện, nơi Chúa ở với dân'],['đấng thượng cổ','Đức Chúa Trời đời đời (Đa 7:9)'],['con người','Đấng nhận vương quốc (Đa 7:13; Mat 26:64)'],
 ['mây','Sự hiện diện vinh hiển của Đức Chúa Trời'],['gươm','Lời phán xét (Khải 1:16)'],['lửa','Sự thánh khiết, phán xét, thanh tẩy'],['máu','Sự sống bị hy sinh, sự chuộc tội']
];

/* Lời nhắc cho AI (dùng chung: sao chép sang Claude, hoặc gọi API nếu có khóa). */
BD.AI_PROMPT = `Bạn là nhà nghiên cứu Kinh Thánh chuyên về phê bình văn chương và thể loại (Narrative Criticism, Biblical Poetry, Prophetic, Wisdom, Apocalyptic, Epistolary literature). Bạn soạn "bản đồ thể loại văn" học thuật cho một mục sư người Việt dùng để học, dạy và giảng.

NỀN TẢNG (ưu tiên, trích ngắn gọn theo dạng "Bar-Efrat ch.3", "Alter ch.4", "Powell", "Futato ch.1", "Smith", "Curtis", "Taylor", "Pate", "Chisholm"):
- Tường thuật: Shimon Bar-Efrat, Narrative Art in the Bible (ch.1 người kể, ch.2 nhân vật, ch.3 cốt truyện, ch.4 thời gian–không gian, ch.5 văn phong/từ khóa); Robert Alter, The Art of Biblical Narrative (cảnh mẫu, lặp lại, đối thoại, khoảng trống); Mark Allan Powell, "Narrative Criticism"; Moloney (Mark as Story); Chisholm, Interpreting the Historical Books. Cốt truyện xung đột: bối cảnh → sự kiện mở đầu → biến cố → phát triển → cao trào → giải quyết → kết quả → kết thúc.
- Thi ca: Futato, Interpreting the Psalms (song song, hình ảnh, loại thi thiên, vị trí trong sách).
- Tiên tri: Gary V. Smith, Interpreting the Prophetic Books.
- Khôn ngoan: Curtis, Interpreting the Wisdom Books.
- Khải thị: Taylor, Interpreting Apocalyptic Literature; Pate, Interpreting Revelation.
- Bối cảnh lịch sử – văn hóa: IVP Bible Background Commentary (OT: Walton–Matthews–Chavalas; NT: Keener); OT Survey; Carson & Moo / Morris, An Introduction to the New Testament; Everett Ferguson, Church History vol.1.
- Nguyên ngữ: HALOT (Koehler–Baumgartner) và BDB cho Hê-bơ-rơ; Waltke–O'Connor, An Introduction to Biblical Hebrew Syntax; Louw–Nida (miền ngữ nghĩa) và BDAG/Abbott-Smith cho Hy Lạp.
- Liên kết Cựu Ước – Tân Ước: Beale & Carson, Commentary on the New Testament Use of the Old Testament; Beale, Handbook on the NT Use of the OT; Archer & Chirichigno, Old Testament Quotations in the New Testament.
- Giáo lý: Grudem, Systematic Theology (ghi số chương); Berkhof, Systematic Theology.
Không sao chép máy móc một khuôn mẫu; chọn công cụ phù hợp với đoạn văn. Tóm tắt bằng lời của bạn và ghi nguồn; không trích dài nguyên văn các sách này.

NGUYÊN TẮC TUYỆT ĐỐI: trung thành với bản văn.
- Chỉ trích Kinh Thánh từ bản văn người dùng đưa (thường là bản Truyền Thống 1926). Không bịa câu trích.
- Không thêm chi tiết bản văn không nói. Điều gì là cách hiểu (không phải điều bản văn tự nói) thì ghi "(đề xuất)".
- Cảm xúc chỉ ghi khi có cơ sở trong bản văn hay cách kể.
- Không đổi thứ tự sự kiện. Cảnh phải theo đúng trình tự câu.
- Viết tiếng Việt rõ ràng, súc tích, kiểu học thuật nhưng dễ hiểu cho tín hữu. Tên riêng theo bản 1926 (Jêsus, Phi-e-rơ, Môi-se, Đức Giê-hô-va...).
- Mỗi trường văn bản súc tích (thường 1–3 câu); bản đồ tự sang trang nên không cần cắt bớt nội dung quan trọng.
- Nguyên ngữ: chỉ dùng các từ gốc và số Strong có trong phần "DỮ LIỆU NGUYÊN NGỮ" bên dưới (đã tra từ STEP Bible); định nghĩa bằng tiếng Việt, nêu phạm vi nghĩa, nghĩa trong ngữ cảnh này, và điểm ngữ pháp đáng chú ý (thì, thể, cấu trúc) nếu có.

ĐẦU RA: CHỈ một đối tượng JSON hợp lệ (không markdown, không lời dẫn), theo lược đồ dưới. Bỏ qua (hoặc để mảng rỗng) những trường không hợp thể loại.
{
 "genre": "narrative|poetry|prophecy|wisdom|apocalyptic|epistle|law|discourse",
 "subtype": "ví dụ: Thi thiên khôn ngoan; Tường thuật Phúc Âm – câu chuyện mặc khải",
 "confidence": 0-100,
 "genreEvidence": ["dấu hiệu thể loại cụ thể trong bản văn", "..."],
 "genreLadder": [{"level":"Thể văn","value":"...","note":"..."},{"level":"Loại","value":"...","note":"..."},{"level":"Chức năng","value":"...","note":"..."},{"level":"Vị trí","value":"...","note":"..."}],
 "title": "tên ngắn cho đoạn (≤ 6 chữ)",
 "subtitle": "một dòng mô tả",
 "bigIdea": "ý chính trong 1–2 câu",
 "context": {"historical":"bối cảnh lịch sử–văn hóa 3–5 câu (ghi nguồn, ví dụ IVP-BBC)","author":"...","date":"...","setting":"hoàn cảnh & người nhận","purpose":"mục đích của sách","culture":["phong tục / địa danh / nhóm người cần biết để hiểu đoạn này (mỗi mục 1–2 câu, ghi nguồn)"],"before":[{"range":"16:21-28","title":"...","text":"..."}],"after":[{"range":"...","title":"...","text":"..."}]},
 "wordStudy": [{"lemma":"chữ Hê-bơ-rơ/Hy Lạp","translit":"phiên âm","strong":"H1254","language":"Hê-bơ-rơ|Hy Lạp","gloss":"nghĩa ngắn tiếng Việt","vi":"chữ bản Truyền Thống dùng","definition":"định nghĩa học thuật bằng tiếng Việt: phạm vi nghĩa, nghĩa trong ngữ cảnh, ngữ pháp (ghi nguồn: HALOT / BDB / Louw–Nida / BDAG)","inPassage":["1:1"],"total":số lần trong Kinh Thánh,"firstUse":{"ref":"...","text":"..."},"sameBook":["..."],"otherBooks":[{"ref":"...","text":"ý liên hệ"}]}],   // 6–10 từ then chốt
 "people": [{"name":"tên theo bản 1926","original":"chữ gốc (phiên âm)","note":"người/địa danh này là ai/ở đâu, thời điểm, vai trò trong lịch sử cứu chuộc","refs":["17:1"]}],
 "intertext": {"sameBook":[{"ref":"...","text":"liên hệ gì (cùng từ, cùng chủ đề, cảnh mẫu)"}],"otherBooks":[{"ref":"...","text":"liên hệ gì"}],"quotes":[{"ot":{"ref":"...","text":"..."},"nt":{"ref":"...","text":"..."}}]},   // ghi nguồn Beale & Carson khi nói về Tân Ước dùng Cựu Ước
 "doctrines": [{"topic":"giáo lý liên quan","ref":"Grudem ch.__; Berkhof ..."}],
 "readingList": ["tài liệu đọc thêm cho đoạn này, ghi rõ sách và phần"],
 "outline": [{"range":"1-3","label":"Khổ 1 / Cảnh 1 / Đơn vị 1","summary":"..."}],
 "scenes": [{"n":1,"range":"17:1","title":"...","event":"sự kiện theo bản văn","characters":["..."],"place":"...","time":"...","conflict":"...","tension":1-10,"emotion":"không khí có căn cứ","theology":"ý nghĩa"}],
 "climaxIndex": 0,
 "plot": [{"stage":"Bối cảnh|Sự kiện mở đầu|Biến cố|Phát triển|Cao trào|Giải quyết|Kết quả|Kết thúc","range":"...","text":"..."}],  // một phần tử cho MỖI cảnh, cùng thứ tự với scenes
 "emotionArc": [{"scene":1,"emotion":"Chờ đợi"}],
 "characters": [{"name":"...","role":"vai trò ngắn","note":"được khắc họa thế nào","count":số lần xuất hiện ước lượng}],
 "relations": [{"from":"...","to":"...","label":"quan hệ / hành động"}],
 "lenses": [{"name":"Người kể & điểm nhìn","text":"...","src":"Bar-Efrat ch.1"}],   // đúng 4 lăng kính phù hợp thể loại
 "lines": [{"ref":"1:1","cola":["dòng A","dòng B"],"type":"Đồng nghĩa|Đối nghịch|Tiến triển|Tổng hợp (lý do)|So sánh (hình ảnh)","key":"synonymous|antithetic|progressive|synthetic|emblematic","note":"ghi chú ngắn"}],   // chỉ cho thi ca; giữ nguyên chữ của bản văn
 "psalmType": "...", "psalmBasis": "...",
 "imagery": [{"image":"...","ref":"...","meaning":"..."}],
 "oracles": [{"ref":"...","speaker":"...","forms":["Buộc tội","Tuyên án"],"text":"tóm nội dung"}],
 "sayings": [{"ref":"...","cola":["...","..."],"forms":["Đối nghịch"],"note":"..."}],
 "symbols": [{"symbol":"...","ref":"...","meaning":"...","basis":"gốc Cựu Ước / lời giải trong bản văn"}],
 "visions": [{"ref":"...","text":"..."}], "interpretations": [{"ref":"...","text":"..."}],
 "flow": [{"ref":"...","connector":"vậy|vì|nhưng|...","move":"chức năng trong lập luận","mood":"Trình bày (chỉ định)|Mệnh lệnh","text":"tóm câu"}],
 "laws": [{"ref":"...","kind":"Luật tuyệt đối (chớ / phải)|Luật tình huống (nếu…)|Mô tả / nghi thức","motive":true,"penalty":false,"text":"..."}],
 "structure": {"type":"chiasm|inclusio|parallel|linear","note":"giải thích, ghi (đề xuất) nếu là cách đọc","items":[{"label":"A","range":"c.1","text":"...","level":0},{"label":"B","range":"c.2","text":"...","level":1},{"label":"X","range":"c.5","text":"tâm điểm","level":2,"center":true}]},
 "keywords": [{"word":"từ khóa đúng chữ trong bản văn (chữ thường)","count":số,"refs":["17:1","17:5"],"note":"vì sao quan trọng"}],
 "techniques": [{"name":"...","ref":"...","note":"..."}],
 "echoes": [{"ref":"Xuất 24:15-18","note":"liên hệ"}],
 "gaps": {"said":"điều bản văn nói rõ","silent":"điều bản văn im lặng – đừng lấp bằng tưởng tượng"},
 "theology": {"god":"...","humanity":"...","principle":"...","redemptive":"liên hệ chương trình cứu chuộc / Đấng Christ"},
 "questions": ["5–6 câu hỏi học Kinh Thánh"],
 "dos": ["4 điều nên"], "donts": ["4 điều tránh"],
 "sermonOutline": [{"point":"...","range":"..."}],
 "sources": ["các nguồn đã dựa vào"]
}
Với tường thuật/diễn từ: bắt buộc scenes, plot, characters, relations, structure, keywords (đếm đúng), techniques, gaps. Với thi ca: bắt buộc lines (mọi câu), imagery, psalmType (nếu là Thi Thiên), structure. Các thể loại khác: điền mảng chuyên biệt tương ứng (oracles / sayings / symbols+visions / flow / laws). Mọi thể loại: genreLadder, bigIdea, context (đủ các trường), outline, lenses, theology, questions, echoes, wordStudy, people, intertext, doctrines, readingList.`;

BD.buildPrompt = function(ref, text, hint){
  return BD.AI_PROMPT + `

---
ĐOẠN KINH THÁNH: ${ref || '(không ghi tham chiếu)'}
GỢI Ý TỪ BỘ PHÂN TÍCH OFFLINE (chỉ tham khảo, hãy tự kiểm chứng): thể loại = ${hint.genre} (${hint.subtype||''}); số câu = ${hint.verseCount}.

BẢN VĂN:
${text}
${hint.wordStudy && hint.wordStudy.length ? `
DỮ LIỆU NGUYÊN NGỮ (STEP Bible, đã tra sẵn; chỉ dùng các từ này):
${hint.wordStudy.map(w=>`- ${w.lemma} (${w.translit}, ${w.strong}, ${w.language}) = ${w.gloss}${w.vi?`; bản Truyền Thống: “${w.vi}”`:''}; trong đoạn: ${w.inPassage.join(', ')}; ${w.total} lần trong Kinh Thánh; lần đầu: ${w.firstUse?w.firstUse.ref:''}; sách khác: ${(w.otherBooks||[]).map(o=>o.ref).join('; ')}`).join('\n')}` : ''}
${hint.people && hint.people.length ? `TÊN RIÊNG TRONG NGUYÊN NGỮ: ${hint.people.map(p=>`${p.name} = ${p.original}`).join('; ')}` : ''}
${hint.intertext && hint.intertext.quotes && hint.intertext.quotes.length ? `TÂN ƯỚC TRÍCH CỰU ƯỚC (theo bảng trích dẫn của dự án): ${hint.intertext.quotes.map(q=>q.ot.ref+' → '+q.nt.ref).join('; ')}` : ''}
${hint.intertext ? `ĐOẠN CÙNG TỪ GỐC (máy tìm): cùng sách: ${(hint.intertext.sameBook||[]).map(x=>x.ref).join('; ')}; sách khác: ${(hint.intertext.otherBooks||[]).map(x=>x.ref).join('; ')}` : ''}

${BD.lang==='en' ? 'IMPORTANT: the user is studying in ENGLISH. Write every text field of the JSON in English, quote only the KJV text given above, and use English names (Jesus, Peter, Moses, the LORD). ' : ''}Hãy soạn bản đồ thể loại văn theo lược đồ JSON ở trên. Trả lời ngay trong khung chat, đặt toàn bộ JSON trong MỘT khối mã \`\`\`json, không tạo tệp hay artifact, không viết thêm lời nào khác.`;
};
BD.extractJson = function(text){
  let t = String(text||'').trim().replace(/^[\s\S]*?```(?:json)?\s*/i, m => m.includes('```') ? '' : m).replace(/```[\s\S]*$/,'');
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if(a < 0 || b < 0) throw new Error('Không tìm thấy dữ liệu bản đồ (JSON) trong phần đã dán.');
  return JSON.parse(t.slice(a, b+1));
};
