package state

import (
	"sync"

	"mam-server/models"
)

var (
	Doors = make(map[string]models.Door)
	DoorMutex sync.Mutex
)
