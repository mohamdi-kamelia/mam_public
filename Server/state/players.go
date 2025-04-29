package state

import (
	"sync"

	"mam-server/models"
)

var (
	Players = make(map[string]models.Player)
	PlayerMutex sync.Mutex
)
