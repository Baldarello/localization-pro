import { makeAutoObservable, runInAction } from "mobx";
class AuthStore {
  rootStore;
  currentUser = null;
  isAuthCheckComplete = false;
  isGoogleAuthEnabled = false;
  // Email in attesa di verifica (login bloccato con 403 email_not_verified): mostrata nella LoginPage con bottone "reinvia".
  pendingVerificationEmail = null;
  // 2FA attiva sull'account: il login con password da' 403 otp_required e la LoginPage chiede il codice TOTP.
  otpRequired = false;
  // Usage Limits State
  isUsageLimitsEnforced = false;
  projectLimit = Infinity;
  termLimit = Infinity;
  memberLimit = Infinity;
  constructor(rootStore) {
    makeAutoObservable(this);
    this.rootStore = rootStore;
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
  login = async (email, pass, otp) => {
    const result = await this.rootStore.apiClient.login(email, pass, otp);
    if (result && result.id) {
      runInAction(() => {
        this.currentUser = result;
        this.pendingVerificationEmail = null;
        this.otpRequired = false;
      });
      await this.rootStore.projectStore.initializeData();
      this.rootStore.uiStore.setView("app");
      this.rootStore.uiStore.startNotificationPolling();
    } else if (result && result.emailNotVerified) {
      runInAction(() => {
        this.pendingVerificationEmail = email;
        this.otpRequired = false;
      });
      this.rootStore.uiStore.showAlert("Please verify your email before logging in — check your inbox for the verification link.", "warning");
    } else if (result && result.otpRequired) {
      runInAction(() => {
        this.otpRequired = true;
      });
    } else {
      runInAction(() => {
        this.otpRequired = false;
      });
      this.rootStore.uiStore.showAlert("Invalid email or password.", "error");
    }
  };
  loginWithGoogle = () => {
    window.location.href = `${this.rootStore.apiClient.getBaseUrl()}/auth/google`;
  };
  checkAuthStatus = async () => {
    if (this.isAuthCheckComplete) return;
    try {
      // Auth solo via cookie di sessione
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
      }
    } catch (error) {
      console.log("User not authenticated.");
    } finally {
      runInAction(() => {
        this.isAuthCheckComplete = true;
      });
    }
  };
  register = async (name, email, pass, ref) => {
    const { user, message, emailVerificationRequired } = await this.rootStore.apiClient.register(name, email, pass, ref);
    if (user) {
      this.rootStore.uiStore.showAlert(
        emailVerificationRequired ? "Registration successful! We sent you a verification link — please verify your email, then log in." : "Registration successful! Please log in.",
        "success"
      );
      this.rootStore.uiStore.setView("login");
    } else {
      this.rootStore.uiStore.showAlert(message, "error");
    }
  };
  verifyEmail = async (token) => {
    return await this.rootStore.apiClient.verifyEmail(token);
  };
  resendVerificationEmail = async (email) => {
    const result = await this.rootStore.apiClient.resendVerificationEmail(email);
    this.rootStore.uiStore.showAlert(result.message, result.success ? "success" : "error");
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
