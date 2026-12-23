package main

import (
	"encoding/base64"
	"encoding/json"
	"net/http"
	"strings"
)

const publicGalleryImageMaxBytes = 250 * 1024

type publicPortfolioCard struct {
	Username     string `json:"username"`
	Title        string `json:"title"`
	Description  string `json:"description"`
	Image        string `json:"image"`
	ProjectCount int    `json:"projectCount"`
}

type publicHomeResponse struct {
	Portfolios int                   `json:"portfolios"`
	Projects   int                   `json:"projects"`
	Categories int                   `json:"categories"`
	Gallery    []publicPortfolioCard `json:"gallery"`
}

func (a *app) handlePublicHome(w http.ResponseWriter, r *http.Request) {
	var stats publicHomeResponse
	err := a.db.QueryRow(`SELECT COUNT(*),
COALESCE(SUM(json_array_length(payload, '$.projects')), 0),
COALESCE(SUM(json_array_length(payload, '$.categories')), 0)
FROM portfolios
WHERE json_valid(payload)`).Scan(&stats.Portfolios, &stats.Projects, &stats.Categories)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not load portfolio showcase statistics.")
		return
	}

	rows, err := a.db.Query(`SELECT u.username, p.payload FROM portfolios p
JOIN users u ON u.id = p.user_id ORDER BY p.updated_at DESC, u.username COLLATE NOCASE LIMIT 16`)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not load the portfolio showcase.")
		return
	}
	defer rows.Close()
	stats.Gallery = make([]publicPortfolioCard, 0)
	for rows.Next() {
		var username, payload string
		if err := rows.Scan(&username, &payload); err != nil {
			writeError(w, http.StatusInternalServerError, "Could not read the portfolio showcase.")
			return
		}
		var portfolio struct {
			Settings struct {
				Title           string `json:"title"`
				HeroDescription string `json:"heroDescription"`
				Subtitle        string `json:"subtitle"`
				HomepageBanner  string `json:"homepageBanner"`
				ProfilePicture  string `json:"profilePicture"`
			} `json:"settings"`
			Projects []struct {
				Cover string `json:"cover"`
			} `json:"projects"`
		}
		if err := json.Unmarshal([]byte(payload), &portfolio); err != nil {
			continue
		}
		image := safeGalleryImage(portfolio.Settings.HomepageBanner, portfolio.Settings.ProfilePicture)
		if image == "" && len(portfolio.Projects) > 0 {
			image = safeGalleryImage(portfolio.Projects[0].Cover)
		}
		projectCount := len(portfolio.Projects)
		description := strings.TrimSpace(portfolio.Settings.HeroDescription)
		if description == "" {
			description = strings.TrimSpace(portfolio.Settings.Subtitle)
		}
		stats.Gallery = append(stats.Gallery, publicPortfolioCard{
			Username: username, Title: firstNonEmpty(strings.TrimSpace(portfolio.Settings.Title), username),
			Description: description, Image: image, ProjectCount: projectCount,
		})
	}
	if err := rows.Err(); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not read the portfolio showcase.")
		return
	}
	writeJSON(w, http.StatusOK, stats)
}

func safeGalleryImage(candidates ...string) string {
	for _, candidate := range candidates {
		if len(candidate) == 0 || len(candidate) > publicGalleryImageMaxBytes || !strings.HasPrefix(candidate, "data:image/") {
			continue
		}
		separator := strings.IndexByte(candidate, ',')
		if separator < 0 || separator > 100 {
			continue
		}
		header := candidate[:separator]
		if !strings.HasSuffix(header, ";base64") {
			continue
		}
		switch strings.TrimSuffix(strings.TrimPrefix(header, "data:"), ";base64") {
		case "image/png", "image/jpeg", "image/gif", "image/webp":
		default:
			continue
		}
		if _, err := base64.StdEncoding.Strict().DecodeString(candidate[separator+1:]); err != nil {
			continue
		}
		return candidate
	}
	return ""
}

func firstNonEmpty(values ...string) string {
	for _, value := range values {
		if value != "" {
			return value
		}
	}
	return ""
}
