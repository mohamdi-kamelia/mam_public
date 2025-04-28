package ws

import (
	"log"
	"github.com/gorilla/websocket"
	"mam-server/models"
)

type DisconnectMessage struct {
	Type string `json:"type"`
	ID   string `json:"id"`
}

func broadcastPlayerUpdate(player models.Player, sender *websocket.Conn) {
	mutex.Lock()
	defer mutex.Unlock()

	for client, id := range clients {
		if client != sender {
			if err := client.WriteJSON(player); err != nil {
				log.Printf("⚠️ Broadcast error to client %s (for player %s update): %v", id, player.ID, err)
			}
		}
	}
}

func broadcastDoorUpdate(door models.Door, sender *websocket.Conn) {
	mutex.Lock()
	defer mutex.Unlock()
	log.Printf("📢 Broadcasting door %s (open=%v)", door.ID, door.IsOpen)
	for client := range clients {
		if client != sender {
			if err := client.WriteJSON(door); err != nil {
				log.Printf("⚠️ Broadcast door update error: %v", err)
			}
		}
	}
}

func broadcastChairUpdate(chair models.Chair, sender *websocket.Conn) {
	mutex.Lock()
	defer mutex.Unlock()
	log.Printf("📢 Broadcasting chair %s (free=%v)", chair.ID, chair.IsFree)
	for client := range clients {
		if client != sender {
			if err := client.WriteJSON(chair); err != nil {
				log.Printf("⚠️ Broadcast chair update error: %v", err)
			}
		}
	}
}

func broadcastDisconnect(id string) {
	mutex.Lock()
	defer mutex.Unlock()

	msg := DisconnectMessage{Type: "disconnect", ID: id}
	for client := range clients {
		if err := client.WriteJSON(msg); err != nil {
			log.Printf("⚠️ Broadcast disconnect error: %v", err)
		}
	}
}
