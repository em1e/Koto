import "./style.css";
import { createStarterPortfolio, normalizePortfolio } from "./domain/portfolio";
import { parsePublicRoute, renderPublicView, bindPublicContact, bindPublicProjects } from "./features/public/public-view";
import { startEditor } from "./features/editor/editor";
import { ApiError, getOwnPortfolio, getPublicPortfolio, getSession, login, savePortfolio, type Account } from "./shared/api";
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

// load the signedin accounts portfolio
async function openEditor(account: Account): Promise<void> {
  let portfolio = await getOwnPortfolio();
  if (!portfolio) {
    portfolio = createStarterPortfolio();
    await savePortfolio(portfolio);
  }
  startEditor(app, account, normalizePortfolio(portfolio));
}

// load and display a public portfolio route
async function openPublicPortfolio(username: string, categoryPath: string[]): Promise<void> {
  const portfolio = normalizePortfolio(await getPublicPortfolio(username));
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
      location.replace(session.authenticated && session.user
        ? `/edit/${encodeURIComponent(session.user.username)}`
        : "/login");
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
