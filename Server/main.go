package main

import (
	"log"
	"mam-server/world"
	"mam-server/ws"
	"net/http"
	"os"
	"os/signal"
	"syscall"
)

func main() {
	log.Println("🚀 Starting MAM Server...")

	// Create a single world instance (for now)
	mainWorld := world.NewWorld("main_world")

	// Start the world goroutine
	go mainWorld.Run()
	log.Println("🌍 Main world started")

	// Setup WebSocket handler
	http.HandleFunc("/ws", func(w http.ResponseWriter, r *http.Request) {
		ws.HandleWebSocket(w, r, mainWorld)
	})

	// Setup health check endpoint
	http.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("OK"))
	})

	// Setup graceful shutdown
	go func() {
		sigChan := make(chan os.Signal, 1)
		signal.Notify(sigChan, syscall.SIGINT, syscall.SIGTERM)
		<-sigChan

		log.Println("🛑 Shutdown signal received, stopping server...")
		mainWorld.Shutdown()
		os.Exit(0)
	}()

	// Start HTTP server
	port := ":8080"
	log.Printf("🌐 Server listening on port %s", port)
	log.Printf("🔗 WebSocket endpoint: ws://localhost%s/ws", port)

	if err := http.ListenAndServe(port, nil); err != nil {
		log.Fatalf("❌ Server failed to start: %v", err)
	}
}
