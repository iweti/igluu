package main

import (
	"os"

	"github.com/iweti/igluu-platform/backend/internal/command"
)

func main() {
	command.Main(os.Args[1:])
}
