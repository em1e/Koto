package main

import (
	"fmt"
	"os"
	"strings"
)

type bootstrapAccount struct {
	key      string
	username string
	emailEnv string
	password string
}

// configuredAccounts defines users that can be provisioned from code
func configuredAccounts() ([]bootstrapAccount, error) {
	// add additional code-managed accounts here
	accounts := []bootstrapAccount{
		{key: "mie", username: "mie", emailEnv: "KOTO_USER_1_EMAIL", password: os.Getenv("KOTO_USER_1_INITIAL_PWD")},
		{key: "manda", username: "manda", emailEnv: "KOTO_USER_2_EMAIL", password: os.Getenv("KOTO_USER_2_INITIAL_PWD")},
		{key: "markus", username: "markus", emailEnv: "KOTO_USER_3_EMAIL", password: os.Getenv("KOTO_USER_3_INITIAL_PWD")},
	}
	for _, account := range accounts {
		if account.password == "" {
			continue
		}
		if len(account.password) < 12 {
			return nil, fmt.Errorf("%s initial password must be at least 12 characters", account.username)
		}
	}
	return accounts, nil
}

// normalize account email addresses before they are stored
func normalizeEmail(value string) string {
	return strings.TrimSpace(strings.ToLower(value))
}
