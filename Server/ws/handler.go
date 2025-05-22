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

            // --- Début de la logique de déconnexion existante ---
            mutex.Lock()
            delete(clients, ws)
            mutex.Unlock() // Important: Libérer le mutex des clients ici

            state.PlayerMutex.Lock()
            delete(state.Players, playerID)
            state.PlayerMutex.Unlock()
            // --- Fin de la logique de déconnexion existante ---


            // --- DÉBUT : Logique ajoutée pour libérer la chaise ---
            var chairToUpdate models.Chair
            var foundChair bool

            state.ChairMutex.Lock() // Verrouiller l'accès aux chaises
            for id, chair := range state.Chairs { // Parcourir les chaises
                if chair.PlayerID == playerID { // Vérifier si la chaise était occupée par le joueur
                    log.Printf("🪑 Player %s was sitting on chair %s. Freeing chair.", playerID, id)
                    chair.IsFree = true // Marquer comme libre
                    chair.PlayerID = "" // Retirer l'ID du joueur
                    state.Chairs[id] = chair // Mettre à jour la chaise dans la map
                    chairToUpdate = chair     // Conserver la chaise mise à jour pour la diffusion
                    foundChair = true
                    // On suppose qu'un joueur n'occupe qu'une seule chaise, donc on arrête la recherche
                    break
                }
            }
            state.ChairMutex.Unlock() // Libérer l'accès aux chaises

            // Si on a trouvé et mis à jour une chaise, on diffuse son nouvel état
            if foundChair {
                broadcastChairUpdate(chairToUpdate, nil) // Diffuser la mise à jour de la chaise
                                                        // nil car l'expéditeur se déconnecte
            }
            // --- FIN : Logique ajoutée pour libérer la chaise ---


            // --- Diffusion existante de la déconnexion générale ---
            broadcastDisconnect(playerID) //
            log.Printf("🚫 Player disconnected: ID = %s", playerID)
            // --- Fin de la diffusion existante ---

            break // Sortir de la boucle de lecture pour ce client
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

	occupiedChairsCount := 0 // Compteur pour le log
	for _, chair := range state.Chairs {
		// On envoie seulement si la chaise n'est PAS libre (donc occupée)
		if !chair.IsFree { // Condition ajoutée
			occupiedChairsCount++
			if err := ws.WriteJSON(chair); err != nil { //
				log.Printf("⚠️ Send occupied chair state error (%s): %v", chair.ID, err)
				// Vous pourriez vouloir arrêter l'envoi en cas d'erreur ici
				// break
			}
		}
	}

	// Log amélioré
	if occupiedChairsCount > 0 {
		log.Printf("✉️ Sending %d occupied chair states to new player", occupiedChairsCount)
	} else {
		log.Printf("✉️ No occupied chairs to send to new player")
	}
}

