package main

import (
	"context"
	"crypto/subtle"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"strings"
	"time"
)

const referenceSessionCookieName = "koto_reference_session"
const referenceStateCookieName = "koto_reference_state"
const referenceSessionLifetime = 30 * 24 * time.Hour
const googleOAuthAuthorizeURL = "https://accounts.google.com/o/oauth2/v2/auth"
const googleOAuthTokenURL = "https://oauth2.googleapis.com/token"
const googleUserInfoURL = "https://openidconnect.googleapis.com/v1/userinfo"

type portfolioReference struct {
	ID             string   `json:"id"`
	AuthorName     string   `json:"authorName"`
	AuthorPicture  string   `json:"authorPicture"`
	Content        string   `json:"content"`
	CategoryIDs    []string `json:"categoryIds"`
	Visible        bool     `json:"visible"`
	ShowOnHomepage bool     `json:"showOnHomepage"`
	CreatedAt      string   `json:"createdAt,omitempty"`
	UpdatedAt      string   `json:"updatedAt,omitempty"`
}

type referenceSessionContext struct {
	OwnerID         int64
	ProviderSubject string
	AuthorName      string
	AuthorPicture   string
	CSRFToken       string
	SessionID       string
}

func initializeReferenceTables(db *sql.DB) error {
	const schema = `
CREATE TABLE IF NOT EXISTS portfolio_references (
  id TEXT PRIMARY KEY,
  owner_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider_subject TEXT NOT NULL,
  author_name TEXT NOT NULL,
  author_picture TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL,
  category_ids TEXT NOT NULL DEFAULT '[]',
  visible INTEGER NOT NULL DEFAULT 0,
  show_on_homepage INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(owner_user_id, provider_subject)
);
CREATE INDEX IF NOT EXISTS portfolio_references_owner_visibility
  ON portfolio_references(owner_user_id, visible, show_on_homepage);
CREATE TABLE IF NOT EXISTS reference_oauth_states (
  state_hash BLOB PRIMARY KEY,
  owner_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS reference_sessions (
  token_hash BLOB PRIMARY KEY,
  csrf_token TEXT NOT NULL,
  owner_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider_subject TEXT NOT NULL,
  author_name TEXT NOT NULL,
  author_picture TEXT NOT NULL DEFAULT '',
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS reference_sessions_expiry ON reference_sessions(expires_at);
`
	_, err := db.Exec(schema)
	return err
}

func (a *app) handleGoogleReferenceLogin(w http.ResponseWriter, r *http.Request) {
	clientID := strings.TrimSpace(os.Getenv("KOTO_GOOGLE_CLIENT_ID"))
	if clientID == "" || strings.TrimSpace(os.Getenv("KOTO_GOOGLE_CLIENT_SECRET")) == "" {
		writeError(w, http.StatusServiceUnavailable, "Google reference sign-in is not configured yet.")
		return
	}
	username := strings.TrimSpace(r.URL.Query().Get("portfolio"))
	if !validUsername(username) {
		writeError(w, http.StatusBadRequest, "The portfolio account is invalid.")
		return
	}
	var ownerID int64
	if err := a.db.QueryRow(`SELECT u.id FROM users u JOIN portfolios p ON p.user_id = u.id
WHERE u.username = ? COLLATE NOCASE`, username).Scan(&ownerID); errors.Is(err, sql.ErrNoRows) {
		writeError(w, http.StatusNotFound, "This portfolio could not be found.")
		return
	} else if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not start Google sign-in.")
		return
	}
	state, err := randomToken(32)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not start Google sign-in.")
		return
	}
	expires := time.Now().Add(10 * time.Minute).UTC()
	if _, err := a.db.Exec("INSERT INTO reference_oauth_states (state_hash, owner_user_id, expires_at) VALUES (?, ?, ?)",
		tokenHash(state), ownerID, expires.Format(time.RFC3339)); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not start Google sign-in.")
		return
	}
	http.SetCookie(w, &http.Cookie{
		Name: referenceStateCookieName, Value: state, Path: "/", HttpOnly: true,
		Secure: a.cookieSecure, SameSite: http.SameSiteLaxMode, Expires: expires, MaxAge: 600,
	})
	redirectURI, err := referenceOAuthRedirectURI()
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	authorizeURL, err := url.Parse(googleOAuthAuthorizeURL)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not start Google sign-in.")
		return
	}
	query := authorizeURL.Query()
	query.Set("client_id", clientID)
	query.Set("redirect_uri", redirectURI)
	query.Set("response_type", "code")
	query.Set("scope", "openid profile")
	query.Set("state", state)
	query.Set("prompt", "select_account")
	authorizeURL.RawQuery = query.Encode()
	http.Redirect(w, r, authorizeURL.String(), http.StatusFound)
}

func referenceOAuthRedirectURI() (string, error) {
	origin, err := url.Parse(strings.TrimSpace(envOr("KOTO_PUBLIC_ORIGIN", "https://www.yourkoto.com")))
	if err != nil || origin.Host == "" || origin.Path != "" || origin.RawPath != "" || origin.User != nil ||
		origin.RawQuery != "" || origin.ForceQuery || origin.Fragment != "" ||
		(origin.Scheme != "https" && !(origin.Scheme == "http" && (origin.Hostname() == "localhost" || origin.Hostname() == "127.0.0.1"))) {
		return "", errors.New("KOTO_PUBLIC_ORIGIN must be an HTTPS origin (or localhost during development).")
	}
	return strings.TrimRight(origin.String(), "/") + "/api/references/google/callback", nil
}

func (a *app) handleGoogleReferenceCallback(w http.ResponseWriter, r *http.Request) {
	state := r.URL.Query().Get("state")
	stateCookie, cookieErr := r.Cookie(referenceStateCookieName)
	if cookieErr != nil || state == "" || subtle.ConstantTimeCompare([]byte(state), []byte(stateCookie.Value)) != 1 {
		writeError(w, http.StatusBadRequest, "The Google sign-in could not be verified. Please try again.")
		return
	}
	var ownerID int64
	var expiresAt string
	if err := a.db.QueryRow("SELECT owner_user_id, expires_at FROM reference_oauth_states WHERE state_hash = ?", tokenHash(state)).Scan(&ownerID, &expiresAt); err != nil {
		writeError(w, http.StatusBadRequest, "The Google sign-in has expired. Please try again.")
		return
	}
	expires, err := time.Parse(time.RFC3339, expiresAt)
	if err != nil || !expires.After(time.Now()) {
		_, _ = a.db.Exec("DELETE FROM reference_oauth_states WHERE state_hash = ?", tokenHash(state))
		writeError(w, http.StatusBadRequest, "The Google sign-in has expired. Please try again.")
		return
	}
	if providerError := r.URL.Query().Get("error"); providerError != "" {
		_, _ = a.db.Exec("DELETE FROM reference_oauth_states WHERE state_hash = ?", tokenHash(state))
		writeError(w, http.StatusBadRequest, "Google sign-in was cancelled or declined.")
		return
	}
	code := strings.TrimSpace(r.URL.Query().Get("code"))
	if code == "" {
		writeError(w, http.StatusBadRequest, "Google did not return a sign-in code.")
		return
	}
	if _, err := a.db.Exec("DELETE FROM reference_oauth_states WHERE state_hash = ?", tokenHash(state)); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not complete Google sign-in.")
		return
	}
	http.SetCookie(w, &http.Cookie{Name: referenceStateCookieName, Value: "", Path: "/", HttpOnly: true, Secure: a.cookieSecure, SameSite: http.SameSiteLaxMode, MaxAge: -1})

	profile, err := exchangeGoogleCode(r.Context(), code)
	if err != nil {
		writeError(w, http.StatusBadGateway, "Google sign-in could not be completed. Please try again.")
		return
	}
	if profile.Subject == "" || len(profile.Subject) > 255 || profile.Name == "" || len([]rune(profile.Name)) > 200 {
		writeError(w, http.StatusBadGateway, "Google did not provide the profile details needed for a reference.")
		return
	}
	var username string
	if err := a.db.QueryRow("SELECT username FROM users WHERE id = ?", ownerID).Scan(&username); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not complete Google sign-in.")
		return
	}
	sessionToken, err := randomToken(32)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not complete Google sign-in.")
		return
	}
	csrfToken, err := randomToken(32)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not complete Google sign-in.")
		return
	}
	sessionExpiry := time.Now().Add(referenceSessionLifetime).UTC()
	if _, err := a.db.Exec(`INSERT INTO reference_sessions
(token_hash, csrf_token, owner_user_id, provider_subject, author_name, author_picture, expires_at)
VALUES (?, ?, ?, ?, ?, ?, ?)`, tokenHash(sessionToken), csrfToken, ownerID, profile.Subject, profile.Name, profile.Picture, sessionExpiry.Format(time.RFC3339)); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not complete Google sign-in.")
		return
	}
	http.SetCookie(w, &http.Cookie{
		Name: referenceSessionCookieName, Value: sessionToken, Path: "/", HttpOnly: true,
		Secure: a.cookieSecure, SameSite: http.SameSiteLaxMode, Expires: sessionExpiry, MaxAge: int(referenceSessionLifetime.Seconds()),
	})
	http.Redirect(w, r, "/"+url.PathEscape(username)+"/references", http.StatusSeeOther)
}

type googleReferenceProfile struct {
	Subject string `json:"sub"`
	Name    string `json:"name"`
	Picture string `json:"picture"`
}

func exchangeGoogleCode(ctx context.Context, code string) (googleReferenceProfile, error) {
	redirectURI, err := referenceOAuthRedirectURI()
	if err != nil {
		return googleReferenceProfile{}, err
	}
	form := url.Values{
		"code":          {code},
		"client_id":     {strings.TrimSpace(os.Getenv("KOTO_GOOGLE_CLIENT_ID"))},
		"client_secret": {strings.TrimSpace(os.Getenv("KOTO_GOOGLE_CLIENT_SECRET"))},
		"redirect_uri":  {redirectURI},
		"grant_type":    {"authorization_code"},
	}
	client := &http.Client{Timeout: 15 * time.Second}
	tokenRequest, err := http.NewRequestWithContext(ctx, http.MethodPost, googleOAuthTokenURL, strings.NewReader(form.Encode()))
	if err != nil {
		return googleReferenceProfile{}, err
	}
	tokenRequest.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	tokenResponse, err := client.Do(tokenRequest)
	if err != nil {
		return googleReferenceProfile{}, fmt.Errorf("exchange Google authorization code: %w", err)
	}
	defer tokenResponse.Body.Close()
	if tokenResponse.StatusCode != http.StatusOK {
		return googleReferenceProfile{}, fmt.Errorf("Google token endpoint returned %s", tokenResponse.Status)
	}
	var token struct {
		AccessToken string `json:"access_token"`
	}
	if err := json.NewDecoder(io.LimitReader(tokenResponse.Body, 1<<20)).Decode(&token); err != nil || token.AccessToken == "" {
		return googleReferenceProfile{}, errors.New("Google token response was invalid")
	}
	profileRequest, err := http.NewRequestWithContext(ctx, http.MethodGet, googleUserInfoURL, nil)
	if err != nil {
		return googleReferenceProfile{}, err
	}
	profileRequest.Header.Set("Authorization", "Bearer "+token.AccessToken)
	profileResponse, err := client.Do(profileRequest)
	if err != nil {
		return googleReferenceProfile{}, fmt.Errorf("load Google profile: %w", err)
	}
	defer profileResponse.Body.Close()
	if profileResponse.StatusCode != http.StatusOK {
		return googleReferenceProfile{}, fmt.Errorf("Google profile endpoint returned %s", profileResponse.Status)
	}
	var profile googleReferenceProfile
	if err := json.NewDecoder(io.LimitReader(profileResponse.Body, 1<<20)).Decode(&profile); err != nil {
		return googleReferenceProfile{}, err
	}
	if profile.Picture != "" {
		pictureURL, err := url.Parse(profile.Picture)
		if err != nil || pictureURL.Scheme != "https" || pictureURL.Host == "" {
			profile.Picture = ""
		}
	}
	return profile, nil
}

func (a *app) handleReferenceSession(w http.ResponseWriter, r *http.Request) {
	session, ok := a.referenceSessionFromRequest(r)
	if !ok {
		writeJSON(w, http.StatusOK, map[string]any{"authenticated": false})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"authenticated": true,
		"user":          map[string]string{"name": session.AuthorName, "picture": session.AuthorPicture},
		"csrfToken":     session.CSRFToken,
	})
}

func (a *app) handleReferenceLogout(w http.ResponseWriter, r *http.Request) {
	session := referenceSessionFromContext(r)
	if !a.validateReferenceCSRF(w, r, session) {
		return
	}
	if _, err := a.db.Exec("DELETE FROM reference_sessions WHERE token_hash = ?", tokenHash(session.SessionID)); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not end Google sign-in.")
		return
	}
	http.SetCookie(w, &http.Cookie{
		Name: referenceSessionCookieName, Value: "", Path: "/", HttpOnly: true,
		Secure: a.cookieSecure, SameSite: http.SameSiteLaxMode, MaxAge: -1,
	})
	w.WriteHeader(http.StatusNoContent)
}

func (a *app) requireReferenceAuth(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		session, ok := a.referenceSessionFromRequest(r)
		if !ok {
			writeError(w, http.StatusUnauthorized, "Sign in with Google to continue.")
			return
		}
		next(w, r.WithContext(context.WithValue(r.Context(), referenceSessionContextKey{}, session)))
	}
}

type referenceSessionContextKey struct{}

func referenceSessionFromContext(r *http.Request) referenceSessionContext {
	session, _ := r.Context().Value(referenceSessionContextKey{}).(referenceSessionContext)
	return session
}

func (a *app) referenceSessionFromRequest(r *http.Request) (referenceSessionContext, bool) {
	cookie, err := r.Cookie(referenceSessionCookieName)
	if err != nil || cookie.Value == "" {
		return referenceSessionContext{}, false
	}
	var session referenceSessionContext
	var expiresAt string
	err = a.db.QueryRow(`SELECT csrf_token, owner_user_id, provider_subject, author_name, author_picture, expires_at
FROM reference_sessions WHERE token_hash = ?`, tokenHash(cookie.Value)).Scan(
		&session.CSRFToken, &session.OwnerID, &session.ProviderSubject, &session.AuthorName, &session.AuthorPicture, &expiresAt)
	if err != nil {
		return referenceSessionContext{}, false
	}
	expires, err := time.Parse(time.RFC3339, expiresAt)
	if err != nil || !expires.After(time.Now()) {
		_, _ = a.db.Exec("DELETE FROM reference_sessions WHERE token_hash = ?", tokenHash(cookie.Value))
		return referenceSessionContext{}, false
	}
	session.SessionID = cookie.Value
	return session, true
}

func (a *app) validateReferenceCSRF(w http.ResponseWriter, r *http.Request, session referenceSessionContext) bool {
	if !a.sameOrigin(w, r) {
		return false
	}
	provided := r.Header.Get("X-CSRF-Token")
	if provided == "" || subtle.ConstantTimeCompare([]byte(provided), []byte(session.CSRFToken)) != 1 {
		writeError(w, http.StatusForbidden, "This request could not be verified. Refresh the page and try again.")
		return false
	}
	return true
}

func (a *app) ownerIDForUsername(w http.ResponseWriter, username string) (int64, bool) {
	var ownerID int64
	if !validUsername(username) {
		writeError(w, http.StatusNotFound, "Portfolio not found.")
		return 0, false
	}
	if err := a.db.QueryRow(`SELECT u.id FROM users u JOIN portfolios p ON p.user_id = u.id
WHERE u.username = ? COLLATE NOCASE`, username).Scan(&ownerID); errors.Is(err, sql.ErrNoRows) {
		writeError(w, http.StatusNotFound, "Portfolio not found.")
		return 0, false
	} else if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not load portfolio references.")
		return 0, false
	}
	return ownerID, true
}

func scanPortfolioReference(scanner interface{ Scan(...any) error }) (portfolioReference, error) {
	var item portfolioReference
	var categoryIDs string
	var visible, showOnHomepage int
	err := scanner.Scan(&item.ID, &item.AuthorName, &item.AuthorPicture, &item.Content, &categoryIDs, &visible, &showOnHomepage, &item.CreatedAt, &item.UpdatedAt)
	if err != nil {
		return portfolioReference{}, err
	}
	if err := json.Unmarshal([]byte(categoryIDs), &item.CategoryIDs); err != nil {
		return portfolioReference{}, err
	}
	item.Visible = visible != 0
	item.ShowOnHomepage = showOnHomepage != 0
	return item, nil
}

const referenceSelectColumns = `id, author_name, author_picture, content, category_ids, visible, show_on_homepage, created_at, updated_at`

func (a *app) recommendationsEnabled(ownerID int64) (bool, error) {
	var payload string
	if err := a.db.QueryRow("SELECT payload FROM portfolios WHERE user_id = ?", ownerID).Scan(&payload); err != nil {
		return false, err
	}
	var portfolio struct {
		Settings struct {
			ShowRecommendations *bool `json:"showRecommendations"`
		} `json:"settings"`
	}
	if err := json.Unmarshal([]byte(payload), &portfolio); err != nil {
		return false, err
	}
	return portfolio.Settings.ShowRecommendations == nil || *portfolio.Settings.ShowRecommendations, nil
}

func (a *app) handleGetPublicReferences(w http.ResponseWriter, r *http.Request) {
	ownerID, ok := a.ownerIDForUsername(w, r.PathValue("username"))
	if !ok {
		return
	}
	enabled, err := a.recommendationsEnabled(ownerID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not load portfolio recommendations settings.")
		return
	}
	if !enabled {
		writeJSON(w, http.StatusOK, []portfolioReference{})
		return
	}
	rows, err := a.db.Query(`SELECT `+referenceSelectColumns+` FROM portfolio_references
WHERE owner_user_id = ? AND visible = 1 ORDER BY show_on_homepage DESC, created_at DESC`, ownerID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not load portfolio references.")
		return
	}
	defer rows.Close()
	items := make([]portfolioReference, 0)
	for rows.Next() {
		item, err := scanPortfolioReference(rows)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "Could not read portfolio references.")
			return
		}
		items = append(items, item)
	}
	if err := rows.Err(); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not read portfolio references.")
		return
	}
	writeJSON(w, http.StatusOK, items)
}

func (a *app) handleGetPortfolioReferences(w http.ResponseWriter, r *http.Request) {
	session := sessionFromContext(r)
	rows, err := a.db.Query(`SELECT `+referenceSelectColumns+` FROM portfolio_references
WHERE owner_user_id = ? ORDER BY created_at DESC`, session.Account.ID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not load portfolio references.")
		return
	}
	defer rows.Close()
	items := make([]portfolioReference, 0)
	for rows.Next() {
		item, err := scanPortfolioReference(rows)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "Could not read portfolio references.")
			return
		}
		items = append(items, item)
	}
	if err := rows.Err(); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not read portfolio references.")
		return
	}
	writeJSON(w, http.StatusOK, items)
}

func (a *app) handleGetMyReference(w http.ResponseWriter, r *http.Request) {
	session := referenceSessionFromContext(r)
	ownerID, ok := a.ownerIDForUsername(w, r.PathValue("username"))
	if !ok {
		return
	}
	if ownerID != session.OwnerID {
		writeError(w, http.StatusForbidden, "This sign-in is for a different portfolio.")
		return
	}
	item, err := scanPortfolioReference(a.db.QueryRow(`SELECT `+referenceSelectColumns+` FROM portfolio_references
WHERE owner_user_id = ? AND provider_subject = ?`, ownerID, session.ProviderSubject))
	if errors.Is(err, sql.ErrNoRows) {
		writeJSON(w, http.StatusOK, map[string]any{"reference": nil})
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not load your reference.")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"reference": item})
}

func (a *app) handleSaveMyReference(w http.ResponseWriter, r *http.Request) {
	session := referenceSessionFromContext(r)
	if !a.validateReferenceCSRF(w, r, session) {
		return
	}
	ownerID, ok := a.ownerIDForUsername(w, r.PathValue("username"))
	if !ok {
		return
	}
	if ownerID != session.OwnerID {
		writeError(w, http.StatusForbidden, "This sign-in is for a different portfolio.")
		return
	}
	enabled, err := a.recommendationsEnabled(ownerID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not load portfolio recommendations settings.")
		return
	}
	if !enabled {
		writeError(w, http.StatusForbidden, "Recommendations are disabled for this portfolio.")
		return
	}
	var input struct {
		Content string `json:"content"`
	}
	if !decodeJSON(w, r, &input) {
		return
	}
	content := strings.TrimSpace(input.Content)
	if len([]rune(content)) < 20 || len([]rune(content)) > 5000 {
		writeError(w, http.StatusBadRequest, "References must be between 20 and 5,000 characters.")
		return
	}
	_, err = a.db.Exec(`INSERT INTO portfolio_references
(id, owner_user_id, provider_subject, author_name, author_picture, content)
VALUES (?, ?, ?, ?, ?, ?)
ON CONFLICT(owner_user_id, provider_subject) DO UPDATE SET
author_name = excluded.author_name, author_picture = excluded.author_picture,
content = excluded.content, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`,
		fmt.Sprintf("%x", tokenHash(fmt.Sprintf("%d:%s", ownerID, session.ProviderSubject))), ownerID, session.ProviderSubject, session.AuthorName, session.AuthorPicture, content)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not save your reference.")
		return
	}
	item, err := scanPortfolioReference(a.db.QueryRow(`SELECT `+referenceSelectColumns+` FROM portfolio_references
WHERE owner_user_id = ? AND provider_subject = ?`, ownerID, session.ProviderSubject))
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not load your saved reference.")
		return
	}
	writeJSON(w, http.StatusOK, item)
}

func (a *app) handleDeleteMyReference(w http.ResponseWriter, r *http.Request) {
	session := referenceSessionFromContext(r)
	if !a.validateReferenceCSRF(w, r, session) {
		return
	}
	ownerID, ok := a.ownerIDForUsername(w, r.PathValue("username"))
	if !ok {
		return
	}
	if ownerID != session.OwnerID {
		writeError(w, http.StatusForbidden, "This sign-in is for a different portfolio.")
		return
	}
	result, err := a.db.Exec("DELETE FROM portfolio_references WHERE owner_user_id = ? AND provider_subject = ?", ownerID, session.ProviderSubject)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not delete your reference.")
		return
	}
	count, err := result.RowsAffected()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not confirm reference deletion.")
		return
	}
	if count == 0 {
		writeError(w, http.StatusNotFound, "Your reference could not be found.")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (a *app) handleUpdatePortfolioReference(w http.ResponseWriter, r *http.Request) {
	session := sessionFromContext(r)
	if !a.validateCSRF(w, r, session) {
		return
	}
	id := strings.TrimSpace(r.PathValue("id"))
	var input struct {
		CategoryIDs    []string `json:"categoryIds"`
		Visible        bool     `json:"visible"`
		ShowOnHomepage bool     `json:"showOnHomepage"`
	}
	if !decodeJSON(w, r, &input) {
		return
	}
	var portfolioPayload string
	if err := a.db.QueryRow("SELECT payload FROM portfolios WHERE user_id = ?", session.Account.ID).Scan(&portfolioPayload); err != nil {
		writeError(w, http.StatusNotFound, "The portfolio has not been created yet.")
		return
	}
	var data struct {
		Categories []struct {
			ID string `json:"id"`
		} `json:"categories"`
	}
	if err := json.Unmarshal([]byte(portfolioPayload), &data); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not verify portfolio categories.")
		return
	}
	categorySet := make(map[string]struct{}, len(data.Categories))
	for _, category := range data.Categories {
		categorySet[category.ID] = struct{}{}
	}
	seen := make(map[string]struct{}, len(input.CategoryIDs))
	for _, id := range input.CategoryIDs {
		if _, exists := categorySet[id]; !exists {
			writeError(w, http.StatusBadRequest, "A reference is assigned to an unknown category.")
			return
		}
		if _, exists := seen[id]; exists {
			writeError(w, http.StatusBadRequest, "Reference category assignments must be unique.")
			return
		}
		seen[id] = struct{}{}
	}
	categoryJSON, err := json.Marshal(input.CategoryIDs)
	if err != nil {
		writeError(w, http.StatusBadRequest, "Reference category assignments are invalid.")
		return
	}
	result, err := a.db.Exec(`UPDATE portfolio_references SET category_ids = ?, visible = ?, show_on_homepage = ?,
updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ? AND owner_user_id = ?`,
		string(categoryJSON), input.Visible, input.ShowOnHomepage, id, session.Account.ID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not update this reference.")
		return
	}
	count, err := result.RowsAffected()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not confirm the reference update.")
		return
	}
	if count == 0 {
		writeError(w, http.StatusNotFound, "The reference could not be found.")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (a *app) handleDeletePortfolioReference(w http.ResponseWriter, r *http.Request) {
	session := sessionFromContext(r)
	if !a.validateCSRF(w, r, session) {
		return
	}
	result, err := a.db.Exec("DELETE FROM portfolio_references WHERE id = ? AND owner_user_id = ?", r.PathValue("id"), session.Account.ID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not delete this reference.")
		return
	}
	count, err := result.RowsAffected()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not confirm reference deletion.")
		return
	}
	if count == 0 {
		writeError(w, http.StatusNotFound, "The reference could not be found.")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
