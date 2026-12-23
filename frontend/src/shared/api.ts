import type { Portfolio, Reference, Settings } from "../domain/portfolio";

export type Account = { username: string; email: string };
export type PortfolioPatch = {
  settings?: Partial<Settings>;
  projects?: Portfolio["projects"];
  categories?: Portfolio["categories"];
  projectTemplates?: Portfolio["projectTemplates"];
};
type SessionResponse = { authenticated: boolean; user?: Account; csrfToken?: string };

let csrfToken = "";
let referenceCsrfToken = "";

// send API requests and surface server errors
export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "ApiError";
  }
}

// keep session and CSRF handling in one place
async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const isReferenceWrite = path.includes("/references/mine") || path === "/api/references/logout";
  const requestCsrfToken = isReferenceWrite ? referenceCsrfToken : csrfToken;
  if (init.method && init.method !== "GET" && init.method !== "HEAD" && path !== "/api/auth/login" && requestCsrfToken) {
    headers.set("X-CSRF-Token", requestCsrfToken);
  }
  const response = await fetch(path, { ...init, headers, credentials: "same-origin" });
  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    try {
      const body = await response.json() as { error?: string };
      message = body.error || message;
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
    }
    throw new ApiError(message, response.status);
  }
  if (response.status === 204) return undefined as T;
  return await response.json() as T;
}

// read the current login session
export async function getSession(): Promise<SessionResponse> {
  const session = await request<SessionResponse>("/api/session");
  csrfToken = session.csrfToken ?? "";
  return session;
}

// Sign in and store the sessions CSRF token
export async function login(username: string, password: string): Promise<Account> {
  const session = await request<SessionResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
  csrfToken = session.csrfToken ?? "";
  if (!session.authenticated || !session.user) throw new ApiError("Could not start a session.", 500);
  return session.user;
}

// End the current login session.
export async function logout(): Promise<void> {
  await request<void>("/api/auth/logout", { method: "POST" });
  csrfToken = "";
}

// load the signedin users portfolio
export async function getOwnPortfolio(): Promise<Portfolio | null> {
  const result = await request<{ portfolio: Portfolio | null }>("/api/portfolio");
  return result.portfolio;
}

// load a portfolio that is available to visitors
export async function getPublicPortfolio(username: string): Promise<Portfolio> {
  return await request<Portfolio>(`/api/portfolios/${encodeURIComponent(username)}`);
}

// save the signedin users portfolio
export async function savePortfolio(portfolio: Portfolio): Promise<void> {
  await request<void>("/api/portfolio", {
    method: "PUT",
    body: JSON.stringify({ portfolio }),
  });
}

export async function savePortfolioPatch(patch: PortfolioPatch): Promise<void> {
  await request<void>("/api/portfolio", {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export async function saveAppearanceTemplate(
  template: Portfolio["appearanceTemplates"][number],
  position: number,
): Promise<void> {
  await request<void>(`/api/appearance-templates/${encodeURIComponent(template.id)}`, {
    method: "PUT",
    body: JSON.stringify({
      name: template.name,
      position,
      settings: template.settings,
    }),
  });
}

export async function deleteAppearanceTemplate(id: string): Promise<void> {
  await request<void>(`/api/appearance-templates/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function getPublicReferences(username: string): Promise<Reference[]> {
  return await request<Reference[]>(`/api/portfolios/${encodeURIComponent(username)}/references`);
}

export async function getPortfolioReferences(): Promise<Reference[]> {
  return await request<Reference[]>("/api/portfolio/references");
}

export async function updatePortfolioReference(
  id: string,
  update: Pick<Reference, "categoryIds" | "visible" | "showOnHomepage">,
): Promise<void> {
  await request<void>(`/api/portfolio/references/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(update),
  });
}

export async function deletePortfolioReference(id: string): Promise<void> {
  await request<void>(`/api/portfolio/references/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export type ReferenceSessionResponse = {
  authenticated: boolean;
  user?: { name: string; picture: string };
};

export type PublicHomeData = {
  portfolios: number;
  projects: number;
  categories: number;
  gallery: Array<{
    username: string;
    title: string;
    description: string;
    image: string;
    projectCount: number;
  }>;
};

export async function getPublicHomeData(): Promise<PublicHomeData> {
  return await request<PublicHomeData>("/api/public-home");
}

export async function getReferenceSession(): Promise<ReferenceSessionResponse> {
  const session = await request<ReferenceSessionResponse & { csrfToken?: string }>("/api/references/session");
  referenceCsrfToken = session.csrfToken ?? "";
  return session;
}

export async function logoutReferenceSession(): Promise<void> {
  await request<void>("/api/references/logout", { method: "POST" });
  referenceCsrfToken = "";
}

export async function getMyReference(username: string): Promise<Reference | null> {
  const result = await request<{ reference: Reference | null }>(
    `/api/portfolios/${encodeURIComponent(username)}/references/mine`,
  );
  return result.reference;
}

export async function saveMyReference(username: string, content: string): Promise<Reference> {
  return await request<Reference>(`/api/portfolios/${encodeURIComponent(username)}/references/mine`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}

export async function deleteMyReference(username: string): Promise<void> {
  await request<void>(`/api/portfolios/${encodeURIComponent(username)}/references/mine`, { method: "DELETE" });
}

// update the signedin account's profile details.
export async function updateAccount(input: {
  username: string;
  email: string;
  currentPassword: string;
  newPassword: string;
}): Promise<Account> {
  const response = await request<{ user: Account }>("/api/profile", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return response.user;
}
