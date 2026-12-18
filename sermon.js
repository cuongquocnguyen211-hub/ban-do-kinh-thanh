/* GỢI Ý CẤU TRÚC BÀI GIẢNG theo thể loại (chạy trên máy)
   - Tường thuật: dàn ý đi theo diễn tiến kịch tính (Bar-Efrat ch.3: bối cảnh → xung đột → cao trào → giải quyết → kết thúc).
   - Thư tín / văn xuôi lập luận: dàn ý đi theo sơ đồ câu (mệnh đề chính = luận điểm, mệnh đề phụ = giải thích, lý do, mục đích).
   - Thi ca / khôn ngoan: dàn ý đi theo khổ thơ và kiểu song đối.
   Tóm lược: từ khóa điệp âm (cùng chữ đầu) chỉ khi từ khóa nói đúng ý của bản văn; điểm nào không khớp thì giữ chữ của bản văn. */
(function(){
const BD = window.BD;
const low = s => String(s||'').toLowerCase();
const uniq = a => [...new Set(a)];
const esc = s => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

/* Từ khóa theo ý: mỗi ý có nhiều cách nói với chữ đầu khác nhau để tìm điệp âm mà không đổi nghĩa. */
const C = [
 ['glory', /vinh hiển|vinh quang|sáng lòa|sáng rực|biến hóa|oai nghi|rực rỡ|glory|transfigured|shone/, {V:'Vinh quang được tỏ ra', T:'Tỏ bày vinh hiển', S:'Sự sáng láng của Con', C:'Chói sáng vinh hiển', B:'Bày tỏ vinh quang', H:'Hiển vinh của Con', Đ:'Đấng đầy vinh quang', N:'Nhìn thấy vinh quang', L:'Lộ rõ vinh quang', Q:'Quang cảnh vinh hiển'}],
 ['voice', /tiếng từ|tiếng phán|hãy nghe|lời con|voice|hear ye/, {V:'Vâng nghe tiếng Cha', T:'Tiếng phán từ trời', L:'Lắng nghe Con yêu dấu', N:'Nghe lời Con', H:'Hãy nghe lời Con', C:'Cha xác nhận Con', S:'Sứ điệp từ trời', Đ:'Đức Chúa Cha xác nhận', B:'Bày tỏ của Cha', Q:'Quyền phán của Cha'}],
 ['fear', /sợ hãi|sợ lắm|kinh hãi|run|té sấp|sấp mặt|afraid|feared|sore afraid/, {S:'Sấp mình kinh sợ', K:'Kinh sợ thánh', R:'Run rẩy trước Đấng Thánh', B:'Bàng hoàng trước Đấng Thánh', T:'Thất kinh trước sự thánh', N:'Ngã sấp trước Ngài', H:'Hoảng sợ trước Đấng Thánh', C:'Cúi mặt kinh sợ', L:'Lạy phục kinh sợ', V:'Vụt ngã vì kinh sợ'}],
 ['comfort', /đừng sợ|chớ sợ|rờ đến|ở cùng|an ủi|yên ủi|fear not|be not afraid|comfort/, {Đ:'Được nâng đỡ', A:'An ủi', N:'Nâng đỡ', C:'Che chở', T:'Tay Chúa nâng đỡ', V:'Vỗ về', B:'Bình an', S:'Sự yên ủi', H:'Hiện diện an ủi', G:'Gần gũi'}],
 ['jesusOnly', /một mình đức chúa jêsus|chỉ thấy|jesus only|save jesus/, {C:'Chỉ còn Chúa Jêsus', D:'Duy nhất Chúa Jêsus', T:'Tập trung vào Chúa Jêsus', V:'Vẫn còn Chúa Jêsus', N:'Nhìn chỉ một mình Ngài', Đ:'Đấng duy nhất còn lại', S:'Sự trọn đủ của Chúa Jêsus', H:'Hướng về một mình Ngài', B:'Bên cạnh chỉ có Ngài', L:'Lấy Chúa Jêsus làm trọng tâm'}],
 ['suffering', /chịu khổ|chịu nộp|bị nộp|bị giết|chịu đau|thương khó|thập tự|suffer|betrayed|be killed|crucif\w*/, {B:'Báo trước khổ nạn', T:'Thập tự giá phía trước', V:'Vinh hiển qua thập tự', S:'Sự thương khó được báo trước', C:'Con Người chịu khổ', Đ:'Đường thập tự', K:'Khổ nạn được báo trước', N:'Nói trước sự chết', L:'Lời báo trước khổ nạn', H:'Hy sinh được báo trước'}],
 ['resurrection', /sống lại|phục sinh|đồng sống|risen|raised|resurrection/, {S:'Sống lại', P:'Phục sinh', Đ:'Đồng sống lại với Đấng Christ', T:'Thắng sự chết', V:'Vượt qua sự chết', C:'Chiến thắng sự chết', N:'Nâng lên cùng Đấng Christ', H:'Hy vọng phục sinh', L:'Lại được sống', Q:'Quyền năng phục sinh'}],
 ['elijah', /ê-li|giăng báp-tít|elias|elijah|john the baptist/, {Ê:'Ê-li đã đến', T:'Tiền hô đã đến', L:'Lời tiên tri được ứng nghiệm', N:'Người dọn đường đã đến', S:'Sứ giả dọn đường', Đ:'Đấng dọn đường', C:'Cựu Ước được ứng nghiệm', V:'Vai trò người dọn đường', H:'Hoàn tất lời tiên tri', B:'Bậc tiền hô bị khước từ'}],
 ['power', /chữa|lành bịnh|được lành|đuổi quỉ|quở|phép lạ|quyền phép|quyền năng|lặng|healed|cast out|rebuked|miracle|power/, {Q:'Quyền năng giải cứu', T:'Thắng quyền tối tăm', S:'Sức mạnh của Chúa', C:'Chữa lành bởi quyền năng', Đ:'Đắc thắng quyền dữ', B:'Bẻ gãy quyền dữ', H:'Hành động quyền năng', N:'Năng quyền của Thầy', L:'Lời quyền năng', G:'Giải phóng người bị trói'}],
 ['faith', /đức tin|ít đức tin|tin cậy|tin đến|kẻ nào tin|vì tin|hột cải|faith|believe/, {Đ:'Đức tin thật', T:'Tin cậy trọn vẹn', V:'Vững tin', N:'Nương cậy', L:'Lòng tin', B:'Bám vào lời hứa', C:'Cậy trông', S:'Sức của đức tin', H:'Hết lòng tin cậy', Q:'Quyết tin'}],
 ['unbelief', /chẳng tin|không tin|ít đức tin|kém tin|thiếu đức tin|nghi ngờ|không thể đuổi|unbelief|faithless|doubt/, {K:'Kém tin', T:'Thất bại vì thiếu tin', B:'Bất lực vì kém tin', Y:'Yếu đức tin', N:'Nghi ngờ', S:'Sự bất lực của môn đồ', V:'Vấp ngã vì thiếu tin', H:'Hạn chế của đức tin nhỏ', C:'Cái giá của kém tin', Đ:'Đức tin non yếu'}],
 ['provision', /thuế|đồng bạc|bánh|câu cá|con cá|cung cấp|của cải|ban cho đồ ăn|tribute|bread|money|fish/, {C:'Chúa cung ứng', S:'Sự chu cấp kỳ diệu', Đ:'Đủ đầy bởi Chúa', B:'Bàn tay chu cấp', Q:'Quan phòng cung ứng', N:'Nhu cầu được đáp ứng', T:'Trọn bổn phận mà vẫn được chu cấp', L:'Lo liệu của Chúa', V:'Vật nhỏ trong tay Chúa', H:'Hằng cung ứng'}],
 ['freedom', /con trai được miễn|được miễn|vương quốc|con cái vua|children free|free/, {T:'Tự do của con cái Vua', C:'Con cái được miễn', Q:'Quyền tự do của Con', Đ:'Địa vị của Con', V:'Vị thế con cái', S:'Sự tự do của Con', N:'Nhường quyền vì yêu thương', K:'Khiêm nhường nhường quyền', B:'Bỏ quyền để khỏi gây vấp phạm', H:'Hạ mình nhường quyền'}],
 ['offense', /vấp phạm|gây vấp|offend/, {T:'Tránh gây vấp phạm', K:'Khéo giữ người khác', N:'Nhường để khỏi vấp phạm', V:'Vì người khác', Đ:'Đừng gây vấp phạm', S:'Sống vì người khác', C:'Cẩn trọng vì anh em', H:'Hy sinh quyền lợi', B:'Bảo vệ người yếu', L:'Lòng tế nhị'}],
 ['creation', /dựng nên|sáng tạo|làm nên|phán rằng: phải có|tạo vật|create|created|made/, {S:'Sáng tạo bởi lời', T:'Tạo vật của Chúa', Đ:'Đấng Tạo Hóa phán', L:'Lời tạo dựng', B:'Bàn tay tạo dựng', C:'Công trình tạo dựng', H:'Hình thành muôn vật', Q:'Quyền năng sáng tạo', N:'Nên mọi vật tốt lành', V:'Vạn vật được dựng nên'}],
 ['order', /phân rẽ|đặt tên|theo loại|ngày thứ|ban ngày|ban đêm|divided|after his kind/, {T:'Trật tự từ hỗn mang', P:'Phân rẽ và đặt tên', S:'Sắp đặt có trật tự', Đ:'Đặt tên và phân định', C:'Cõi tạo vật có trật tự', H:'Hỗn mang thành trật tự', B:'Bố trí khéo léo', N:'Ngày nối ngày', L:'Loài theo loại', K:'Không gian được sắp đặt'}],
 ['image', /hình ta|tượng ta|quản trị|hình đức chúa trời|image|dominion/, {H:'Hình ảnh Đức Chúa Trời', N:'Nhân phẩm của con người', Q:'Quản trị tạo vật', C:'Con người mang hình ảnh Chúa', T:'Tước vị quản trị', S:'Sứ mạng quản trị', V:'Vinh dự mang hình ảnh Chúa', Đ:'Địa vị con người', B:'Bổn phận quản trị', P:'Phước lành và sứ mạng'}],
 ['good', /tốt lành|rất tốt lành|thấy điều đó là tốt|good|very good/, {T:'Tốt lành trọn vẹn', S:'Sự tốt lành của tạo vật', V:'Vẹn toàn tốt lành', H:'Hoàn hảo tốt lành', C:'Công việc tốt lành', Đ:'Đẹp lòng Đấng Tạo Hóa', N:'Nhìn thấy là tốt lành', B:'Bản chất tốt lành', P:'Phán là tốt lành', L:'Lành tốt trọn vẹn'}],
 ['rest', /nghỉ|yên nghỉ|an nghỉ|ngày thứ bảy|rested|rest/, {N:'Nghỉ ngơi thánh', Y:'Yên nghỉ', A:'An nghỉ', T:'Thánh hóa ngày nghỉ', S:'Sa-bát thánh', B:'Bình an', H:'Hoàn tất và nghỉ ngơi', C:'Công việc hoàn tất', Đ:'Đầy đủ rồi nghỉ ngơi', V:'Vui hưởng sự nghỉ ngơi'}],
 ['sin', /tội|phạm tội|gian ác|vi phạm|sa ngã|ăn trái|rủa sả|sin|transgress\w*|iniquity|cursed/, {T:'Tội lỗi', S:'Sa ngã', V:'Vi phạm', P:'Phản nghịch', Đ:'Đánh mất', L:'Lìa bỏ Chúa', B:'Bất tuân', C:'Chống nghịch', H:'Hư hoại', Q:'Quay lưng với Chúa'}],
 ['judgment', /phán xét|đoán xét|cơn giận|thạnh nộ|hình phạt|đuổi ra|judgment|wrath|drove out/, {P:'Phán xét', H:'Hình phạt', Đ:'Đoán phạt công bình', S:'Sự sửa phạt', C:'Công lý của Chúa', Q:'Quả báo của tội', N:'Nghiêm phán', T:'Thịnh nộ thánh', B:'Bị đuổi khỏi hiện diện', K:'Kết cục của tội'}],
 ['grace', /ân điển|nhưng không|được cứu|cứu rỗi|tha thứ|tha tội|thương xót|grace|saved|forgive|mercy/, {Â:'Ân điển', C:'Cứu rỗi nhưng không', T:'Tha thứ', S:'Sự giải cứu', Đ:'Được chuộc', B:'Ban cho nhưng không', H:'Hồng ân', G:'Giải cứu', L:'Lòng thương xót', N:'Nhân từ'}],
 ['atonement', /chuộc|huyết|của lễ|sinh tế|gánh|mang|lằn roi|bị vết|sửa phạt|chịu thương|vì tội lỗi chúng ta|propitiation|blood|sacrifice|bare|wounded/, {C:'Chuộc tội', S:'Sinh tế thay thế', T:'Thay thế', H:'Huyết báu', G:'Gánh tội', Đ:'Đền tội', B:'Bị thương vì ta', V:'Vết thương chữa lành', N:'Nhận lấy hình phạt', L:'Lễ chuộc tội'}],
 ['righteous', /sự công bình|xưng công bình|được công bình|righteousness|justif\w*/, {X:'Xưng công bình', C:'Công bình của Đức Chúa Trời', Đ:'Được kể là công bình', S:'Sự công chính bởi đức tin', T:'Tuyên bố công bình', N:'Nhờ ân điển được xưng công bình', B:'Bày tỏ sự công bình', V:'Vô tội trước tòa Chúa', H:'Hợp lẽ công bình', L:'Lẽ công bình'}],
 ['universal', /mọi người|chẳng có phân biệt|hết thảy|all have|no difference/, {M:'Mọi người đều phạm tội', K:'Không có phân biệt', T:'Toàn thể nhân loại', C:'Chung một tình trạng', B:'Bình đẳng trong tội', N:'Nhân loại thiếu hụt', H:'Hết thảy đều thiếu', S:'Sự thiếu hụt chung', Đ:'Đều thiếu vinh hiển', V:'Vượt mọi khác biệt'}],
 ['shepherd', /chăn|đồng cỏ|mé nước|dẫn tôi|shepherd|pastures|leadeth/, {C:'Chăn giữ', D:'Dẫn dắt', Đ:'Đưa dắt', N:'Nuôi dưỡng', S:'Săn sóc', B:'Bảo bọc', H:'Hướng dẫn', T:'Thỏa lòng', V:'Vững bước', L:'Lối công bình'}],
 ['valley', /trũng|bóng chết|hiểm nghèo|kẻ thù nghịch|valley|shadow of death|enemies/, {T:'Trũng bóng chết', B:'Bóng tối không làm sợ', H:'Hiểm nguy có Chúa', C:'Che chở giữa hiểm nguy', V:'Vượt qua trũng tối', Đ:'Đồng hành trong trũng tối', S:'Sự hiện diện giữa hiểm nguy', N:'Nơi nương náu', K:'Không sợ tai họa', G:'Gậy và cây trượng'}],
 ['banquet', /dọn bàn|xức dầu|chén|đầy tràn|nhà đức giê-hô-va|table|anointest|cup|house of the lord/, {B:'Bàn tiệc của Chúa', T:'Tiệc dọn trước mặt', C:'Chén đầy tràn', Đ:'Đón tiếp vào nhà Chúa', N:'Nhà Đức Giê-hô-va', V:'Vui hưởng ân phước', S:'Sự tiếp đãi của Chúa', H:'Hạnh phước đời đời', L:'Lòng nhân từ theo tôi', P:'Phước hạnh dư dật'}],
 ['blessed', /phước cho|có phước|phước hạnh|blessed/, {P:'Phước hạnh', H:'Hạnh phước', T:'Tươi tốt', K:'Kết quả', V:'Vững bền', S:'Sự sống sung mãn', C:'Cây trồng gần dòng nước', Đ:'Đời sống được phước', B:'Bông trái đúng mùa', L:'Lá chẳng tàn héo'}],
 ['twoWays', /hai đường|đường người|đường kẻ|đường tội nhơn|kẻ ác|kẻ dữ|tội nhơn|ungodly|wicked/, {H:'Hai con đường', Đ:'Đường người công bình', C:'Chọn lựa con đường', L:'Lối sống quyết định số phận', T:'Tương phản hai lối', K:'Kết cục khác nhau', S:'Số phận hai hạng người', V:'Vận mạng hai con đường', N:'Ngã rẽ cuộc đời', P:'Phân rẽ hai lối'}],
 ['word', /luật pháp|lời|suy gẫm|điều răn|law|word|meditate/, {L:'Lời Chúa', S:'Suy gẫm', V:'Vui thích luật pháp', N:'Ngày đêm suy gẫm', T:'Thấm nhuần lời Chúa', Đ:'Đắm mình trong lời', H:'Hấp thụ lời Chúa', K:'Kinh Luật làm vui', C:'Chăm chú vào lời', B:'Bám rễ trong lời'}],
 ['worship', /thờ lạy|thờ phượng|ngợi khen|ca tụng|bài ca|hát|đáng được|worship|praise|worthy|sang/, {T:'Thờ phượng', N:'Ngợi khen', C:'Ca tụng', S:'Suy tôn', Đ:'Đáng được tôn vinh', H:'Hát bài ca mới', L:'Lạy thờ', B:'Bài ca mới', V:'Vinh hiển dâng lên', A:'A-men của muôn loài'}],
 ['throne', /ngai|vua|trị vì|nước|cai trị|throne|reign|kingdom/, {N:'Nước Đức Chúa Trời', V:'Vương quyền', T:'Tể trị', C:'Cai trị', Q:'Quyền tể trị', Đ:'Đấng ngự trên ngai', L:'Làm vua', S:'Sự tể trị', B:'Bảo tọa', H:'Hoàng quyền'}],
 ['lamb', /chiên con|bị giết|sư tử|đã thắng|lamb|slain|prevailed/, {C:'Chiên Con bị giết', S:'Sư tử là Chiên Con', Đ:'Đắc thắng qua sự chết', T:'Thắng bằng thập tự', V:'Vinh hiển của Chiên Con', N:'Người duy nhất xứng đáng', X:'Xứng đáng mở sách', B:'Bị giết mà đắc thắng', H:'Huyết chuộc mọi dân', Q:'Quyền mở ấn'}],
 ['sealed', /quyển sách|ấn|không ai|khóc|book|seal|wept/, {Q:'Quyển sách bị niêm', K:'Không ai xứng đáng', N:'Nước mắt vì không ai mở', B:'Bế tắc của lịch sử', T:'Tiếng khóc của Giăng', S:'Sách niêm phong', C:'Chưa ai mở được', Đ:'Đợi chờ người xứng đáng', H:'Hy vọng bị niêm', V:'Vô vọng trước ấn'}],
 ['love', /yêu thương|yêu|lòng thương|thương xót|love|compassion/, {T:'Tình yêu', Y:'Yêu thương', L:'Lòng thương', N:'Nhân từ', S:'Sự yêu thương', H:'Hy sinh vì yêu', B:'Bao dung', C:'Chân tình', Đ:'Đón nhận', V:'Vòng tay yêu thương'}],
 ['lost', /lạc mất|đã mất|chiên lạc|đói khổ|xứ xa|phung phí|hoang đàng|tiêu sạch|gia tài|lost|perish|far country|wasted/, {L:'Lạc mất', H:'Hư mất', S:'Sa sút', T:'Tan nát', B:'Bơ vơ', Đ:'Đói khổ', P:'Phung phí', X:'Xứ xa', C:'Cùng quẫn', N:'Nghèo khó'}],
 ['return', /tỉnh ngộ|ăn năn|quay về|trở lại cùng|trở về cùng cha|came to himself|return|repent|arose/, {T:'Tỉnh ngộ và trở về', L:'Lòng ăn năn', Ă:'Ăn năn', Q:'Quay về', H:'Hồi tâm', Đ:'Đứng dậy trở về', S:'Sám hối', N:'Nhận tội', B:'Bước về nhà Cha', V:'Về nhà Cha', C:'Chỗi dậy trở về'}],
 ['rejoice', /vui mừng|ăn mừng|tiệc|bê|nhạc|merry|rejoice|feast|music/, {V:'Vui mừng', T:'Tiệc mừng', Đ:'Đón tiếp', H:'Hân hoan', S:'Sum họp', C:'Chào đón', L:'Lễ mừng', N:'Nhận lại', P:'Phục hồi', M:'Mừng rỡ'}],
 ['elderSon', /con cả|giận|chẳng khứng vào|elder son|angry|would not go in/, {G:'Giận dỗi', N:'Ngoài cửa tiệc', L:'Lòng tự cho mình công bình', K:'Kiêu ngạo', T:'Tự cho mình công bình', H:'Hẹp hòi', B:'Bất mãn', C:'Cằn nhằn', S:'Sự cứng lòng', Đ:'Đứng ngoài'}],
 ['spirit', /thánh linh|thần của|thần đức|sanh lại|bởi thánh linh|spirit|born again|wind/, {T:'Thánh Linh', S:'Sanh lại', Đ:'Đổi mới', G:'Gió thổi', Q:'Quyền năng Thánh Linh', N:'Nguồn sống mới', B:'Bởi Thánh Linh', H:'Hơi thở sự sống', C:'Công việc Thánh Linh', L:'Linh tái sinh'}],
 ['gift', /ban con một|ban cho|sự sống đời đời|gave|everlasting life/, {B:'Ban Con một', S:'Sự sống đời đời', T:'Tặng phẩm', Q:'Quà tặng của Cha', Đ:'Đức Chúa Trời ban cho', H:'Hồng ân lớn nhất', C:'Con Một được ban', N:'Nhận lấy sự sống', V:'Vì yêu nên ban', L:'Lời hứa sự sống'}],
 ['light', /sự sáng|tối tăm|ánh sáng|light|darkness/, {S:'Sự sáng', Á:'Ánh sáng', T:'Tối tăm', B:'Bước ra ánh sáng', C:'Chọn ánh sáng', Đ:'Đến cùng sự sáng', H:'Hai thái độ trước sự sáng', L:'Lộ ra trong ánh sáng', V:'Việc làm được phơi bày', N:'Né tránh sự sáng'}],
 ['servant', /tôi tớ|khinh dể|chán bỏ|đau đớn|buồn bực|bị hiếp|như chiên|servant|despised|oppressed|as a lamb/, {T:'Tôi Tớ chịu khổ', B:'Bị khinh dể', K:'Khiêm hạ chịu đựng', C:'Câm lặng chịu đựng', S:'Sự khiêm nhường của Tôi Tớ', H:'Hạ mình chịu khổ', V:'Vâng phục đến chết', N:'Nhịn nhục', Đ:'Đau thương', G:'Gánh lấy tội lỗi'}],
 ['exalt', /được thạnh vượng|được cao trọng|cao trọng|thấy kết quả|chia phần|prosper|exalted|satisfied|portion/, {V:'Vinh hiển sau khổ nạn', T:'Thỏa lòng', K:'Kết quả của sự chịu khổ', C:'Chiến thắng', Đ:'Được tôn cao', S:'Sự thạnh vượng của Tôi Tớ', H:'Hoàn tất công cuộc', P:'Phần thưởng', B:'Bội phần kết quả', N:'Nhiều người được xưng công bình'}]
];
const BASE = s => { const ch = s.trim()[0] || ''; if(ch==='Đ'||ch==='đ') return 'Đ'; return ch.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase(); };
const WT = { universal:.7, glory:1.6, voice:1.2, elijah:.6, word:.6, twoWays:.7, throne:.8, order:.8, good:.8, sealed:.9 };
const wre = re => new RegExp('(?<![\\p{L}])(?:' + re.source + ')(?![\\p{L}])', 'giu');
const conceptHits = t => C.map(([k, re, v], i) => ({ i, k, v, n: (t.match(wre(re))||[]).length * (WT[k]||1) })).filter(x => x.n).sort((a,b) => b.n - a.n);

/* chọn chữ đầu chung: mỗi điểm chỉ dùng các ý thật sự có trong nhóm câu của nó */
function alliterate(points){
  const letters = {};
  points.forEach((p, pi) => { const top = p.cands[0] ? p.cands[0].n : 0; p.cands.forEach((c, rank) => { if(c.n < top*0.8) return; Object.keys(c.v).forEach(L => { const B = BASE(L); (letters[B] = letters[B] || {}); const w = c.n / top / (rank ? 2 : 1); if(!letters[B][pi] || letters[B][pi].w < w) letters[B][pi] = { w, phrase: c.v[L], k: c.k }; }); }); });
  let best = null;
  Object.entries(letters).forEach(([L, m]) => { let cover = Object.keys(m).length; const w = Object.values(m).reduce((a,x)=>a+x.w,0);
    // các cụm từ phải khác nhau
    const seen = {}; Object.keys(m).sort((a,b)=>m[b].w-m[a].w).forEach(pi => { if(seen[m[pi].phrase]) delete m[pi]; else seen[m[pi].phrase] = 1; });
    const cover2 = Object.keys(m).length; const w2 = Object.values(m).reduce((a,x)=>a+x.w,0); const sc = cover2 * 10 + w2 * 3; cover = cover2; if(!best || sc > best.sc) best = { L, cover, w, m, sc }; });
  return best;
}

function shortClause(text, re){
  const parts = String(text).split(/(?<=[,;:.!?])\s+|[“”"]/).map(x=>x.trim()).filter(x=>x.length > 6);
  const hit = re ? parts.filter(p => re.test(low(p))).sort((a,b) => (/(^|\s)(hãy|chớ|đừng)\s/i.test(b)) - (/(^|\s)(hãy|chớ|đừng)\s/i.test(a))) : [];
  let pick = hit[0] || parts.slice().sort((a,b)=>b.length-a.length)[0] || String(text);
  pick = pick.replace(/^[,;:\s]+|[,;:\s]+$/g,'');
  const w = pick.split(/\s+/); if(w.length > 16) pick = w.slice(0,16).join(' ') + '…';
  return pick;
}

/* Sơ đồ câu (thư tín, tiên tri, luật pháp): mệnh đề chính sát lề, mệnh đề phụ thụt vào với tên chức năng */
const SUB = [['hầu cho','Mục đích'],['để cho','Mục đích'],['để','Mục đích'],['đặng','Mục đích'],['vì chưng','Lý do'],['bởi chưng','Lý do'],['bởi vì','Lý do'],['vì','Lý do'],['bởi','Phương cách / nguồn'],['nhờ','Phương cách'],['nếu','Điều kiện'],['dầu','Nhượng bộ'],['khi','Thời gian'],['như','So sánh'],['tức là','Giải thích'],['ấy là','Giải thích'],['là đấng','Mô tả'],['mà','Mô tả'],['cho mọi','Phạm vi'],['for','Reason'],['that','Purpose'],['because','Reason'],['if','Condition'],['when','Time'],['as','Comparison'],['by','Means'],['whom','Description'],['which','Description']];
const MAIN = [['nhưng','Tương phản'],['song','Tương phản'],['vậy','Kết luận'],['cho nên','Kết luận'],['vả','Thêm ý'],['và','Nối tiếp'],['but','Contrast'],['therefore','Conclusion'],['and','Addition']];
function clauseDiagram(verses){
  const out = [];
  verses.forEach(v => {
    String(v.flat).split(/(?<=[,;:])\s+/).forEach(cl => { cl = cl.trim(); if(!cl) return; const t = low(cl).replace(/^[“"]/,'');
      const s = SUB.find(([w]) => t.startsWith(w+' ')); const m = MAIN.find(([w]) => t.startsWith(w+' ') || t.startsWith(w+','));
      const prev = out[out.length-1];
      if(prev && !s && !m && cl.length < 26){ prev.text += ' ' + cl; return; }
      out.push({ ref: BD.vref(v), text: cl, level: s ? 1 : 0, conn: s ? s[0] : (m ? m[0] : ''), fn: s ? s[1] : (m ? m[1] : '') }); });
  });
  return out;
}

BD.sermonOutline = function(map, verses, X){
  const { U, sar, mainT, keyVerse, narrG } = X;
  const genre = map.genre;
  const narr = ['narrative','discourse'].includes(genre) || (genre==='apocalyptic' && map.scenes);
  // 1. các nhóm câu
  let groups = [];
  let mode = '';
  if(narr){
    const eps = []; U.forEach((u,i) => { if(!eps.length || u.major) eps.push([i]); else eps[eps.length-1].push(i); });
    if(eps.length >= 2){ mode = 'episodes'; groups = eps.map(ix => ({ ix })); }
    else {
      mode = 'drama';
      const stageOf = r => ((map.plot||[]).find(p => p.range === r) || {}).stage || '';
      const MOVE = st => /Bối cảnh|Mở đầu/.test(st) ? 0 : /Phát triển|xung đột|Khủng hoảng/.test(st) ? 1 : /Cao trào/.test(st) ? 2 : /Giải quyết|Kết quả/.test(st) ? 3 : 4;
      U.forEach((u,i) => { const mv = MOVE(stageOf(u.range)); const g = groups[groups.length-1]; if(g && g.mv === mv) g.ix.push(i); else groups.push({ ix:[i], mv, stage: stageOf(u.range) }); });
    }
  } else { mode = genre==='poetry' || genre==='wisdom' ? 'stanza' : 'clauses'; groups = U.map((u,i) => ({ ix:[i] })); }
  const nv = g => g.vs ? g.vs.length + 1 : g.ix.reduce((a,i)=>a+U[i].vs.length,0);
  if(mode==='clauses'){
    const cl = clauseDiagram(verses);
    if(cl.length >= 4){
      let blocks = []; cl.forEach(c => { if(!blocks.length || c.level===0) blocks.push({ cl:[c], brk: c.level===0 && /^(nhưng|song|vậy|cho nên|vả|but|therefore)$/i.test(c.conn) }); else blocks[blocks.length-1].cl.push(c); });
      const len = b => b.cl.reduce((a,c)=>a+c.text.length,0);
      while(blocks.length > 4){ let k=0,best=1e9; for(let i=0;i<blocks.length-1;i++){ const n = len(blocks[i])+len(blocks[i+1]) + (blocks[i+1].brk ? 400 : 0); if(n<best){best=n;k=i;} } blocks.splice(k,2,{ cl: blocks[k].cl.concat(blocks[k+1].cl), brk: blocks[k].brk }); }
      const vOf = r => verses.find(v => BD.vref(v)===r);
      groups = blocks.map(b => { const refs = uniq(b.cl.map(c=>c.ref)); const vs = refs.map(vOf).filter(Boolean); const a = refs[0], z = refs[refs.length-1];
        return { vs, clauses: b.cl, text: b.cl.map(c=>c.text).join(' '), range: a===z ? a : `${a}-${z.split(':').pop()}` }; });
    }
  }
  if(mode==='drama' && groups.length < 3 && U.length >= 3){ mode = 'drama'; groups = U.map((u,i) => ({ ix:[i], stage: ((map.plot||[]).find(p=>p.range===u.range)||{}).stage || '' })); }
  for(let k; groups.length > 2 && (k = groups.findIndex(g => nv(g) < 2)) >= 0; ){ const j = k===0 ? 1 : (k===groups.length-1 ? k-1 : (nv(groups[k-1]) <= nv(groups[k+1]) ? k-1 : k+1)); const a = Math.min(j,k); groups.splice(a, 2, { ix: groups[a].ix.concat(groups[a+1].ix), stage: [groups[a].stage, groups[a+1].stage].filter(Boolean).join(' + ') }); }
  while(groups.length > 4){ let k=0,best=1e9; for(let i=0;i<groups.length-1;i++){ const n = nv(groups[i])+nv(groups[i+1]); if(n<best){best=n;k=i;} } groups.splice(k,2,{ ix: groups[k].ix.concat(groups[k+1].ix), mv: groups[k].mv, stage: [groups[k].stage, groups[k+1].stage].filter(Boolean).join(' + ') }); }
  // 2. mỗi nhóm: câu, ý, câu then chốt
  const used = new Set();
  const pts = groups.map((g, gi) => {
    const vs = g.vs || g.ix.flatMap(i => U[i].vs); const t = low(g.text || vs.map(v=>v.flat).join(' '));
    const r0 = vs[0], r1 = vs[vs.length-1]; const range = g.range || BD.vrange(r0, r1);
    const cands = conceptHits(t).slice(0,4);
    const c0 = cands.find(c => !used.has(c.k)) || cands[0]; if(c0) used.add(c0.k);
    if(c0){ const i0 = cands.indexOf(c0); if(i0 > 0){ cands.splice(i0,1); cands.unshift(c0); } }
    // câu then chốt của nhóm: nhiều dấu hiệu ý chính + lời trực tiếp + mệnh lệnh
    const score = v => { const lv = low(v.flat); return (c0 ? (lv.match(wre(C[c0.i][1]))||[]).length*2 : 0) + (/hãy|chớ|đừng/.test(lv)?1.5:0) + (/phán|rằng/.test(lv)?.5:0) + v.flat.length/400; };
    const kv = g.clauses ? { flat: g.clauses.slice().sort((a,b)=>score({flat:b.text})-score({flat:a.text}))[0].text } : vs.slice().sort((a,b)=>score(b)-score(a))[0];
    if(g.clauses) kv.ref = g.clauses.slice().sort((a,b)=>score({flat:b.text})-score({flat:a.text}))[0].ref;
    const quote = shortClause(kv.flat, c0 ? new RegExp(wre(C[c0.i][1]).source,'iu') : null);
    const s = (g.ix ? sar[g.ix[0]] : null) || {};
    let role = '';
    if(mode==='drama') role = g.stage || '';
    if(mode==='episodes'){ const sc = (map.scenes||[]).filter(x => vs.some(v => BD.vref(v)===String(x.range).split('-')[0] || (x.range && x.range.startsWith(BD.vref(v)+'-')))); const peak = sc.sort((a,b)=>(b.tension||0)-(a.tension||0))[0]; role = `Phân cảnh ${gi+1}` + (peak ? ` · đỉnh điểm ở câu ${peak.range}` : ''); }
    if(mode==='stanza') role = `Khổ ${gi+1}`;
    if(mode==='clauses') role = `Đơn vị tư tưởng ${gi+1}`;
    return { range, vs, text: t, cands, c0, quote, qref: kv.ref || BD.vref(kv), role, subject: s.subject || '', action: s.action || '' };
  });
  // 3. điệp âm
  const al = pts.length >= 2 ? alliterate(pts) : null;
  const full = al && al.cover === pts.length;
  pts.forEach((p, i) => {
    const a = al && al.m[i];
    const taken = new Set(pts.map((q,j) => j!==i && al && al.m[j] ? al.m[j].phrase : null).concat(pts.slice(0,i).map(q=>q.head)));
    p.head = a ? a.phrase : (p.c0 ? (Object.values(p.c0.v).find(x => !taken.has(x)) || `“${p.quote}”`) : `“${p.quote}”`);
    p.allit = !!a;
  });
  // 4. đề tài: lời then chốt của toàn đoạn
  const kvAll = keyVerse ? verses.find(v => BD.vref(v)===keyVerse.ref) : null;
  const imp = verses.find(v => /(?:hãy|chớ|đừng)\s/i.test(v.flat) && /tiếng|phán|rằng|Đức Chúa|Chúa/i.test(v.flat));
  const allC = conceptHits(low(verses.map(v=>v.flat).join(' ')))[0];
  let topic;
  const inClimax = v => X.climax && BD._A.inRange(BD.vref(v), X.climax.range);
  if(imp && narr && inClimax(imp)) topic = `“${shortClause(imp.flat, /hãy|chớ|đừng/i)}”`;
  else if(allC){ const re = wre(C[allC.i][1]); const v = verses.slice().sort((a,b)=>(low(b.flat).match(re)||[]).length - (low(a.flat).match(re)||[]).length)[0]; topic = `“${shortClause(v.flat, new RegExp(re.source,'iu'))}”`; }
  else topic = kvAll ? `“${shortClause(kvAll.flat)}”` : (mainT ? mainT.name : map.ref);
  topic = topic.replace(/^“(?:tức là|ấy là|vì|bởi vì|và|nhưng|song|để|hầu cho|for|and|but|that)\s+/i, '“').replace(/^“(\p{Ll})/u, (m0,c)=>'“'+c.toUpperCase());
  // 5. sơ đồ
  let diagram = null;
  if(mode==='drama' || mode==='episodes'){
    const pl = (map.plot||[]).length ? map.plot : (map.scenes||[]).map(s => ({ stage:'', range:s.range, text:s.title }));
    const tens = r => ((map.scenes||[]).find(s=>s.range===r)||{}).tension || 0;
    diagram = { kind:'drama', items: pl.map(x => ({ stage: x.stage, range: x.range, text: x.text, tension: tens(x.range) })) };
  } else if(mode==='stanza'){
    diagram = { kind:'poem', items: (map.lines||[]).slice(0,14).map(l => ({ ref:l.ref, cola:l.cola, type:l.type })) };
  } else {
    diagram = { kind:'clauses', items: clauseDiagram(verses).slice(0,28) };
  }
  const METHOD = { drama:'Văn tường thuật: dàn ý đi theo diễn tiến kịch tính của câu chuyện (bối cảnh, xung đột, cao trào, giải quyết, kết thúc). Bar-Efrat, ch.3; Chisholm.', episodes:'Văn tường thuật nhiều phân cảnh: mỗi phân cảnh là một luận điểm, giữ đúng thứ tự người kể sắp xếp. Bar-Efrat, ch.3–4.', stanza:'Thi ca: dàn ý đi theo khổ thơ và kiểu song đối; luận điểm lấy từ hình ảnh chủ đạo của mỗi khổ. Futato.', clauses:'Văn lập luận: dàn ý đi theo sơ đồ câu; mệnh đề chính làm luận điểm, mệnh đề phụ (lý do, mục đích, phương cách) làm phần giải thích.' };
  // CAO TRÀO = ĐỀ TÀI: các điểm còn lại bổ nghĩa cho ý cao trào
  const firstRef = r => String(r||'').split('-')[0];
  const inPt = (p, r) => p.vs.some(v => BD.vref(v) === r) || (p.qref === r);
  let ci = -1;
  const cre = allC ? wre(C[allC.i][1]) : null; const hitsOf = t => cre ? (low(t).match(cre)||[]).length : 0;
  if(narr && X.climax) ci = pts.findIndex(p => inPt(p, firstRef(X.climax.range)));
  else if(cre){ let b = -1; pts.forEach((p,i) => { const h = hitsOf(p.text); if(h > b){ b = h; ci = i; } }); if(b <= 0) ci = -1; }
  if(ci < 0 && keyVerse) ci = pts.findIndex(p => inPt(p, keyVerse.ref));
  if(ci < 0 && X.climax) ci = pts.findIndex(p => inPt(p, firstRef(X.climax.range)));
  if(ci < 0) ci = Math.floor((pts.length-1)/2);
  const cp = pts[ci];
  if(!narr && allC && cp.c0 && cp.c0.k !== allC.k && cp.cands.some(c => c.k === allC.k)){
    const others = new Set(pts.filter(q => q !== cp).map(q => q.head)); const L = al ? al.L : '';
    const vv = allC.v; const pick = Object.keys(vv).find(k => BASE(k) === L && !others.has(vv[k])) || Object.keys(vv).find(k => !others.has(vv[k]));
    if(pick){ cp.head = vv[pick]; cp.allit = BASE(pick) === L; }
  }
  const byConcept = !narr && cre && ci >= 0 && hitsOf(pts[ci].text) > 0;
  const climaxWhy = byConcept ? `nơi ý chủ đạo của cả đoạn được nói rõ và dày đặc nhất` : (X.climax ? X.climax.why : 'câu được Kinh Thánh tham chiếu nhiều nhất');
  const LINK = (i) => {
    if(i === ci) return { tag:'Cao trào · đề tài', text:`Đỉnh điểm của bản văn (${climaxWhy}). Mọi điểm khác xoay quanh lời này.` };
    if(i < ci) return i === 0 && ci > 1
      ? { tag:'Bối cảnh cho đề tài', text:`Đặt nền cho cao trào: cho người nghe biết hoàn cảnh để hiểu vì sao “${(cp.head[0].toLowerCase()+cp.head.slice(1))}” là điều then chốt.` }
      : { tag:'Dẫn lên đề tài', text:`Tạo căng thẳng dẫn thẳng tới cao trào ở câu ${cp.range}.` };
    return i === pts.length-1 && pts.length - ci > 2
      ? { tag:'Áp dụng của đề tài', text:`Hệ quả sau cùng của cao trào: “${(cp.head[0].toLowerCase()+cp.head.slice(1))}” được sống ra thế nào.` }
      : { tag:'Đáp ứng với đề tài', text:`Phản ứng trực tiếp trước cao trào ở câu ${cp.range}.` };
  };
  pts.forEach((p,i) => { const L = LINK(i); p.link = L.tag; p.linkText = L.text; p.climax = i === ci; });
  const inb = X.inbound || (() => 0);
  const cvScore = v => (/(^|\s)(hãy|chớ|đừng)\s/i.test(v.flat) && narr ? 1000 : 0) + (narr ? 0 : hitsOf(v.flat) * 100) + inb(v);
  const pool = narr && X.climax ? cp.vs.filter(v => BD._A.inRange(BD.vref(v), X.climax.range)) : cp.vs;
  const cv = (pool.length ? pool : cp.vs).slice().sort((a,b) => cvScore(b) - cvScore(a))[0];
  const cvIn = cv && cp.vs.includes(cv);
  const tq = cvIn ? (/(^|\s)(hãy|chớ|đừng)\s/i.test(cv.flat) ? shortClause(cv.flat, /hãy|chớ|đừng/i) : cv.flat.split(/\s+/).slice(0,24).join(' ') + (cv.flat.split(/\s+/).length > 24 ? '…' : '')) : cp.quote;
  const fullNow = pts.every(p => p.allit);
  topic = { head: cp.head, quote: tq.replace(/[;,:]$/,''), qref: cvIn ? BD.vref(cv) : cp.qref, range: cp.range };
  return { mode, method: METHOD[mode], topic, letter: al && al.cover >= 2 ? al.L : '', full: fullNow, points: pts.map(p => ({ range:p.range, head:p.head, allit:p.allit, role:p.role, quote:p.quote, qref:p.qref, subject:p.subject, action:p.action, link:p.link, linkText:p.linkText, climax:p.climax })), diagram };
};

/* ---------------- vẽ ---------------- */
BD.sermonPanel = function(S, ph, panel){
  if(!S) return '';
  const ROM = ['I','II','III','IV'];
  let dia = '';
  if(S.diagram && S.diagram.kind==='drama'){
    const it = S.diagram.items; const mx = Math.max(1, ...it.map(x=>x.tension||0)); const W = 100/Math.max(1,it.length);
    const pts = it.map((x,i) => `${(i+.5)*W},${38 - (x.tension||0)/mx*30}`).join(' ');
    dia = `<div class="smdia"><div class="smk">Diễn tiến kịch tính</div><svg viewBox="0 0 100 40" preserveAspectRatio="none" class="smcurve"><polyline points="${pts}" fill="none" stroke="#9B2F2F" stroke-width=".8" vector-effect="non-scaling-stroke"/></svg>
      <div class="smstages">${it.map(x=>`<div><b>${esc(x.stage||'')}</b><span>${esc(x.range)}</span>${esc(x.text)}</div>`).join('')}</div></div>`;
  } else if(S.diagram && S.diagram.kind==='poem'){
    dia = `<div class="smdia"><div class="smk">Sơ đồ song đối</div>${S.diagram.items.map(l=>`<div class="smpl"><span class="r">${esc(l.ref)}</span><div>${(l.cola||[]).map((c,i)=>`<div class="c${i?' in':''}">${i?'‖ ':''}${esc(c)}</div>`).join('')}</div><i>${esc((l.type||'').split(' (')[0])}</i></div>`).join('')}</div>`;
  } else if(S.diagram){
    dia = `<div class="smdia"><div class="smk">Sơ đồ câu (mệnh đề chính · mệnh đề phụ)</div>${S.diagram.items.map(c=>`<div class="smcl l${c.level}"><span class="r">${esc(c.ref)}</span>${c.fn?`<em>${esc(c.fn)}</em>`:''}${esc(c.text)}</div>`).join('')}</div>`;
  }
  const allitNote = S.letter ? (S.full ? `Điệp âm “${S.letter}” cho cả ${S.points.length} điểm` : `Điệp âm “${S.letter}” ở các điểm phù hợp; điểm còn lại giữ chữ của bản văn để không gượng ép`) : 'Không tìm được điệp âm tự nhiên: giữ chữ của bản văn';
  return panel('s12 c-red lv', `${ph('Gợi ý cấu trúc bài giảng', 'đi theo bản văn và thể loại')}
    <p class="hint" style="margin-bottom:1mm">${esc(S.method)}</p>${dia}
    <div class="smtopic"><i>Đề tài = ý cao trào (câu ${esc(S.topic.range)})</i>${esc(S.topic.head.toUpperCase())}<div class="q">“${esc(S.topic.quote)}” <span class="r">${esc(S.topic.qref)}</span></div></div>
    <div class="smpts">${S.points.map((p,i)=>`<div class="${p.climax?'top':''}"><div class="h"><span class="n">${ROM[i]}.</span> <b class="${p.allit?'al':''}">${esc(p.head)}</b> <span class="r">(${esc(p.range)})</span></div>
      <div class="lk"><span class="tg">${p.climax?'★ ':'↳ '}${esc(p.link||'')}</span> ${esc(p.linkText||'')}</div>
      <div class="d">${p.role?`<span class="rl">${esc(p.role)}</span> `:''}Bản văn: “${esc(p.quote)}” <span class="r">${esc(p.qref)}</span></div></div>`).join('')}</div>
    <div class="smsum"><i>Tóm lược</i> <b>${esc(S.topic.head.toUpperCase())}</b>: ${S.points.map(p=>p.climax?`<b><u>${esc(p.head)}</u></b>`:`<b>${esc(p.head)}</b>`).join(' · ')} <span class="hint">(${esc(allitNote)})</span></div>`);
};
})();
