package ws

import (
	"log"
	"net/http"
	"sync"

	"mam-server/models"
	"mam-server/state"

	"github.com/gorilla/websocket"

	"encoding/json"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true },
}

var (
	clients = make(map[*websocket.Conn]string)
	mutex   sync.Mutex
)

func mapToStruct(m map[string]interface{}, out interface{}) {
	bytes, _ := json.Marshal(m)
	json.Unmarshal(bytes, out)
}
func HandleConnections(w http.ResponseWriter, r *http.Request) {
	ws, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Println("Upgrade error:", err)
		return
	}
	defer ws.Close()

	var player models.Player
	if err := ws.ReadJSON(&player); err != nil {
		log.Println("Read init player error:", err)
		return
	}

	playerID := player.ID
	log.Printf("✅ Player connected: ID = %s", playerID)

	mutex.Lock()
	clients[ws] = playerID
	state.PlayerMutex.Lock()
	state.Players[playerID] = player
	state.PlayerMutex.Unlock()
	mutex.Unlock()

	sendExistingPlayers(ws, playerID)
	sendExistingDoors(ws)
	sendExistingChairs(ws)

	broadcastPlayerUpdate(player, ws)

	for {
		var raw map[string]interface{}
		if err := ws.ReadJSON(&raw); err != nil {
			log.Printf("❌ Player %s disconnected: %v", playerID, err)

			mutex.Lock()
			delete(clients, ws)
			state.PlayerMutex.Lock()
			delete(state.Players, playerID)
			state.PlayerMutex.Unlock()
			mutex.Unlock()

			broadcastDisconnect(playerID)
			log.Printf("🚫 Player disconnected: ID = %s", playerID)
			break
		}

		// If it's a player
		if raw["id"] == playerID && raw["position"] != nil {
			var update models.Player
			mapToStruct(raw, &update)

			state.PlayerMutex.Lock()
			state.Players[playerID] = update
			state.PlayerMutex.Unlock()

			broadcastPlayerUpdate(update, ws)
			continue
		}

		// If it's a door
		if raw["id"] != nil && raw["isOpen"] != nil {
			var door models.Door
			mapToStruct(raw, &door)

			state.DoorMutex.Lock()
			state.Doors[door.ID] = door
			state.DoorMutex.Unlock()

			broadcastDoorUpdate(door, ws)
			continue
		}

		// If it's a chair
		if raw["id"] != nil && raw["isFree"] != nil {
			var chair models.Chair
			mapToStruct(raw, &chair)

			state.ChairMutex.Lock()
			state.Chairs[chair.ID] = chair
			state.ChairMutex.Unlock()

			broadcastChairUpdate(chair, ws)
			continue
		}
	}

}

func sendExistingPlayers(ws *websocket.Conn, currentID string) {
	state.PlayerMutex.Lock()
	defer state.PlayerMutex.Unlock()

	log.Printf("✉️ Sending %d existing player states to new player %s", len(state.Players)-1, currentID)
	for id, player := range state.Players {
		if id != currentID {
			if err := ws.WriteJSON(player); err != nil {
				log.Printf("⚠️ Send existing player %s error to %s: %v", id, currentID, err)
			}
		}
	}
}

func sendExistingDoors(ws *websocket.Conn) {
	state.DoorMutex.Lock()
	defer state.DoorMutex.Unlock()

	for _, door := range state.Doors {
		if err := ws.WriteJSON(door); err != nil {
			log.Printf("⚠️ Send door state error: %v", err)
		}
	}
}

func sendExistingChairs(ws *websocket.Conn) {
	state.ChairMutex.Lock()
	defer state.ChairMutex.Unlock()

	for _, chair := range state.Chairs {
		if err := ws.WriteJSON(chair); err != nil {
			log.Printf("⚠️ Send chair state error: %v", err)
		}
	}
}
