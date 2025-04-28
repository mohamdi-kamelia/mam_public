package state

import (
	"sync"

	"mam-server/models"
)

var (
	Chairs = make(map[string]models.Chair)
	ChairMutex sync.Mutex
)
