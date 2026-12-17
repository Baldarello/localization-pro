// Auto-generato da openapi.json (75 operations) — non editarlo a mano. Rigenera: node scripts/gen-client.mjs > docs/generated/client.js
// Uso: import { getProjects } from "./client.js"; await getProjects({ apiKey: { prefix, secret } });

export function postLogin({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/login";
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function getUsers({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/users";
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function putUsersMeProfile({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/users/me/profile";
  return fetch(url, { method: "PUT", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function putUsersMePassword({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/users/me/password";
  return fetch(url, { method: "PUT", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function getProjects({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects";
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function postProjects({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects";
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function putProjectsProjectIdLanguages({ projectId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/languages".replace("{projectId}", encodeURIComponent(projectId));
  return fetch(url, { method: "PUT", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function putProjectsProjectIdDefaultLanguage({ projectId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/defaultLanguage".replace("{projectId}", encodeURIComponent(projectId));
  return fetch(url, { method: "PUT", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function postProjectsProjectIdTerms({ projectId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/terms".replace("{projectId}", encodeURIComponent(projectId));
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function putProjectsProjectIdTermsBulk({ projectId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/terms/bulk".replace("{projectId}", encodeURIComponent(projectId));
  return fetch(url, { method: "PUT", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function putProjectsProjectIdTermsTermId({ projectId, termId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/terms/{termId}".replace("{projectId}", encodeURIComponent(projectId)).replace("{termId}", encodeURIComponent(termId));
  return fetch(url, { method: "PUT", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function deleteProjectsProjectIdTermsTermId({ projectId, termId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/terms/{termId}".replace("{projectId}", encodeURIComponent(projectId)).replace("{termId}", encodeURIComponent(termId));
  return fetch(url, { method: "DELETE", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function putProjectsProjectIdTermsTermIdContext({ projectId, termId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/terms/{termId}/context".replace("{projectId}", encodeURIComponent(projectId)).replace("{termId}", encodeURIComponent(termId));
  return fetch(url, { method: "PUT", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function putProjectsProjectIdTermsTermIdTranslationsLangCode({ projectId, termId, langCode, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/terms/{termId}/translations/{langCode}".replace("{projectId}", encodeURIComponent(projectId)).replace("{termId}", encodeURIComponent(termId)).replace("{langCode}", encodeURIComponent(langCode));
  return fetch(url, { method: "PUT", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function postProjectsProjectIdTeam({ projectId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/team".replace("{projectId}", encodeURIComponent(projectId));
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function deleteProjectsProjectIdTeamUserId({ projectId, userId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/team/{userId}".replace("{projectId}", encodeURIComponent(projectId)).replace("{userId}", encodeURIComponent(userId));
  return fetch(url, { method: "DELETE", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function putProjectsProjectIdTeamUserIdRole({ projectId, userId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/team/{userId}/role".replace("{projectId}", encodeURIComponent(projectId)).replace("{userId}", encodeURIComponent(userId));
  return fetch(url, { method: "PUT", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function putProjectsProjectIdTeamUserIdLanguages({ projectId, userId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/team/{userId}/languages".replace("{projectId}", encodeURIComponent(projectId)).replace("{userId}", encodeURIComponent(userId));
  return fetch(url, { method: "PUT", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function postProjectsProjectIdBranches({ projectId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/branches".replace("{projectId}", encodeURIComponent(projectId));
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function postProjectsProjectIdBranchesFromCommit({ projectId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/branches/from-commit".replace("{projectId}", encodeURIComponent(projectId));
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function deleteProjectsProjectIdBranchesBranchName({ projectId, branchName, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/branches/{branchName}".replace("{projectId}", encodeURIComponent(projectId)).replace("{branchName}", encodeURIComponent(branchName));
  return fetch(url, { method: "DELETE", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function putProjectsProjectIdCurrentBranch({ projectId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/currentBranch".replace("{projectId}", encodeURIComponent(projectId));
  return fetch(url, { method: "PUT", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function postProjectsProjectIdBranchesMerge({ projectId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/branches/merge".replace("{projectId}", encodeURIComponent(projectId));
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function postProjectsProjectIdBranchesBranchNameCommits({ projectId, branchName, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/branches/{branchName}/commits".replace("{projectId}", encodeURIComponent(projectId)).replace("{branchName}", encodeURIComponent(branchName));
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function deleteProjectsProjectIdBranchesBranchNameCommitsLatest({ projectId, branchName, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/branches/{branchName}/commits/latest".replace("{projectId}", encodeURIComponent(projectId)).replace("{branchName}", encodeURIComponent(branchName));
  return fetch(url, { method: "DELETE", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function postSupportTicket({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/support/ticket";
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function getSupportTickets({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/support/tickets";
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function getSupportTicketsIssueIdComments({ issueId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/support/tickets/{issueId}/comments".replace("{issueId}", encodeURIComponent(issueId));
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function postSupportTicketsIssueIdComments({ issueId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/support/tickets/{issueId}/comments".replace("{issueId}", encodeURIComponent(issueId));
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function postAuthVerifyEmail({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/auth/verify-email";
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function postAuthResendVerification({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/auth/resend-verification";
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function getAuthConfig({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/auth/config";
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function postAuthWsTicket({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/auth/ws-ticket";
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function postAuthLogin({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/auth/login";
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function postAuthLogout({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/auth/logout";
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function getAuthMe({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/auth/me";
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function postAuthRegister({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/auth/register";
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function postAuthForgotPassword({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/auth/forgot-password";
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function postAuthResetPassword({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/auth/reset-password";
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function getUsers_({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/users/";
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function getUsersMeReferrals({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/users/me/referrals";
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function getUsersMeNotifications({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/users/me/notifications";
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function postUsersMeNotificationsRead({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/users/me/notifications/read";
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function putUsersUserIdProfile({ userId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/users/{userId}/profile".replace("{userId}", encodeURIComponent(userId));
  return fetch(url, { method: "PUT", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function putUsersUserIdSettings({ userId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/users/{userId}/settings".replace("{userId}", encodeURIComponent(userId));
  return fetch(url, { method: "PUT", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function putUsersUserIdPassword({ userId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/users/{userId}/password".replace("{userId}", encodeURIComponent(userId));
  return fetch(url, { method: "PUT", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function getProjects_({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/";
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function postProjects_({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/";
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function getProjectsProjectId({ projectId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}".replace("{projectId}", encodeURIComponent(projectId));
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function deleteProjectsProjectId({ projectId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}".replace("{projectId}", encodeURIComponent(projectId));
  return fetch(url, { method: "DELETE", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function putProjectsProjectIdVisibility({ projectId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/visibility".replace("{projectId}", encodeURIComponent(projectId));
  return fetch(url, { method: "PUT", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function getProjectsProjectIdApiKeys({ projectId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/api-keys".replace("{projectId}", encodeURIComponent(projectId));
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function postProjectsProjectIdApiKeys({ projectId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/api-keys".replace("{projectId}", encodeURIComponent(projectId));
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function deleteProjectsProjectIdApiKeysKeyId({ projectId, keyId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/api-keys/{keyId}".replace("{projectId}", encodeURIComponent(projectId)).replace("{keyId}", encodeURIComponent(keyId));
  return fetch(url, { method: "DELETE", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function putProjectsProjectIdTranslationsUpsert({ projectId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/translations/upsert".replace("{projectId}", encodeURIComponent(projectId));
  return fetch(url, { method: "PUT", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function getProjectsProjectIdTermsTermIdComments({ projectId, termId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/terms/{termId}/comments".replace("{projectId}", encodeURIComponent(projectId)).replace("{termId}", encodeURIComponent(termId));
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function postProjectsProjectIdTermsTermIdComments({ projectId, termId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/terms/{termId}/comments".replace("{projectId}", encodeURIComponent(projectId)).replace("{termId}", encodeURIComponent(termId));
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function deleteProjectsProjectIdInvitationsInvitationId({ projectId, invitationId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/invitations/{invitationId}".replace("{projectId}", encodeURIComponent(projectId)).replace("{invitationId}", encodeURIComponent(invitationId));
  return fetch(url, { method: "DELETE", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function putProjectsProjectIdBranchesBranchNameProtection({ projectId, branchName, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/branches/{branchName}/protection".replace("{projectId}", encodeURIComponent(projectId)).replace("{branchName}", encodeURIComponent(branchName));
  return fetch(url, { method: "PUT", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function getProjectsProjectIdLocales({ projectId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/projects/{projectId}/locales".replace("{projectId}", encodeURIComponent(projectId));
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function getPublicProjects({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/public/projects";
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function getPublicProjectsProjectId({ projectId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/public/projects/{projectId}".replace("{projectId}", encodeURIComponent(projectId));
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function getPublicProjectsProjectIdTranslations({ projectId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/public/projects/{projectId}/translations".replace("{projectId}", encodeURIComponent(projectId));
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function postPublicProjectsProjectIdContribute({ projectId, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/public/projects/{projectId}/contribute".replace("{projectId}", encodeURIComponent(projectId));
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function postAiGenerate({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/ai/generate";
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function postMcp({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/mcp";
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function getMcp({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/mcp";
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function deleteMcp({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/mcp";
  return fetch(url, { method: "DELETE", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function getCheckLastEditId({ id, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/check-last-edit/{id}".replace("{id}", encodeURIComponent(id));
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function getReadAllId({ id, apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/read-all/{id}".replace("{id}", encodeURIComponent(id));
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function getLocaleRead({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/locale/read";
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function getUsersMe2fa({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/users/me/2fa";
  return fetch(url, { method: "GET", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include" }).then((r) => r.json());
}

export function postUsersMe2faSetup({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/users/me/2fa/setup";
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function postUsersMe2faEnable({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/users/me/2fa/enable";
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}

export function postUsersMe2faDisable({ apiKey, body }) {
  const url = "https://localizationpro-api.tnl.one/api/v1/users/me/2fa/disable";
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include", body: JSON.stringify(body) }).then((r) => r.json());
}
