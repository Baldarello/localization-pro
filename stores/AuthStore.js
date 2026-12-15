import { makeAutoObservable, runInAction } from "mobx";
class AuthStore {
  rootStore;
  currentUser = null;
  isAuthCheckComplete = false;
  isGoogleAuthEnabled = false;
  // Usage Limits State
  isUsageLimitsEnforced = false;
  projectLimit = Infinity;
  termLimit = Infinity;
  memberLimit = Infinity;
  constructor(rootStore) {
    makeAutoObservable(this);
    this.rootStore = rootStore;
    const token = localStorage.getItem("authToken");
    if (token) {
      this.rootStore.apiClient.setAuth(token);
    }
  }
  fetchAuthConfig = async () => {
    try {
      const config = await this.rootStore.apiClient.getAuthConfig();
      runInAction(() => {
        this.isGoogleAuthEnabled = config.googleAuthEnabled;
        if (config.usageLimits?.enforced) {
          this.isUsageLimitsEnforced = true;
          this.projectLimit = config.usageLimits.projects;
          this.termLimit = config.usageLimits.terms;
          this.memberLimit = config.usageLimits.members;
        } else {
          this.isUsageLimitsEnforced = false;
          this.projectLimit = Infinity;
          this.termLimit = Infinity;
          this.memberLimit = Infinity;
        }
      });
    } catch (error) {
      console.error("Could not fetch auth config:", error);
    }
  };
  login = async (email, pass) => {
    const user = await this.rootStore.apiClient.login(email, pass);
    if (user) {
      localStorage.setItem("authToken", user.id);
      runInAction(() => {
        this.currentUser = user;
      });
      await this.rootStore.projectStore.initializeData();
      this.rootStore.uiStore.setView("app");
      this.rootStore.uiStore.startNotificationPolling();
    } else {
      this.rootStore.uiStore.showAlert("Invalid email or password.", "error");
    }
  };
  loginWithGoogle = () => {
    window.location.href = `${this.rootStore.apiClient.getBaseUrl()}/auth/google`;
  };
  checkAuthStatus = async () => {
    if (this.isAuthCheckComplete) return;
    const token = localStorage.getItem("authToken");
    if (!token) {
      runInAction(() => {
        this.isAuthCheckComplete = true;
      });
      return;
    }
    try {
      const user = await this.rootStore.apiClient.getCurrentUser();
      if (user) {
        runInAction(() => {
          this.currentUser = user;
        });
        await this.rootStore.projectStore.initializeData();
        // Non sovrascrivere le pagine pubbliche richeste via URL (es. /explore, /contribute/:id, /docs)
        if (["home", "login", "register", "forgotPassword"].includes(this.rootStore.uiStore.view)) {
          this.rootStore.uiStore.setView("app");
        }
      } else {
        localStorage.removeItem("authToken");
        this.rootStore.apiClient.setAuth(null);
      }
    } catch (error) {
      console.log("User not authenticated, clearing invalid token.");
      localStorage.removeItem("authToken");
      this.rootStore.apiClient.setAuth(null);
    } finally {
      runInAction(() => {
        this.isAuthCheckComplete = true;
      });
    }
  };
  register = async (name, email, pass, ref) => {
    const { user, message } = await this.rootStore.apiClient.register(name, email, pass, ref);
    if (user) {
      this.rootStore.uiStore.showAlert("Registration successful! Please log in.", "success");
      this.rootStore.uiStore.setView("login");
    } else {
      this.rootStore.uiStore.showAlert(message, "error");
    }
  };
  forgotPassword = async (email) => {
    const { message } = await this.rootStore.apiClient.forgotPassword(email);
    this.rootStore.uiStore.showAlert(message, "success");
  };
  resetPassword = async (token, newPassword) => {
    const result = await this.rootStore.apiClient.resetPassword(token, newPassword);
    if (result.success) {
      this.rootStore.uiStore.showAlert(result.message, "success");
      this.rootStore.uiStore.setView("login");
    } else {
      this.rootStore.uiStore.showAlert(result.message, "error");
    }
    return result.success;
  };
  logout = async () => {
    this.rootStore.uiStore.closeWebSocket();
    this.rootStore.uiStore.stopNotificationPolling();
    localStorage.removeItem("authToken");
    this.rootStore.apiClient.setAuth(null);
    await this.rootStore.apiClient.logout();
    runInAction(() => {
      this.currentUser = null;
      this.rootStore.projectStore.clearData();
      this.rootStore.uiStore.setView("login");
    });
  };
  updateCurrentUserName = async (newName) => {
    if (!this.currentUser) return;
    const updatedUser = await this.rootStore.apiClient.updateCurrentUserName(this.currentUser.id, newName);
    if (updatedUser) {
      runInAction(() => {
        if (this.currentUser) {
          this.currentUser.name = updatedUser.name;
          this.currentUser.avatarInitials = updatedUser.avatarInitials;
        }
      });
      this.rootStore.uiStore.showAlert("Name updated successfully!", "success");
    } else {
      this.rootStore.uiStore.showAlert("Failed to update name.", "error");
    }
  };
  updateUserSettings = async (settings) => {
    if (!this.currentUser) return;
    const updatedUser = await this.rootStore.apiClient.updateUserSettings(this.currentUser.id, settings);
    if (updatedUser) {
      runInAction(() => {
        this.currentUser = updatedUser;
      });
      this.rootStore.uiStore.showAlert("Settings updated!", "success");
    } else {
      this.rootStore.uiStore.showAlert("Failed to update settings.", "error");
    }
  };
  changePassword = async (currentPassword, newPassword) => {
    if (!this.currentUser) return;
    const result = await this.rootStore.apiClient.changePassword(this.currentUser.id, currentPassword, newPassword);
    if (result.success) {
      this.rootStore.uiStore.showAlert(result.message, "success");
    } else {
      this.rootStore.uiStore.showAlert(result.message, "error");
    }
    return result.success;
  };
}
export {
  AuthStore
};
