const API_BASE_URL = process.env.API_BASE_URL || "https://localizationpro-api.tnl.one/api/v1";
class ApiClient {
  // Auth solo via cookie di sessione (credentials: "include"): niente X-User-ID né token in localStorage.
  uiStore = null;
  getBaseUrl() {
    return API_BASE_URL;
  }
  setUiStore(uiStore) {
    this.uiStore = uiStore;
  }
  async apiFetch(endpoint, options = {}, noLoader = false) {
    if (!noLoader) {
      this.uiStore?.startLoading();
    }
    const headers = {
      "Content-Type": "application/json",
      ...options.headers
    };
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
        credentials: "include"
        // Send cookies with all requests
      });
      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({ message: response.statusText }));
        const error = new Error(errorBody.message || "An API error occurred");
        error.status = response.status;
        error.code = errorBody.code;
        throw error;
      }
      if (response.status === 204) {
        return null;
      }
      return response.json();
    } catch (error) {
      if (endpoint === "/auth/me" && error.status === 401) {
        console.warn(`API call to /auth/me returned status 401: ${error.message}. This is expected if the user is not logged in.`);
      } else {
        console.error(`API call to ${endpoint} failed:`, error);
      }
      throw error;
    } finally {
      if (!noLoader) {
        this.uiStore?.stopLoading();
      }
    }
  }
  async login(email, pass, otp) {
    try {
      const user = await this.apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, pass, ...(otp ? { otp } : {}) })
      });
      return user;
    } catch (error) {
      if (error.status === 403 && error.code === "email_not_verified") return { emailNotVerified: true };
      if (error.status === 403 && error.code === "otp_required") return { otpRequired: true };
      return null;
    }
  }
  async getAuthConfig() {
    try {
      return await this.apiFetch("/auth/config");
    } catch (error) {
      return { googleAuthEnabled: false };
    }
  }
  async getWebSocketTicket() {
    try {
      return await this.apiFetch("/auth/ws-ticket", { method: "POST" }, true);
    } catch (error) {
      console.error("Failed to get WebSocket ticket:", error);
      return null;
    }
  }
  async logout() {
    try {
      await this.apiFetch("/auth/logout", { method: "POST" });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }
  async getCurrentUser() {
    return await this.apiFetch("/auth/me");
  }
  async register(name, email, pass, ref) {
    try {
      const data = await this.apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, pass, ...(ref ? { ref } : {}) })
      });
      return { user: data.user, message: data.message, emailVerificationRequired: !!data.emailVerificationRequired };
    } catch (error) {
      return { user: null, message: error.message || "Registration failed." };
    }
  }
  async verifyEmail(token) {
    try {
      const result = await this.apiFetch("/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({ token })
      });
      return { success: true, message: result.message };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
  async resendVerificationEmail(email) {
    try {
      const result = await this.apiFetch("/auth/resend-verification", {
        method: "POST",
        body: JSON.stringify({ email })
      });
      return { success: true, message: result.message };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
  async forgotPassword(email) {
    try {
      const result = await this.apiFetch("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email })
      });
      return { success: true, message: result.message };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
  async resetPassword(token, newPassword) {
    try {
      const result = await this.apiFetch(`/auth/reset-password`, {
        method: "POST",
        body: JSON.stringify({ token, password: newPassword })
      });
      return { success: true, message: result.message };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
  async updateCurrentUserName(userId, newName) {
    return await this.apiFetch(`/users/${userId}/profile`, {
      method: "PUT",
      body: JSON.stringify({ name: newName })
    });
  }
  async updateUserSettings(userId, settings) {
    return await this.apiFetch(`/users/${userId}/settings`, {
      method: "PUT",
      body: JSON.stringify(settings)
    });
  }
  async changePassword(userId, currentPassword, newPassword) {
    try {
      const result = await this.apiFetch(`/users/${userId}/password`, {
        method: "PUT",
        body: JSON.stringify({ currentPassword, newPassword })
      });
      return { success: true, message: result.message };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
  async getProjects() {
    return await this.apiFetch("/projects");
  }
  async getProjectById(projectId, noLoader = false) {
    try {
      return await this.apiFetch(`/projects/${projectId}`, {}, noLoader);
    } catch (error) {
      console.error(`API call to /projects/${projectId} failed:`, error);
      return null;
    }
  }
  async getAllUsers() {
    return await this.apiFetch("/users");
  }
  async addProject(name, userId) {
    return await this.apiFetch("/projects", {
      method: "POST",
      body: JSON.stringify({ name, userId })
    });
  }
  async deleteProject(projectId) {
    try {
      await this.apiFetch(`/projects/${projectId}`, {
        method: "DELETE"
      });
      return true;
    } catch (error) {
      return false;
    }
  }
  async addTerm(projectId, termText) {
    return await this.apiFetch(`/projects/${projectId}/terms`, {
      method: "POST",
      body: JSON.stringify({ termText })
    });
  }
  async updateTranslation(projectId, termId, langCode, value, noLoader = false) {
    try {
      await this.apiFetch(`/projects/${projectId}/terms/${termId}/translations/${langCode}`, {
        method: "PUT",
        body: JSON.stringify({ value })
      }, noLoader);
      return true;
    } catch (error) {
      return false;
    }
  }
  async updateTermText(projectId, termId, newText, noLoader = false) {
    try {
      await this.apiFetch(`/projects/${projectId}/terms/${termId}`, {
        method: "PUT",
        body: JSON.stringify({ text: newText })
      }, noLoader);
      return true;
    } catch (error) {
      return false;
    }
  }
  async updateTermContext(projectId, termId, context, noLoader = false) {
    try {
      await this.apiFetch(`/projects/${projectId}/terms/${termId}/context`, {
        method: "PUT",
        body: JSON.stringify({ context })
      }, noLoader);
      return true;
    } catch (error) {
      return false;
    }
  }
  async updateProjectLanguages(projectId, newLanguages) {
    return await this.apiFetch(`/projects/${projectId}/languages`, {
      method: "PUT",
      body: JSON.stringify(newLanguages)
    });
  }
  async setDefaultLanguage(projectId, langCode) {
    try {
      await this.apiFetch(`/projects/${projectId}/defaultLanguage`, {
        method: "PUT",
        body: JSON.stringify({ langCode })
      });
      return true;
    } catch (error) {
      return false;
    }
  }
  async deleteTerm(projectId, termId) {
    try {
      await this.apiFetch(`/projects/${projectId}/terms/${termId}`, {
        method: "DELETE"
      });
      return true;
    } catch (error) {
      return false;
    }
  }
  async bulkUpdateTerms(projectId, terms) {
    await this.apiFetch(`/projects/${projectId}/terms/bulk`, {
      method: "PUT",
      body: JSON.stringify(terms)
    });
  }
  async addMember(projectId, email, role, languages) {
    return await this.apiFetch(`/projects/${projectId}/team`, {
      method: "POST",
      body: JSON.stringify({ email, role, languages })
    });
  }
  async revokeInvitation(projectId, invitationId) {
    try {
      await this.apiFetch(`/projects/${projectId}/invitations/${invitationId}`, {
        method: "DELETE"
      });
      return true;
    } catch (error) {
      return false;
    }
  }
  async removeMember(projectId, userId) {
    try {
      await this.apiFetch(`/projects/${projectId}/team/${userId}`, {
        method: "DELETE"
      });
      return true;
    } catch (error) {
      return false;
    }
  }
  async updateMemberLanguages(projectId, userId, assignedLanguages) {
    try {
      await this.apiFetch(`/projects/${projectId}/team/${userId}/languages`, {
        method: "PUT",
        body: JSON.stringify(assignedLanguages)
      });
      return true;
    } catch (error) {
      return false;
    }
  }
  async updateMemberRole(projectId, userId, role) {
    try {
      await this.apiFetch(`/projects/${projectId}/team/${userId}/role`, {
        method: "PUT",
        body: JSON.stringify({ role })
      });
      return true;
    } catch (error) {
      return false;
    }
  }
  // --- COMMIT API ---
  async createCommit(projectId, branchName, message, authorId) {
    return await this.apiFetch(`/projects/${projectId}/branches/${branchName}/commits`, {
      method: "POST",
      body: JSON.stringify({ message, authorId })
    });
  }
  async deleteLatestCommit(projectId, branchName) {
    try {
      await this.apiFetch(`/projects/${projectId}/branches/${branchName}/commits/latest`, {
        method: "DELETE"
      });
      return true;
    } catch (error) {
      return false;
    }
  }
  // --- BRANCHING API ---
  async createBranch(projectId, newBranchName, sourceBranchName) {
    return await this.apiFetch(`/projects/${projectId}/branches`, {
      method: "POST",
      body: JSON.stringify({ newBranchName, sourceBranchName })
    });
  }
  async updateBranchProtection(projectId, branchName, isProtected) {
    try {
      await this.apiFetch(`/projects/${projectId}/branches/${branchName}/protection`, {
        method: "PUT",
        body: JSON.stringify({ isProtected })
      });
      return true;
    } catch (error) {
      return false;
    }
  }
  async createBranchFromCommit(projectId, commitId, newBranchName) {
    return await this.apiFetch(`/projects/${projectId}/branches/from-commit`, {
      method: "POST",
      body: JSON.stringify({ commitId, newBranchName })
    });
  }
  async switchBranch(projectId, branchName) {
    try {
      await this.apiFetch(`/projects/${projectId}/currentBranch`, {
        method: "PUT",
        body: JSON.stringify({ branchName })
      });
      return true;
    } catch (error) {
      return false;
    }
  }
  async deleteBranch(projectId, branchName) {
    try {
      await this.apiFetch(`/projects/${projectId}/branches/${branchName}`, {
        method: "DELETE"
      });
      return true;
    } catch (error) {
      return false;
    }
  }
  async mergeBranches(projectId, sourceBranchName, targetBranchName) {
    try {
      await this.apiFetch(`/projects/${projectId}/branches/merge`, {
        method: "POST",
        body: JSON.stringify({ sourceBranchName, targetBranchName })
      });
      return true;
    } catch (error) {
      return false;
    }
  }
  // --- Comments & Notifications ---
  async getComments(projectId, termId, noLoader = false) {
    return await this.apiFetch(`/projects/${projectId}/terms/${termId}/comments`, {}, noLoader);
  }
  async postComment(projectId, termId, content, parentId) {
    return await this.apiFetch(`/projects/${projectId}/terms/${termId}/comments`, {
      method: "POST",
      body: JSON.stringify({ content, parentId })
    });
  }
  async getNotifications(noLoader = false) {
    return await this.apiFetch("/users/me/notifications", {}, noLoader);
  }
  async markNotificationsAsRead(notificationIds) {
    try {
      await this.apiFetch("/users/me/notifications/read", {
        method: "POST",
        body: JSON.stringify({ notificationIds })
      });
      return true;
    } catch (error) {
      return false;
    }
  }
  // --- API Keys ---
  async getApiKeys(projectId) {
    return await this.apiFetch(`/projects/${projectId}/api-keys`);
  }
  async createApiKey(projectId, name, permissions) {
    return await this.apiFetch(`/projects/${projectId}/api-keys`, {
      method: "POST",
      body: JSON.stringify({ name, permissions })
    });
  }
  async deleteApiKey(projectId, keyId) {
    try {
      await this.apiFetch(`/projects/${projectId}/api-keys/${keyId}`, {
        method: "DELETE"
      });
      return true;
    } catch (error) {
      return false;
    }
  }
  // --- Progetti pubblici / contribuzione / referral ---
  async getPublicProjects(params = {}) {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
    return await this.apiFetch(`/public/projects${qs ? `?${qs}` : ""}`, {}, true);
  }
  async getPublicProject(projectId) {
    return await this.apiFetch(`/public/projects/${projectId}`, {}, true);
  }
  async getPublicTranslations(projectId, branch, locale) {
    const qs = new URLSearchParams(Object.entries({ branch, locale }).filter(([, v]) => v)).toString();
    return await this.apiFetch(`/public/projects/${projectId}/translations${qs ? `?${qs}` : ""}`, {}, true);
  }
  async contributeToProject(projectId, languages) {
    return await this.apiFetch(`/public/projects/${projectId}/contribute`, {
      method: "POST",
      body: JSON.stringify({ languages })
    });
  }
  async updateProjectVisibility(projectId, visibility, description) {
    return await this.apiFetch(`/projects/${projectId}/visibility`, {
      method: "PUT",
      body: JSON.stringify({
        ...(visibility !== undefined ? { visibility } : {}),
        ...(description !== undefined ? { description } : {})
      })
    });
  }
  async getMyReferrals() {
    return await this.apiFetch("/users/me/referrals", {}, true);
  }
  // --- Supporto in-app (ticket YouTrack) ---
  async createSupportTicket(subject, message, context) {
    return await this.apiFetch("/support/ticket", {
      method: "POST",
      body: JSON.stringify({ subject, message, ...(context ? { context } : {}) })
    });
  }
  async getSupportTickets() {
    return await this.apiFetch("/support/tickets", {}, true);
  }
  async getSupportTicketComments(issueId) {
    return await this.apiFetch(`/support/tickets/${encodeURIComponent(issueId)}/comments`, {}, true);
  }
  async createSupportTicketComment(issueId, text) {
    return await this.apiFetch(`/support/tickets/${encodeURIComponent(issueId)}/comments`, {
      method: "POST",
      body: JSON.stringify({ text })
    });
  }
  // --- 2FA TOTP ---
  async get2faStatus() {
    return await this.apiFetch("/users/me/2fa", {}, true);
  }
  async setup2fa() {
    return await this.apiFetch("/users/me/2fa/setup", { method: "POST", body: "{}" });
  }
  async enable2fa(code) {
    return await this.apiFetch("/users/me/2fa/enable", { method: "POST", body: JSON.stringify({ code }) });
  }
  async disable2fa(code) {
    return await this.apiFetch("/users/me/2fa/disable", { method: "POST", body: JSON.stringify({ code }) });
  }
}
var ApiClient_default = new ApiClient();
export {
  API_BASE_URL,
  ApiClient_default as default
};
