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

/* Nền tảng học thuật: mỗi phần của bản đồ dựa trên chương nào của tài liệu trong dự án (chỉ trích tên chương, không chép nội dung). */
BD.BASIS = {
  narrative: [
    ['Chia cảnh theo 7 dấu hiệu', 'Bar-Efrat, Narrative Art in the Bible, ch.3 (cảnh được xác định bởi nhân vật tham gia) và ch.4 (thời gian, nơi chốn; đoạn tóm lược nối các cảnh)'],
    ['Dấu hiệu ngôn ngữ chuyển cảnh', 'Chisholm ch.1 “What Is Narrative Literature?”, mục Dramatic Structure: đổi bối cảnh thời gian/nơi chốn, tín hiệu chuyển tiếp như וַיְהִי (“xảy ra”), mệnh đề tách rời (liên từ + chủ ngữ + động từ), khung bao'],
    ['Đường cong diễn tiến, cao trào', 'Bar-Efrat ch.3 (cốt truyện lên cao trào rồi xuống); sơ đồ “Cấu trúc thể loại văn chương” của dự án'],
    ['Nhân vật, đối thoại, người kể', 'Bar-Efrat ch.1–2; Alter, The Art of Biblical Narrative (tóm tắt) ch.4; Powell, “Narrative Criticism”'],
    ['Bối cảnh, nhân vật, cốt truyện; cấu trúc kịch; khoảng trống; quan điểm người kể; liên văn bản', 'Chisholm, Interpreting the Historical Books, ch.1 “What Is Narrative Literature?” và ch.4 “A Proposed Exegetical-Literary Method”'],
    ['Từ khóa lặp lại', 'Bar-Efrat ch.5 (phong cách, Leitwort)'],
    ['Từ bản văn đến bài giảng', 'Chisholm ch.5 “Proclaiming Narrative Texts”; Moloney, “Writing a Narrative Commentary on the Gospel of Mark”']
  ],
  discourse: [
    ['Khung truyện của bài giảng', 'Powell, “Narrative Criticism”; Moloney, Mark as Story'],
    ['Cảnh và người nghe', 'Bar-Efrat ch.3 (cảnh xác định bởi nhân vật tham gia)']
  ],
  poetry: [
    ['Song song (tương ứng ngữ pháp và ý nghĩa)', 'Futato, Interpreting the Psalms, ch.1 “Appreciating the Poetry: Penetrating the Parallelism”'],
    ['Hình ảnh và ẩn dụ', 'Futato ch.1 “Seeing the Pictures”'],
    ['Cấu trúc: tuyến tính, song song, đối xứng', 'Futato ch.1 “Following the Patterns”'],
    ['Loại thơ (ngợi khen, than thở, cảm tạ…)', 'Futato ch.4 “Interpreting the Categories”'],
    ['Vị trí trong cả sách, chủ đề lớn', 'Futato ch.2 “Viewing the Whole”'],
    ['Từ bản văn đến bài giảng', 'Futato ch.5 “Proclaiming the Psalms”, ch.6 “Practicing the Principles”']
  ],
  prophecy: [
    ['Thể lời sấm: lời phán xét, kiện tụng giao ước, xét xử, tranh luận, khốn thay, kêu gọi ăn năn, lời về các nước', 'Smith, Interpreting the Prophetic Books, ch.1 “Analyzing Prophecies: Genres of Prophecy”'],
    ['Thơ trong lời tiên tri', 'Smith ch.1 “The Poetry of Prophecy”'],
    ['Bối cảnh lịch sử của nhà tiên tri', 'Smith ch.3 “Know the Historical Setting”'],
    ['Nguyên tắc và áp dụng', 'Smith ch.5 “Determining the Principle”, “Reflecting on the Application”; ch.6 “From Text to Application”']
  ],
  wisdom: [
    ['Thế giới quan khôn ngoan, hai con đường', 'Curtis, Interpreting the Wisdom Books, ch.1 “Wisdom’s Perspective and Worldview”'],
    ['Đọc từng sách khôn ngoan', 'Curtis ch.4 “Guidelines for Interpreting Individual Wisdom Books”'],
    ['Từ bản văn đến bài giảng', 'Curtis ch.5 “Proclaiming the Wisdom Books”, ch.6 “From Text to Sermon”']
  ],
  apocalyptic: [
    ['Đặc điểm văn khải thị (khải tượng, người giải thích, hai cõi)', 'Taylor, Interpreting Apocalyptic Literature, ch.2 “Characteristic Features of Apocalyptic Literature”'],
    ['Biểu tượng và ngôn ngữ hình tượng', 'Taylor ch.3 “Comprehending Figurative Language”; Pate, Interpreting Revelation, “Figures of Speech in Revelation”'],
    ['Nguyên tắc và cạm bẫy khi giải nghĩa', 'Taylor ch.4 “Guidelines for Interpretation”, “Pitfalls of Interpretation”'],
    ['Bối cảnh lịch sử, phân tích thần học, truyền đạt', 'Pate ch. “Interpreting Biblical Apocalyptic Literature” (Historical Background, Theological Analysis) và “Communicating a Passage in Revelation”']
  ],
  epistle: [
    ['Thư Tân Ước như thư cổ đại; hoàn cảnh và mục đích của từng thư', 'Carson, Moo, Morris, An Introduction to the New Testament, mục “Paul’s Letters (and New Testament Letters Generally)” và mục “Purpose” của từng thư'],
    ['Mạch lập luận theo từ nối; mệnh đề chính và phụ', 'Phân tích ngữ pháp (sentence diagram) trên bản văn; dự án chưa có sách chuyên giải kinh thư tín, nên phần này dựa vào cấu trúc câu của chính bản văn'],
    ['Ngữ pháp nguyên ngữ', 'Biblical Hebrew Syntax (tài liệu dự án) cho Cựu Ước; từ điển Abbott-Smith (STEP Bible) cho Tân Ước']
  ],
  law: [
    ['Luật tuyệt đối và luật tình huống', 'Phân loại hình thức trên chính bản văn (“chớ/phải” và “nếu…”); dự án chưa có sách chuyên về luật pháp'],
    ['Luật đạo đức, dân sự, nghi lễ trong giao ước Si-nai', 'Berkhof, Systematic Theology, phần các thời kỳ của giao ước ân điển (giao ước Si-nai)'],
    ['Bối cảnh văn hóa', 'IVP Bible Background Commentary: Old Testament (tài liệu dự án, chỉ trích dẫn tên)']
  ]
};
