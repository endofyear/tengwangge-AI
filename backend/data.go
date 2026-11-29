package main

// Source 表示一条可溯源的史料出处。
// Status: "已核校" 表示引文与常见通行本一致；"待核校" 表示需要读者回到原书核对。
type Source struct {
	ID      string `json:"id"`
	Title   string `json:"title"`
	Author  string `json:"author"`
	Era     string `json:"era"`
	Locator string `json:"locator"`
	Quote   string `json:"quote"`
	Note    string `json:"note"`
	URL     string `json:"url"`
	Status  string `json:"status"`
}

type Highlight struct {
	Title string `json:"title"`
	Text  string `json:"text"`
}

type Artifact struct {
	ID          string      `json:"id"`
	Name        string      `json:"name"`
	Era         string      `json:"era"`
	Category    string      `json:"category"`
	Tagline     string      `json:"tagline"`
	Glyph       string      `json:"glyph"`
	Accent      string      `json:"accent"`
	ImagePrompt string      `json:"imagePrompt"`
	Position    string      `json:"position"`
	Fact        string      `json:"fact"`
	Intro       []string    `json:"intro"`
	Highlights  []Highlight `json:"highlights"`
	Sources     []Source    `json:"sources"`
	Keywords    []string    `json:"keywords"`
	Related     []string    `json:"related"`
}

type ArtifactSummary struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	Era         string `json:"era"`
	Category    string `json:"category"`
	Tagline     string `json:"tagline"`
	Glyph       string `json:"glyph"`
	Accent      string `json:"accent"`
	ImagePrompt string `json:"imagePrompt"`
	SourceCount int    `json:"sourceCount"`
	Pending     int    `json:"pending"`
}

type TimelineEvent struct {
	Year       string `json:"year"`
	Title      string `json:"title"`
	Text       string `json:"text"`
	ArtifactID string `json:"artifactId"`
}

type FAQEntry struct {
	ID          string   `json:"id"`
	Question    string   `json:"question"`
	Answer      string   `json:"answer"`
	Keywords    []string `json:"keywords"`
	ArtifactIDs []string `json:"artifactIds"`
}

type QuizQuestion struct {
	ID         string   `json:"id"`
	Question   string   `json:"question"`
	Options    []string `json:"options"`
	Answer     int      `json:"answer"`
	Explain    string   `json:"explain"`
	ArtifactID string   `json:"artifactId"`
}

var quiz = []QuizQuestion{
	{
		ID:         "q1",
		Question:   "滕王阁始建于哪一年？",
		Options:    []string{"唐永徽四年（653）", "唐上元二年（675）", "唐元和十五年（820）", "北宋元丰年间"},
		Answer:     0,
		Explain:    "唐永徽四年，滕王李元婴都督洪州，在赣江之滨营建楼阁，即后世所称滕王阁。",
		ArtifactID: "li-yingyuan",
	},
	{
		ID:         "q2",
		Question:   "王勃写下《滕王阁序》是在哪一年？",
		Options:    []string{"唐永徽四年（653）", "唐上元二年（675）", "唐元和十五年（820）", "明万历年间"},
		Answer:     1,
		Explain:    "上元二年，王勃途经洪州，适逢阎伯屿重修滕王阁落成，宴饮于阁上，即席写下这篇序文。",
		ArtifactID: "tengwangge-xu",
	},
	{
		ID:         "q3",
		Question:   "“落霞与孤鹜齐飞”的下一句是？",
		Options:    []string{"秋水共长天一色", "烟光凝而暮山紫", "响穷彭蠡之滨", "钟鸣鼎食之家"},
		Answer:     0,
		Explain:    "“落霞与孤鹜齐飞，秋水共长天一色”以色彩与动静相对照，是描写江天暮色的千古名句，出自《滕王阁序》。",
		ArtifactID: "tengwangge-xu",
	},
	{
		ID:         "q4",
		Question:   "最初主持营建滕王阁的唐宗室是？",
		Options:    []string{"滕王李元婴", "韩愈", "阎伯屿", "王勃"},
		Answer:     0,
		Explain:    "滕王李元婴为唐高祖之子，任洪州都督期间主持营建此阁，阁名亦由此而来。",
		ArtifactID: "li-yingyuan",
	},
	{
		ID:         "q5",
		Question:   "韩愈《新修滕王阁记》作于哪一年？",
		Options:    []string{"唐上元二年（675）", "唐元和十五年（820）", "宋绍兴年间", "清乾隆年间"},
		Answer:     1,
		Explain:    "元和十五年，刺史王仲舒重修滕王阁，韩愈为此作《新修滕王阁记》，称其“江南第一”。",
		ArtifactID: "hanyu-ji",
	},
	{
		ID:         "q6",
		Question:   "1926 年，滕王阁经历了什么？",
		Options:    []string{"毁于兵火", "迁建城西", "首次改为博物馆", "由梁思成重建"},
		Answer:     0,
		Explain:    "旧阁在战火中被焚毁，原构不存；具体经过待据民国报刊与方志进一步核校。",
		ArtifactID: "qing-tu",
	},
	{
		ID:         "q7",
		Question:   "现存滕王阁于哪一年重建落成？",
		Options:    []string{"1926 年", "1942 年", "1989 年", "1999 年"},
		Answer:     2,
		Explain:    "1989 年 10 月 8 日（重阳），依据重建方案设计的仿宋式新阁落成，即今日所见之阁。",
		ArtifactID: "liangsicheng",
	},
	{
		ID:         "q8",
		Question:   "梁思成绘制滕王阁重建草图大致在何时？",
		Options:    []string{"1912 年", "1934 年", "1942 年", "1978 年"},
		Answer:     2,
		Explain:    "1942 年，建筑学家梁思成等绘制滕王阁复原草图，尝试推想宋代式样，为后来的重建提供参照。",
		ArtifactID: "liangsicheng",
	},
	{
		ID:         "q9",
		Question:   "唐代莲花纹瓦当的主要装饰纹样是？",
		Options:    []string{"莲花", "饕餮", "云龙", "牡丹"},
		Answer:     0,
		Explain:    "瓦当当面以八瓣莲花为中心，莲瓣饱满，是唐代建筑构件上常见的装饰题材。",
		ArtifactID: "wadang",
	},
	{
		ID:         "q10",
		Question:   "唐代洪州窑以哪类瓷器著称？",
		Options:    []string{"青瓷", "青花瓷", "粉彩瓷", "珐琅彩"},
		Answer:     0,
		Explain:    "洪州窑是唐代南方重要瓷窑，以青瓷为主，釉色青绿，与陆羽《茶经》所记相印证。",
		ArtifactID: "hongzhou-yao",
	},
}

type Stat struct {
	Label string `json:"label"`
	Value string `json:"value"`
}

type SiteMeta struct {
	Title       string   `json:"title"`
	Subtitle    string   `json:"subtitle"`
	Intro       string   `json:"intro"`
	HeroPrompt  string   `json:"heroPrompt"`
	Stats       []Stat   `json:"stats"`
	Suggestions []string `json:"suggestions"`
	Disclaimer  string   `json:"disclaimer"`
}

var artifacts = []Artifact{
	{
		ID:          "tengwangge-xu",
		Name:        "《滕王阁序》",
		Era:         "唐 · 上元二年（675）",
		Category:    "文学遗产",
		Tagline:     "滕王阁因一篇序文而名满天下",
		Glyph:       "序",
		Accent:      "#9e2b25",
		ImagePrompt: "images/tengwangge-xu.jpg",
		Position:    "文本传世 · 收于《王子安集》",
		Fact:        "全名《秋日登洪府滕王阁饯别序》，一名《滕王阁诗序》",
		Intro: []string{
			"上元二年（675），王勃前往交趾探望父亲，途经洪州，恰逢都督阎伯屿重修滕王阁落成，宴饮于阁上。王勃即席写下这篇序文，阁与文自此同辉。",
			"序文由洪州形胜写到宴游之乐，再由景入情，抒发“兴尽悲来”的身世之感，最后以一首七言诗作结，是中国骈文史上的代表之作。",
		},
		Highlights: []Highlight{
			{Title: "落霞孤鹜", Text: "“落霞与孤鹜齐飞，秋水共长天一色”以色彩与动静相对照，成为描写江天暮色的千古名句。"},
			{Title: "豫章故郡", Text: "开篇“豫章故郡，洪都新府”点明洪州沿革，也留下唐代地名与建置的一手文学材料。"},
			{Title: "阁以文传", Text: "后世历代重修滕王阁，多将《滕王阁序》刻石或悬于阁中，文与阁互为表里。"},
		},
		Sources: []Source{
			{
				ID:      "twgx-1",
				Title:   "秋日登洪府滕王阁饯别序",
				Author:  "王勃",
				Era:     "唐",
				Locator: "《王子安集》卷五；《文苑英华》卷七一七",
				Quote:   "落霞与孤鹜齐飞，秋水共长天一色。",
				Note:    "序文全文可核对“豫章故郡”“星分翼轸”等句。建议使用中华书局点校本或维基文库影印对照。",
				URL:     "https://zh.wikisource.org/wiki/%E6%BB%95%E7%8E%8B%E9%96%A3%E5%BA%8F",
				Status:  "已核校",
			},
			{
				ID:      "twgx-2",
				Title:   "唐摭言",
				Author:  "王定保",
				Era:     "五代",
				Locator: "卷五",
				Quote:   "勃虽在座，而阎公意属子婿孟学士者为之，已宿构矣。",
				Note:    "记载王勃即席作序、阎伯屿由不悦转为叹服的经过。属笔记小说类材料，宜与文集、正史互证，不宜单独作为史实。",
				URL:     "https://zh.wikisource.org/wiki/%E5%94%90%E6%91%AD%E8%A8%80",
				Status:  "待核校",
			},
		},
		Keywords: []string{"滕王阁序", "王勃", "落霞", "孤鹜", "秋水", "骈文", "序文", "阎伯屿", "豫章故郡", "兴尽悲来", "文章", "写了什么"},
		Related:  []string{"hanyu-ji", "li-yingyuan"},
	},
	{
		ID:          "hanyu-ji",
		Name:        "《新修滕王阁记》碑",
		Era:         "唐 · 元和十五年（820）",
		Category:    "碑刻文献",
		Tagline:     "韩愈未曾登阁，却为它写下“江南第一”",
		Glyph:       "碑",
		Accent:      "#6b4f2a",
		ImagePrompt: "images/hanyu-ji.jpg",
		Position:    "碑记 · 收于《昌黎先生集》",
		Fact:        "韩愈自述“未得造观”，凭图画与传闻作记",
		Intro: []string{
			"元和十五年，洪州刺史王仲舒重修滕王阁，请韩愈作记。韩愈在文中坦言自己并未亲临，只能依图画与听闻来写，却留下了“江南多临观之美，而滕王阁独为第一”的评语。",
			"这篇记与王勃序并称，成为滕王阁历史上另一篇关键文本。后世修阁，多以二文并举，刻石立于阁中。",
		},
		Highlights: []Highlight{
			{Title: "江南第一", Text: "韩愈以“瑰伟绝特”四字概括滕王阁形制，确立了它在江南楼阁中的地位。"},
			{Title: "以记为史", Text: "记中所述修阁缘起、工期与主事者，是研究唐代洪州地方营造的重要材料。"},
		},
		Sources: []Source{
			{
				ID:      "hyj-1",
				Title:   "新修滕王阁记",
				Author:  "韩愈",
				Era:     "唐",
				Locator: "《昌黎先生集》卷十三",
				Quote:   "江南多临观之美，而滕王阁独为第一，有瑰伟绝特之称。",
				Note:    "记文全文可查；韩愈自述“未得造观”，写作依据为图与传闻。",
				URL:     "https://zh.wikisource.org/wiki/%E6%96%B0%E4%BF%AE%E6%BB%95%E7%8E%8B%E9%96%A3%E8%A8%98",
				Status:  "已核校",
			},
			{
				ID:      "hyj-2",
				Title:   "韩愈年谱",
				Author:  "洪兴祖 等",
				Era:     "宋",
				Locator: "元和十五年条",
				Quote:   "（年谱系年，无长引文）",
				Note:    "用于确认作记年代为元和十五年。不同年谱系年略有出入，需核对版本。",
				URL:     "",
				Status:  "待核校",
			},
		},
		Keywords: []string{"韩愈", "新修滕王阁记", "江南第一", "王仲舒", "碑记", "瑰伟绝特", "唐代碑刻"},
		Related:  []string{"tengwangge-xu", "ming-bei"},
	},
	{
		ID:          "li-yingyuan",
		Name:        "滕王李元婴",
		Era:         "唐 · 贞观至文明年间",
		Category:    "人物史迹",
		Tagline:     "阁以王名：一位宗室都督与洪州的营建",
		Glyph:       "王",
		Accent:      "#3f6b5e",
		ImagePrompt: "images/li-yingyuan.jpg",
		Position:    "人物 · 《旧唐书》有传",
		Fact:        "唐高祖李渊第二十二子，贞观十三年封滕王",
		Intro: []string{
			"李元婴是唐高祖李渊第二十二子，贞观十三年封滕王。永徽四年（653），他出任洪州都督，在赣江之滨营建楼阁，后世称之为“滕王阁”。",
			"《旧唐书》本传记其性情骄纵、好游宴，正史评价多有贬辞。阅读时宜将正史记载与后世文学化的传说分开看待。",
		},
		Highlights: []Highlight{
			{Title: "阁以王名", Text: "“滕王阁”之名来自建阁者李元婴的封号，而非地名，这是理解此阁身世的第一把钥匙。"},
			{Title: "始建之年", Text: "通行说法为唐永徽四年（653）。不同文献对具体年月的表述略有差异，引用时宜标注“一说”。"},
		},
		Sources: []Source{
			{
				ID:      "lyy-1",
				Title:   "旧唐书·太宗诸子传",
				Author:  "刘昫 等",
				Era:     "后晋",
				Locator: "卷六十四",
				Quote:   "滕王元婴，高祖第二十二子也。",
				Note:    "正史本传，记封爵与历官。建议以中华书局点校本核对全文。",
				URL:     "https://zh.wikisource.org/wiki/%E8%88%8A%E5%94%90%E6%9B%B8/%E5%8D%B764",
				Status:  "待核校",
			},
			{
				ID:      "lyy-2",
				Title:   "新唐书·高祖诸子传",
				Author:  "欧阳修、宋祁 等",
				Era:     "宋",
				Locator: "卷七十九",
				Quote:   "（本传记封滕王事，文字待核）",
				Note:    "《新唐书》与《旧唐书》互有详略，可对读封爵、历官与卒年。",
				URL:     "",
				Status:  "待核校",
			},
		},
		Keywords: []string{"滕王", "李元婴", "谁建", "始建", "653", "永徽", "高祖", "都督", "为什么叫滕王阁", "名字由来"},
		Related:  []string{"tengwangge-xu", "wadang"},
	},
	{
		ID:          "wadang",
		Name:        "唐 · 莲花纹瓦当",
		Era:         "唐",
		Category:    "建筑构件",
		Tagline:     "从一片瓦当，想象唐代楼阁的屋顶",
		Glyph:       "瓦",
		Accent:      "#8a5a3b",
		ImagePrompt: "images/wadang.jpg",
		Position:    "建筑构件 · 檐口端饰",
		Fact:        "瓦当兼具护檐与装饰之用，唐代流行莲花纹",
		Intro: []string{
			"瓦当是筒瓦端头的遮挡构件，兼有护檐与装饰之用。唐代常见的莲花纹瓦当以八瓣莲花为中心，瓣形饱满，是识别唐代建筑遗址的典型标本。",
			"滕王阁历代兴废，唐代原构早已无存。阁址及南昌地区采集的唐宋建筑构件，为推想早期楼阁的形制与尺度提供了实物线索。",
		},
		Highlights: []Highlight{
			{Title: "纹样即年代", Text: "莲花纹的瓣数、莲心样式与边轮宽窄，是考古断代的常用依据之一。"},
			{Title: "无原构之憾", Text: "今阁为 1989 年重建的仿宋式建筑，唐代原貌只能依靠文献、图像与构件残片综合推想。"},
		},
		Sources: []Source{
			{
				ID:      "wad-1",
				Title:   "中国古代建筑史",
				Author:  "刘敦桢 主编",
				Era:     "现代（1980）",
				Locator: "第二卷·隋唐五代建筑",
				Quote:   "（通论性描述，无单一引文）",
				Note:    "用于形制与纹样的通论说明。具体出土地点、层位与馆藏编号须依据考古报告，本条目属示例性内容。",
				URL:     "",
				Status:  "待核校",
			},
		},
		Keywords: []string{"瓦当", "莲花纹", "建筑构件", "屋顶", "唐代建筑", "考古", "残片", "檐"},
		Related:  []string{"li-yingyuan", "qing-tu"},
	},
	{
		ID:          "hongzhou-yao",
		Name:        "洪州窑青瓷",
		Era:         "唐 · 五代",
		Category:    "陶瓷器",
		Tagline:     "陆羽《茶经》里被评“褐”的洪州瓷",
		Glyph:       "瓷",
		Accent:      "#2f6b73",
		ImagePrompt: "images/hongzhou-yao.jpg",
		Position:    "陶瓷 · 唐代六大青瓷名窑之一",
		Fact:        "窑址位于今江西丰城一带，唐代已烧造青瓷",
		Intro: []string{
			"洪州窑位于今江西丰城一带，是唐代青瓷名窑之一。陆羽《茶经》评各地茶碗，称“洪州瓷褐，茶色黑”，虽评价不高，却留下了唐代江西制瓷的一手记录。",
			"洪州窑器类以碗、盏、壶为主，釉色青中泛褐，与滕王阁所在的洪州地区日常生活关系密切，也是理解唐代江西地方经济的一条线索。",
		},
		Highlights: []Highlight{
			{Title: "茶经评瓷", Text: "《茶经》以茶色衬瓷色，把瓷器的审美与饮茶实践联系起来，是唐代器物观念的重要材料。"},
			{Title: "地方与名窑", Text: "洪州窑的兴衰与赣江水运、地方窑业传统相关，可与滕王阁的营建背景对读。"},
		},
		Sources: []Source{
			{
				ID:      "hzy-1",
				Title:   "茶经·四之器",
				Author:  "陆羽",
				Era:     "唐",
				Locator: "卷中·四之器（碗）",
				Quote:   "洪州瓷褐，茶色黑，悉不宜茶。",
				Note:    "《茶经》评碗文字，通行本作“洪州瓷褐”；版本异文可参校。",
				URL:     "https://zh.wikisource.org/wiki/%E8%8C%B6%E7%B6%93",
				Status:  "已核校",
			},
		},
		Keywords: []string{"洪州窑", "青瓷", "茶经", "陆羽", "瓷器", "陶瓷", "茶碗", "丰城", "窑"},
		Related:  []string{"wadang", "ming-bei"},
	},
	{
		ID:          "ming-bei",
		Name:        "明 · 重修滕王阁记碑",
		Era:         "明",
		Category:    "碑刻",
		Tagline:     "朝代更迭中的一次次重建",
		Glyph:       "重",
		Accent:      "#7a5c8a",
		ImagePrompt: "images/ming-bei.jpg",
		Position:    "碑刻 · 地方官倡修",
		Fact:        "明代多次重修，碑记详列倡修官员、捐资者与工期",
		Intro: []string{
			"滕王阁自唐以来屡毁屡建。明代地方官多次主持重修，并刻碑记事，碑文往往详列倡修官员、捐资者与工期，是研究地方社会运作的重要资料。",
			"本条目为示例条目：明代碑记不止一种，具体碑名、立碑年份与现存情况需依据《南昌府志》及现存碑刻拓片核校。",
		},
		Highlights: []Highlight{
			{Title: "碑记的社会史", Text: "谁倡修、谁捐资、工期几何，碑文中的这些细节比“重修”二字更能说明地方如何组织公共工程。"},
			{Title: "屡毁屡建", Text: "滕王阁的“重建史”本身就是一部缩微的南昌城市史，火灾、兵燹与水患是常见的毁阁原因。"},
		},
		Sources: []Source{
			{
				ID:      "mbei-1",
				Title:   "南昌府志",
				Author:  "范淶 等 修",
				Era:     "明万历",
				Locator: "卷次待核",
				Quote:   "（原文待补录）",
				Note:    "示例条目：方志中的修阁记载需调阅原书核对卷次与文字，不宜据二手转述引用。",
				URL:     "",
				Status:  "待核校",
			},
			{
				ID:      "mbei-2",
				Title:   "滕王阁志",
				Author:  "编者待考",
				Era:     "现代",
				Locator: "重修纪事部分",
				Quote:   "（汇编材料，无单一引文）",
				Note:    "今人汇编的专志便于检索历代修阁记录，但引用时应溯源至所收原始文献。",
				URL:     "",
				Status:  "待核校",
			},
		},
		Keywords: []string{"明代", "重修", "碑", "府志", "南昌府志", "捐资", "火灾", "毁", "修建"},
		Related:  []string{"hanyu-ji", "qing-tu"},
	},
	{
		ID:          "qing-tu",
		Name:        "清 · 滕王阁图",
		Era:         "清",
		Category:    "图像文献",
		Tagline:     "毁于兵火之前，它曾是什么样子",
		Glyph:       "图",
		Accent:      "#4a6fa5",
		ImagePrompt: "images/qing-tu.jpg",
		Position:    "图像 · 方志插图与版画",
		Fact:        "原阁于 1926 年毁于兵火，原构不存",
		Intro: []string{
			"清代多幅方志插图与版画描绘了滕王阁的形制：重檐、三层回廊、临江而建。这些图像虽非严格测绘图，却是重建前最直观的视觉材料。",
			"1926 年，滕王阁毁于兵火，原构不存。此后数十年间，人们只能借助图像与文献想象它的旧貌，直到 1989 年新阁落成。",
		},
		Highlights: []Highlight{
			{Title: "以图证史", Text: "图像史料需要标注版本、绘制年代与收藏机构，否则容易把晚出的想象图当作写实记录。"},
			{Title: "兵火之劫", Text: "1926 年的焚毁是滕王阁历史的关键断点，此后“重建”成为二十世纪的核心议题。"},
		},
		Sources: []Source{
			{
				ID:      "qtu-1",
				Title:   "南昌府志·图说",
				Author:  "佚名",
				Era:     "清",
				Locator: "舆图 / 城池图部分",
				Quote:   "（图像材料，无文字引文）",
				Note:    "示例条目：需标注具体版本（如康熙、乾隆、同治各本）与收藏机构。",
				URL:     "",
				Status:  "待核校",
			},
		},
		Keywords: []string{"清代", "图", "版画", "插图", "兵火", "1926", "焚毁", "旧貌", "样子", "原貌"},
		Related:  []string{"ming-bei", "liangsicheng"},
	},
	{
		ID:          "liangsicheng",
		Name:        "梁思成绘滕王阁草图",
		Era:         "1942 · 1989 重建",
		Category:    "建筑图纸",
		Tagline:     "一张 1942 年的草图，成为重建的设计依据",
		Glyph:       "绘",
		Accent:      "#a8791f",
		ImagePrompt: "images/liangsicheng.jpg",
		Position:    "图纸 · 中国营造学社",
		Fact:        "1989 年落成的新阁以梁思成复原草图为主要设计依据",
		Intro: []string{
			"1942 年，建筑学家梁思成与莫宗江等根据《营造法式》、文献与旧图，绘制了滕王阁复原草图，尝试推想宋代式样。",
			"1989 年重阳，新阁落成，这份草图成为主要设计依据。新阁采用钢筋混凝土仿木结构，是当代南昌的城市地标。",
		},
		Highlights: []Highlight{
			{Title: "营造学社的方法", Text: "以法式规矩推求形制、以文献校核比例，是梁思成团队复原古建筑的典型路径。"},
			{Title: "第 29 次重建", Text: "“29 次重建”是常见说法，统计口径包含重修与重建，引用时宜注明来源。"},
		},
		Sources: []Source{
			{
				ID:      "lsc-1",
				Title:   "滕王阁复原图（草图）",
				Author:  "梁思成 等",
				Era:     "1942",
				Locator: "中国营造学社时期图纸",
				Quote:   "（图纸材料，无文字引文）",
				Note:    "图纸现存与发表出处待核校（一说与《中国营造学社汇刊》相关文献同出）。",
				URL:     "",
				Status:  "待核校",
			},
			{
				ID:      "lsc-2",
				Title:   "滕王阁重建纪事",
				Author:  "南昌市地方志编纂部门",
				Era:     "现代",
				Locator: "1983—1989 年重建部分",
				Quote:   "（纪事材料，无单一引文）",
				Note:    "用于确认 1989 年 10 月 8 日落成、设计依据等事实，需核对正式出版的地方志。",
				URL:     "",
				Status:  "待核校",
			},
		},
		Keywords: []string{"梁思成", "重建", "1989", "29次", "二十九次", "草图", "设计", "营造学社", "莫宗江", "重建多少次", "新阁"},
		Related:  []string{"qing-tu", "wadang"},
	},
}

var timeline = []TimelineEvent{
	{Year: "653", Title: "始建", Text: "唐永徽四年，滕王李元婴都督洪州，在赣江之滨营建楼阁，后世称滕王阁。", ArtifactID: "li-yingyuan"},
	{Year: "675", Title: "王勃作序", Text: "上元二年，王勃途经洪州，即席作《滕王阁序》，“落霞与孤鹜齐飞”自此传诵。", ArtifactID: "tengwangge-xu"},
	{Year: "820", Title: "韩愈作记", Text: "元和十五年，刺史王仲舒重修，韩愈作《新修滕王阁记》，称其“江南第一”。", ArtifactID: "hanyu-ji"},
	{Year: "宋", Title: "屡毁屡修", Text: "宋代多次修葺，形制与位置有所变动，具体年代与规模待据方志核校。", ArtifactID: "wadang"},
	{Year: "明", Title: "碑记载重修", Text: "明代地方官多次主持重修，并刻碑记事，留下倡修者、捐资者与工期的记录。", ArtifactID: "ming-bei"},
	{Year: "清", Title: "图像留影", Text: "清代方志插图与版画留下重建前的形象，成为今日想象旧阁的依据之一。", ArtifactID: "qing-tu"},
	{Year: "1926", Title: "毁于兵火", Text: "原阁在战火中被焚毁，原构不存（具体经过待据民国报刊与方志核校）。", ArtifactID: "qing-tu"},
	{Year: "1942", Title: "梁思成绘草图", Text: "建筑学家梁思成等绘制滕王阁复原草图，尝试推想宋代式样。", ArtifactID: "liangsicheng"},
	{Year: "1989", Title: "新阁落成", Text: "1989 年 10 月 8 日（重阳），依复原草图设计的仿宋式新阁落成。", ArtifactID: "liangsicheng"},
}

var faqs = []FAQEntry{
	{
		ID:          "faq-name",
		Question:    "滕王阁为什么叫“滕王阁”？",
		Answer:      "“滕王”是唐高祖李渊第二十二子李元婴的封号。永徽四年（653）他出任洪州都督，在赣江边营建楼阁，后人便以他的封号称此阁为“滕王阁”。",
		Keywords:    []string{"为什么叫", "名字", "由来", "滕王是谁", "命名的"},
		ArtifactIDs: []string{"li-yingyuan"},
	},
	{
		ID:          "faq-rebuild",
		Question:    "滕王阁重建过多少次？",
		Answer:      "常见说法是“重建 29 次”，但这个数字的统计口径（重修、重建、移址是否计入）并不统一。可以确定的是：唐代始建后屡毁屡建，1926 年毁于兵火，1989 年 10 月 8 日落成的新阁为当代所见。",
		Keywords:    []string{"多少次", "几次", "重建", "29", "二十九", "现在这座"},
		ArtifactIDs: []string{"liangsicheng", "qing-tu"},
	},
	{
		ID:          "faq-source",
		Question:    "这些史料可以溯源到哪里？",
		Answer:      "每件文物的详情页都列出“史料出处”，包含题名、作者、时代、卷次与可点击的原文链接（如维基文库《滕王阁序》全文）。标注“待核校”的条目表示引文或卷次仍需回到原书核对，MVP 阶段建议以中华书局点校本为准。",
		Keywords:    []string{"溯源", "史料出处", "来源", "可信", "链接", "出处", "核校"},
		ArtifactIDs: []string{"tengwangge-xu", "hanyu-ji"},
	},
}

func artifactByID(id string) (Artifact, bool) {
	for _, a := range artifacts {
		if a.ID == id {
			return a, true
		}
	}
	return Artifact{}, false
}

func summaries() []ArtifactSummary {
	out := make([]ArtifactSummary, 0, len(artifacts))
	for _, a := range artifacts {
		pending := 0
		for _, s := range a.Sources {
			if s.Status != "已核校" {
				pending++
			}
		}
		out = append(out, ArtifactSummary{
			ID: a.ID, Name: a.Name, Era: a.Era, Category: a.Category,
			Tagline: a.Tagline, Glyph: a.Glyph, Accent: a.Accent,
			ImagePrompt: a.ImagePrompt, SourceCount: len(a.Sources), Pending: pending,
		})
	}
	return out
}

func meta() SiteMeta {
	total := 0
	for _, a := range artifacts {
		total += len(a.Sources)
	}
	return SiteMeta{
		Title:      "滕王阁",
		Subtitle:   "落霞与孤鹜齐飞 · 秋水共长天一色",
		Intro:      "滕王阁在江西南昌赣江东岸，唐永徽四年（653）由滕王李元婴始建。上元二年（675）王勃作《滕王阁序》，此阁遂名扬千古。此后一千三百余年间屡毁屡建，今阁为 1989 年依梁思成复原草图重建的仿宋式建筑。",
		HeroPrompt: "images/hero.jpg",
		Stats: []Stat{
			{Label: "始建至今", Value: "1373 年"},
			{Label: "文物与史迹", Value: "8 件"},
			{Label: "可溯源史料", Value: itoa(total) + " 条"},
			{Label: "1989 重建落成", Value: "第 29 次"},
		},
		Suggestions: []string{
			"滕王阁是谁建的？",
			"王勃为什么写《滕王阁序》？",
			"“落霞与孤鹜齐飞”出自哪里？",
			"滕王阁重建过多少次？",
			"梁思成和滕王阁有什么关系？",
			"洪州窑是什么？",
		},
		Disclaimer: "本页为 MVP 示例：史料标注“已核校”者与通行本一致，“待核校”者请以中华书局点校本等原书为准。",
	}
}

func itoa(n int) string {
	if n == 0 {
		return "0"
	}
	buf := [8]byte{}
	i := len(buf)
	for n > 0 {
		i--
		buf[i] = byte('0' + n%10)
		n /= 10
	}
	return string(buf[i:])
}
