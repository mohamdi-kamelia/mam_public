package models

// MessageType defines the types of operations that can be performed in a world
type MessageType string

const (
	PlayerJoin   MessageType = "player_join"
	PlayerLeave  MessageType = "player_leave"
	PlayerUpdate MessageType = "player_update"
)

// WorldMessage is the envelope for all communication with world goroutines
type WorldMessage struct {
	Type     MessageType `json:"type"`
	PlayerID string      `json:"playerId"`
	Data     interface{} `json:"data"`
}
