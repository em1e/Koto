import "./style.css";
import { createStarterPortfolio, normalizePortfolio } from "./domain/portfolio";
import { parsePublicRoute, renderPublicView, bindPublicContact, bindPublicProjects } from "./features/public/public-view";
import { startEditor } from "./features/editor/editor";
import {
  ApiError,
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
} from "./shared/api";
import { bindReferencesPage, renderReferencesPage } from "./features/public/references-page";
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

function renderMarketingHome(): void {
  app.innerHTML = `
    <main class="koto-home [min-height:100dvh] [background:#f5f4f1] [color:#302c28]">
      <header class="[display:flex] [justify-content:space-between] [align-items:center] [padding:22px_clamp(20px,_6vw,_88px)]">
        <a class="${commonStyles.wordmarkClasses}" href="/" aria-label="Koto home">koto</a>
        <a class="${buttonStyles.quietButtonClasses}" href="/login">Portfolio editor</a>
      </header>
      <section class="[max-width:1120px] [margin:0_auto] [padding:clamp(72px,_12vw,_150px)_24px_92px]">
        <p class="[margin:0_0_18px] [color:#746c62] [font-size:12px] [letter-spacing:.14em] [text-transform:uppercase]">A portfolio home that feels like yours</p>
        <h1 class="[max-width:850px] [margin:0] [font-family:var(--serif)] [font-size:clamp(48px,_9vw,_100px)] [font-weight:400] [line-height:.98]">Build a portfolio around your work.</h1>
        <p class="[max-width:620px] [margin:25px_0_0] [color:#746c62] [font-size:16px] [line-height:1.75]">Koto helps you bring projects, experience, skills, and the story behind them together in one personal portfolio. Shape the layout, colors, and details without needing to build a site from scratch.</p>
        <div class="[display:flex] [flex-wrap:wrap] [align-items:center] [gap:12px] [margin-top:30px]">
          <a class="${buttonStyles.primaryButtonClasses}" href="/login">Open your editor <span>→</span></a>
          <span class="[color:#746c62] [font-size:11px]">Currently in beta</span>
        </div>
      </section>
      <section class="[max-width:1120px] [margin:0_auto] [padding:0_24px_100px]">
        <div class="[display:grid] [grid-template-columns:repeat(3,_minmax(0,_1fr))] [gap:14px] max-[700px]:[grid-template-columns:1fr]">
          <article class="[padding:24px] [border:1px_solid_#ded9d2] [border-radius:10px] [background:#ffffff80]"><h2 class="[margin:0] [font-family:var(--serif)] [font-size:21px] [font-weight:400]">Make it yours</h2><p class="[margin:10px_0_0] [color:#746c62] [font-size:12px] [line-height:1.7]">Explore themes, layouts, and controls for arranging the parts of your portfolio.</p></article>
          <article class="[padding:24px] [border:1px_solid_#ded9d2] [border-radius:10px] [background:#ffffff80]"><h2 class="[margin:0] [font-family:var(--serif)] [font-size:21px] [font-weight:400]">Tell the full story</h2><p class="[margin:10px_0_0] [color:#746c62] [font-size:12px] [line-height:1.7]">Bring project galleries, case studies, categories, experience, education, and skills together.</p></article>
          <article class="[padding:24px] [border:1px_solid_#ded9d2] [border-radius:10px] [background:#ffffff80]"><h2 class="[margin:0] [font-family:var(--serif)] [font-size:21px] [font-weight:400]">Share one clear link</h2><p class="[margin:10px_0_0] [color:#746c62] [font-size:12px] [line-height:1.7]">Publish your portfolio and give people a simple way to explore your work.</p></article>
        </div>
      </section>
      <footer class="[padding:24px] [border-top:1px_solid_#ded9d2] [color:#746c62] [text-align:center] [font-size:10px]">Koto is in beta. Features and availability may change as it develops.</footer>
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
    if (!parts.length) {
      if (session.authenticated && session.user) {
        location.replace(`/edit/${encodeURIComponent(session.user.username)}`);
        return;
      }
      renderMarketingHome();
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
