package models

type Chair struct {
	ID     string `json:"id"`
	IsFree bool   `json:"isFree"`
	PlayerID string `json:"playerId"`
}
