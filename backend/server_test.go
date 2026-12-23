package main

import (
	"bytes"
	"database/sql"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"testing"
	"time"

	"golang.org/x/crypto/bcrypt"
)

// testApp starts a temporary server with isolated test accounts
func testApp(t *testing.T) (*app, *httptest.Server) {
	t.Helper()
	db, err := sql.Open("sqlite", filepath.Join(t.TempDir(), "koto.db"))
	if err != nil {
		t.Fatal(err)
	}
	db.SetMaxOpenConns(1)
	if err := initializeDatabase(db); err != nil {
		t.Fatal(err)
	}
	accounts := []bootstrapAccount{
		{key: "mie", username: "mie", password: "mie-test-password-2026"},
		{key: "manda", username: "manda", password: "manda-test-password-2026"},
		{key: "markus", username: "markus", password: "markus-test-password-2026"},
	}
	if err := provisionAccounts(db, accounts); err != nil {
		t.Fatal(err)
	}
	dummyPasswordHash, err = bcrypt.GenerateFromPassword([]byte("not-a-real-password"), bcrypt.MinCost)
	if err != nil {
		t.Fatal(err)
	}
	server := &app{
		db:           db,
		staticDir:    "../frontend/dist",
		loginLimiter: &loginRateLimiter{attempts: make(map[string][]time.Time)},
	}
	httpServer := httptest.NewServer(server.routes())
	t.Cleanup(func() {
		httpServer.Close()
		_ = db.Close()
	})
	return server, httpServer
}

func TestListenAddressUsesRenderPort(t *testing.T) {
	t.Setenv("KOTO_LISTEN_ADDR", "")
	t.Setenv("PORT", "10000")
	if got := listenAddress(); got != "0.0.0.0:10000" {
		t.Fatalf("listenAddress() = %q, want %q", got, "0.0.0.0:10000")
	}

	t.Setenv("KOTO_LISTEN_ADDR", "127.0.0.1:8081")
	if got := listenAddress(); got != "127.0.0.1:8081" {
		t.Fatalf("listenAddress() with explicit address = %q, want %q", got, "127.0.0.1:8081")
	}
}

// loginForTest signs in and returns the session cookie and CSRF token
func loginForTest(t *testing.T, server *httptest.Server, username, password string) (*http.Cookie, string) {
	t.Helper()
	body, _ := json.Marshal(map[string]string{"username": username, "password": password})
	request, _ := http.NewRequest(http.MethodPost, server.URL+"/api/auth/login", bytes.NewReader(body))
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Origin", server.URL)
	response, err := http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	defer response.Body.Close()
	if response.StatusCode != http.StatusOK {
		t.Fatalf("login status = %d", response.StatusCode)
	}
	var result struct {
		CSRFToken string `json:"csrfToken"`
	}
	if err := json.NewDecoder(response.Body).Decode(&result); err != nil {
		t.Fatal(err)
	}
	cookie := response.Cookies()[0]
	if !cookie.HttpOnly || cookie.SameSite != http.SameSiteLaxMode {
		t.Fatalf("session cookie is not protected: %#v", cookie)
	}
	return cookie, result.CSRFToken
}

func TestPortfolioSaveAllowsPayloadsAboveDefaultRequestLimit(t *testing.T) {
	_, server := testApp(t)
	cookie, csrf := loginForTest(t, server, "mie", "mie-test-password-2026")

	payload := append([]byte(`{"portfolio":{"settings":{"large":"`), bytes.Repeat([]byte("x"), maxRequestBytes+1)...)
	payload = append(payload, []byte(`"},"categories":[],"projects":[],"projectTemplates":[]}}`)...)
	request, err := http.NewRequest(http.MethodPut, server.URL+"/api/portfolio", bytes.NewReader(payload))
	if err != nil {
		t.Fatal(err)
	}
	request.AddCookie(cookie)
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Origin", server.URL)
	request.Header.Set("X-CSRF-Token", csrf)

	response, err := http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	response.Body.Close()
	if response.StatusCode != http.StatusNoContent {
		t.Fatalf("portfolio save status for payload larger than default limit = %d, want %d", response.StatusCode, http.StatusNoContent)
	}
}

func TestPortfolioAuthenticationOwnershipAndAccountRename(t *testing.T) {
	_, server := testApp(t)
	mieCookie, mieCSRF := loginForTest(t, server, "mie", "mie-test-password-2026")
	mandaCookie, _ := loginForTest(t, server, "manda", "manda-test-password-2026")

	unauthorized, err := http.Get(server.URL + "/api/portfolio")
	if err != nil {
		t.Fatal(err)
	}
	unauthorized.Body.Close()
	if unauthorized.StatusCode != http.StatusUnauthorized {
		t.Fatalf("unauthorized portfolio status = %d", unauthorized.StatusCode)
	}

	payload := []byte(`{"portfolio":{"settings":{},"categories":[],"projects":[],"projectTemplates":[]}}`)
	request, _ := http.NewRequest(http.MethodPut, server.URL+"/api/portfolio", bytes.NewReader(payload))
	request.AddCookie(mieCookie)
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Origin", server.URL)
	request.Header.Set("X-CSRF-Token", mieCSRF)
	response, err := http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	response.Body.Close()
	if response.StatusCode != http.StatusNoContent {
		t.Fatalf("save portfolio status = %d", response.StatusCode)
	}

	public, err := http.Get(server.URL + "/api/portfolios/mie")
	if err != nil {
		t.Fatal(err)
	}
	defer public.Body.Close()
	if public.StatusCode != http.StatusOK {
		t.Fatalf("public portfolio status = %d", public.StatusCode)
	}
	var saved map[string]json.RawMessage
	if err := json.NewDecoder(public.Body).Decode(&saved); err != nil {
		t.Fatal(err)
	}
	var settings map[string]string
	if err := json.Unmarshal(saved["settings"], &settings); err != nil {
		t.Fatal(err)
	}
	if settings["portfolioPath"] != "mie" {
		t.Fatalf("portfolio path = %q", settings["portfolioPath"])
	}

	otherPortfolio, _ := http.NewRequest(http.MethodGet, server.URL+"/api/portfolio", nil)
	otherPortfolio.AddCookie(mandaCookie)
	response, err = http.DefaultClient.Do(otherPortfolio)
	if err != nil {
		t.Fatal(err)
	}
	defer response.Body.Close()
	var empty struct {
		Portfolio any `json:"portfolio"`
	}
	if err := json.NewDecoder(response.Body).Decode(&empty); err != nil {
		t.Fatal(err)
	}
	if response.StatusCode != http.StatusOK || empty.Portfolio != nil {
		t.Fatalf("Manda received another user's portfolio: status=%d body=%#v", response.StatusCode, empty)
	}

	profile, _ := json.Marshal(map[string]string{
		"username": "mie-new", "email": "mie@example.com", "currentPassword": "mie-test-password-2026",
	})
	request, _ = http.NewRequest(http.MethodPost, server.URL+"/api/profile", bytes.NewReader(profile))
	request.AddCookie(mieCookie)
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Origin", server.URL)
	request.Header.Set("X-CSRF-Token", mieCSRF)
	response, err = http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	response.Body.Close()
	if response.StatusCode != http.StatusOK {
		t.Fatalf("profile update status = %d", response.StatusCode)
	}
	renamed, err := http.Get(server.URL + "/api/portfolios/mie-new")
	if err != nil {
		t.Fatal(err)
	}
	defer renamed.Body.Close()
	if renamed.StatusCode != http.StatusOK {
		t.Fatalf("renamed public portfolio status = %d", renamed.StatusCode)
	}
}

func TestPortfolioPatchPreservesUnchangedDataAndUsesETags(t *testing.T) {
	_, server := testApp(t)
	cookie, csrf := loginForTest(t, server, "mie", "mie-test-password-2026")

	payload := []byte(`{"portfolio":{"settings":{"theme":"original"},"categories":[],"projects":[{"id":"project-1","title":"Keep this project"}],"projectTemplates":[]}}`)
	request, _ := http.NewRequest(http.MethodPut, server.URL+"/api/portfolio", bytes.NewReader(payload))
	request.AddCookie(cookie)
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Origin", server.URL)
	request.Header.Set("X-CSRF-Token", csrf)
	response, err := http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	response.Body.Close()
	if response.StatusCode != http.StatusNoContent {
		t.Fatalf("initial portfolio save status = %d", response.StatusCode)
	}

	publicURL := server.URL + "/api/portfolios/mie"
	response, err = http.Get(publicURL)
	if err != nil {
		t.Fatal(err)
	}
	response.Body.Close()
	if response.StatusCode != http.StatusOK {
		t.Fatalf("initial public portfolio status = %d", response.StatusCode)
	}
	initialETag := response.Header.Get("ETag")
	if initialETag == "" || response.Header.Get("Cache-Control") == "" {
		t.Fatal("public portfolio response is missing cache validators")
	}
	conditional, _ := http.NewRequest(http.MethodGet, publicURL, nil)
	conditional.Header.Set("If-None-Match", initialETag)
	response, err = http.DefaultClient.Do(conditional)
	if err != nil {
		t.Fatal(err)
	}
	response.Body.Close()
	if response.StatusCode != http.StatusNotModified {
		t.Fatalf("matching ETag status = %d, want %d", response.StatusCode, http.StatusNotModified)
	}

	patch := []byte(`{"settings":{"theme":"updated"}}`)
	request, _ = http.NewRequest(http.MethodPatch, server.URL+"/api/portfolio", bytes.NewReader(patch))
	request.AddCookie(cookie)
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Origin", server.URL)
	request.Header.Set("X-CSRF-Token", csrf)
	response, err = http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	response.Body.Close()
	if response.StatusCode != http.StatusNoContent {
		t.Fatalf("portfolio patch status = %d", response.StatusCode)
	}

	response, err = http.Get(publicURL)
	if err != nil {
		t.Fatal(err)
	}
	defer response.Body.Close()
	if response.StatusCode != http.StatusOK {
		t.Fatalf("updated public portfolio status = %d", response.StatusCode)
	}
	if response.Header.Get("ETag") == initialETag {
		t.Fatal("portfolio update did not change its ETag")
	}
	var saved struct {
		Settings map[string]string `json:"settings"`
		Projects []struct {
			Title string `json:"title"`
		} `json:"projects"`
	}
	if err := json.NewDecoder(response.Body).Decode(&saved); err != nil {
		t.Fatal(err)
	}
	if saved.Settings["theme"] != "updated" || saved.Settings["portfolioPath"] != "mie" {
		t.Fatalf("settings after patch = %#v", saved.Settings)
	}
	if len(saved.Projects) != 1 || saved.Projects[0].Title != "Keep this project" {
		t.Fatalf("projects were not preserved by settings patch: %#v", saved.Projects)
	}
}

func TestAppearanceTemplateCRUDUsesSeparateStorage(t *testing.T) {
	app, server := testApp(t)
	cookie, csrf := loginForTest(t, server, "mie", "mie-test-password-2026")

	payload := []byte(`{"portfolio":{"settings":{},"categories":[],"projects":[],"projectTemplates":[],"appearanceTemplates":[{"id":"keep","name":"Keep name","settings":{"background":"#111111","typeScale":1}},{"id":"other","name":"Other theme","settings":{"background":"#222222"}}]}}`)
	request, _ := http.NewRequest(http.MethodPut, server.URL+"/api/portfolio", bytes.NewReader(payload))
	request.AddCookie(cookie)
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Origin", server.URL)
	request.Header.Set("X-CSRF-Token", csrf)
	response, err := http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	response.Body.Close()
	if response.StatusCode != http.StatusNoContent {
		t.Fatalf("initial portfolio save status = %d", response.StatusCode)
	}

	var originalPayload string
	if err := app.db.QueryRow("SELECT payload FROM portfolios WHERE user_id = 1").Scan(&originalPayload); err != nil {
		t.Fatal(err)
	}
	if bytes.Contains([]byte(originalPayload), []byte(`"appearanceTemplates"`)) {
		t.Fatal("appearance templates were stored in the portfolio payload")
	}

	update := []byte(`{"name":"Keep name","position":0,"settings":{"background":"#abcdef","typeScale":1.1,"portfolioPath":"must-not-overwrite-account-path"}}`)
	request, _ = http.NewRequest(http.MethodPut, server.URL+"/api/appearance-templates/keep", bytes.NewReader(update))
	request.AddCookie(cookie)
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Origin", server.URL)
	request.Header.Set("X-CSRF-Token", csrf)
	response, err = http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	response.Body.Close()
	if response.StatusCode != http.StatusNoContent {
		t.Fatalf("appearance template update status = %d", response.StatusCode)
	}

	if err := app.db.QueryRow("SELECT payload FROM portfolios WHERE user_id = 1").Scan(&originalPayload); err != nil {
		t.Fatal(err)
	}
	if bytes.Contains([]byte(originalPayload), []byte(`"appearanceTemplates"`)) {
		t.Fatal("appearance template update wrote into the portfolio payload")
	}

	ownRequest, _ := http.NewRequest(http.MethodGet, server.URL+"/api/portfolio", nil)
	ownRequest.AddCookie(cookie)
	response, err = http.DefaultClient.Do(ownRequest)
	if err != nil {
		t.Fatal(err)
	}
	var saved struct {
		Portfolio struct {
			AppearanceTemplates []struct {
				ID       string         `json:"id"`
				Name     string         `json:"name"`
				Settings map[string]any `json:"settings"`
			} `json:"appearanceTemplates"`
		} `json:"portfolio"`
	}
	if err := json.NewDecoder(response.Body).Decode(&saved); err != nil {
		t.Fatal(err)
	}
	response.Body.Close()
	if len(saved.Portfolio.AppearanceTemplates) != 2 {
		t.Fatalf("appearance template count = %d, want 2", len(saved.Portfolio.AppearanceTemplates))
	}
	updated := saved.Portfolio.AppearanceTemplates[0]
	if updated.ID != "keep" || updated.Name != "Keep name" || updated.Settings["background"] != "#abcdef" || updated.Settings["typeScale"] != 1.1 {
		t.Fatalf("updated appearance template = %#v", updated)
	}
	unchanged := saved.Portfolio.AppearanceTemplates[1]
	if unchanged.ID != "other" || unchanged.Name != "Other theme" || unchanged.Settings["background"] != "#222222" {
		t.Fatalf("unrelated appearance template was changed: %#v", unchanged)
	}

	create := []byte(`{"name":"New theme","position":2,"settings":{"background":"#333333"}}`)
	request, _ = http.NewRequest(http.MethodPut, server.URL+"/api/appearance-templates/new", bytes.NewReader(create))
	request.AddCookie(cookie)
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Origin", server.URL)
	request.Header.Set("X-CSRF-Token", csrf)
	response, err = http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	response.Body.Close()
	if response.StatusCode != http.StatusNoContent {
		t.Fatalf("new appearance template creation status = %d", response.StatusCode)
	}

	ownRequest, _ = http.NewRequest(http.MethodGet, server.URL+"/api/portfolio", nil)
	ownRequest.AddCookie(cookie)
	response, err = http.DefaultClient.Do(ownRequest)
	if err != nil {
		t.Fatal(err)
	}
	if err := json.NewDecoder(response.Body).Decode(&saved); err != nil {
		t.Fatal(err)
	}
	response.Body.Close()
	if got := len(saved.Portfolio.AppearanceTemplates); got != 3 {
		t.Fatalf("appearance template count after create = %d, want 3", got)
	}
	created := saved.Portfolio.AppearanceTemplates[2]
	if created.ID != "new" || created.Name != "New theme" || created.Settings["background"] != "#333333" {
		t.Fatalf("created appearance template = %#v", created)
	}

	public, err := http.Get(server.URL + "/api/portfolios/mie")
	if err != nil {
		t.Fatal(err)
	}
	var publicPortfolio map[string]json.RawMessage
	if err := json.NewDecoder(public.Body).Decode(&publicPortfolio); err != nil {
		t.Fatal(err)
	}
	public.Body.Close()
	if _, exists := publicPortfolio["appearanceTemplates"]; exists {
		t.Fatal("public portfolio included private appearance templates")
	}

	otherCookie, otherCSRF := loginForTest(t, server, "manda", "manda-test-password-2026")
	deleteRequest, _ := http.NewRequest(http.MethodDelete, server.URL+"/api/appearance-templates/keep", nil)
	deleteRequest.AddCookie(otherCookie)
	deleteRequest.Header.Set("Origin", server.URL)
	deleteRequest.Header.Set("X-CSRF-Token", otherCSRF)
	response, err = http.DefaultClient.Do(deleteRequest)
	if err != nil {
		t.Fatal(err)
	}
	response.Body.Close()
	if response.StatusCode != http.StatusNotFound {
		t.Fatalf("deleting another user's appearance template status = %d, want 404", response.StatusCode)
	}

	deleteRequest, _ = http.NewRequest(http.MethodDelete, server.URL+"/api/appearance-templates/keep", nil)
	deleteRequest.AddCookie(cookie)
	deleteRequest.Header.Set("Origin", server.URL)
	deleteRequest.Header.Set("X-CSRF-Token", csrf)
	response, err = http.DefaultClient.Do(deleteRequest)
	if err != nil {
		t.Fatal(err)
	}
	response.Body.Close()
	if response.StatusCode != http.StatusNoContent {
		t.Fatalf("appearance template delete status = %d", response.StatusCode)
	}
}

func TestAppearanceTemplateMigrationMovesLegacyTemplates(t *testing.T) {
	app, _ := testApp(t)
	legacy := `{"settings":{},"projects":[],"categories":[],"appearanceTemplates":[{"id":"legacy","name":"Legacy","settings":{"theme":"old"}}]}`
	if _, err := app.db.Exec("INSERT INTO portfolios (user_id, payload) VALUES (1, ?)", legacy); err != nil {
		t.Fatal(err)
	}
	if _, err := app.db.Exec("DELETE FROM schema_migrations WHERE version = 1"); err != nil {
		t.Fatal(err)
	}
	if err := initializeDatabase(app.db); err != nil {
		t.Fatal(err)
	}
	var storedName, storedSettings string
	if err := app.db.QueryRow("SELECT name, settings FROM appearance_templates WHERE user_id = 1 AND template_id = 'legacy'").Scan(&storedName, &storedSettings); err != nil {
		t.Fatal(err)
	}
	if storedName != "Legacy" || storedSettings != `{"theme":"old"}` {
		t.Fatalf("migrated template = name %q settings %s", storedName, storedSettings)
	}
	var migratedPayload string
	if err := app.db.QueryRow("SELECT payload FROM portfolios WHERE user_id = 1").Scan(&migratedPayload); err != nil {
		t.Fatal(err)
	}
	if bytes.Contains([]byte(migratedPayload), []byte(`"appearanceTemplates"`)) {
		t.Fatal("legacy appearance templates remain in the portfolio payload")
	}
}

func TestMutationsRequireOriginAndCSRF(t *testing.T) {
	_, server := testApp(t)
	cookie, _ := loginForTest(t, server, "mie", "mie-test-password-2026")
	request, _ := http.NewRequest(http.MethodPut, server.URL+"/api/portfolio", bytes.NewReader([]byte(`{"portfolio":{}}`)))
	request.AddCookie(cookie)
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Origin", server.URL)
	response, err := http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	response.Body.Close()
	if response.StatusCode != http.StatusForbidden {
		t.Fatalf("missing CSRF token status = %d", response.StatusCode)
	}
}

func TestLogoutEndsAuthenticatedSession(t *testing.T) {
	_, server := testApp(t)
	unauthenticatedRequest, _ := http.NewRequest(http.MethodPost, server.URL+"/api/auth/logout", nil)
	unauthenticatedResponse, err := http.DefaultClient.Do(unauthenticatedRequest)
	if err != nil {
		t.Fatal(err)
	}
	unauthenticatedResponse.Body.Close()
	if unauthenticatedResponse.StatusCode != http.StatusUnauthorized {
		t.Fatalf("unauthenticated logout status = %d, want %d", unauthenticatedResponse.StatusCode, http.StatusUnauthorized)
	}

	cookie, csrf := loginForTest(t, server, "mie", "mie-test-password-2026")
	request, _ := http.NewRequest(http.MethodPost, server.URL+"/api/auth/logout", nil)
	request.AddCookie(cookie)
	request.Header.Set("Origin", server.URL)
	request.Header.Set("X-CSRF-Token", csrf)
	response, err := http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	response.Body.Close()
	if response.StatusCode != http.StatusNoContent {
		t.Fatalf("logout status = %d, want %d", response.StatusCode, http.StatusNoContent)
	}
	cookies := response.Cookies()
	if len(cookies) == 0 {
		t.Fatal("logout did not set a cookie-clearing response")
	}
	clearedCookie := cookies[0]
	if clearedCookie.Name != sessionCookieName || clearedCookie.MaxAge != -1 {
		t.Fatalf("logout did not clear the session cookie: %#v", clearedCookie)
	}

	request, _ = http.NewRequest(http.MethodGet, server.URL+"/api/portfolio", nil)
	request.AddCookie(cookie)
	response, err = http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	response.Body.Close()
	if response.StatusCode != http.StatusUnauthorized {
		t.Fatalf("portfolio status after logout = %d, want %d", response.StatusCode, http.StatusUnauthorized)
	}
}

func TestLoginRateLimit(t *testing.T) {
	limiter := &loginRateLimiter{attempts: make(map[string][]time.Time)}
	now := time.Now()
	for attempt := 0; attempt < 5; attempt++ {
		if !limiter.allow("192.0.2.1", now) {
			t.Fatalf("attempt %d unexpectedly blocked", attempt+1)
		}
	}
	if limiter.allow("192.0.2.1", now) {
		t.Fatal("sixth attempt was not blocked")
	}
	if !limiter.allow("192.0.2.2", now) {
		t.Fatal("independent IP was blocked")
	}
}
