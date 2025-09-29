package main

import (
	"log"
	"mam-server/worldmanager"
	"mam-server/ws"
	"net/http"
	"os"
	"os/signal"
	"syscall"
)

func main() {
	log.Println("🚀 Starting MAM Server...")

	// Create a world manager (many worlds; each world is a goroutine with its own channel).
	manager := worldmanager.NewManager()

	// WebSocket endpoint: choose a world with ?world=<id> (defaults to "main_world")
	http.HandleFunc("/ws", func(w http.ResponseWriter, r *http.Request) {
		worldID := r.URL.Query().Get("world")
		if worldID == "" {
			worldID = "main_world"
		}
		ws.HandleWebSocket(w, r, manager.GetOrCreate(worldID))
	})

	// Health check
	http.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte("OK"))
	})

	// Optional: list current worlds
	http.HandleFunc("/worlds", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		ids := manager.ListIDs()
		w.Write([]byte(`{"worlds":[`))
		for i, id := range ids {
			if i > 0 {
				w.Write([]byte(","))
			}
			w.Write([]byte(`"` + id + `"`))
		}
		w.Write([]byte(`]}`))
	})

	// Graceful shutdown (stop all worlds)
	go func() {
		sigChan := make(chan os.Signal, 1)
		signal.Notify(sigChan, syscall.SIGINT, syscall.SIGTERM)
		<-sigChan

		log.Println("🛑 Shutdown signal received, stopping server...")
		manager.ShutdownAll()
		os.Exit(0)
	}()

	// Start HTTP server
	port := ":8080"
	log.Printf("🌐 Server listening on port %s", port)
	log.Printf("🔗 WebSocket endpoint: ws://localhost%s/ws?world=<your_world>", port)

	if err := http.ListenAndServe(port, nil); err != nil {
		log.Fatalf("❌ Server failed to start: %v", err)
	}
}
