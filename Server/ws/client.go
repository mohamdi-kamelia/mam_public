package ws

import (
	"encoding/json"
	"log"
	"mam-server/models"
	"mam-server/utils"
	"time"

	"github.com/gorilla/websocket"
)

// WorldInterface allows client to send messages to world without direct dependency
// This breaks the circular import between ws and world packages
type WorldInterface interface {
	SendMessage(msg *models.WorldMessage)
	GetID() string
}

type WorldLookup interface {
	GetOrCreate(id string) WorldInterface
}

// Client represents a WebSocket connection to a player
type Client struct {
	ID          string
	Conn        *websocket.Conn
	Send        chan []byte    // Channel for outgoing messages to this client
	Player      *models.Player // Current player state
	World       WorldInterface // Interface to send messages to world
	WorldFinder WorldLookup    // Interface to find or create worlds
}

// NewClient creates a new client instance
func NewClient(id string, conn *websocket.Conn, player *models.Player) *Client {
	return &Client{
		ID:     id,
		Conn:   conn,
		Send:   make(chan []byte, 256), // Buffered channel for outgoing messages
		Player: player,
	}
}

// SetWorld assigns a world to this client
func (c *Client) SetWorld(world WorldInterface) {
	c.World = world
}

// SetWorldLookup assigns a world lookup interface to this client
func (c *Client) SetWorldLookup(lu WorldLookup) { c.WorldFinder = lu }

// StartGoroutines starts the read and write goroutines for this client
func (c *Client) StartGoroutines() {
	go c.writePump()
	go c.readPump()
}

// writePump handles sending messages from the Send channel to the WebSocket
func (c *Client) writePump() {
	// Ticker for ping messages to keep connection alive
	ticker := time.NewTicker(54 * time.Second)
	defer func() {
		ticker.Stop()
		c.Conn.Close()
	}()

	for {
		select {
		case message, ok := <-c.Send:
			// Set write deadline
			c.Conn.SetWriteDeadline(time.Now().Add(10 * time.Second))

			if !ok {
				// Send channel was closed
				c.Conn.WriteMessage(websocket.CloseMessage, []byte{})
				return
			}

			// Send the message
			if err := c.Conn.WriteMessage(websocket.TextMessage, message); err != nil {
				log.Printf("❌ Write error for client %s: %v", c.ID, err)
				return
			}

		case <-ticker.C:
			// Send ping to keep connection alive
			c.Conn.SetWriteDeadline(time.Now().Add(10 * time.Second))
			if err := c.Conn.WriteMessage(websocket.PingMessage, nil); err != nil {
				log.Printf("❌ Ping error for client %s: %v", c.ID, err)
				return
			}
		}
	}
}

// readPump handles reading messages from the WebSocket
func (c *Client) readPump() {
	defer func() {
		// When this goroutine exits, notify world that player is leaving
		if c.World != nil {
			msg := &models.WorldMessage{
				Type:     models.PlayerLeave,
				PlayerID: c.ID,
				Data:     nil,
			}
			c.World.SendMessage(msg)
		}
		c.Conn.Close()
	}()

	// Set read limits and timeouts
	c.Conn.SetReadLimit(4096)
	c.Conn.SetReadDeadline(time.Now().Add(60 * time.Second))

	// Handle pong messages (response to our pings)
	c.Conn.SetPongHandler(func(string) error {
		c.Conn.SetReadDeadline(time.Now().Add(60 * time.Second))
		return nil
	})

	// Main read loop
	for {
		var raw map[string]interface{}
		if err := c.Conn.ReadJSON(&raw); err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				log.Printf("❌ Unexpected close error for client %s: %v", c.ID, err)
			} else {
				log.Printf("📱 Client %s disconnected normally", c.ID)
			}
			break
		}

		// Process the received message
		c.handleMessage(raw)
	}
}

// handleMessage processes messages received from the WebSocket
func (c *Client) handleMessage(raw map[string]interface{}) {
	// 1) World change request
	if t, ok := raw["type"].(string); ok && t == "change_world" {
		target, _ := raw["target"].(string)
		if target == "" || c.WorldFinder == nil {
			log.Printf("⚠️ change_world missing target or lookup for client %s", c.ID)
			return
		}

		// optional spawn info
		if p, ok := raw["position"].(map[string]interface{}); ok {
			_ = utils.MapToStruct(p, &c.Player.Position)
		}
		if r, ok := raw["rotation"].(map[string]interface{}); ok {
			_ = utils.MapToStruct(r, &c.Player.Rotation)
		}
		if s, ok := raw["skin"].(string); ok {
			c.Player.Skin = s
		}
		if a, ok := raw["animationState"].(float64); ok {
			c.Player.AnimationState = uint8(a)
		}

		// 1) Leave old world (notify via channel)
		if c.World != nil {
			leave := &models.WorldMessage{Type: models.PlayerLeave, PlayerID: c.ID}
			c.World.SendMessage(leave) // async, single-writer world will clean up
		}

		// 2) Switch to new world
		newWorld := c.WorldFinder.GetOrCreate(target)
		c.SetWorld(newWorld)

		// 3) Join new world (sends existing players to this client, broadcasts me to others)
		join := &models.WorldMessage{
			Type:     models.PlayerJoin,
			PlayerID: c.ID,
			Data:     c, // world expects *ws.Client on PlayerJoin
		}
		newWorld.SendMessage(join)

		// 4) (Optional) Send a small ack so Unity can resume movement
		ack := map[string]interface{}{"type": "world_change", "world": target, "status": "ok"}
		if b, err := json.Marshal(ack); err == nil {
			select {
			case c.Send <- b:
			default:
			}
		}

		log.Printf("🔁 Client %s moved to world %s", c.ID, target)
		return
	}

	// 2) Player position/rotation update (your existing logic)
	if raw["id"] == c.ID && raw["position"] != nil {
		var player models.Player
		if err := utils.MapToStruct(raw, &player); err != nil {
			log.Printf("❌ Error parsing player update from %s: %v", c.ID, err)
			return
		}
		c.Player = &player
		if c.World != nil {
			msg := &models.WorldMessage{
				Type:     models.PlayerUpdate,
				PlayerID: c.ID,
				Data:     &player,
			}
			c.World.SendMessage(msg)
		}
		return
	}

	log.Printf("🔍 Unknown message from client %s: %v", c.ID, raw)
}

// Close gracefully closes the client connection
func (c *Client) Close() {
	close(c.Send)
}
