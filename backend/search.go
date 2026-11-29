package main

import (
	"sort"
	"strings"
	"unicode"
)

type Citation struct {
	ArtifactID   string `json:"artifactId"`
	ArtifactName string `json:"artifactName"`
	Source       Source `json:"source"`
}

type AskResult struct {
	Question   string            `json:"question"`
	Answer     []string          `json:"answer"`
	Citations  []Citation        `json:"citations"`
	Artifacts  []ArtifactSummary `json:"artifacts"`
	Confidence string            `json:"confidence"`
	Followups  []string          `json:"followups"`
}

// normalize 只保留文字与数字，避免标点影响中文双字切分。
func normalize(s string) string {
	var b strings.Builder
	for _, r := range strings.ToLower(s) {
		if unicode.IsLetter(r) || unicode.IsNumber(r) {
			b.WriteRune(r)
		}
	}
	return b.String()
}

func bigramSet(s string) map[string]bool {
	rs := []rune(normalize(s))
	set := make(map[string]bool, len(rs))
	for i := 0; i+1 < len(rs); i++ {
		set[string(rs[i:i+2])] = true
	}
	if len(rs) == 1 {
		set[string(rs)] = true
	}
	return set
}

func overlap(q map[string]bool, text map[string]bool) int {
	n := 0
	for g := range q {
		if text[g] {
			n++
		}
	}
	return n
}

func bareName(s string) string {
	s = strings.ReplaceAll(s, "《", "")
	return strings.ReplaceAll(s, "》", "")
}

func scoreArtifact(a Artifact, q string, qGrams map[string]bool) int {
	score := 0
	name := bareName(a.Name)
	if name != "" && strings.Contains(q, name) {
		score += 10 + len([]rune(name))
	}
	for _, kw := range a.Keywords {
		if strings.Contains(q, kw) {
			score += 6 + len([]rune(kw))
		}
	}
	var sb strings.Builder
	sb.WriteString(a.Name)
	sb.WriteString(a.Tagline)
	sb.WriteString(a.Category)
	for _, p := range a.Intro {
		sb.WriteString(p)
	}
	for _, h := range a.Highlights {
		sb.WriteString(h.Title)
		sb.WriteString(h.Text)
	}
	for _, s := range a.Sources {
		sb.WriteString(s.Title)
		sb.WriteString(s.Quote)
		sb.WriteString(s.Author)
	}
	score += overlap(qGrams, bigramSet(sb.String()))
	return score
}

func scoreFAQ(f FAQEntry, q string, qGrams map[string]bool) int {
	score := 0
	for _, kw := range f.Keywords {
		if strings.Contains(q, kw) {
			score += 8 + len([]rune(kw))
		}
	}
	score += overlap(qGrams, bigramSet(f.Question+f.Answer))
	return score
}

// bestSource 在文物内部挑选与问题最相关的一条史料。
func bestSource(a Artifact, qGrams map[string]bool) Source {
	best := a.Sources[0]
	bestScore := -1
	for _, s := range a.Sources {
		sc := overlap(qGrams, bigramSet(s.Title+s.Quote+s.Note+s.Author))
		if sc > bestScore {
			bestScore = sc
			best = s
		}
	}
	return best
}

func citationFor(a Artifact, s Source) Citation {
	return Citation{ArtifactID: a.ID, ArtifactName: a.Name, Source: s}
}

func summaryOf(a Artifact) ArtifactSummary {
	pending := 0
	for _, s := range a.Sources {
		if s.Status != "已核校" {
			pending++
		}
	}
	return ArtifactSummary{
		ID: a.ID, Name: a.Name, Era: a.Era, Category: a.Category,
		Tagline: a.Tagline, Glyph: a.Glyph, Accent: a.Accent,
		ImagePrompt: a.ImagePrompt, SourceCount: len(a.Sources), Pending: pending,
	}
}

func buildAnswer(a Artifact, q string, qGrams map[string]bool) []string {
	paras := []string{}
	head := "关于「" + bareName(a.Name) + "」：" + a.Tagline + "。"
	paras = append(paras, head)
	if len(a.Intro) > 0 {
		paras = append(paras, a.Intro[0])
	}
	// 命中要点的，补一句最相关的细节。
	bestIdx, bestScore := -1, 0
	for i, h := range a.Highlights {
		sc := overlap(qGrams, bigramSet(h.Title+h.Text))
		if sc > bestScore {
			bestScore, bestIdx = sc, i
		}
	}
	if bestIdx >= 0 {
		paras = append(paras, a.Highlights[bestIdx].Title+"："+a.Highlights[bestIdx].Text)
	}
	s := bestSource(a, qGrams)
	if strings.Contains(s.Quote, "（") {
		paras = append(paras, "可溯源到《"+s.Title+"》（"+s.Era+"）："+s.Note)
	} else {
		paras = append(paras, "史料依据：据《"+s.Title+"》（"+s.Era+"·"+s.Author+"）载，「"+s.Quote+"」。")
	}
	if s.Status != "已核校" {
		paras = append(paras, "提示：这条史料的引文标注为「待核校」，回答依据的是常见通行说法，请点击下方出处回到原文核对。")
	}
	return paras
}

func ask(question string) AskResult {
	q := normalize(question)
	qGrams := bigramSet(question)
	res := AskResult{Question: question, Answer: []string{}, Citations: []Citation{}, Artifacts: []ArtifactSummary{}, Confidence: "low", Followups: []string{}}
	if len(q) == 0 {
		res.Answer = append(res.Answer, "请先输入一个关于滕王阁、文物或史料的问题。")
		res.Followups = meta().Suggestions[:3]
		return res
	}

	type scored struct {
		idx   int
		score int
	}
	ranked := make([]scored, 0, len(artifacts))
	for i, a := range artifacts {
		ranked = append(ranked, scored{i, scoreArtifact(a, q, qGrams)})
	}
	sort.SliceStable(ranked, func(i, j int) bool { return ranked[i].score > ranked[j].score })

	faqBest, faqScore := -1, 0
	for i, f := range faqs {
		if sc := scoreFAQ(f, q, qGrams); sc > faqScore {
			faqScore, faqBest = sc, i
		}
	}

	topScore := 0
	if len(ranked) > 0 {
		topScore = ranked[0].score
	}

	// FAQ 命中的优先级略高于单件文物。
	if faqBest >= 0 && faqScore >= 10 && faqScore >= topScore {
		f := faqs[faqBest]
		res.Answer = append(res.Answer, f.Answer)
		for _, id := range f.ArtifactIDs {
			if a, ok := artifactByID(id); ok {
				s := bestSource(a, qGrams)
				res.Citations = append(res.Citations, citationFor(a, s))
				res.Artifacts = append(res.Artifacts, summaryOf(a))
			}
		}
		res.Confidence = "high"
		for _, a := range artifacts {
			if len(res.Followups) >= 3 {
				break
			}
			skip := false
			for _, id := range f.ArtifactIDs {
				if id == a.ID {
					skip = true
				}
			}
			if !skip {
				res.Followups = append(res.Followups, "「"+bareName(a.Name)+"」是什么？")
			}
		}
		return res
	}

	if topScore < 5 {
		res.Answer = append(res.Answer,
			"这个问题暂时超出我的知识库范围。当前 MVP 聚焦于滕王阁的建阁人物、核心文本（王勃序、韩愈记）、建筑构件与历代重建。",
			"可以换个问法，或从下面的问题开始。",
		)
		res.Followups = meta().Suggestions[:4]
		for _, a := range artifacts {
			if len(res.Artifacts) >= 3 {
				break
			}
			res.Artifacts = append(res.Artifacts, summaryOf(a))
		}
		return res
	}

	top := artifacts[ranked[0].idx]
	res.Answer = buildAnswer(top, q, qGrams)
	src := bestSource(top, qGrams)
	res.Citations = append(res.Citations, citationFor(top, src))
	res.Artifacts = append(res.Artifacts, summaryOf(top))

	// 第二名若分数接近，作为补充出处。
	if len(ranked) > 1 && ranked[1].score >= 6 && ranked[1].score*2 >= topScore {
		second := artifacts[ranked[1].idx]
		res.Citations = append(res.Citations, citationFor(second, bestSource(second, qGrams)))
		res.Artifacts = append(res.Artifacts, summaryOf(second))
	}

	switch {
	case topScore >= 18:
		res.Confidence = "high"
	case topScore >= 9:
		res.Confidence = "medium"
	default:
		res.Confidence = "low"
	}

	seen := map[string]bool{top.ID: true}
	for _, id := range top.Related {
		if len(res.Followups) >= 3 {
			break
		}
		if a, ok := artifactByID(id); ok && !seen[a.ID] {
			seen[a.ID] = true
			res.Followups = append(res.Followups, "「"+bareName(a.Name)+"」是什么？")
		}
	}
	if len(res.Followups) == 0 {
		res.Followups = meta().Suggestions[:2]
	}
	return res
}
