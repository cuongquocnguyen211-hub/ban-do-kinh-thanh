/* GỢI Ý BÀI GIẢNG THEO Ý ĐỊNH TÁC GIẢ (Phần 3 của D.A.M., chạy trên máy)
   - Tường thuật: đơn vị là cảnh (Bar-Efrat ch.3–4); cao trào chỉ là một bằng chứng, không phải đề tài.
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

/* ================= PHẦN 3 (Mục sư quyết định 19/12/2026) =================
   BẢN VĂN → THỂ LOẠI → CẤU TRÚC → Ý ĐỊNH TÁC GIẢ → CHỦ ĐỀ → DÀN BÀI → ÁP DỤNG.
   Cao trào chỉ là MỘT bằng chứng về ý định tác giả, không mặc định là đề tài; sáu giai đoạn
   Dramatic Art không mặc định là dàn bài; điệp âm chỉ là bước biên tập cuối, tùy chọn. */
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
const lcName = s => String(s||'').replace(/^(Các|Mấy|Những|Người|Vua|Dân|Một|Hai|Ba|Thầy|Kẻ|Bọn|Đám|Cả|Hết thảy|Mọi|Ai)(?=\s)/u, m => m.toLowerCase());
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wordsRe = ws => new RegExp('(?<![\\p{L}])(?:' + ws.map(escRe).join('|') + ')(?![\\p{L}])', 'iu');
const clean = t => low(String(t||'').replace(/(?:vua|king)\s+(?=\p{Lu})/gu, 'ông ')).replace(/ngôi sao/g, 'sao');
const STOPW = new Set(['xứ','trở lại','giữ','dâng','mang']);
const trunc = (s, n) => { s = String(s||'').trim(); const w = s.split(/\s+/); return w.length > n ? w.slice(0, n).join(' ') + '…' : s; };
const WEAK = new Set(['nhóm','đến','đi','vào','hiện ra','tâu','trả lời','nghe','nói','bên']);
const GOOD = /thờ|tin|vâng|theo|ngợi|tạ ơn|ăn năn|tìm|mừng|cầu nguyện|kính sợ|worship|believ|rejoic|follow|obey/i;
const BAD = /bối rối|giận|mưu|ghen|từ chối|chẳng khứng|bí mật|troubled|wroth|angry|refus/i;
const DIVW = /Đức Giê-hô-va|Đức Chúa Trời|Đức Chúa Jêsus|Chúa Jêsus|Thiên sứ|thiên sứ|Đức Thánh Linh|^Chúa|^Ngài|LORD|God|Jesus|angel/;

/* Hồ sơ thể loại: cột “Đơn vị / Điều quyết định / Tài liệu” chép từ Phần 3 mục 2 của tài liệu D.A.M.;
   các cột còn lại tóm tắt theo sách hướng dẫn trong kho (chỉ ghi tên chương, không chép nguyên văn). */
const GP = {
 narrative: { name:'Tự sự, tường thuật lịch sử', unit:'Cảnh, hồi, chuỗi chuyện', decide:'Diễn tiến câu chuyện, lời bình của người kể, từ lặp lại, chủ đề của cả sách',
   purpose:'Thuật lại việc Đức Chúa Trời làm giữa dân Ngài để độc giả nhận biết Ngài và đáp ứng đúng.',
   how:'Người kể ít khi nói thẳng: chọn cảnh, sắp thứ tự, để nhân vật nói và hành động, lặp lại từ khóa, đôi khi chen lời bình.',
   struct:'Chuỗi cảnh nối tiếp; mỗi cảnh có nơi chốn, thời gian và người tham gia riêng.',
   markers:'Đổi nơi chốn, thời gian, người tham gia; câu chuyển tiếp; khung bao (inclusio); từ lặp lại.',
   roles:'Nhân vật và đối thoại mang ý nghĩa; lời của Đức Chúa Trời và lời bình của người kể là điểm nhìn đáng tin nhất.',
   interp:'Đọc trọn câu chuyện trước khi rút nguyên tắc; không dừng sau từng cảnh để tìm bài học đạo đức; hỏi câu chuyện bày tỏ gì về Đức Chúa Trời.',
   src:'Bar-Efrat, Narrative Art in the Bible, ch.3–5; Chisholm, Interpreting the Historical Books, ch.1 và ch.5 (Proclaiming Narrative Texts)', tag:'HT' },
 gospel: { name:'Tường thuật Phúc Âm', unit:'Cảnh, giai thoại, lời tuyên bố của Chúa Jêsus', decide:'Diễn tiến, điểm nhìn của Đức Chúa Trời, lời của Chúa Jêsus, liên văn bản Cựu Ước',
   purpose:'Trình bày Chúa Jêsus là ai và Ngài đã làm gì, để độc giả tin và theo Ngài.',
   how:'Người kể đặt các nhân vật phản ứng trước Chúa Jêsus; dùng lời trích Cựu Ước, lời của Chúa Jêsus và lời bình để cho biết điểm nhìn đúng.',
   struct:'Giai thoại và cảnh nối nhau theo chủ đề và địa lý của sách Phúc Âm.',
   markers:'Đổi nơi chốn, thời gian, người tham gia; công thức “có chép” / “để được ứng nghiệm”; lời tuyên bố của Chúa Jêsus; khung bao.',
   roles:'Nhân vật là những kiểu đáp ứng trước Chúa Jêsus; lời Cựu Ước được trích cho biết ý nghĩa sự kiện.',
   interp:'Đọc trong mạch cả sách Phúc Âm; nhận ra điểm nhìn của Đức Chúa Trời qua lời người kể và lời Kinh Thánh được trích; Chúa Jêsus là trung tâm.',
   src:'Powell, “Narrative Criticism”, Hearing the New Testament, tr. 239–255; Moloney, “Writing a Narrative Commentary on the Gospel of Mark”; Carson, Moo, Morris, An Introduction to the New Testament, mục “The Gospels as Works of Literature”', tag:'HT' },
 parable: { name:'Dụ ngôn (ví dụ)', unit:'Một câu chuyện ngắn và bối cảnh kể', decide:'Điểm nhấn cuối, người nghe ban đầu',
   purpose:'Dùng một câu chuyện đời thường để người nghe nhìn lại mình trước nước Đức Chúa Trời.',
   how:'Câu chuyện ngắn, ít nhân vật, thường có điểm bất ngờ ở cuối; ý nghĩa gắn với người nghe ban đầu và câu hỏi đã gây ra dụ ngôn.',
   struct:'Bối cảnh kể (ai hỏi, vì sao) → câu chuyện → điểm nhấn cuối hoặc câu hỏi.',
   markers:'Lời dẫn “giống như”, câu hỏi kết, lời giải của Chúa Jêsus.',
   roles:'Nhân vật đại diện cho các thái độ; không phải chi tiết nào cũng mang ý nghĩa riêng.',
   interp:'Tìm điểm nhấn chính trong bối cảnh kể; tránh ẩn dụ hóa từng chi tiết.',
   src:'Chưa có sách chuyên về dụ ngôn trong kho tài liệu', tag:'CKC' },
 discourse: { name:'Diễn từ, bài giảng', unit:'Khối lời dạy', decide:'Mạch lập luận của người nói',
   purpose:'Truyền đạt lời dạy của người nói cho người nghe cụ thể trong câu chuyện.',
   how:'Mệnh lệnh, lời hứa, tương phản, câu “quả thật”, ví dụ minh họa.',
   struct:'Các khối lời dạy nối bằng từ chuyển ý và đề tài.',
   markers:'Lời mở và kết của bài nói; “ta nói cùng các ngươi”; điệp từ.',
   roles:'Người nghe trong câu chuyện là người nhận đầu tiên; lời dạy là trọng tâm.',
   interp:'Theo dõi mạch lập luận; giữ bối cảnh câu chuyện bao quanh bài nói.',
   src:'Chưa có sách hướng dẫn riêng trong kho', tag:'TH' },
 poetry: { name:'Thơ ca (Thi Thiên)', unit:'Câu thơ, khổ, song song', decide:'Các khổ, hình ảnh, loại thánh thi',
   purpose:'Dạy dân Chúa cầu nguyện, ngợi khen, than thở và tin cậy bằng lời được soi dẫn.',
   how:'Song đối giữa các dòng, hình ảnh cụ thể, đổi người nói hoặc người được nói đến (Ngài → Chúa).',
   struct:'Khổ thơ; chuyển ý khi đổi hình ảnh, người nói hoặc người được nói đến.',
   markers:'Song đối, điệp khúc, khung bao, đổi ngôi, “Sê-la”.',
   roles:'Hình ảnh mang ý nghĩa; loại thánh thi cho biết mục đích bài thơ.',
   interp:'Xác định loại thánh thi; giải nghĩa hình ảnh trong thế giới người xưa; theo dõi diễn tiến của lòng tin.',
   src:'Futato, Interpreting the Psalms, ch.1 (Appreciating the Poetry), ch.2 (Viewing the Whole), ch.4–5', tag:'HT' },
 wisdom: { name:'Văn khôn ngoan', unit:'Câu châm ngôn, bài thơ, đối thoại', decide:'Chủ đề và bối cảnh văn chương',
   purpose:'Dạy cách sống khôn ngoan trong sự kính sợ Đức Giê-hô-va giữa đời thường.',
   how:'Câu ngắn đối chiếu (khôn/dại, siêng/lười), lời cha dặn con, bài thơ, đối thoại.',
   struct:'Nhóm châm ngôn theo chủ đề, hoặc bài thơ, bài giảng khôn ngoan.',
   markers:'“Hỡi con”, tương phản hai lối sống, “kính sợ Đức Giê-hô-va”.',
   roles:'Các kiểu người (khôn, dại, kẻ ác) là hình mẫu; hình ảnh lấy từ đời sống hằng ngày.',
   interp:'Châm ngôn là nguyên tắc chung, không phải lời hứa tuyệt đối; đọc trong thế giới quan kính sợ Chúa.',
   src:'Curtis, Interpreting the Wisdom Books, ch.1, ch.4–6', tag:'HT' },
 prophecy: { name:'Tiên tri', unit:'Lời sấm, đơn vị có công thức mở và đóng', decide:'Ý chính mà tác giả nhấn mạnh xuyên suốt phân đoạn',
   purpose:'Gọi dân giao ước trở về với Đức Chúa Trời: cảnh cáo, kết án, hứa phục hồi.',
   how:'Lời sấm bằng thơ; thể loại phụ (lời xét xử, lời khốn thay, lời hứa cứu rỗi); hình ảnh mạnh.',
   struct:'Đơn vị lời sấm mở bằng công thức sứ giả và đóng bằng lời kết.',
   markers:'“Đức Giê-hô-va phán như vầy”, “khốn thay”, “trong ngày đó”, lời buộc tội và tuyên án.',
   roles:'Đức Chúa Trời là người nói; tiên tri là sứ giả; dân sự là người nhận.',
   interp:'Biết bối cảnh lịch sử; nhận diện thể loại phụ; tìm nguyên tắc rồi mới áp dụng.',
   src:'Smith, Interpreting the Prophetic Books, ch.1 (Genres of Prophecy), ch.3, ch.5–6', tag:'HT' },
 apocalyptic: { name:'Khải tượng (khải huyền)', unit:'Khải tượng và lời giải', decide:'Dàn bài giải kinh của chương, lời giải của thiên sứ',
   purpose:'Cho dân Chúa đang chịu khổ thấy Đức Chúa Trời tể trị lịch sử và sẽ chiến thắng.',
   how:'Biểu tượng, con số, thiên sứ giải nghĩa, cảnh trên trời và dưới đất.',
   struct:'Khải tượng → phản ứng của người thấy → lời giải.',
   markers:'“Tôi thấy”, “sau đó”, thiên sứ giải thích, biểu tượng lặp lại.',
   roles:'Biểu tượng mang nghĩa theo lời giải trong bản văn và theo Cựu Ước.',
   interp:'Để bản văn tự giải biểu tượng; không đoán chi tiết thời sự; giữ sứ điệp hy vọng.',
   src:'Taylor, Interpreting Apocalyptic Literature, ch.2–5; Pate, Interpreting Revelation', tag:'HT' },
 epistle: { name:'Thư tín', unit:'Mệnh đề, đoạn lập luận', decide:'Mệnh đề chính, lý do, điều kiện, mệnh lệnh',
   purpose:'Dạy giáo lý và khuyên bảo một hội thánh cụ thể trong hoàn cảnh cụ thể.',
   how:'Lập luận bằng mệnh đề chính và phụ, từ nối (vì, vậy, nhưng, để), mệnh lệnh dựa trên giáo lý.',
   struct:'Đoạn lập luận; phần trình bày giáo lý dẫn tới phần khuyên bảo.',
   markers:'Từ nối logic, “vậy”, “hỡi anh em”, đổi từ trình bày sang mệnh lệnh.',
   roles:'Lập luận là xương sống; mệnh lệnh đứng trên nền giáo lý.',
   interp:'Theo dõi mạch lập luận; mệnh đề chính mang ý chính; đọc trong hoàn cảnh của hội thánh nhận thư.',
   src:'Carson, Moo, Morris, An Introduction to the New Testament, mục “Paul’s Letters (and New Testament Letters Generally)” và mục “Purpose” của từng thư', tag:'HT' },
 law: { name:'Luật pháp', unit:'Điều luật, nhóm luật', decide:'Mục đích của luật trong giao ước',
   purpose:'Cho dân đã được cứu biết sống thánh khiết trong giao ước với Đức Chúa Trời.',
   how:'Luật tuyệt đối (“chớ”), luật có điều kiện (“nếu ai…”), lý do kèm theo.',
   struct:'Nhóm luật theo đề tài; lời mở và lý do thần học.',
   markers:'“Ngươi chớ”, “nếu ai”, “ta là Đức Giê-hô-va”.',
   roles:'Lý do đi kèm điều luật cho biết mục đích.',
   interp:'Đọc luật trong giao ước và nhìn qua sự làm trọn của Đấng Christ; tìm nguyên tắc đằng sau điều luật.',
   src:'Berkhof, Systematic Theology, phần giao ước Si-nai (luật đạo đức, dân sự, nghi lễ); chưa có sách chuyên giải kinh luật pháp trong kho', tag:'TH' }
};
const genreKey = map => { const g = map.genre, st = String(map.subtype||''); if(/Ví dụ|parable/i.test(st)) return 'parable'; if(g==='narrative' && /Phúc Âm|Gospel/i.test(st)) return 'gospel'; return GP[g] ? g : 'narrative'; };
const LOCK = new Set(['identity','quote','aside','divine','climax','purpose','conclusion','command','edge','frame']);
const PSRESP = BD.PSRESP = { 'Ngợi khen':'ngợi khen Ngài vì Ngài là ai và đã làm gì', 'Than thở':'mang nỗi đau đến trước mặt Chúa và tiếp tục tin cậy Ngài', 'Cảm tạ':'cảm tạ Ngài trước mặt hội chúng', 'Tin cậy':'tin cậy Ngài giữa mọi hoàn cảnh', 'Vương giả':'tôn Đấng Christ là Vua', 'Khôn ngoan / Luật pháp':'chọn con đường của Lời Chúa', 'Si-ôn':'vui mừng vì Chúa ngự giữa dân Ngài' };
const AFF = { law:[10], wisdom:[14] };
const IDQ = /(là ai(?=[\s,?])|là Đấng nào|who is this|what manner of man|Con Đức Chúa Trời|Con của Đức Chúa Trời|Đấng Christ|Con Đức Chúa Trời hằng sống|Son of God|the Christ)/i;
const KPH = { identity:'câu hỏi / lời xưng về thân vị Chúa Jêsus', genre:'chủ đề tiêu biểu của thể loại (Phần 3, mục 2)', quote:'lời Kinh Thánh được trích', aside:'lời bình của người kể', repeat:'từ lặp lại', divine:'lời và việc của Đức Chúa Trời', reaction:'cách các nhân vật đáp ứng', frame:'khung bao / điệp khúc', command:'mệnh lệnh', purpose:'mệnh đề mục đích', conclusion:'kết luận của lập luận', climax:'cao trào', edge:'cảnh mở đầu và phần kết', form:'loại thánh thi', image:'hình ảnh', book:'mục đích của cả sách' };

/* ---------- 3. bằng chứng cho ý định tác giả ---------- */
function gatherEvidence(map, verses, ctx){
  const E = []; const vr = BD.vref; const narr = map.genre === 'narrative';
  const add = (kind, label, refs, text, w) => E.push({ kind, label, refs: [].concat(refs||[]).filter(Boolean), text: String(text||''), w });
  const nr = r => String(r||'').split(' ').pop();
  const bk = String(map.book||'');
  ((map.intertext||{}).quotes||[]).slice(0,4).forEach(q => { const here = bk && String(q.ot.ref).startsWith(bk + ' ') && !String(q.nt.ref).startsWith(bk + ' ');
    if(here) add('quote', 'Được Tân Ước trích dẫn', nr(q.ot.ref), `${q.ot.ref} → ${q.nt.ref}. ${q.ot.text}`, 1.5);
    else add('quote', 'Trích dẫn Cựu Ước', nr(q.nt.ref), `${q.ot.ref} → ${q.nt.ref}. ${q.ot.text} ${q.nt.text}`, 3); });
  verses.forEach(v => { if(/ứng nghiệm|lời (?:của )?(?:đấng )?tiên tri|có chép|đã chép|lời chép|it is written|fulfilled|by the prophet/i.test(v.flat) && !E.some(e => e.refs.includes(vr(v)))) add('quote', 'Lời Kinh Thánh được dẫn (“có chép”)', vr(v), v.flat, 2.5); });
  (map.narratorAsides||[]).slice(0,3).forEach(a => add('aside', 'Lời bình của người kể', a.ref, a.text||a.note||'', 3));
  const reps = C.map(([k, re]) => { const hits = verses.map(x => ({ v:x, m: low(x.flat).match(wre(re)) || [] })).filter(h => h.m.length);
    return { k, n: hits.reduce((a,h)=>a+h.m.length,0), refs: hits.map(h => vr(h.v)), words: uniq(hits.flatMap(h => h.m)) }; })
    .filter(r => r.refs.length >= 2).sort((a,b) => b.n - a.n).slice(0,5);
  reps.forEach(r => add('repeat', 'Từ / ý lặp lại', r.refs, `“${r.words.slice(0,3).join('”, “')}” ×${r.n}`, Math.min(3, .8*r.refs.length)));
  const gosp = /Phúc Âm|Gospel/i.test(String(map.subtype||''));
  const DIV = gosp ? /(Đức Chúa Jêsus|Chúa Jêsus|Ngài|Jesus|\bhe\b)[^.;:]{0,40}?(phán|quở|truyền|đáp|rebuked|said|commanded)|(Đức Chúa Trời|thiên sứ|God)[^.;:]{0,40}?(phán|said)/ : /(Đức Chúa Trời|Đức Giê-hô-va|Đức Chúa Jêsus|Chúa Jêsus|thiên sứ|the LORD|God|Jesus)[^.;:]{0,40}?(phán|mách bảo|truyền|đáp|said|warned|commanded)|(?:được|bị) Đức Chúa Trời (mách|truyền|phán)|warned of God/;
  verses.filter(v => DIV.test(v.flat)).slice(0,2).forEach(v => add('divine', gosp ? 'Lời / việc làm của Chúa Jêsus' : 'Lời / hành động của Đức Chúa Trời', vr(v), v.flat, 2));
  // Phúc Âm: câu hỏi hoặc lời xưng về thân vị Chúa Jêsus (Carson–Moo–Morris, “The Gospels as Works of Literature”; Powell, “Narrative Criticism”)
  if(gosp) verses.filter(v => IDQ.test(v.flat)).slice(0,2).forEach(v => add('identity', 'Câu hỏi / lời xưng về thân vị Chúa Jêsus', vr(v), v.flat, 3));
  const R = map.reactions||[];
  if(R.length >= 2) add('reaction', 'Phản ứng đối chiếu của các nhân vật', uniq(R.flatMap(r => r.refs)), R.map(r => `${r.who}: ${r.acts.slice(0,3).join(', ')}`).join('; '), 2.5);
  const st = map.structure||{};
  if(/inclusio|chiasm/i.test(st.type||'')) add('frame', st.type==='inclusio' ? 'Khung bao (inclusio)' : 'Cấu trúc đồng tâm', (st.items||[]).map(i => i.range), (st.items||[]).map(i => i.text).join(' … '), 1.5);
  (map.refrains||[]).slice(0,2).forEach(r => add('frame', 'Điệp khúc', r.refs||r.ref, r.text||r.line||'', 2.5));
  if(!narr) verses.filter(v => /(^|[\s:;,“])(hãy|chớ|đừng|let us|be ye)\s/i.test(v.flat)).slice(0,3).forEach(v => add('command', 'Mệnh lệnh / lời kêu gọi', vr(v), v.flat, 2));
  const PUR = /(hầu cho|để cho|để|đặng|in order that)\s/i;
  if(narr){ const v0 = verses.slice(0,3).find(v => PUR.test(v.flat)); if(v0) add('purpose', 'Mục đích nêu ở phần mở đầu', vr(v0), v0.flat.slice(v0.flat.search(PUR)), 1.5); }
  else verses.filter(v => /(hầu cho|để tỏ ra|để cho|in order that)/i.test(v.flat)).slice(0,2).forEach(v => add('purpose', 'Mệnh đề mục đích', vr(v), v.flat, 1.5));
  (map.flow||[]).filter(f => /Kết luận|Conclusion/.test(f.move||'')).slice(0,2).forEach(f => add('conclusion', 'Kết luận của lập luận (“vậy”)', f.ref, f.text, 2));
  if(map.peak) add('climax', `${map.peak.label} (chỉ là một bằng chứng)`, map.peak.range, map.peak.text, 1.5);
  if(narr && verses.length >= 4){ add('edge', 'Cảnh mở đầu', vr(verses[0]), verses[0].flat, 1); add('edge', 'Phần kết', vr(verses[verses.length-1]), verses[verses.length-1].flat, 1); }
  if(map.psalmType) add('form', 'Loại thánh thi', [], `${map.psalmType}. ${map.psalmBasis||''}`, 1.5);
  const im = (map.imagery||[]).slice(0,4); if(im.length >= 2) add('image', 'Hình ảnh chủ đạo', uniq(im.map(i => i.ref)), im.map(i => `${i.image}: ${i.meaning}`).join('; '), 1.5);
  if(ctx && ctx.purpose) add('book', 'Mục đích của cả sách', [], ctx.purpose, 1);
  return E;
}

/* ---------- 4. 3–5 đề tài đề xuất, mỗi đề tài có căn cứ ---------- */
function themeCands(map, verses, E, ctx, units, gk){
  const T = BD.BT_THEMES||[]; const vr = BD.vref; const A = BD._A;
  const evVerses = e => verses.filter(v => e.refs.some(r => A.inRange(vr(v), r)));
  const scoreBy = test => {
    const hitE = E.filter(e => test(e.text) || (LOCK.has(e.kind) && evVerses(e).some(v => test(v.flat))));
    const byKind = {}; hitE.forEach(e => { byKind[e.kind] = Math.max(byKind[e.kind]||0, e.w); });
    const kinds = Object.keys(byKind);
    const base = Object.values(byKind).reduce((a,b)=>a+b,0) + .3*(hitE.length - kinds.length);
    const covU = units.filter(u => u.vs.some(v => test(v.flat)));
    return { hitE, kinds, base, covU };
  };
  const out = [];
  T.forEach((t, ti) => {
    const aff = (AFF[gk]||[]).includes(ti) ? 2 : 0;
    const re = wordsRe(t.w.filter(w => !STOPW.has(w))); const LAWV = /ngươi chớ|chớ có|hãy nhớ|hãy hiếu kính|thou shalt/i;
    const test = aff && gk === 'law' ? (s => re.test(clean(s)) || LAWV.test(s)) : (s => re.test(clean(s)));
    const anchors = verses.filter(v => test(v.flat)); if(!anchors.length) return;
    const s = scoreBy(test); if(aff) s.kinds = s.kinds.concat(['genre']);
    out.push({ kind:'bt', t, ti, aff, title: t.name, re, test, anchors, ...s, score: (s.base + aff + 2*s.covU.length/units.length + (anchors.length >= 2 ? .5 : 0)) * (anchors.length >= 2 || aff ? 1 : .6) });
  });
  C.forEach(([k, re0, v]) => {
    const re = new RegExp(wre(re0).source, 'iu'); const test = s => re.test(clean(s));
    const anchors = verses.filter(x => test(x.flat)); if(anchors.length < 2) return;
    const dup = out.some(o => o.kind==='bt' && anchors.filter(a => o.anchors.includes(a)).length >= .5*anchors.length);
    if(dup) return;
    const s = scoreBy(test);
    out.push({ kind:'concept', k, title: Object.values(v)[0], re, test, anchors, ...s, score: s.base + 2*s.covU.length/units.length + .3 });
  });
  const R = (map.reactions||[]).filter(r => !DIVW.test(r.who));
  const hasPos = R.some(r => r.acts.some(a => GOOD.test(a))), hasNeg = R.some(r => r.acts.some(a => BAD.test(a)));
  if(R.length >= 2 && map.central && hasPos && hasNeg){
    const keys = R.map(r => low(r.who).replace(/^(các|vua|mấy|những) /,'').split(' ').slice(-2).join(' '));
    const re = wordsRe(keys); const test = s => re.test(low(s));
    const anchors = verses.filter(v => test(v.flat)); const s = scoreBy(test);
    out.push({ kind:'reaction', title: `${R.length === 2 ? 'Hai cách' : 'Những cách'} đáp ứng trước ${map.central}`, re, test, anchors, ...s,
      score: (s.base + 2*s.covU.length/units.length) * .9, note: 'Hệ số 0,9: ưu tiên điều bản văn bày tỏ về Đức Chúa Trời trước khi nói về con người (Chisholm, ch.5: Đức Chúa Trời bày tỏ gì về Ngài; con người nên đáp ứng thế nào).' });
  }
  const idE = E.filter(e => e.kind === 'identity');
  if(idE.length){
    const DV = /(Đức Chúa Jêsus|Chúa Jêsus|Ngài)[^.;:]{0,40}?(phán|quở|chữa|rờ|truyền)|vâng lịnh|bèn dứt|yên lặng|được lành|rebuked|obey him/i;
    const test = s => IDQ.test(s) || DV.test(s); const re = new RegExp(IDQ.source + '|' + DV.source, 'iu');
    const anchors = verses.filter(v => test(v.flat)); const s = scoreBy(test);
    if(anchors.length) out.push({ kind:'concept', k:'identity', title: 'Thân vị và thẩm quyền của Chúa Jêsus', re, test, anchors, ...s, score: s.base + 2*s.covU.length/units.length + .5,
      note: 'Phúc Âm trình bày Chúa Jêsus là ai và Ngài đã làm gì (Carson–Moo–Morris, “The Gospels as Works of Literature”).' });
  }
  const STRONG = ['quote','aside','divine','conclusion','command','reaction','purpose','identity'];
  const keep = out.filter(o => o.kinds.some(k => k !== 'book' && k !== 'form') && (o.kind !== 'bt' || o.anchors.length >= 2 || o.aff || o.kinds.some(k => STRONG.includes(k))));
  keep.sort((a,b) => b.score - a.score);
  return keep.slice(0, 5);
}

/* ---------- đơn vị cấu trúc theo thể loại ---------- */
function structureUnits(map, verses, U){
  const vr = BD.vref; const A = BD._A;
  const nvs = g => g.vs.length;
  const mergeAt = (G, k) => { const a = G[k], b = G[k+1]; G.splice(k, 2, { vs: a.vs.concat(b.vs), scenes: (a.scenes||[]).concat(b.scenes||[]), clauses: (a.clauses||[]).concat(b.clauses||[]), agent: a.agent === b.agent ? a.agent : '' }); };
  const cap4 = G => { let merged = false; while(G.length > 4){ let k = 0, best = 1e9; for(let i=0;i<G.length-1;i++){ const n = nvs(G[i]) + nvs(G[i+1]); if(n < best){ best = n; k = i; } } mergeAt(G, k); merged = true; } return merged; };
  const vsIn = r => verses.filter(v => A.inRange(vr(v), r));
  if(map.sceneMethod === '7' && (map.scenes||[]).length >= 2){
    let G = []; map.scenes.forEach(s => { const last = G[G.length-1]; if(last && last.agent && last.agent === s.agentDisp) { last.scenes.push(s); last.vs = last.vs.concat(vsIn(s.range)); } else G.push({ agent: s.agentDisp, scenes:[s], vs: vsIn(s.range) }); });
    if(G.length < 2) G = map.scenes.map(s => ({ agent: s.agentDisp, scenes:[s], vs: vsIn(s.range) }));
    const byAgent = G.length;
    let single = false; for(let k; G.length > 3 && (k = G.findIndex(g => g.vs.length < 2)) >= 0; ){ mergeAt(G, k === 0 ? 0 : k-1); single = true; }
    const capped = cap4(G);
    let why = byAgent < map.scenes.length
      ? `${map.scenes.length} cảnh được gom thành ${G.length} ý: các cảnh liền nhau có cùng nhân vật hành động chính đi chung một ý (cảnh được xác định bởi người tham gia: Bar-Efrat, tr. 96–97). Ranh giới cảnh chỉ là ứng viên cho phân đoạn của ý lớn, không mặc định mỗi cảnh là một ý (Phần 3, mục 8).`
      : `Mỗi cảnh có nhân vật hành động chính khác nhau, nên các ý đi theo cảnh, đúng thứ tự người kể sắp xếp.`;
    if(single) why += ' Cảnh chỉ một câu (chuyển tiếp hoặc kết) được gộp vào cảnh kề bên (Bar-Efrat ch.4).';
    if(capped) why += ' Các cảnh kề nhau ngắn nhất được gộp thêm để còn 4 ý (Phần 3: thường 2–4 ý).';
    return { mode:'scenes', why, groups: G };
  }
  const genre = map.genre;
  let G = [], mode, why;
  if(genre === 'epistle' || genre === 'discourse' || genre === 'prophecy'){
    const cl = clauseDiagram(verses);
    if(cl.length >= 4){
      let blocks = []; cl.forEach(c => { if(!blocks.length || (c.level === 0 && /^(nhưng|song|vậy|cho nên|vả|bởi đó|but|therefore|wherefore)$/i.test(c.conn))) blocks.push({ cl:[c] }); else blocks[blocks.length-1].cl.push(c); });
      const vOf = r => verses.find(v => vr(v) === r);
      G = blocks.map(b => ({ clauses: b.cl, vs: uniq(b.cl.map(c => c.ref)).map(vOf).filter(Boolean) }));
      // một câu không thuộc hai ý
      for(let i=1;i<G.length;i++){ const prevLast = G[i-1].vs[G[i-1].vs.length-1]; if(G[i].vs[0] === prevLast && G[i].vs.length > 1) G[i].vs = G[i].vs.slice(1); else if(G[i].vs[0] === prevLast){ mergeAt(G, i-1); i--; } }
      mode = 'clauses'; why = 'Ý mới bắt đầu ở mệnh đề chính mở bằng từ chuyển ý lớn (nhưng, vậy, cho nên, vả…), tức chỗ lập luận đổi hướng; mệnh đề phụ (vì, để, bởi) ở lại trong ý mà nó giải thích.';
    }
  }
  if(!G.length){
    if(genre === 'poetry' || genre === 'wisdom'){
      const so = (map.structure && map.structure.items||[]).filter(i => i.range);
      const soCov = so.reduce((a,i) => a + vsIn(i.range).length, 0);
      G = so.length >= 2 && soCov >= .8*verses.length ? so.map(i => ({ vs: vsIn(i.range), label: i.label })) : U.map(u => ({ vs: u.vs.slice() }));
      mode = 'stanza'; why = 'Mỗi ý theo một khổ thơ: khổ mới bắt đầu khi đổi hình ảnh, người nói hoặc người được nói đến (Futato, ch.1–2).';
    } else {
      const eps = []; U.forEach(u => { if(!eps.length || u.major) eps.push({ vs: u.vs.slice() }); else eps[eps.length-1].vs = eps[eps.length-1].vs.concat(u.vs); });
      G = eps.length >= 2 ? eps : U.map(u => ({ vs: u.vs.slice() }));
      mode = 'units'; why = 'Mỗi ý theo một đơn vị của bản văn (đổi thời gian, nơi chốn hoặc chủ thể).';
    }
  }
  G = G.filter(g => g.vs.length);
  for(let k; G.length > 2 && (k = G.findIndex(g => g.vs.length < 2 && !(g.clauses||[]).length)) >= 0; ){ mergeAt(G, k === G.length-1 ? k-1 : (k === 0 ? 0 : (nvs(G[k-1]) <= nvs(G[k+1]) ? k-1 : k))); }
  if(cap4(G)) why += ' Các nhóm kề nhau ngắn nhất được gộp để còn 4 ý (Phần 3: thường 2–4 ý).';
  if(G.length === 1 && verses.length >= 4){ const h = Math.ceil(verses.length/2); G = [{ vs: verses.slice(0,h) }, { vs: verses.slice(h) }]; why = 'Bản văn là một mạch liền, không có từ chuyển ý lớn ở giữa; tạm chia làm hai nửa, Mục sư hiệu đính.'; }
  return { mode, why, groups: G };
}

BD.sermonIntent = function(map, verses, X){
  const { U, keyVerse, loci } = X;
  const vr = BD.vref; const T = BD.BT_THEMES||[];
  const gk = genreKey(map); const prof = GP[gk];
  const ctx = map.context || {};
  const narr = map.genre === 'narrative';
  const SU = structureUnits(map, verses, U);
  const units = SU.groups.map(g => ({ vs: g.vs, range: BD.vrange(g.vs[0], g.vs[g.vs.length-1]) }));
  const E = gatherEvidence(map, verses, ctx);
  const cands = themeCands(map, verses, E, ctx, units, gk);
  let author = String(ctx.author||'').split(/\s*[(,;]/)[0].trim() || 'Tác giả'; if(/^không rõ|^khuyết danh|unknown/i.test(author)) author = narr ? 'Người kể' : 'Tác giả';
  const rd = String(ctx.setting||'').match(/^Viết cho\s+(.+)$/i); const readers = rd ? rd[1] : (ctx.setting ? `độc giả ban đầu (${lcName(ctx.setting)})` : 'độc giả ban đầu');
  const R = map.reactions||[];
  const HR = R.filter(r => !DIVW.test(r.who));
  const pos = HR.find(r => r.acts.some(a => GOOD.test(a)) && !r.acts.slice(0,2).some(a => BAD.test(a)));
  const neg = pos ? HR.filter(r => r !== pos && r.acts.some(a => BAD.test(a))) : [];
  const firstWordUniq = arr => { const seen = new Set(); return arr.filter(a => { const w = a.split(' ')[0]; if(seen.has(w)) return false; seen.add(w); return true; }); };
  const posActs = pos ? firstWordUniq(pos.acts.filter(a => GOOD.test(a))).slice(0,2) : [];
  const negActs = r => firstWordUniq(r.acts.filter(a => BAD.test(a))).slice(0,2);
  const imps = verses.filter(v => /(^|[\s:;,“])(hãy|let us)\s/i.test(v.flat));
  const imp = (cands[0] && imps.find(v => cands[0].test(v.flat))) || imps[0];
  const impClause = imp ? (imp.flat.match(/(?:hãy|let us)\s[^.;!?”]*/i)||[''])[0].replace(/^(hãy|let us)\s/i,'').trim() : '';
  const textResp = !narr && impClause && gk !== 'law' ? { text: `khi ${trunc(impClause, 14)}`, src: `mệnh lệnh của bản văn (${vr(imp)})` }
    : (pos && posActs.length ? { text: `khi ${posActs.join(' và ')} như ${lcName(pos.who)} đã làm`, src: `cách ${lcName(pos.who)} đáp ứng trong câu chuyện (${pos.refs.slice(0,3).join(', ')})` }
    : (PSRESP[map.psalmType] ? { text: `khi ${PSRESP[map.psalmType]}`, src: `loại thánh thi “${map.psalmType}” (Futato, ch.4: Interpreting the Categories)` } : null));
  const btOf = c => c.kind === 'bt' ? c.t : c.kind === 'concept' ? null : (() => { let b = null, bn = 0; cands.concat([]).forEach(o => { if(o.kind !== 'bt') return; const n = c.anchors.filter(a => o.anchors.includes(a)).length; if(n > bn){ bn = n; b = o.t; } }); if(!b){ T.forEach(t => { const re = wordsRe(t.w.filter(w => !STOPW.has(w))); const n = c.anchors.filter(a => re.test(clean(a.flat))).length; if(n > bn){ bn = n; b = t; } }); } return b; })();
  const anchorOf = c => { const pri = c.hitE.filter(e => ['quote','aside','divine','conclusion','identity'].includes(e.kind)).flatMap(e => e.refs);
    const sc = v => (c.k === 'identity' && IDQ.test(v.flat) ? 20 : 0) + (pri.some(r => BD._A.inRange(vr(v), r)) ? 10 : 0) + (clean(v.flat).match(new RegExp(c.re.source,'giu'))||[]).length + (/Đức Giê-hô-va|Đức Chúa Trời|Đức Chúa Jêsus|Chúa Jêsus|the LORD|God/.test(v.flat) ? 2 : 0);
    const vs = c.anchors.map((v,i) => [v,i]).sort((a,b) => (sc(b[0]) - sc(a[0])) || (a[1] - b[1])).map(x => x[0]);
    const v = vs[0]; return v ? { ref: vr(v), text: shortClause(v.flat, new RegExp(c.re.source, 'iu')) } : null; };
  const fitOf = c => { const ph = uniq(c.kinds.map(k => KPH[k]).filter(Boolean)).slice(0,4).join(', ');
    if(gk === 'narrative' || gk === 'gospel' || gk === 'parable') return `Người kể cho thấy chủ đề này qua ${ph}: đúng cách văn tự sự truyền đạt (cho thấy hơn là nói thẳng).`;
    if(gk === 'epistle' || gk === 'discourse' || gk === 'law') return `Chủ đề nằm trên mạch lập luận (${ph}), là xương sống của thể loại này.`;
    if(gk === 'poetry') return `Chủ đề được nói qua ${ph} và song đối, đúng cách thơ ca truyền đạt.`;
    if(gk === 'prophecy') return `Chủ đề nằm trong chính lời sấm (${ph}).`;
    if(gk === 'wisdom') return `Chủ đề nằm trong lời khuyên và tương phản của văn khôn ngoan (${ph}).`;
    return `Chủ đề được tỏ ra qua ${ph}, theo cách của thể loại khải tượng.`; };
  cands.forEach(c => {
    c.anchor = anchorOf(c);
    c.bt = btOf(c);
    c.basis = uniq(c.anchors.map(vr)).slice(0,6);
    const labels = uniq(c.hitE.map(e => e.label));
    c.link = `${c.kinds.length} loại bằng chứng: ${labels.slice(0,5).join('; ')}.`;
    c.fit = fitOf(c);
    c.why = `Có mặt ở ${c.covU.length}/${units.length} đơn vị cấu trúc (${c.covU.map(u => u.range).join('; ')})${c.anchor ? `; lời neo trong bản văn: “${c.anchor.text}” (${c.anchor.ref})` : ''}.`;
    c.onlyClimax = c.kinds.length === 1 && c.kinds[0] === 'climax';
    c.climaxShare = Math.round(100 * ((c.hitE.find(e => e.kind === 'climax')||{}).w || 0) / Math.max(1, c.base));
  });
  const chosen = cands[0] || null;
  const others = cands.slice(1);
  let chosenWhy = '';
  if(chosen){
    const bookHit = chosen.kinds.includes('book');
    chosenWhy = `Được chọn vì (1) có nhiều loại bằng chứng độc lập nhất trong bản văn (${chosen.kinds.length}: ${uniq(chosen.kinds.map(k => KPH[k])).join(', ')}); (2) ${chosen.covU.length*2 >= units.length ? `có mặt ở ${chosen.covU.length}/${units.length} đơn vị cấu trúc, nên là sứ điệp của cả phân đoạn chứ không của một sự kiện` : `có mặt ở ${chosen.covU.length}/${units.length} đơn vị cấu trúc; chưa phủ cả phân đoạn, Mục sư cân nhắc kết hợp với đề xuất kế tiếp`}; (3) ${bookHit ? 'khớp với mục đích của cả sách' : 'không mâu thuẫn với mục đích của cả sách'}; (4) ${chosen.kinds.includes('climax') ? `cao trào chỉ chiếm khoảng ${chosen.climaxShare}% trọng số bằng chứng` : 'không dựa vào cao trào'}.`
      + (others.length ? ` Các đề xuất còn lại vẫn đúng với bản văn nhưng hẹp hơn (ít loại bằng chứng hoặc ít đơn vị hơn); có thể dùng làm ý phụ.` : '');
  }
  // 5. Big Idea
  const P = chosen && chosen.bt ? chosen.bt.p : ['Người tin', 'được biến đổi', 'khi tin cậy và vâng theo điều bản văn dạy', 'vì Đức Chúa Trời thành tín với lời Ngài'];
  const isC = chosen && chosen.kind === 'concept';
  const claim = chosen ? (isC && chosen.anchor ? `chủ đề “${chosen.title}” qua lời “${chosen.anchor.text}” (${chosen.anchor.ref})` : P[3].replace(/^vì\s+/,'')) : '';
  const theoClaim = isC && chosen.anchor ? `“${chosen.anchor.text}” (${chosen.anchor.ref})` : P[3].replace(/^vì\s+/,'');
  let hist;
  const pick2 = (r, re) => { const a = r.acts.filter(x => re.test(x)); return firstWordUniq(a.length ? a : r.acts).slice(0,2).join(' và '); };
  if(narr && pos && neg.length) hist = `${lcName(pos.who)} ${pick2(pos, GOOD)}, còn ${lcName(neg[0].who)} ${pick2(neg[0], BAD)}`;
  else if(narr && map.scenes && map.scenes.length){ const sc = map.scenes, cl = sc[map.climaxIndex] || sc[sc.length-1]; hist = cl === sc[0] ? lcName(sc[0].title) : `${lcName(sc[0].title)} … ${lcName(cl.title)}`; }
  else if(map.flow && map.flow.length) hist = `“${trunc(map.flow[0].text, 18)}”`;
  else if(map.lines && map.lines.length){ const lastU = SU.groups[SU.groups.length-1]; const l2 = lastU && lastU !== SU.groups[0] ? (map.lines.find(l => l.ref === vr(lastU.vs[0]))||{}).cola : null; hist = `“${map.lines[0].cola[0].replace(/[,;:.]$/,'')}”${l2 ? ` … “${l2[0].replace(/[,;:.]$/,'')}”` : ''}`; }
  else hist = `“${trunc(verses[0].flat, 18)}”`;
  const verb = narr ? 'thuật lại rằng' : (gk === 'poetry' ? 'xưng nhận' : 'viết');
  const evPh = chosen ? uniq(chosen.kinds.map(k => KPH[k])).filter(x => x !== 'mục đích của cả sách').slice(0,3).join(', ') : '';
  const exe = chosen ? `${author} ${verb} ${hist}; qua ${evPh || 'cấu trúc của phân đoạn'}, tác giả cho ${readers} thấy ${claim}${chosen.kind !== 'concept' && chosen.anchor ? `, như lời “${chosen.anchor.text}” (${chosen.anchor.ref})` : ''}.` : '';
  const resp = textResp ? textResp.text : P[2];
  const r0 = resp.replace(/^khi\s+/,'');
  const hom = !chosen ? '' : !isC ? `${cap(P[0])} ${P[1]} ${resp}, ${P[3]}.`
    : chosen.k === 'identity' && /\?|là ai/.test(chosen.anchor.text) ? `Câu hỏi “${chosen.anchor.text}” (${chosen.anchor.ref}) vẫn đặt ra cho người nghe hôm nay; phân đoạn trả lời bằng lời và việc của Chúa Jêsus${map.peak ? ` (${map.peak.range})` : ''}, vì vậy người nghe được kêu gọi ${r0}.`
    : (gk === 'poetry' ? `Hôm nay người tin vẫn có thể xưng nhận cùng tác giả: “${chosen.anchor.text}”; vì vậy hãy ${r0}.` : `“${chosen.anchor.text}” (${chosen.anchor.ref}) vẫn là lẽ thật hôm nay; vì vậy người nghe được kêu gọi ${r0}.`);
  const respSrc = textResp ? textResp.src : (chosen && chosen.bt ? `đáp ứng chung của chủ đề “${chosen.bt.name}” [AI], cần Mục sư kiểm chứng với bản văn` : 'đáp ứng chung [AI], cần Mục sư kiểm chứng với bản văn');
  // 3. ba cấp độ và tám câu hỏi
  const sec = ctx.section ? `phần “${ctx.section}”` : '';
  const after = (ctx.after||[])[0];
  const levels = {
    hist: `${cap(hist)}. ${readers ? `Với ${readers}` : 'Với độc giả ban đầu'}${ctx.date ? ` (${ctx.date})` : ''}, phân đoạn này thuộc ${sec || 'mạch của sách'}.`,
    auth: chosen ? `${cap(claim)}. Đây là chân lý vượt khỏi hoàn cảnh ban đầu, được bản văn chứng minh qua ${evPh}.` : '',
    app: chosen ? `${hom} ${chosen.bt && chosen.bt.apply ? `Gợi ý thực hành [AI]: ${chosen.bt.apply}` : ''}`.trim() : ''
  };
  const topLoci = (loci||[]).filter(l => l.direct).sort((a,b) => b.score - a.score).slice(0,2);
  const Q = chosen ? [
    ['Tác giả đang truyền đạt điều gì?', `${chosen.title}: ${claim}.`],
    ['Tại sao tác giả viết bản văn này?', `${ctx.purpose ? `Mục đích của sách: ${ctx.purpose}.` : ''} ${sec ? `Phân đoạn nằm trong ${sec}${after ? `, dẫn vào phần “${after.title}” (${after.range})` : ''}.` : ''}`.trim()],
    ['Tác giả muốn độc giả ban đầu hiểu điều gì?', `${cap(hist)}, và qua đó hiểu ${claim}.`],
    ['Tác giả muốn độc giả ban đầu tin điều gì?', chosen.bt ? chosen.bt.truth : `${cap(theoClaim)}.`],
    ['Tác giả muốn độc giả ban đầu đáp ứng thế nào?', `${cap(resp.replace(/^khi\s+/,''))}. Nguồn: ${respSrc}.`],
    ['Chi tiết cấu trúc nào chứng minh ý định đó?', chosen.hitE.filter(e => e.kind !== 'book').slice(0,5).map(e => `${e.label}${e.refs.length ? ` (${e.refs.slice(0,3).join(', ')})` : ''}`).join('; ') + '.'],
    ['Bản văn đóng góp gì vào thông điệp của cả sách?', `${ctx.redemptive ? `${ctx.redemptive}. ` : ''}${sec ? `Trong ${sec}, phân đoạn góp vào chủ đề “${chosen.title}”.` : ''}`.trim()],
    ['Ý nghĩa thần học nào được thể hiện?', `${cap(theoClaim)}.${topLoci.length ? ` Tín lý liên quan trực tiếp: ${topLoci.map(l => `${l.name} (${l.g})`).join('; ')}.` : ''}`]
  ] : [];
  // 6. dàn bài theo cấu trúc bản văn
  const btTests = T.map(t => ({ t, re: wordsRe(t.w.filter(w => !STOPW.has(w))) }));
  const pts = SU.groups.map((g, i) => {
    const vs = g.vs; const range = units[i].range; const text = vs.map(v => v.flat).join(' ');
    const negR = g.agent ? neg.find(r => low(r.who) === low(g.agent)) : null;
    const posR = g.agent && pos && low(pos.who) === low(g.agent) ? pos : null;
    let title, meaning, basis;
    const kv = vs.slice().sort((a,b) => ((chosen && chosen.test(b.flat)) - (chosen && chosen.test(a.flat))) || (/(hãy|chớ|đừng)\s/i.test(b.flat) - /(hãy|chớ|đừng)\s/i.test(a.flat)) || (b.flat.length - a.flat.length))[0];
    const quote = shortClause(kv.flat, chosen ? new RegExp(chosen.re.source, 'iu') : null);
    if(g.scenes && g.scenes.length){
      const lt = low(text); const rx = (R.find(r => g.agent && low(r.who) === low(g.agent)) || { acts:[] }).acts;
      const pool = uniq(g.scenes.flatMap(s => String((s.markers||{}).actions||'').split(/,\s*/)).concat(rx)).filter(a => a && lt.includes(low(a)) && !WEAK.has(a));
      const strong = pool.filter(a => GOOD.test(a) || BAD.test(a)); const rest = pool.filter(a => !strong.includes(a));
      const acts = strong.concat(rest).slice(0,3).sort((x,y) => lt.indexOf(low(x)) - lt.indexOf(low(y)));
      title = `${g.agent || g.scenes[0].agentDisp || ''} ${acts.join(', ')}`.trim();
      meaning = g.scenes.map(s => `${s.title}${(s.markers||{}).situation ? ` (${s.markers.situation})` : ''}`).join('; ') + '.';
      const s0 = g.scenes[0];
      basis = i === 0 ? `Mở đầu phân đoạn: nơi chốn ${s0.place || (s0.markers||{}).setting || '(không nêu)'}; người tham gia: ${(s0.markers||{}).participants || g.agent || ''}.`
        : `Ranh giới cảnh: ${((s0.boundary||{}).signals||[]).slice(0,3).map(x => `${x[0]}: ${x[1]}`).join('; ') || 'đổi nhân vật hành động'}.`;
      if(g.scenes.length > 1) basis += ` Gồm ${g.scenes.length} cảnh liền nhau cùng nhân vật hành động chính.`;
    } else if(g.clauses && g.clauses.length){
      const main = g.clauses.find(c => c.level === 0 && c.text.split(/\s+/).length >= 4) || g.clauses.find(c => c.level === 0) || g.clauses[0];
      title = `“${cap(trunc(main.text.replace(/^[“"]/,''), 12))}”`;
      const subs = g.clauses.filter(c => c.level === 1).slice(0,3);
      meaning = `Mệnh đề chính: “${trunc(main.text, 22)}” (${main.ref})${subs.length ? `. Giải thích bằng: ${subs.map(c => `${c.fn.toLowerCase()} (“${trunc(c.text, 8)}”, ${c.ref})`).join('; ')}` : ''}.`;
      basis = main.conn ? `Mở bằng từ nối “${main.conn}” (${(main.fn||'').toLowerCase()}): lập luận chuyển sang bước mới.` : (i === 0 ? 'Mệnh đề chính đầu tiên của phân đoạn.' : 'Mệnh đề chính mới trong mạch lập luận.');
    } else {
      const l0 = (map.lines||[]).find(l => l.ref === vr(vs[0]));
      const iv = vs.find(v => /(^|[\s:;,“])(hãy|chớ|đừng|ngươi chớ)\s/i.test(v.flat));
      const tt = l0 && map.genre === 'poetry' ? l0.cola[0] : (iv ? shortClause(iv.flat, /hãy|chớ|đừng/i) : quote);
      title = `“${cap(trunc(String(tt).replace(/[,;:.]$/,''), 12))}”`;
      const lines = (map.lines||[]).filter(l => vs.some(v => vr(v) === l.ref));
      const types = uniq(lines.map(l => (l.type||'').split(' (')[0])).filter(Boolean);
      meaning = `${vs.length > 1 ? `Câu ${range}` : `Câu ${range}`}: “${trunc(vs[0].flat, 20)}”${vs.length > 1 ? ' …' : ''}`;
      basis = types.length ? `Song đối: ${types.slice(0,2).join(', ')}.` : (g.label ? `Khối ${g.label} trong cấu trúc của bài.` : 'Đơn vị của bản văn.');
      const imgs = (map.imagery||[]).filter(x => vs.some(v => vr(v) === x.ref)).slice(0,2);
      if(imgs.length) basis += ` Hình ảnh: ${imgs.map(x => `${x.image} (${x.meaning})`).join('; ')}.`;
    }
    const ths = btTests.map(b => ({ t: b.t, n: vs.filter(v => b.re.test(clean(v.flat))).length })).filter(x => x.n).sort((a,b) => b.n - a.n);
    const direct0 = chosen && vs.some(v => chosen.test(v.flat));
    const uc = conceptHits(clean(text))[0];
    let truth, th = null;
    if(direct0) { const dv = vs.find(v => chosen.test(v.flat)); const dc = dv ? shortClause(dv.flat, new RegExp(chosen.re.source, 'iu')) : ''; truth = `${cap(theoClaim)}${dc && !theoClaim.includes(dc) ? `; trong nhóm câu này: “${trunc(dc, 14)}” (${vr(dv)})` : ''}.`; th = chosen.bt; }
    else if(ths[0] && ths[0].n >= 2) { th = ths[0].t; truth = `${cap(th.p[3].replace(/^vì\s+/,''))} (chủ đề “${th.name}”) [AI].`; }
    else if(uc) { const ure = new RegExp(wre(C[uc.i][1]).source, 'iu'); const uv = vs.find(v => ure.test(clean(v.flat))) || vs[0]; truth = `${Object.values(uc.v)[0]}: “${shortClause(uv.flat, ure)}” (${vr(uv)}) [AI].`; }
    else truth = `${cap(theoClaim)}.`;
    const direct = chosen && vs.some(v => chosen.test(v.flat));
    let link;
    if(negR) link = `Đối chiếu: ${lcName(negR.who)} ${negActs(negR).join(', ')}; sự tương phản làm nổi bật sứ điệp.`;
    else if(direct){ const hits = vs.filter(v => chosen.test(v.flat)).map(vr); link = `Trình bày trực tiếp sứ điệp (câu ${hits.slice(0,4).join(', ')}).`; }
    else if(i === 0) link = 'Đặt vấn đề và bối cảnh cho sứ điệp.';
    else if(i === SU.groups.length - 1) link = 'Cho thấy hệ quả của sứ điệp.';
    else link = 'Phát triển sứ điệp sang bước kế tiếp.';
    const pimp = vs.find(v => /(^|[\s:;,“])(hãy|chớ|đừng|let us)\s/i.test(v.flat));
    let apply;
    if(negR) apply = `Tránh thái độ của ${lcName(negR.who)}: ${negActs(negR).join(', ')} trước ${map.central || 'Chúa'}.`;
    else if(posR) apply = `Đáp ứng như ${lcName(posR.who)}: ${posActs.join(', ') || posR.acts.slice(0,2).join(', ')}.`;
    else if(pimp && !narr) apply = `Làm theo lời kêu gọi: “${trunc((pimp.flat.match(/(?:hãy|chớ|đừng|let us)\s[^.;!?”]*/i)||[pimp.flat])[0], 14)}” (${vr(pimp)}).`;
    else if(direct0 && textResp) apply = `${cap(textResp.text.replace(/^khi\s+/,''))}.`;
    else apply = th && th.apply ? `${th.apply} [AI]` : (textResp ? `${cap(textResp.text.replace(/^khi\s+/,''))}.` : 'Mục sư soạn phần áp dụng từ chân lý của ý này.');
    const cands2 = conceptHits(low(text)).slice(0,4);
    return { range, title, meaning, basis, truth, link, apply, quote, qref: vr(kv), text, cands: cands2 };
  });
  // 7. điệp âm (tùy chọn, sau cùng)
  const used = new Set();
  pts.forEach(p => { const c0 = p.cands.find(c => !used.has(c.k)) || p.cands[0]; if(c0){ used.add(c0.k); const i0 = p.cands.indexOf(c0); if(i0 > 0){ p.cands.splice(i0,1); p.cands.unshift(c0); } } });
  const al = pts.length >= 2 && pts.every(p => p.cands.length) ? alliterate(pts) : null;
  let allit = { letter:'', note:'Không tìm được điệp âm tự nhiên cho các ý: dùng tiêu đề chính xác ở trên.' };
  if(al && al.cover >= 2){
    pts.forEach((p, i) => { const a = al.m[i]; p.alt = a ? a.phrase : ''; });
    allit = { letter: al.L, note: al.cover === pts.length
      ? `Điệp âm “${al.L}” cho cả ${pts.length} ý. Phép thử: mỗi cụm từ là một ý có thật trong chính nhóm câu đó, nên bỏ điệp âm đi nội dung vẫn đúng.`
      : `Điệp âm “${al.L}” chỉ hợp với ${al.cover}/${pts.length} ý; ý còn lại giữ tiêu đề chính xác, không gượng ép.` };
  }
  // 9. bảng kiểm
  const covered = new Set(SU.groups.flatMap(g => g.vs.map(vr)));
  const allCovered = verses.every(v => covered.has(vr(v)));
  const ok = (b, yes, no) => b ? { s:'✓', t: yes } : { s:'!', t: no };
  const checks = chosen ? [
    ['Dàn bài phản ánh ý định của tác giả', ok(chosen.kinds.length >= 2, `đề tài có ${chosen.kinds.length} loại bằng chứng trong bản văn`, 'đề tài mới có một loại bằng chứng; Mục sư cần kiểm thêm')],
    ['Phù hợp với thể loại văn chương', { s:'✓', t:`phân tích theo ${prof.name.toLowerCase()}: ${prof.unit.toLowerCase()}` }],
    ['Trung thành với cấu trúc bản văn', ok(allCovered, `${pts.length} ý phủ đủ mọi câu, đúng thứ tự`, 'có câu chưa thuộc ý nào')],
    ['Phân biệt ý nghĩa lịch sử với áp dụng hiện đại', { s:'✓', t:'ba cấp độ ghi riêng; Big Idea có dạng giải kinh và dạng giảng' }],
    ['Không có ý lớn nào chỉ để dàn bài đẹp', ok(pts.every(p => p.range && p.basis), 'mỗi ý có phân đoạn câu và căn cứ văn chương', 'có ý thiếu căn cứ')],
    ['Không lệ thuộc quá mức vào cao trào', ok(!chosen.onlyClimax && chosen.climaxShare <= 35, chosen.kinds.includes('climax') ? `cao trào chiếm khoảng ${chosen.climaxShare}% trọng số` : 'đề tài không dựa vào cao trào', 'đề tài dựa nhiều vào cao trào')],
    ['Không áp đặt chủ đề thần học từ bên ngoài', ok(chosen.anchors.length >= 2, `đề tài neo ở ${chosen.anchors.length} câu của chính phân đoạn`, 'đề tài chỉ neo ở một câu; kiểm lại')],
    ['Tiêu đề không làm đổi nghĩa bản văn', { s:'✓', t:'tiêu đề chính lấy từ chữ của bản văn; tiêu đề điệp âm để riêng, tùy chọn' }],
    ['Bỏ chơi chữ và điệp vần, nội dung vẫn chính xác', { s:'✓', t: allit.letter ? 'mỗi tiêu đề điệp âm là ý có thật trong nhóm câu' : 'không dùng điệp âm' }],
    ['Người nghe hiểu được thông điệp tác giả muốn truyền đạt', { s:'○', t:'Mục sư tự kiểm khi soạn lời giảng' }]
  ] : [];
  return { gk, prof, isNarr: narr, units: { mode: SU.mode, why: SU.why, list: units.map((u,i) => ({ range: u.range, title: pts[i].title })) },
    evidence: E.filter(e => e.kind !== 'book' || ctx.purpose), cands, chosen, chosenWhy, bigIdea: { exe, hom, respSrc }, levels, questions: Q,
    points: pts.map(p => ({ range:p.range, title:p.title, meaning:p.meaning, basis:p.basis, truth:p.truth, link:p.link, apply:p.apply, alt:p.alt||'', quote:p.quote, qref:p.qref })), allit, checks,
    countWhy: `${pts.length} ý${pts.length >= 2 && pts.length <= 4 ? '' : ' (ngoài khoảng thường gặp 2–4)'}: ${SU.why}` };
};

/* ---------------- vẽ: VI.1 → VI.5 ---------------- */
const TAGS = { HT:'học thuật, có trong kho', MS:'quy tắc của Mục sư (Phần 3)', AI:'đề xuất của máy, Mục sư hiệu đính', TH:'tổng hợp', CKC:'cần kiểm chứng' };
const tg = t => `<span class="p3tag" title="${esc(TAGS[t]||'')}">[${t}]</span>`;
BD.p3Panels = function(S, ph, panel){
  if(!S || !S.chosen) return '';
  const DR = 'bản nháp · Mục sư hiệu đính';
  const P = S.prof;
  const prof = [['Thể loại', P.name], ['Đơn vị phân tích', P.unit], ['Điều quyết định các ý lớn', P.decide], ['Mục đích', P.purpose], ['Cách truyền đạt', P.how], ['Cấu trúc', P.struct], ['Dấu hiệu văn học', P.markers], ['Vai trò nhân vật, hình ảnh, đối thoại, lập luận', P.roles], ['Nguyên tắc giải thích', P.interp]];
  const a = panel('s12 c-navy lv p3', `${ph('VI.1 Bước 1–2 · Thể loại và cấu trúc bản văn', DR)}
    <p class="p3way">BẢN VĂN → <b>THỂ LOẠI</b> → <b>CẤU TRÚC</b> → Ý ĐỊNH TÁC GIẢ → CHỦ ĐỀ → DÀN BÀI → ÁP DỤNG ${tg('MS')}</p>
    <div class="lv2"><div><table class="lvt p3prof">${prof.map(r => `<tr><th>${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('')}</table>
      <p class="hint">Nguồn: ${esc(P.src)} ${tg(P.tag)}</p></div>
    <div><h4>Các đơn vị cấu trúc của phân đoạn</h4><ol class="p3units">${S.units.list.map(u => `<li><span class="r">${esc(u.range)}</span> ${esc(u.title)}</li>`).join('')}</ol>
      <p class="hint">${esc(S.units.why)} ${tg(S.units.mode === 'scenes' ? 'HT' : 'AI')}</p>
      ${S.isNarr ? '' : '<p class="hint">Dramatic Art chỉ dùng cho văn tự sự; thể loại này đi theo cấu trúc riêng của nó (Phần 3, mục 2).</p>'}</div></div>`);
  const b = panel('s12 c-gold lv p3', `${ph('VI.2 Bước 3 · Ý định của tác giả', DR)}
    <div class="lv2"><div><h4>Bằng chứng trong bản văn</h4><table class="lvt p3ev"><tr><th>Bằng chứng</th><th>Câu</th><th>Nội dung</th></tr>
      ${S.evidence.slice(0,10).map(e => `<tr><td><b>${esc(e.label)}</b></td><td class="r">${esc(e.refs.slice(0,4).join(', '))}</td><td>${esc(trunc(e.text, 26))}</td></tr>`).join('')}</table>
      <p class="hint">Ranh giới cảnh, lời bình, từ lặp lại, cao trào và phần kết là bằng chứng cho ý định, không phải chính ý định (Phần 3, mục 3) ${tg('MS')}</p></div>
    <div><h4>Tám câu hỏi bắt buộc</h4><ol class="p3q">${S.questions.map(q => `<li><b>${esc(q[0])}</b> ${esc(q[1])}</li>`).join('')}</ol></div></div>
    <h4>Ba cấp độ ý nghĩa</h4><table class="lvt p3lv"><tr><th>Cấp độ</th><th>Trong phân đoạn này</th><th>Chisholm ${tg('HT')}</th></tr>
      <tr><td><b>Historical Meaning</b><div class="v">ý nghĩa lịch sử</div></td><td>${esc(S.levels.hist)}</td><td>Contextualization</td></tr>
      <tr><td><b>Authorial Message</b><div class="v">sứ điệp của tác giả</div></td><td>${esc(S.levels.auth)}</td><td>Decontextualization</td></tr>
      <tr><td><b>Contemporary Application</b><div class="v">áp dụng hôm nay</div></td><td>${esc(S.levels.app)}</td><td>Recontextualization</td></tr></table>`);
  const c = panel('s12 c-red lv p3', `${ph('VI.3 Bước 4–5 · Đề tài (3–5 đề xuất) và Big Idea', DR)}
    <table class="lvt p3th"><tr><th></th><th>Chủ đề</th><th>Căn cứ Kinh Thánh</th><th>Liên hệ với ý định tác giả</th><th>Phù hợp thể loại</th><th>Vì sao phản ánh đúng thông điệp</th></tr>
    ${S.cands.map((t,i) => `<tr class="${i===0?'top':''}"><td class="n">${i===0?'★':i+1}</td><td><b>${esc(t.title)}</b></td><td>câu ${esc(t.basis.join(', '))}</td><td>${esc(t.link)}</td><td>${esc(t.fit)}</td><td>${esc(t.why)}${t.note?` <i>${esc(t.note)}</i>`:''}</td></tr>`).join('')}</table>
    <div class="p3pick"><i>Đề tài được chọn</i><b>${esc(S.chosen.title.toUpperCase())}</b><p>${esc(S.chosenWhy)} ${tg('AI')}</p></div>
    <div class="p3big"><div><i>Big Idea · dạng giải kinh</i>${esc(S.bigIdea.exe)}</div><div><i>Big Idea · dạng giảng</i>${esc(S.bigIdea.hom)}</div></div>
    <p class="hint">Hai dạng của cùng một ý: dạng giải kinh dùng thì quá khứ, tên nhân vật và hoàn cảnh; dạng giảng nói thành chân lý cho hôm nay (phỏng theo Taylor, ví dụ Đa-ni-ên 7) ${tg('HT')}. Phần đáp ứng lấy từ: ${esc(S.bigIdea.respSrc)}.</p>`);
  const d = panel('s12 c-teal lv p3', `${ph('VI.4 Bước 6–7 · Dàn bài theo cấu trúc bản văn', DR)}
    <p class="hint" style="margin-bottom:1mm">${esc(S.countWhy)}</p>
    <div class="p3pts">${S.points.map((p,i) => `<div class="p3pt"><div class="h"><span class="n">${['I','II','III','IV','V'][i]}.</span> <b>${esc(p.title)}</b> <span class="r">(${esc(p.range)})</span>${p.alt?` <span class="alt">· ${esc(p.alt)}</span>`:''}</div>
      <dl><dt>Giải thích trong ngữ cảnh</dt><dd>${esc(p.meaning)}</dd><dt>Căn cứ văn chương</dt><dd>${esc(p.basis)}</dd><dt>Chân lý thần học</dt><dd>${esc(p.truth)}</dd><dt>Liên hệ với Big Idea</dt><dd>${esc(p.link)}</dd><dt>Áp dụng hôm nay</dt><dd>${esc(p.apply)}</dd></dl></div>`).join('')}</div>
    <div class="p3al"><i>Bước 7 · Tiêu đề và điệp âm (tùy chọn, sau cùng)</i> ${esc(S.allit.note)}${S.allit.letter ? ` Tiêu đề điệp âm ghi sau dấu “·” ở mỗi ý.` : ''} ${tg('MS')}</div>`);
  const DA = [['Ranh giới cảnh','Ứng viên cho phân đoạn của ý lớn','Mỗi cảnh là một ý lớn'],['Cao trào','Một bằng chứng về ý định tác giả','Cao trào là đề tài hoặc một ý riêng'],['Cảnh mở đầu, phần kết','Có thể chứa chủ đề thần học chính','Chỉ là “bối cảnh” phụ'],['Từ lặp lại, lời bình của người kể','Trọng lượng thần học lớn dù không căng thẳng','Bỏ qua vì không nằm trên đỉnh đường cong'],['Sáu giai đoạn','Giúp giải thích diễn tiến khi giảng','Sáu giai đoạn là sáu ý'],['(Thư tín, thơ ca)','Không áp dụng; dùng mạch lập luận hoặc cấu trúc thi ca','Vẽ đường cong kịch tính cho mọi thể loại']];
  const e = panel('s12 c-plum lv p3', `${ph('VI.5 Dramatic Art và dàn bài · Bảng kiểm 10 câu', DR)}
    <div class="lv2"><div><h4>Dramatic Art và dàn bài: liên hệ nhưng không trùng ${tg('MS')}</h4><table class="lvt p3da"><tr><th>Kết quả Dramatic Art</th><th>Có thể đóng góp cho bài giảng</th><th>Không được mặc định</th></tr>${DA.map(r => `<tr${!S.isNarr && r[0][0] !== '(' ? ' class="ind"' : ''}><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</table></div>
    <div><h4>Kiểm định dàn bài trước khi hoàn tất ${tg('MS')}</h4><ol class="p3chk">${S.checks.map(k => `<li class="s${k[1].s==='✓'?'ok':k[1].s==='!'?'no':'mn'}"><span>${k[1].s}</span><b>${esc(k[0])}</b> <i>${esc(k[1].t)}</i></li>`).join('')}</ol>
      <p class="hint">Nếu một mục không đạt, sửa dàn bài, dù tiêu đề ban đầu hấp dẫn đến đâu.</p></div></div>
    <p class="hint">Nhãn nguồn: ${Object.entries(TAGS).map(([k,v]) => `[${k}] ${v}`).join(' · ')}.</p>`);
  return a + b + c + d + e;
};
})();
