import "./style.css";
import { createStarterPortfolio, normalizePortfolio } from "./domain/portfolio";
import { parsePublicRoute, renderPublicView, bindPublicContact, bindPublicProjects } from "./features/public/public-view";
import { startEditor } from "./features/editor/editor";
import {
  ApiError,
  getPublicHomeData,
  getMyReference,
  getOwnPortfolio,
  getPortfolioReferences,
  getPublicPortfolio,
  getPublicReferences,
  getReferenceSession,
  getSession,
  login,
  savePortfolio,
  type Account,
  type PublicHomeData,
} from "./shared/api";
import { bindReferencesPage, renderReferencesPage } from "./features/public/references-page";
import { applyPublicTheme } from "./features/public/public-view";
import { escapeHtml } from "./shared/html";
import * as authStyles from "./shared/styles/auth";
import * as buttonStyles from "./shared/styles/buttons";
import * as commonStyles from "./shared/styles/common";

const app = document.querySelector<HTMLDivElement>("#app")!;

// show a simple message when a route cannot open
function renderMessage(title: string, message: string): void {
  app.innerHTML = `
    <main class="auth-page [min-height:100dvh] [display:grid] [place-items:center] [padding:28px_18px] [background:#f5f4f1]">
      <section class="${authStyles.authCardClasses}">
        <a class="${commonStyles.wordmarkClasses}" href="/login">koto</a>
        <h1>${escapeHtml(title)}</h1>
        <p>${escapeHtml(message)}</p>
        <a class="${buttonStyles.quietButtonClasses}" href="/login">Go to login</a>
      </section>
    </main>
  `;
}

// draw the login form and handle sign in
function renderLogin(error = ""): void {
  const next = new URLSearchParams(location.search).get("next") ?? "";
  const safeNext = next.startsWith("/edit/") ? next : "";
  app.innerHTML = `<main class="auth-page [min-height:100dvh] [display:grid] [place-items:center] [padding:28px_18px] [background:#f5f4f1]"><section class="${authStyles.authCardClasses}" aria-labelledby="login-title">
    <a class="${commonStyles.wordmarkClasses}" href="/login" aria-label="Koto home">koto</a>
    <h1 id="login-title">Welcome back</h1>
    <p>Sign in to edit your portfolio.</p>
    ${error ? `<p class="auth-error [margin:0] [padding:10px_12px] [border:1px_solid_#ecc8c2] [border-radius:6px] [background:#fff4f1] [color:#943d36]" role="alert">${escapeHtml(error)}</p>` : ""}
    <form data-form="login">
      <label>Username<input name="username" autocomplete="username" required autofocus /></label>
      <label>Password<input name="password" type="password" autocomplete="current-password" required /></label>
      <button class="${buttonStyles.primaryButtonClasses}" type="submit">Log in</button>
    </form>
  </section></main>`;
  app.querySelector<HTMLFormElement>('[data-form="login"]')?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!(form instanceof HTMLFormElement)) return;
    const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    const username = form.querySelector<HTMLInputElement>('[name="username"]')?.value ?? "";
    const password = form.querySelector<HTMLInputElement>('[name="password"]')?.value ?? "";
    if (submit) {
      submit.disabled = true;
      submit.textContent = "Signing in…";
    }
    try {
      const account = await login(username, password);
      location.assign(safeNext || `/edit/${encodeURIComponent(account.username)}`);
    } catch (loginError) {
      renderLogin(loginError instanceof Error ? loginError.message : "Could not sign in.");
      const usernameInput = app.querySelector<HTMLInputElement>('[name="username"]');
      if (usernameInput) usernameInput.value = username;
      app.querySelector<HTMLInputElement>('[name="password"]')?.focus();
    }
  });
}

// explain when the API is unavailable
function showBackendError(error: unknown): void {
  renderMessage("Koto is not connected.", error instanceof ApiError
    ? error.message
    : "The backend could not be reached. Start the Koto server and try again.");
}

function renderMarketingHome(data: PublicHomeData | null): void {
  const portfolioCards = (data?.gallery ?? []).map((portfolio) => `
    <a class="marketing-portfolio-card" href="/${encodeURIComponent(portfolio.username)}" aria-label="View ${escapeHtml(portfolio.title)}'s portfolio">
      <span class="marketing-portfolio-image ${portfolio.image ? "" : "is-placeholder"}" ${portfolio.image ? `style="background-image:url('${escapeHtml(portfolio.image)}')"` : ""}></span>
      <span class="marketing-portfolio-copy"><b>${escapeHtml(portfolio.title)}</b><span>${escapeHtml(portfolio.description || `${portfolio.projectCount} projects`)}</span><small>${portfolio.projectCount} ${portfolio.projectCount === 1 ? "project" : "projects"} · View portfolio ↗</small></span>
    </a>
  `).join("");
  app.innerHTML = `
    <main class="koto-home [min-height:100dvh] [background:#f5f4f1] [color:#302c28]">
      <header class="[display:flex] [justify-content:space-between] [align-items:center] [padding:22px_clamp(20px,_6vw,_88px)]">
        <a class="${commonStyles.wordmarkClasses}" href="/" aria-label="Koto home">koto</a>
        <nav class="marketing-nav"><a href="#showcase">Explore portfolios</a><a href="/privacy_policy">Privacy</a><a class="${buttonStyles.quietButtonClasses}" href="/login">Portfolio editor</a></nav>
      </header>
      <section class="[max-width:1120px] [margin:0_auto] [padding:clamp(72px,_12vw,_150px)_24px_92px]">
        <p class="[margin:0_0_18px] [color:#746c62] [font-size:12px] [letter-spacing:.14em] [text-transform:uppercase]">A flexible home for your work</p>
        <h1 class="[max-width:850px] [margin:0] [font-family:var(--serif)] [font-size:clamp(48px,_9vw,_100px)] [font-weight:400] [line-height:.98]">Make your work feel at home.</h1>
        <p class="[max-width:650px] [margin:25px_0_0] [color:#746c62] [font-size:16px] [line-height:1.75]">Koto is a portfolio builder for bringing projects, experience, skills, and the story behind them together. Choose your colors and layouts, shape each page, and share one clear link—without building a site from scratch.</p>
        <div class="[display:flex] [flex-wrap:wrap] [align-items:center] [gap:12px] [margin-top:30px]">
          <a class="${buttonStyles.primaryButtonClasses}" href="/login">Create your portfolio <span>→</span></a>
          <span class="[padding:8px_12px] [border:1px_solid_#ded9d2] [border-radius:999px] [color:#746c62] [font-size:10px]">Open beta · Still growing</span>
        </div>
      </section>
      <section class="marketing-statistics" aria-label="Koto portfolio statistics">
        <article><strong>${data?.portfolios ?? "—"}</strong><span>published portfolios</span></article>
        <article><strong>${data?.projects ?? "—"}</strong><span>projects shared</span></article>
        <article><strong>${data?.categories ?? "—"}</strong><span>creative collections</span></article>
      </section>
      <section id="showcase" class="marketing-showcase">
        <div class="marketing-section-heading"><div><p>Made with Koto</p><h2>A quick look around</h2><span>These publicly shared portfolios show some of the different ways Koto can be used.</span></div><a href="/login">Make one of your own ↗</a></div>
        ${portfolioCards ? `<div class="marketing-gallery" aria-label="Portfolio gallery">${portfolioCards}</div>` : `<div class="marketing-gallery-empty">${data ? "The first public portfolio showcase is on its way." : "Portfolio examples are temporarily unavailable. Please try again shortly."}</div>`}
      </section>
      <section class="marketing-how">
        <div><p class="marketing-kicker">A little structure, lots of room</p><h2>Your work deserves more than a list of links.</h2><p>Build a portfolio that brings your projects and experience into context—then adjust the way it looks as your work evolves.</p><a class="${buttonStyles.primaryButtonClasses}" href="/login">Explore the editor <span>→</span></a></div>
        <div class="marketing-feature-list">
          <article><b>01 · Curate</b><h3>Show the work that matters</h3><p>Build project stories, organize them into categories, and highlight selected work.</p></article>
          <article><b>02 · Shape</b><h3>Make the pages yours</h3><p>Adjust colors, navigation, layouts, typography, and the sections you want to show.</p></article>
          <article><b>03 · Share</b><h3>Keep it all in one place</h3><p>Present projects, skills, education, experience, and recommendations on your own portfolio.</p></article>
        </div>
      </section>
      <section class="marketing-privacy-notice"><b>Privacy matters.</b> Reference writers use Google sign-in to share a public profile name and photo with a recommendation. Koto does not request Google email data. Learn more in our <a href="/privacy_policy">Privacy Policy</a> and <a href="/terms_of_service">Terms of Service</a>.</section>
      <footer class="marketing-footer"><a class="${commonStyles.wordmarkClasses}" href="/">koto</a><span>Koto is in beta. Features and availability may change as it develops.</span><nav><a href="/privacy_policy">Privacy Policy</a><a href="/terms_of_service">Terms of Service</a><a href="/login">Portfolio editor</a></nav></footer>
    </main>
  `;
}

function renderLegalPage(page: "privacy_policy" | "terms_of_service"): void {
  const isPrivacy = page === "privacy_policy";
  app.innerHTML = `
    <main class="legal-page">
      <header class="legal-header"><a class="${commonStyles.wordmarkClasses}" href="/">koto</a><a href="/login">Portfolio editor</a></header>
      <article class="legal-content">
        <a class="legal-back" href="/">← Koto home</a>
        <p class="marketing-kicker">Koto · Open beta</p>
        <h1>${isPrivacy ? "Privacy Policy" : "Terms of Service"}</h1>
        <p class="legal-updated">Last updated: December 23, 2026</p>
        ${isPrivacy ? `
          <p>This policy explains what information Koto collects and how it is used when you visit <a href="https://www.yourkoto.com">yourkoto.com</a>, create or view a portfolio, or submit a recommendation.</p>
          <h2>Information you provide</h2><p>Portfolio owners provide portfolio content such as their name, biography, projects, images, categories, skills, work and education history, contact details, theme settings, and links. Visitors may provide contact-form content in their own email application. Recommendation writers provide the recommendation text they submit.</p>
          <h2>Google sign-in and Google user data</h2><p>If you choose “Continue with Google” to write a recommendation, Koto uses Google OAuth with the OpenID Connect <code>openid</code> and <code>profile</code> scopes. Koto receives your Google account’s stable subject identifier, display name, and profile photo URL. Koto does not request the Google email scope, fetch your email, or use Google data for advertising.</p>
          <p>The subject identifier is stored to recognize your returning sign-in and let you edit or delete your own recommendation. Your display name and photo URL are stored with that recommendation. Recommendation text, profile name, and photo are shown publicly only after the portfolio owner approves the recommendation. The owner can also choose whether to feature it on their homepage or associate it with portfolio categories. The profile photo itself is served from its Google-hosted URL when displayed.</p>
          <p>Koto does not sell Google user data or share it with data brokers, advertisers, or other services. Google data is used only to authenticate recommendation writers and display the writer’s name and picture alongside an approved recommendation. This use is limited to the user-facing functionality described here and follows the <a href="https://developers.google.com/terms/api-services-user-data-policy#limited-use">Google API Services User Data Policy, including its Limited Use requirements</a>.</p>
          <h2>Storage, retention, and deletion</h2><p>Koto stores portfolio and recommendation data in its application database to operate the service. Your Google sign-in session is stored as a protected session token and expires after 30 days. OAuth authorization state is short-lived and deleted after callback processing or expiry. Recommendation writers can delete their own recommendations from the recommendations page; the portfolio owner can also delete a recommendation. Deletion removes the recommendation and its stored profile details from the active database. Backups or database snapshots may retain deleted data for a limited period until those backups are rotated.</p>
          <h2>Security and access</h2><p>Session tokens are stored as hashes, and state-changing actions are protected against cross-site request forgery. Only the portfolio owner can review and manage references for that portfolio. No online service can guarantee absolute security; avoid putting highly sensitive information into public portfolio content or recommendations.</p>
          <h2>Cookies and service providers</h2><p>Koto uses essential cookies to maintain editor sessions and recommendation-writer sign-in. They are not used for advertising. Google processes OAuth sign-in requests under its own privacy terms. The site is hosted using infrastructure providers that process data only to operate and secure the service.</p>
          <h2>Children and changes</h2><p>Koto is a beta service intended for general portfolio publishing, not for children under 13. This policy may be updated as Koto changes; the current version will remain available at this URL.</p>
          <h2>Contact</h2><p>Questions about this policy or a request to remove data can be sent to <a href="mailto:privacy@yourkoto.com">privacy@yourkoto.com</a>.</p>
        ` : `
          <p>These Terms of Service apply when you access Koto at <a href="https://www.yourkoto.com">yourkoto.com</a>. Koto is currently in beta and is provided by Em1e (“Koto,” “we,” or “us”). By using the service, you agree to these terms.</p>
          <h2>Beta service</h2><p>Koto is under active development. Features may change, be unavailable, or be removed. We may suspend beta access for maintenance or safety. Do not rely on Koto as the only copy of important work; keep your own backups.</p>
          <h2>Your account and content</h2><p>You are responsible for keeping your account credentials secure and for activity under your account. You retain ownership of content you submit. You grant Koto permission to host, store, reproduce, and publicly display that content as needed to provide the portfolio service and as directed by your visibility settings.</p>
          <h2>Acceptable use</h2><p>Do not use Koto to violate the law, infringe others’ rights, distribute malicious code, mislead people, or publish content you do not have permission to share. Do not attempt to access another user’s account or data. You are responsible for ensuring that uploaded images, text, and recommendations are appropriate for public display.</p>
          <h2>Recommendations</h2><p>Recommendation writers must submit truthful content they have the right to share. The portfolio owner decides whether to publish a recommendation and where it appears. Writers can edit or delete their own recommendation. The owner can moderate or remove submitted content.</p>
          <h2>Third-party services and links</h2><p>Koto may use third-party services, including Google sign-in and embedded media providers. Their services are subject to their own terms and privacy policies. Koto is not responsible for third-party sites or content.</p>
          <h2>Availability and liability</h2><p>Koto is provided “as is” and “as available” during beta, without warranties to the extent allowed by law. To the extent allowed by law, Koto is not liable for indirect or consequential loss, or loss of content, arising from beta use. Nothing in these terms limits rights that cannot legally be limited.</p>
          <h2>Changes and contact</h2><p>We may update these terms as the service develops. Continued use after an update means you accept the revised terms. Questions can be sent to <a href="mailto:hello@yourkoto.com">hello@yourkoto.com</a>. See the <a href="/privacy_policy">Privacy Policy</a> for information about personal and Google user data.</p>
        `}
      </article>
      <footer class="legal-footer"><a href="/privacy_policy">Privacy Policy</a><a href="/terms_of_service">Terms of Service</a><a href="/">Koto home</a></footer>
    </main>
  `;
}

// load the signedin accounts portfolio
async function openEditor(account: Account): Promise<void> {
  let portfolio = await getOwnPortfolio();
  if (!portfolio) {
    portfolio = createStarterPortfolio();
    await savePortfolio(portfolio);
  }
  portfolio.references = await getPortfolioReferences();
  startEditor(app, account, normalizePortfolio(portfolio));
}

// load and display a public portfolio route
async function openPublicPortfolio(username: string, categoryPath: string[]): Promise<void> {
  const portfolio = normalizePortfolio(await getPublicPortfolio(username));
  portfolio.references = await getPublicReferences(username);
  if (categoryPath.length === 1 && categoryPath[0] === "references") {
    applyPublicTheme(portfolio);
    const referenceSession = await getReferenceSession();
    let ownReference = null;
    if (referenceSession.authenticated) {
      try {
        ownReference = await getMyReference(username);
      } catch (error) {
        if (!(error instanceof ApiError && error.status === 403)) throw error;
      }
    }
    app.innerHTML = renderReferencesPage(portfolio, username, referenceSession, ownReference);
    bindReferencesPage(app, username);
    bindPublicContact(app);
    return;
  }
  bindPublicProjects(app, () => portfolio);
  app.innerHTML = renderPublicView(portfolio, username, categoryPath);
  bindPublicContact(app);
}

// resolve the current route and start the right view
async function bootstrap(): Promise<void> {
  app.innerHTML = `
    <main class="app-loading [min-height:100dvh] [display:grid] [place-content:center] [justify-items:center] [gap:12px] [background:#f5f4f1] [color:#817d75]">
      <span class="app-loading-mark" aria-hidden="true"></span>
      <p class="[margin:0] [font-size:11px]">Loading portfolio…</p>
    </main>
  `;
  try {
    const parts = location.pathname.split("/").filter(Boolean).map((part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return part;
      }
    });
    if (!parts.length) {
      try {
        renderMarketingHome(await getPublicHomeData());
      } catch {
        renderMarketingHome(null);
      }
      return;
    }
    if (parts.length === 1 && (parts[0] === "privacy_policy" || parts[0] === "terms_of_service")) {
      renderLegalPage(parts[0]);
      return;
    }
    if (parts.length && parts[0] !== "login" && parts[0] !== "edit") {
      const route = parsePublicRoute(location.pathname);
      if (!route) {
        renderMessage("Page not found.", "That portfolio page does not exist.");
        return;
      }
      await openPublicPortfolio(route.slug, route.categoryPath);
      return;
    }
    const session = await getSession();
    if (parts[0] === "login") {
      if (session.authenticated && session.user) {
        location.replace(`/edit/${encodeURIComponent(session.user.username)}`);
        return;
      }
      renderLogin();
      return;
    }
    if (parts[0] === "edit") {
      if (!session.authenticated || !session.user) {
        location.replace(`/login?next=${encodeURIComponent(location.pathname)}`);
        return;
      }
      if (parts[1] !== session.user.username) {
        location.replace(`/edit/${encodeURIComponent(session.user.username)}`);
        return;
      }
      await openEditor(session.user);
      return;
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      renderMessage("Portfolio not found.", "This portfolio has not been published yet.");
      return;
    }
    showBackendError(error);
  }
}

void bootstrap();
