package main

import (
	"log"
	"net/http"
	"sync"

	"github.com/gorilla/websocket"
)

// Vector3 represents a player's position.
type Vector3 struct {
	X float64 `json:"x"`
	Y float64 `json:"y"`
	Z float64 `json:"z"`
}

// Quaternion struct to match C# Vec4 ---
type Quaternion struct {
    X float64 `json:"x"`
    Y float64 `json:"y"`
    Z float64 `json:"z"`
    W float64 `json:"w"`
}

// Player holds player-specific information.
type Player struct {
	ID       string     `json:"id"`
	Position Vector3    `json:"position"`
    Rotation Quaternion `json:"rotation"`
	IsMoving bool       `json:"isMoving"`
}

// DisconnectMessage is sent when a player disconnects.
type DisconnectMessage struct {
    Type string `json:"type"`
    ID string `json:"id"`
}

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true },
}

var (
	clients = make(map[*websocket.Conn]string)
	players = make(map[string]Player)
	mutex   sync.Mutex
)

func main() {
	http.HandleFunc("/ws", handleConnections)
	log.Println("Server started on :8080")
	log.Fatal(http.ListenAndServe(":8080", nil))
}

func handleConnections(w http.ResponseWriter, r *http.Request) {
	ws, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Println("Upgrade error:", err)
		return
	}
	defer ws.Close()

	var player Player
	// Read the initial state sent by the client
	if err := ws.ReadJSON(&player); err != nil {
		log.Printf("Initial read error (Expecting Player JSON with ID/Pos/Rot/IsMoving): %v", err)
		return
	}

	// Store the ID for disconnect handling
	playerID := player.ID
	log.Printf("✅ Player connected: ID = %s", playerID)

	mutex.Lock()
	clients[ws] = playerID
	players[playerID] = player
	mutex.Unlock()

	sendExistingPlayers(ws, playerID)
	// Broadcast the new player's state to others
	broadcastPlayerUpdate(player, ws)

    for {
		var update Player
		if err := ws.ReadJSON(&update); err != nil {
			log.Printf("❌ Read error (Player ID: %s): %v. Player disconnecting.", playerID, err)

			mutex.Lock()
            if _, ok := players[playerID]; ok {
			    delete(players, playerID)
            }
            if _, ok := clients[ws]; ok {
			    delete(clients, ws)
            }
			mutex.Unlock()

            // Broadcast disconnect message to all clients
            broadcastDisconnect(playerID)
            
			log.Printf("🚫 Player disconnected: ID = %s", playerID)
			break 
		}

        if update.ID != playerID {
             log.Printf("⚠️ Received update with mismatched ID (%s) on connection for player %s. Ignoring.", update.ID, playerID)
             continue
        }

		mutex.Lock()
        if _, ok := players[playerID]; ok {
		    players[playerID] = update
        }
		mutex.Unlock()

		broadcastPlayerUpdate(update, ws)
	}
}

func sendExistingPlayers(ws *websocket.Conn, currentPlayerID string) {
	mutex.Lock()
	defer mutex.Unlock()

    log.Printf("✉️ Sending %d existing player states to new player %s", len(players)-1, currentPlayerID)
	for id, player := range players {
        if id != currentPlayerID {
		    if err := ws.WriteJSON(player); err != nil {
			    log.Printf("⚠️ Send existing player %s error to %s: %v", id, currentPlayerID, err)
		    }
        }
	}
}

func broadcastPlayerUpdate(player Player, sender *websocket.Conn) {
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

func broadcastDisconnect(disconnectedID string) {
    mutex.Lock()
    defer mutex.Unlock()
    
    disconnectMsg := DisconnectMessage{
        Type: "disconnect",
        ID:   disconnectedID,
    }
    
    log.Printf("📤 Broadcasting disconnect message for player: %s", disconnectedID)
    
    for client := range clients {
        if err := client.WriteJSON(disconnectMsg); err != nil {
            log.Printf("⚠️ Broadcast disconnect error: %v", err)
        }
    }
}