package models

type Vector3 struct {
	X float64 `json:"x"`
	Y float64 `json:"y"`
	Z float64 `json:"z"`
}

type Quaternion struct {
	X float64 `json:"x"`
	Y float64 `json:"y"`
	Z float64 `json:"z"`
	W float64 `json:"w"`
}

type Player struct {
	ID       string     `json:"id"`
	Position Vector3    `json:"position"`
	Rotation Quaternion `json:"rotation"`
	//IsMoving bool       `json:"isMoving"`
	AnimationState string `json:"animationState"`
	Skin string `json:"skin"`
}
