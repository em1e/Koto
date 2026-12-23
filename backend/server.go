package main

import (
	"bufio"
	"context"
	"crypto/rand"
	"crypto/sha256"
	"database/sql"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"log"
	"net"
	"net/http"
	"net/mail"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"time"

	"golang.org/x/crypto/bcrypt"
	_ "modernc.org/sqlite"
)

const sessionCookieName = "koto_session"
const sessionLifetime = 14 * 24 * time.Hour
const maxRequestBytes = 25 << 20
const maxPortfolioRequestBytes = 100 << 20

var usernamePattern = regexp.MustCompile(`^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$`)
var settingKeyPattern = regexp.MustCompile(`^[A-Za-z][A-Za-z0-9]*$`)
var dummyPasswordHash []byte

type account struct {
	ID       int64  `json:"-"`
	Username string `json:"username"`
	Email    string `json:"email"`
}

type sessionContext struct {
	Account   account
	SessionID string
	CSRFToken string
}

type app struct {
	db           *sql.DB
	staticDir    string
	cookieSecure bool
	loginLimiter *loginRateLimiter
}

type loginRateLimiter struct {
	mu       sync.Mutex
	attempts map[string][]time.Time
}

// main loads configuration, opens storage, and starts the web server
func main() {
	if err := loadDotEnv(envOr("KOTO_ENV_FILE", "../.env")); err != nil {
		log.Fatalf("load environment file: %v", err)
	}
	databasePath := envOr("KOTO_DATABASE_PATH", "./data/koto.db")
	if err := os.MkdirAll(filepath.Dir(databasePath), 0o750); err != nil {
		log.Fatalf("create database directory: %v", err)
	}
	db, err := sql.Open("sqlite", databasePath)
	if err != nil {
		log.Fatalf("open database: %v", err)
	}
	defer db.Close()
	db.SetMaxOpenConns(1)
	if err := initializeDatabase(db); err != nil {
		log.Fatalf("initialize database: %v", err)
	}
	accounts, err := configuredAccounts()
	if err != nil {
		log.Fatalf("configure accounts: %v", err)
	}
	if err := provisionAccounts(db, accounts); err != nil {
		log.Fatalf("provision accounts: %v", err)
	}
	dummyPasswordHash, err = bcrypt.GenerateFromPassword([]byte("not-a-real-password-used-for-timing"), bcrypt.DefaultCost)
	if err != nil {
		log.Fatalf("prepare login verifier: %v", err)
	}
	staticDir := envOr("KOTO_STATIC_DIR", "../frontend/dist")
	if _, err := os.Stat(filepath.Join(staticDir, "index.html")); err != nil {
		log.Fatalf("frontend build is missing at %s; build frontend first: %v", staticDir, err)
	}
	secureDefault := strings.EqualFold(envOr("KOTO_ENV", "development"), "production")
	secureCookie, err := strconv.ParseBool(envOr("KOTO_COOKIE_SECURE", strconv.FormatBool(secureDefault)))
	if err != nil {
		log.Fatalf("KOTO_COOKIE_SECURE must be true or false: %v", err)
	}
	if secureCookie {
		_ = os.Setenv("KOTO_COOKIE_SECURE", "true")
	}
	server := &app{
		db:           db,
		staticDir:    staticDir,
		cookieSecure: secureCookie,
		loginLimiter: &loginRateLimiter{attempts: make(map[string][]time.Time)},
	}
	address := listenAddress()
	log.Printf("Koto listening on %s", address)
	httpServer := &http.Server{
		Addr:              address,
		Handler:           server.routes(),
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       60 * time.Second,
		WriteTimeout:      120 * time.Second,
		IdleTimeout:       120 * time.Second,
	}
	if err := httpServer.ListenAndServe(); err != nil {
		log.Fatal(err)
	}
}

// listenAddress prefers an explicit bind address, then the platform port
func listenAddress() string {
	if address := strings.TrimSpace(os.Getenv("KOTO_LISTEN_ADDR")); address != "" {
		return address
	}
	if port := strings.TrimSpace(os.Getenv("PORT")); port != "" {
		return net.JoinHostPort("0.0.0.0", port)
	}
	return "127.0.0.1:8080"
}

// routes connects API, authentication, and static page handlers
func (a *app) routes() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/health", a.handleHealth)
	mux.HandleFunc("GET /api/public-home", a.handlePublicHome)
	mux.HandleFunc("GET /api/session", a.handleSession)
	mux.HandleFunc("POST /api/auth/login", a.handleLogin)
	mux.HandleFunc("POST /api/auth/logout", a.requireAuth(a.handleLogout))
	mux.HandleFunc("GET /api/portfolio", a.requireAuth(a.handleGetOwnPortfolio))
	mux.HandleFunc("PUT /api/portfolio", a.requireAuth(a.handleSaveOwnPortfolio))
	mux.HandleFunc("PATCH /api/portfolio", a.requireAuth(a.handlePatchOwnPortfolio))
	mux.HandleFunc("PUT /api/appearance-templates/{id}", a.requireAuth(a.handleSaveAppearanceTemplate))
	mux.HandleFunc("DELETE /api/appearance-templates/{id}", a.requireAuth(a.handleDeleteAppearanceTemplate))
	mux.HandleFunc("GET /api/portfolios/{username}", a.handleGetPublicPortfolio)
	mux.HandleFunc("GET /api/portfolios/{username}/references", a.handleGetPublicReferences)
	mux.HandleFunc("GET /api/portfolios/{username}/references/mine", a.requireReferenceAuth(a.handleGetMyReference))
	mux.HandleFunc("POST /api/portfolios/{username}/references/mine", a.requireReferenceAuth(a.handleSaveMyReference))
	mux.HandleFunc("DELETE /api/portfolios/{username}/references/mine", a.requireReferenceAuth(a.handleDeleteMyReference))
	mux.HandleFunc("GET /api/references/google/start", a.handleGoogleReferenceLogin)
	mux.HandleFunc("GET /api/references/google/callback", a.handleGoogleReferenceCallback)
	mux.HandleFunc("GET /api/references/session", a.handleReferenceSession)
	mux.HandleFunc("POST /api/references/logout", a.requireReferenceAuth(a.handleReferenceLogout))
	mux.HandleFunc("GET /api/portfolio/references", a.requireAuth(a.handleGetPortfolioReferences))
	mux.HandleFunc("PATCH /api/portfolio/references/{id}", a.requireAuth(a.handleUpdatePortfolioReference))
	mux.HandleFunc("DELETE /api/portfolio/references/{id}", a.requireAuth(a.handleDeletePortfolioReference))
	mux.HandleFunc("POST /api/profile", a.requireAuth(a.handleUpdateProfile))
	mux.HandleFunc("/", a.handleStatic)
	return securityHeaders(mux)
}

// handleHealth reports whether the database can be reached.
func (a *app) handleHealth(w http.ResponseWriter, r *http.Request) {
	if err := a.db.PingContext(r.Context()); err != nil {
		writeError(w, http.StatusServiceUnavailable, "Database is unavailable.")
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

// initializeDatabase creates the tables and indexes used by Koto.
func initializeDatabase(db *sql.DB) error {
	const schema = `
PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  provision_key TEXT UNIQUE,
  username TEXT NOT NULL COLLATE NOCASE UNIQUE,
  email TEXT NOT NULL DEFAULT '',
  password_hash BLOB NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS portfolios (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  payload TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS appearance_templates (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  template_id TEXT NOT NULL,
  position INTEGER NOT NULL,
  name TEXT NOT NULL,
  settings TEXT NOT NULL,
  PRIMARY KEY (user_id, template_id)
);
CREATE INDEX IF NOT EXISTS appearance_templates_position ON appearance_templates(user_id, position);
CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash BLOB PRIMARY KEY,
  csrf_token TEXT NOT NULL,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
`
	if _, err := db.Exec(schema); err != nil {
		return err
	}
	if err := migrateAppearanceTemplates(db); err != nil {
		return err
	}
	return initializeReferenceTables(db)
}

type storedAppearanceTemplate struct {
	ID       string          `json:"id"`
	Name     string          `json:"name"`
	Settings json.RawMessage `json:"settings"`
}

func migrateAppearanceTemplates(db *sql.DB) error {
	tx, err := db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	var migrated int
	err = tx.QueryRow("SELECT EXISTS(SELECT 1 FROM schema_migrations WHERE version = 1)").Scan(&migrated)
	if err != nil {
		return err
	}
	if migrated != 0 {
		return tx.Commit()
	}

	rows, err := tx.Query("SELECT user_id, payload FROM portfolios WHERE json_type(payload, '$.appearanceTemplates') = 'array'")
	if err != nil {
		return fmt.Errorf("find portfolios with saved themes: %w", err)
	}
	type legacyPortfolio struct {
		userID    int64
		templates []storedAppearanceTemplate
	}
	var portfolios []legacyPortfolio
	for rows.Next() {
		var userID int64
		var payload string
		if err := rows.Scan(&userID, &payload); err != nil {
			rows.Close()
			return fmt.Errorf("read saved portfolio themes: %w", err)
		}
		var portfolio struct {
			AppearanceTemplates []storedAppearanceTemplate `json:"appearanceTemplates"`
		}
		if err := json.Unmarshal([]byte(payload), &portfolio); err != nil {
			rows.Close()
			return fmt.Errorf("decode saved portfolio themes for user %d: %w", userID, err)
		}
		portfolios = append(portfolios, legacyPortfolio{userID: userID, templates: portfolio.AppearanceTemplates})
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return fmt.Errorf("read saved portfolio themes: %w", err)
	}
	if err := rows.Close(); err != nil {
		return fmt.Errorf("close saved portfolio themes: %w", err)
	}

	for _, portfolio := range portfolios {
		for position, template := range portfolio.templates {
			if strings.TrimSpace(template.ID) == "" || !json.Valid(template.Settings) {
				return fmt.Errorf("invalid saved appearance template for user %d", portfolio.userID)
			}
			if _, err := tx.Exec(`INSERT INTO appearance_templates (user_id, template_id, position, name, settings)
VALUES (?, ?, ?, ?, ?) ON CONFLICT(user_id, template_id) DO NOTHING`,
				portfolio.userID, template.ID, position, template.Name, string(template.Settings)); err != nil {
				return fmt.Errorf("migrate appearance template %q for user %d: %w", template.ID, portfolio.userID, err)
			}
		}
		if _, err := tx.Exec("UPDATE portfolios SET payload = json_remove(payload, '$.appearanceTemplates') WHERE user_id = ?", portfolio.userID); err != nil {
			return fmt.Errorf("remove migrated appearance templates for user %d: %w", portfolio.userID, err)
		}
	}
	if _, err := tx.Exec("INSERT INTO schema_migrations (version) VALUES (1)"); err != nil {
		return fmt.Errorf("record appearance template migration: %w", err)
	}
	return tx.Commit()
}

// provisionAccounts creates configured users that do not exist yet.
func provisionAccounts(db *sql.DB, accounts []bootstrapAccount) error {
	for _, configured := range accounts {
		var id int64
		err := db.QueryRow("SELECT id FROM users WHERE provision_key = ?", configured.key).Scan(&id)
		if err == nil {
			continue
		}
		if !errors.Is(err, sql.ErrNoRows) {
			return err
		}
		if configured.password == "" {
			return fmt.Errorf("set an initial password for the new %q account", configured.username)
		}
		hash, err := bcrypt.GenerateFromPassword([]byte(configured.password), bcrypt.DefaultCost)
		if err != nil {
			return fmt.Errorf("hash initial password for %q: %w", configured.username, err)
		}
		email := normalizeEmail(os.Getenv(configured.emailEnv))
		if email != "" {
			if _, err := mail.ParseAddress(email); err != nil {
				return fmt.Errorf("%s is not a valid email address", configured.emailEnv)
			}
		}
		if _, err := db.Exec("INSERT INTO users (provision_key, username, email, password_hash) VALUES (?, ?, ?, ?)",
			configured.key, configured.username, email, hash); err != nil {
			return fmt.Errorf("create %q account: %w", configured.username, err)
		}
	}
	return nil
}

// handleSession returns the current account and CSRF token, if signed in.
func (a *app) handleSession(w http.ResponseWriter, r *http.Request) {
	session, ok := a.sessionFromRequest(r)
	if !ok {
		writeJSON(w, http.StatusOK, map[string]any{"authenticated": false})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"authenticated": true,
		"user":          session.Account,
		"csrfToken":     session.CSRFToken,
	})
}

// handleLogin verifies credentials and starts a new session.
func (a *app) handleLogin(w http.ResponseWriter, r *http.Request) {
	if !a.sameOrigin(w, r) {
		return
	}
	ip := clientIP(r)
	if !a.loginLimiter.allow(ip, time.Now()) {
		writeError(w, http.StatusTooManyRequests, "Too many login attempts. Try again in 15 minutes.")
		return
	}
	var input struct {
		Username string `json:"username"`
		Password string `json:"password"`
	}
	if !decodeJSON(w, r, &input) {
		return
	}
	var user account
	passwordHash := dummyPasswordHash
	err := a.db.QueryRow("SELECT id, username, email, password_hash FROM users WHERE username = ? COLLATE NOCASE",
		strings.TrimSpace(input.Username)).Scan(&user.ID, &user.Username, &user.Email, &passwordHash)
	passwordMatches := bcrypt.CompareHashAndPassword(passwordHash, []byte(input.Password)) == nil
	if err != nil || !passwordMatches {
		writeError(w, http.StatusUnauthorized, "Username or password is incorrect.")
		return
	}
	a.loginLimiter.clear(ip)
	token, err := randomToken(32)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not start a session.")
		return
	}
	csrf, err := randomToken(32)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not start a session.")
		return
	}
	expires := time.Now().Add(sessionLifetime).UTC()
	if _, err := a.db.Exec("INSERT INTO sessions (token_hash, csrf_token, user_id, expires_at) VALUES (?, ?, ?, ?)",
		tokenHash(token), csrf, user.ID, expires.Format(time.RFC3339)); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not start a session.")
		return
	}
	http.SetCookie(w, &http.Cookie{
		Name: sessionCookieName, Value: token, Path: "/", HttpOnly: true,
		Secure: a.cookieSecure, SameSite: http.SameSiteLaxMode, Expires: expires, MaxAge: int(sessionLifetime.Seconds()),
	})
	writeJSON(w, http.StatusOK, map[string]any{"authenticated": true, "user": user, "csrfToken": csrf})
}

// handleLogout ends the active session and clears its cookie.
func (a *app) handleLogout(w http.ResponseWriter, r *http.Request) {
	session := sessionFromContext(r)
	if !a.validateCSRF(w, r, session) {
		return
	}
	if _, err := a.db.Exec("DELETE FROM sessions WHERE token_hash = ?", tokenHash(session.SessionID)); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not end the session.")
		return
	}
	http.SetCookie(w, &http.Cookie{
		Name: sessionCookieName, Value: "", Path: "/", HttpOnly: true,
		Secure: a.cookieSecure, SameSite: http.SameSiteLaxMode, MaxAge: -1,
	})
	w.WriteHeader(http.StatusNoContent)
}

// handleGetOwnPortfolio loads the signedin accounts portfolio
func (a *app) handleGetOwnPortfolio(w http.ResponseWriter, r *http.Request) {
	session := sessionFromContext(r)
	var payload string
	err := a.db.QueryRow("SELECT payload FROM portfolios WHERE user_id = ?", session.Account.ID).Scan(&payload)
	if errors.Is(err, sql.ErrNoRows) {
		writeJSON(w, http.StatusOK, map[string]any{"portfolio": nil})
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not load this portfolio.")
		return
	}
	templates, err := loadAppearanceTemplates(a.db, session.Account.ID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not load this portfolio's theme templates.")
		return
	}
	writePortfolioWithAppearanceTemplates(w, payload, templates)
}

func loadAppearanceTemplates(db *sql.DB, userID int64) ([]storedAppearanceTemplate, error) {
	rows, err := db.Query(`SELECT template_id, name, settings FROM appearance_templates
WHERE user_id = ? ORDER BY position, template_id`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	templates := make([]storedAppearanceTemplate, 0)
	for rows.Next() {
		var template storedAppearanceTemplate
		var settings string
		if err := rows.Scan(&template.ID, &template.Name, &settings); err != nil {
			return nil, err
		}
		template.Settings = json.RawMessage(settings)
		templates = append(templates, template)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return templates, nil
}

func writePortfolioWithAppearanceTemplates(w http.ResponseWriter, payload string, templates []storedAppearanceTemplate) {
	templatesJSON, err := json.Marshal(templates)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not encode this portfolio's theme templates.")
		return
	}
	payload = strings.TrimSpace(payload)
	if len(payload) < 2 || payload[0] != '{' || payload[len(payload)-1] != '}' {
		writeError(w, http.StatusInternalServerError, "The saved portfolio data is invalid.")
		return
	}
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(http.StatusOK)
	for _, part := range []string{`{"portfolio":`, payload[:len(payload)-1], `,"appearanceTemplates":`, string(templatesJSON), "}}"} {
		if _, err := io.WriteString(w, part); err != nil {
			log.Printf("write portfolio response with appearance templates: %v", err)
			return
		}
	}
}

// handleSaveOwnPortfolio validates and stores the signed-in accounts data.
func (a *app) handleSaveOwnPortfolio(w http.ResponseWriter, r *http.Request) {
	session := sessionFromContext(r)
	if !a.validateCSRF(w, r, session) {
		return
	}
	var input struct {
		Portfolio json.RawMessage `json:"portfolio"`
	}
	if !decodeJSONWithLimit(w, r, &input, maxPortfolioRequestBytes) {
		return
	}
	if len(input.Portfolio) == 0 || !json.Valid(input.Portfolio) {
		writeError(w, http.StatusBadRequest, "A valid portfolio is required.")
		return
	}
	var portfolio map[string]json.RawMessage
	if err := json.Unmarshal(input.Portfolio, &portfolio); err != nil {
		writeError(w, http.StatusBadRequest, "The portfolio data is invalid.")
		return
	}
	var templates []storedAppearanceTemplate
	if rawTemplates := portfolio["appearanceTemplates"]; len(rawTemplates) > 0 && string(rawTemplates) != "null" {
		if err := json.Unmarshal(rawTemplates, &templates); err != nil {
			writeError(w, http.StatusBadRequest, "The appearance templates are invalid.")
			return
		}
	}
	templateIDs := make(map[string]struct{}, len(templates))
	for _, template := range templates {
		if strings.TrimSpace(template.ID) == "" || len(template.ID) > 128 || !json.Valid(template.Settings) {
			writeError(w, http.StatusBadRequest, "An appearance template is invalid.")
			return
		}
		if _, exists := templateIDs[template.ID]; exists {
			writeError(w, http.StatusBadRequest, "Appearance template IDs must be unique.")
			return
		}
		templateIDs[template.ID] = struct{}{}
		if len(template.Name) > 60 || strings.TrimSpace(template.Name) == "" {
			writeError(w, http.StatusBadRequest, "An appearance template name is invalid.")
			return
		}
		var templateSettings map[string]json.RawMessage
		if err := json.Unmarshal(template.Settings, &templateSettings); err != nil || templateSettings == nil {
			writeError(w, http.StatusBadRequest, "The appearance template settings are invalid.")
			return
		}
	}
	delete(portfolio, "appearanceTemplates")
	delete(portfolio, "references")
	var settings map[string]json.RawMessage
	if err := json.Unmarshal(portfolio["settings"], &settings); err != nil {
		writeError(w, http.StatusBadRequest, "Portfolio settings are missing or invalid.")
		return
	}
	path, _ := json.Marshal(session.Account.Username)
	settings["portfolioPath"] = path
	portJSON, err := json.Marshal(settings)
	if err != nil {
		writeError(w, http.StatusBadRequest, "Portfolio settings could not be saved.")
		return
	}
	portfolio["settings"] = portJSON
	payload, err := json.Marshal(portfolio)
	if err != nil {
		writeError(w, http.StatusBadRequest, "The portfolio data could not be saved.")
		return
	}
	tx, err := a.db.Begin()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not save this portfolio.")
		return
	}
	defer tx.Rollback()
	_, err = tx.Exec(`INSERT INTO portfolios (user_id, payload, updated_at) VALUES (?, ?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
ON CONFLICT(user_id) DO UPDATE SET payload = excluded.payload, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`,
		session.Account.ID, string(payload))
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not save this portfolio.")
		return
	}
	if _, err := tx.Exec("DELETE FROM appearance_templates WHERE user_id = ?", session.Account.ID); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not save this portfolio's theme templates.")
		return
	}
	for position, template := range templates {
		if _, err := tx.Exec(`INSERT INTO appearance_templates (user_id, template_id, position, name, settings)
VALUES (?, ?, ?, ?, ?)`, session.Account.ID, template.ID, position, template.Name, string(template.Settings)); err != nil {
			writeError(w, http.StatusInternalServerError, "Could not save this portfolio's theme templates.")
			return
		}
	}
	if err := tx.Commit(); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not save this portfolio.")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// handleGetPublicPortfolio serves a portfolio by its public username.
func (a *app) handleGetPublicPortfolio(w http.ResponseWriter, r *http.Request) {
	username := strings.TrimSpace(r.PathValue("username"))
	if !validUsername(username) {
		writeError(w, http.StatusNotFound, "Portfolio not found.")
		return
	}
	var payload string
	err := a.db.QueryRow(`SELECT p.payload FROM portfolios p JOIN users u ON u.id = p.user_id
WHERE u.username = ? COLLATE NOCASE`, username).Scan(&payload)
	if errors.Is(err, sql.ErrNoRows) {
		writeError(w, http.StatusNotFound, "Portfolio not found.")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not load this portfolio.")
		return
	}
	payloadHash := sha256.Sum256([]byte(payload))
	etag := fmt.Sprintf(`"%x"`, payloadHash)
	w.Header().Set("Cache-Control", "public, max-age=30, stale-while-revalidate=120")
	w.Header().Set("ETag", etag)
	if matchesETag(r.Header.Get("If-None-Match"), etag) {
		w.WriteHeader(http.StatusNotModified)
		return
	}
	writePortfolioPayload(w, "", payload, "")
}

func (a *app) handlePatchOwnPortfolio(w http.ResponseWriter, r *http.Request) {
	session := sessionFromContext(r)
	if !a.validateCSRF(w, r, session) {
		return
	}
	var patch map[string]json.RawMessage
	if !decodeJSONWithLimit(w, r, &patch, maxPortfolioRequestBytes) {
		return
	}
	paths := make([]string, 0)
	values := make([]string, 0)
	for key, raw := range patch {
		if !json.Valid(raw) {
			writeError(w, http.StatusBadRequest, "The portfolio update contains invalid JSON.")
			return
		}
		switch key {
		case "settings":
			var settings map[string]json.RawMessage
			if err := json.Unmarshal(raw, &settings); err != nil {
				writeError(w, http.StatusBadRequest, "The settings update is invalid.")
				return
			}
			for setting, value := range settings {
				if !settingKeyPattern.MatchString(setting) || setting == "portfolioPath" {
					writeError(w, http.StatusBadRequest, "The settings update contains an invalid field.")
					return
				}
				paths = append(paths, `$."settings"."`+setting+`"`)
				values = append(values, string(value))
			}
		case "projects", "categories", "projectTemplates":
			paths = append(paths, `$."`+key+`"`)
			values = append(values, string(raw))
		default:
			writeError(w, http.StatusBadRequest, "The portfolio update contains an unsupported field.")
			return
		}
	}
	if len(paths) == 0 {
		writeError(w, http.StatusBadRequest, "The portfolio update is empty.")
		return
	}

	query := "UPDATE portfolios SET payload = json_set(payload"
	args := make([]any, 0, len(paths)*2+1)
	for index, path := range paths {
		query += ", ?, json(?)"
		args = append(args, path, values[index])
	}
	query += "), updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE user_id = ?"
	args = append(args, session.Account.ID)
	result, err := a.db.Exec(query, args...)
	if err != nil {
		log.Printf("patch portfolio update: %v", err)
		writeError(w, http.StatusInternalServerError, "Could not save this portfolio update.")
		return
	}
	changed, err := result.RowsAffected()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not confirm the portfolio update.")
		return
	}
	if changed == 0 {
		writeError(w, http.StatusNotFound, "The portfolio has not been created yet.")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (a *app) handleSaveAppearanceTemplate(w http.ResponseWriter, r *http.Request) {
	session := sessionFromContext(r)
	if !a.validateCSRF(w, r, session) {
		return
	}
	id := strings.TrimSpace(r.PathValue("id"))
	if id == "" || len(id) > 128 {
		writeError(w, http.StatusBadRequest, "The appearance template ID is invalid.")
		return
	}
	var input struct {
		Name     string          `json:"name"`
		Position int             `json:"position"`
		Settings json.RawMessage `json:"settings"`
	}
	if !decodeJSONWithLimit(w, r, &input, maxPortfolioRequestBytes) {
		return
	}
	input.Name = strings.TrimSpace(input.Name)
	if input.Name == "" || len(input.Name) > 60 || input.Position < 0 || input.Position > 10000 {
		writeError(w, http.StatusBadRequest, "The appearance template name or position is invalid.")
		return
	}
	var settings map[string]json.RawMessage
	if err := json.Unmarshal(input.Settings, &settings); err != nil || settings == nil {
		writeError(w, http.StatusBadRequest, "The appearance template settings are invalid.")
		return
	}
	delete(settings, "portfolioPath")
	for key := range settings {
		if !settingKeyPattern.MatchString(key) {
			writeError(w, http.StatusBadRequest, "The appearance template settings contain an invalid field.")
			return
		}
	}
	settingsJSON, err := json.Marshal(settings)
	if err != nil {
		writeError(w, http.StatusBadRequest, "The appearance template settings are invalid.")
		return
	}
	tx, err := a.db.Begin()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not save this theme template.")
		return
	}
	defer tx.Rollback()

	var existingPosition int
	err = tx.QueryRow("SELECT position FROM appearance_templates WHERE user_id = ? AND template_id = ?", session.Account.ID, id).Scan(&existingPosition)
	if errors.Is(err, sql.ErrNoRows) {
		if _, err := tx.Exec("UPDATE appearance_templates SET position = position + 1 WHERE user_id = ? AND position >= ?", session.Account.ID, input.Position); err != nil {
			writeError(w, http.StatusInternalServerError, "Could not save this theme template.")
			return
		}
	} else if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not save this theme template.")
		return
	} else if existingPosition != input.Position {
		if _, err := tx.Exec("UPDATE appearance_templates SET position = position + 1 WHERE user_id = ? AND position >= ? AND template_id <> ?", session.Account.ID, input.Position, id); err != nil {
			writeError(w, http.StatusInternalServerError, "Could not save this theme template.")
			return
		}
	}
	if _, err := tx.Exec(`INSERT INTO appearance_templates (user_id, template_id, position, name, settings)
VALUES (?, ?, ?, ?, ?)
ON CONFLICT(user_id, template_id) DO UPDATE SET position = excluded.position, name = excluded.name, settings = excluded.settings`,
		session.Account.ID, id, input.Position, input.Name, string(settingsJSON)); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not save this theme template.")
		return
	}
	if err := tx.Commit(); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not save this theme template.")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (a *app) handleDeleteAppearanceTemplate(w http.ResponseWriter, r *http.Request) {
	session := sessionFromContext(r)
	if !a.validateCSRF(w, r, session) {
		return
	}
	id := strings.TrimSpace(r.PathValue("id"))
	if id == "" || len(id) > 128 {
		writeError(w, http.StatusBadRequest, "The appearance template ID is invalid.")
		return
	}
	tx, err := a.db.Begin()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not delete this theme template.")
		return
	}
	defer tx.Rollback()
	var position int
	if err := tx.QueryRow("SELECT position FROM appearance_templates WHERE user_id = ? AND template_id = ?", session.Account.ID, id).Scan(&position); errors.Is(err, sql.ErrNoRows) {
		writeError(w, http.StatusNotFound, "The appearance template could not be found.")
		return
	} else if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not delete this theme template.")
		return
	}
	if _, err := tx.Exec("DELETE FROM appearance_templates WHERE user_id = ? AND template_id = ?", session.Account.ID, id); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not delete this theme template.")
		return
	}
	if _, err := tx.Exec("UPDATE appearance_templates SET position = position - 1 WHERE user_id = ? AND position > ?", session.Account.ID, position); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not update theme template order.")
		return
	}
	if err := tx.Commit(); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not delete this theme template.")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func writePortfolioPayload(w http.ResponseWriter, prefix, payload, suffix string) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(http.StatusOK)
	for _, part := range []string{prefix, payload, suffix} {
		if _, err := io.WriteString(w, part); err != nil {
			log.Printf("write portfolio response: %v", err)
			return
		}
	}
}

func matchesETag(header, etag string) bool {
	for _, candidate := range strings.Split(header, ",") {
		candidate = strings.TrimSpace(candidate)
		if candidate == "*" || candidate == etag {
			return true
		}
	}
	return false
}

// handleUpdateProfile changes account details and keeps its URL in sync
func (a *app) handleUpdateProfile(w http.ResponseWriter, r *http.Request) {
	session := sessionFromContext(r)
	if !a.validateCSRF(w, r, session) {
		return
	}
	var input struct {
		Username        string `json:"username"`
		Email           string `json:"email"`
		CurrentPassword string `json:"currentPassword"`
		NewPassword     string `json:"newPassword"`
	}
	if !decodeJSON(w, r, &input) {
		return
	}
	username := strings.ToLower(strings.TrimSpace(input.Username))
	email := normalizeEmail(input.Email)
	if !validUsername(username) {
		writeError(w, http.StatusBadRequest, "Username must use letters, numbers, and single hyphens between words.")
		return
	}
	if email != "" {
		address, err := mail.ParseAddress(email)
		if err != nil || address.Address != email {
			writeError(w, http.StatusBadRequest, "Enter a valid email address.")
			return
		}
	}
	if len(input.NewPassword) > 0 && len(input.NewPassword) < 12 {
		writeError(w, http.StatusBadRequest, "New passwords must be at least 12 characters.")
		return
	}
	var currentHash []byte
	if err := a.db.QueryRow("SELECT password_hash FROM users WHERE id = ?", session.Account.ID).Scan(&currentHash); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not verify the current account.")
		return
	}
	if bcrypt.CompareHashAndPassword(currentHash, []byte(input.CurrentPassword)) != nil {
		writeError(w, http.StatusUnauthorized, "Current password is incorrect.")
		return
	}
	tx, err := a.db.Begin()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not update the account.")
		return
	}
	defer tx.Rollback()
	if input.NewPassword != "" {
		hash, err := bcrypt.GenerateFromPassword([]byte(input.NewPassword), bcrypt.DefaultCost)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "Could not update the password.")
			return
		}
		_, err = tx.Exec("UPDATE users SET username = ?, email = ?, password_hash = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?",
			username, email, hash, session.Account.ID)
	} else {
		_, err = tx.Exec("UPDATE users SET username = ?, email = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?",
			username, email, session.Account.ID)
	}
	if err != nil {
		if strings.Contains(strings.ToLower(err.Error()), "unique") {
			writeError(w, http.StatusConflict, "That username is already in use.")
			return
		}
		writeError(w, http.StatusInternalServerError, "Could not update the account.")
		return
	}
	if username != session.Account.Username {
		var payload string
		err := tx.QueryRow("SELECT payload FROM portfolios WHERE user_id = ?", session.Account.ID).Scan(&payload)
		if err != nil && !errors.Is(err, sql.ErrNoRows) {
			writeError(w, http.StatusInternalServerError, "Could not update the portfolio address.")
			return
		}
		if err == nil {
			var portfolio map[string]json.RawMessage
			var settings map[string]json.RawMessage
			if json.Unmarshal([]byte(payload), &portfolio) != nil || json.Unmarshal(portfolio["settings"], &settings) != nil {
				writeError(w, http.StatusInternalServerError, "The saved portfolio settings are invalid.")
				return
			}
			path, _ := json.Marshal(username)
			settings["portfolioPath"] = path
			settingsJSON, err := json.Marshal(settings)
			if err != nil {
				writeError(w, http.StatusInternalServerError, "Could not update the portfolio address.")
				return
			}
			portfolio["settings"] = settingsJSON
			payloadJSON, err := json.Marshal(portfolio)
			if err != nil {
				writeError(w, http.StatusInternalServerError, "Could not update the portfolio address.")
				return
			}
			if _, err := tx.Exec("UPDATE portfolios SET payload = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE user_id = ?", string(payloadJSON), session.Account.ID); err != nil {
				writeError(w, http.StatusInternalServerError, "Could not update the portfolio address.")
				return
			}
		}
	}
	if input.NewPassword != "" {
		if _, err := tx.Exec("DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?", session.Account.ID, tokenHash(session.SessionID)); err != nil {
			writeError(w, http.StatusInternalServerError, "Could not update account sessions.")
			return
		}
	}
	newUser := account{ID: session.Account.ID, Username: username, Email: email}
	if err := tx.Commit(); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not update the account.")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"user": newUser})
}

// requireAuth loads a valid session before calling a protected handler
func (a *app) requireAuth(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		session, ok := a.sessionFromRequest(r)
		if !ok {
			writeError(w, http.StatusUnauthorized, "Sign in to continue.")
			return
		}
		next(w, withSession(r, session))
	}
}

// sessionFromRequest looks up the account for the session cookie
func (a *app) sessionFromRequest(r *http.Request) (sessionContext, bool) {
	cookie, err := r.Cookie(sessionCookieName)
	if err != nil || cookie.Value == "" {
		return sessionContext{}, false
	}
	var session sessionContext
	var expires string
	err = a.db.QueryRow(`SELECT s.csrf_token, s.expires_at, u.id, u.username, u.email
FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?`,
		tokenHash(cookie.Value)).Scan(&session.CSRFToken, &expires, &session.Account.ID, &session.Account.Username, &session.Account.Email)
	if err != nil {
		return sessionContext{}, false
	}
	expiry, err := time.Parse(time.RFC3339, expires)
	if err != nil || !expiry.After(time.Now()) {
		_, _ = a.db.Exec("DELETE FROM sessions WHERE token_hash = ?", tokenHash(cookie.Value))
		return sessionContext{}, false
	}
	session.SessionID = cookie.Value
	return session, true
}

// validateCSRF checks the request origin and session token.
func (a *app) validateCSRF(w http.ResponseWriter, r *http.Request, session sessionContext) bool {
	if !a.sameOrigin(w, r) {
		return false
	}
	provided := r.Header.Get("X-CSRF-Token")
	if provided == "" || provided != session.CSRFToken {
		writeError(w, http.StatusForbidden, "This request could not be verified. Refresh the page and try again.")
		return false
	}
	return true
}

// sameOrigin rejects mutations sent from a different site.
func (a *app) sameOrigin(w http.ResponseWriter, r *http.Request) bool {
	origin, err := url.Parse(r.Header.Get("Origin"))
	if err != nil || origin.Host == "" || origin.Path != "" || origin.User != nil || origin.RawQuery != "" || origin.Fragment != "" ||
		(origin.Scheme != "https" && origin.Scheme != "http") || !strings.EqualFold(origin.Host, r.Host) {
		writeError(w, http.StatusForbidden, "This request could not be verified.")
		return false
	}
	return true
}

// handleStatic serves built assets and the frontend route fallback.
func (a *app) handleStatic(w http.ResponseWriter, r *http.Request) {
	if strings.HasPrefix(r.URL.Path, "/api/") {
		http.NotFound(w, r)
		return
	}
	relative := strings.TrimPrefix(r.URL.Path, "/")
	if relative == "" {
		http.ServeFile(w, r, filepath.Join(a.staticDir, "index.html"))
		return
	}
	if !fs.ValidPath(relative) {
		http.NotFound(w, r)
		return
	}
	file := filepath.Join(a.staticDir, filepath.FromSlash(relative))
	if info, err := os.Stat(file); err == nil && !info.IsDir() {
		http.ServeFile(w, r, file)
		return
	}
	http.ServeFile(w, r, filepath.Join(a.staticDir, "index.html"))
}

// securityHeaders adds browser protections to each response.
func securityHeaders(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("X-Frame-Options", "DENY")
		w.Header().Set("Referrer-Policy", "strict-origin-when-cross-origin")
		w.Header().Set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
		if strings.EqualFold(os.Getenv("KOTO_COOKIE_SECURE"), "true") {
			w.Header().Set("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
		}
		if strings.HasPrefix(r.URL.Path, "/api/") {
			w.Header().Set("Cache-Control", "no-store")
		}
		next.ServeHTTP(w, r)
	})
}

// allow records a login attempt unless the key is rate limited.
func (l *loginRateLimiter) allow(key string, now time.Time) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	cutoff := now.Add(-15 * time.Minute)
	recent := l.attempts[key][:0]
	for _, attempt := range l.attempts[key] {
		if attempt.After(cutoff) {
			recent = append(recent, attempt)
		}
	}
	if len(recent) >= 5 {
		l.attempts[key] = recent
		return false
	}
	if _, exists := l.attempts[key]; !exists && len(l.attempts) >= 10000 {
		for ip, attempts := range l.attempts {
			kept := attempts[:0]
			for _, attempt := range attempts {
				if attempt.After(cutoff) {
					kept = append(kept, attempt)
				}
			}
			if len(kept) == 0 {
				delete(l.attempts, ip)
			} else {
				l.attempts[ip] = kept
			}
		}
		if len(l.attempts) >= 10000 {
			return false
		}
	}
	l.attempts[key] = append(recent, now)
	return true
}

// clear removes failed attempts after a successful login
func (l *loginRateLimiter) clear(key string) {
	l.mu.Lock()
	delete(l.attempts, key)
	l.mu.Unlock()
}

// decodeJSON reads a size limited request body
func decodeJSON(w http.ResponseWriter, r *http.Request, destination any) bool {
	return decodeJSONWithLimit(w, r, destination, maxRequestBytes)
}

func decodeJSONWithLimit(w http.ResponseWriter, r *http.Request, destination any, limit int64) bool {
	r.Body = http.MaxBytesReader(w, r.Body, limit)
	decoder := json.NewDecoder(r.Body)
	if err := decoder.Decode(destination); err != nil {
		writeError(w, http.StatusBadRequest, "Request data is invalid or too large.")
		return false
	}
	return true
}

// writeJSON sends a value as a JSON response
func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(value); err != nil {
		log.Printf("write JSON response: %v", err)
	}
}

// writeError sends a JSON error with the requested status.
func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}

// randomToken makes a URL safe token from secure random bytes.
func randomToken(bytes int) (string, error) {
	value := make([]byte, bytes)
	if _, err := rand.Read(value); err != nil {
		return "", err
	}
	return base64.RawURLEncoding.EncodeToString(value), nil
}

// tokenHash stores a digest instead of a raw session token.
func tokenHash(token string) []byte {
	hash := sha256.Sum256([]byte(token))
	return hash[:]
}

// validUsername checks the route format and reserved names.
func validUsername(username string) bool {
	if len(username) < 2 || len(username) > 40 || !usernamePattern.MatchString(username) {
		return false
	}
	switch strings.ToLower(username) {
	case "login", "edit", "api", "assets", "presets":
		return false
	default:
		return true
	}
}

// clientIP reads the proxy address or falls back to the remote address.
func clientIP(r *http.Request) string {
	if forwarded := strings.Split(r.Header.Get("X-Forwarded-For"), ","); len(forwarded) > 0 {
		if ip := net.ParseIP(strings.TrimSpace(forwarded[0])); ip != nil {
			return ip.String()
		}
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}

// envOr returns a trimmed environment value or its fallback.
func envOr(key, fallback string) string {
	if value := strings.TrimSpace(os.Getenv(key)); value != "" {
		return value
	}
	return fallback
}

// loadDotEnv reads local environment values without overriding existing ones.
func loadDotEnv(path string) error {
	file, err := os.Open(path)
	if errors.Is(err, os.ErrNotExist) {
		return nil
	}
	if err != nil {
		return err
	}
	defer file.Close()
	scanner := bufio.NewScanner(file)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		key, value, ok := strings.Cut(line, "=")
		if !ok {
			continue
		}
		key, value = strings.TrimSpace(key), strings.TrimSpace(value)
		if len(value) > 1 && ((value[0] == '"' && value[len(value)-1] == '"') || (value[0] == '\'' && value[len(value)-1] == '\'')) {
			value = value[1 : len(value)-1]
		}
		if key != "" && os.Getenv(key) == "" {
			if err := os.Setenv(key, value); err != nil {
				return err
			}
		}
	}
	return scanner.Err()
}

// sessionFromContext returns the session attached by the auth middleware.
func sessionFromContext(r *http.Request) sessionContext {
	session, _ := r.Context().Value(sessionKey{}).(sessionContext)
	return session
}

type sessionKey struct{}

// withSession attaches an authenticated session to the request context.
func withSession(r *http.Request, session sessionContext) *http.Request {
	return r.WithContext(context.WithValue(r.Context(), sessionKey{}, session))
}
