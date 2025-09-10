package world

import (
	"context"
	"encoding/json"
	"log"
	"mam-server/models"
	"mam-server/ws"
	"time"
)

// World represents a game scene/room running in its own goroutine
type World struct {
	ID       string
	Messages chan *models.WorldMessage // Channel for incoming messages

	// World state (only modified by the world goroutine)
	Players map[string]*models.Player // All players in this world
	Clients map[string]*ws.Client     // All connected clients

	// Context for graceful shutdown
	ctx    context.Context
	cancel context.CancelFunc
}

// NewWorld creates a new world instance
func NewWorld(id string) *World {
	ctx, cancel := context.WithCancel(context.Background())

	return &World{
		ID:       id,
		Messages: make(chan *models.WorldMessage, 100), // Buffered channel
		Players:  make(map[string]*models.Player),
		Clients:  make(map[string]*ws.Client),
		ctx:      ctx,
		cancel:   cancel,
	}
}

// SendMessage implements the WorldInterface - allows clients to send messages
func (w *World) SendMessage(msg *models.WorldMessage) {
	select {
	case w.Messages <- msg:
		// Message sent successfully
	case <-time.After(1 * time.Second):
		// Timeout - world might be busy or shutting down
		log.Printf("⚠️ Timeout sending message to world %s", w.ID)
	}
}

// GetID implements the WorldInterface - returns world ID
func (w *World) GetID() string {
	return w.ID
}

// Run is the main goroutine loop for this world
// This is where all world state changes happen
func (w *World) Run() {
	log.Printf("🌍 World %s started", w.ID)

	for {
		select {
		case <-w.ctx.Done():
			// World is shutting down
			log.Printf("🌍 World %s stopped", w.ID)
			return

		case msg := <-w.Messages:
			// Process incoming message
			w.handleMessage(msg)
		}
	}
}

// handleMessage processes different types of messages
func (w *World) handleMessage(msg *models.WorldMessage) {
	switch msg.Type {
	case models.PlayerJoin:
		w.handlePlayerJoin(msg)
	case models.PlayerLeave:
		w.handlePlayerLeave(msg)
	case models.PlayerUpdate:
		w.handlePlayerUpdate(msg)
	default:
		log.Printf("⚠️ Unknown message type: %v", msg.Type)
	}
}

// handlePlayerJoin adds a new player to the world
func (w *World) handlePlayerJoin(msg *models.WorldMessage) {
	client := msg.Data.(*ws.Client)
	player := client.Player

	// Add to world state
	w.Players[player.ID] = player
	w.Clients[player.ID] = client

	// Send existing players to the new player
	w.sendExistingPlayers(client)

	// Broadcast new player to others
	w.broadcastToOthers(player, player.ID)

	log.Printf("✅ Player %s joined world %s", player.ID, w.ID)
}

// handlePlayerLeave removes a player from the world
func (w *World) handlePlayerLeave(msg *models.WorldMessage) {
	playerID := msg.PlayerID

	// Remove from world state
	delete(w.Players, playerID)
	delete(w.Clients, playerID)

	// Broadcast disconnect to remaining players
	disconnectMsg := map[string]interface{}{
		"type": "disconnect",
		"id":   playerID,
	}
	w.broadcastToAll(disconnectMsg)

	log.Printf("❌ Player %s left world %s (%d players remaining)",
		playerID, w.ID, len(w.Players))
}

// handlePlayerUpdate updates a player's state and broadcasts it
func (w *World) handlePlayerUpdate(msg *models.WorldMessage) {
	player := msg.Data.(*models.Player)

	// Update world state
	w.Players[player.ID] = player

	// Broadcast to other players
	w.broadcastToOthers(player, player.ID)
}

// sendExistingPlayers sends all current players to a newly joined player
func (w *World) sendExistingPlayers(newClient *ws.Client) {
	count := 0
	for playerID, player := range w.Players {
		if playerID != newClient.ID {
			w.sendToClient(newClient, player)
			count++
		}
	}

	if count > 0 {
		log.Printf("📤 Sent %d existing players to %s", count, newClient.ID)
	}
}

// broadcastToAll sends a message to all clients in the world
func (w *World) broadcastToAll(data interface{}) {
	for _, client := range w.Clients {
		w.sendToClient(client, data)
	}
}

// broadcastToOthers sends a message to all clients except the specified one
func (w *World) broadcastToOthers(data interface{}, excludePlayerID string) {
	for playerID, client := range w.Clients {
		if playerID != excludePlayerID {
			w.sendToClient(client, data)
		}
	}
}

// sendToClient sends data to a specific client
func (w *World) sendToClient(client *ws.Client, data interface{}) {
	jsonData, err := json.Marshal(data)
	if err != nil {
		log.Printf("⚠️ Error marshaling data for client %s: %v", client.ID, err)
		return
	}

	// Non-blocking send to client's channel
	select {
	case client.Send <- jsonData:
		// Successfully queued
	default:
		// Client's send channel is full - remove client
		log.Printf("⚠️ Client %s send channel full, removing", client.ID)
		delete(w.Clients, client.ID)
		delete(w.Players, client.ID)
		close(client.Send)
	}
}

// Shutdown gracefully stops the world
func (w *World) Shutdown() {
	w.cancel()
}
