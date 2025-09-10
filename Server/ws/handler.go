package ws

import (
	"log"
	"mam-server/models"
	"net/http"

	"github.com/gorilla/websocket"
)

// WebSocket upgrader configuration
var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		return true // Allow connections from any origin (adjust for production)
	},
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
}

// HandleWebSocket upgrades HTTP connections to WebSocket and manages client lifecycle
func HandleWebSocket(w http.ResponseWriter, r *http.Request, world WorldInterface) {
	// Upgrade HTTP connection to WebSocket
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Printf("❌ WebSocket upgrade failed: %v", err)
		return
	}

	// Read initial player data from client
	var player models.Player
	if err := conn.ReadJSON(&player); err != nil {
		log.Printf("❌ Failed to read initial player data: %v", err)
		conn.Close()
		return
	}

	// Validate player data
	if player.ID == "" {
		log.Printf("❌ Player ID is required")
		conn.WriteJSON(map[string]string{
			"error": "Player ID is required",
		})
		conn.Close()
		return
	}

	log.Printf("🔌 New WebSocket connection for player: %s", player.ID)

	// Create client
	client := NewClient(player.ID, conn, &player)
	client.SetWorld(world)

	// Send player join message to world
	joinMsg := &models.WorldMessage{
		Type:     models.PlayerJoin,
		PlayerID: player.ID,
		Data:     client,
	}

	// Send join message to world (non-blocking with timeout)
	world.SendMessage(joinMsg)

	// Start client goroutines
	client.StartGoroutines()

	log.Printf("✅ Player %s connected to world %s", player.ID, world.GetID())
}
