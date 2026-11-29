package main

import (
	"encoding/json"
	"flag"
	"log"
	"net/http"
	"os"
	"strings"
)

// StaticBundle 是导出给纯静态托管使用的一份完整数据。
type StaticBundle struct {
	Meta      SiteMeta        `json:"meta"`
	Artifacts []Artifact      `json:"artifacts"`
	Timeline  []TimelineEvent `json:"timeline"`
	FAQs      []FAQEntry      `json:"faqs"`
	Quiz      []QuizQuestion  `json:"quiz"`
}

func writeStatic(path string) error {
	bundle := StaticBundle{Meta: meta(), Artifacts: artifacts, Timeline: timeline, FAQs: faqs, Quiz: quiz}
	buf, err := json.MarshalIndent(bundle, "", "  ")
	if err != nil {
		return err
	}
	return os.WriteFile(path, buf, 0o644)
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(v); err != nil {
		log.Printf("write json: %v", err)
	}
}

func withCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func main() {
	exportPath := flag.String("export", "", "导出静态数据 JSON 到指定路径后退出")
	flag.Parse()

	if *exportPath != "" {
		if err := writeStatic(*exportPath); err != nil {
			log.Fatalf("导出静态数据失败: %v", err)
		}
		log.Printf("已导出静态数据: %s", *exportPath)
		return
	}

	mux := http.NewServeMux()

	mux.HandleFunc("GET /api/health", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})

	mux.HandleFunc("GET /api/meta", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, meta())
	})

	mux.HandleFunc("GET /api/artifacts", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{"items": summaries()})
	})

	mux.HandleFunc("GET /api/artifacts/{id}", func(w http.ResponseWriter, r *http.Request) {
		id := r.PathValue("id")
		a, ok := artifactByID(id)
		if !ok {
			writeJSON(w, http.StatusNotFound, map[string]string{"error": "未找到该文物"})
			return
		}
		writeJSON(w, http.StatusOK, a)
	})

	mux.HandleFunc("GET /api/quiz", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{"items": quiz})
	})

	mux.HandleFunc("GET /api/timeline", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{"items": timeline})
	})

	mux.HandleFunc("POST /api/ask", func(w http.ResponseWriter, r *http.Request) {
		r.Body = http.MaxBytesReader(w, r.Body, 64<<10)
		var body struct {
			Question string `json:"question"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "请求体需为 JSON：{\"question\": \"...\"}"})
			return
		}
		q := strings.TrimSpace(body.Question)
		if q == "" {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "问题不能为空"})
			return
		}
		if rs := []rune(q); len(rs) > 300 {
			q = string(rs[:300])
		}
		writeJSON(w, http.StatusOK, ask(q))
	})

	// 若前端已构建（frontend/dist），可由后端一并托管，方便单端口预览。
	if staticDir := os.Getenv("STATIC_DIR"); staticDir != "" {
		if info, err := os.Stat(staticDir); err == nil && info.IsDir() {
			mux.Handle("/", http.FileServer(http.Dir(staticDir)))
			log.Printf("serving static files from %s", staticDir)
		}
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	log.Printf("滕王阁 MVP backend listening on http://localhost:%s", port)
	if err := http.ListenAndServe(":"+port, withCORS(mux)); err != nil {
		log.Fatal(err)
	}
}
