package main

import (
	"log"
	"net/http"

	"mam-server/ws"
)

func main() {
	http.HandleFunc("/ws", ws.HandleConnections)

	log.Println("Server started on :8080")
	log.Fatal(http.ListenAndServe(":8080", nil))
}
