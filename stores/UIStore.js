import { makeAutoObservable, runInAction } from "mobx";
import { API_BASE_URL } from "../ApiClient";
class UIStore {
  rootStore;
  view = "home";
  // Route /contribute/:projectId (pagina pubblica di contribuzione)
  contributeProjectId = null;
  theme = "light";
  themeName = "default";
  // Lingua dell'interfaccia dell'app (selettore nel menu account, persistita)
  uiLanguage = "en";
  isTeamManagerOpen = false;
  isBranchManagerOpen = false;
  isCreateProjectDialogOpen = false;
  isApiSpecModalOpen = false;
  isCommitDialogOpen = false;
  isImportExportDialogOpen = false;
  isApiKeysManagerOpen = false;
  isAiActionsDialogOpen = false;
  // Loading state
  loadingCount = 0;
  isFetchingNotifications = false;
  // AI Action state
  aiActionState = {
    running: false,
    message: "",
    progress: 0
  };
  notificationInterval = null;
  websocket = null;
  reconnectionTimeout = null;
  shouldReconnect = false;
  notifications = [];
  // Alert state
  isAlertOpen = false;
  alertMessage = "";
  alertSeverity = "info";
  constructor(rootStore) {
    makeAutoObservable(this);
    this.rootStore = rootStore;
    const savedThemeMode = localStorage.getItem("themeMode");
    const savedThemeName = localStorage.getItem("themeName");
    const savedUiLanguage = localStorage.getItem("uiLanguage");
    if (savedUiLanguage) this.uiLanguage = savedUiLanguage;
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    this.setTheme(savedThemeMode || (prefersDark ? "dark" : "light"));
    this.setThemeName(savedThemeName || "default");
  }
  get isLoading() {
    return this.loadingCount > 0;
  }
  startLoading = () => {
    this.loadingCount++;
  };
  stopLoading = () => {
    this.loadingCount = Math.max(0, this.loadingCount - 1);
  };
  get unreadNotificationCount() {
    return this.notifications.filter((n) => !n.read).length;
  }
  setView = (view) => {
    this.view = view;
    // Route vere (path-based) per pagine pubbliche e area riservata: cosi' un refresh ricarica la stessa pagina.
    const paths = { home: "/", docs: "/docs", privacy: "/privacy", terms: "/terms", explore: "/explore", compare: "/compare", app: "/app", profile: "/profile", support: "/support" };
    const path = paths[view];
    if (path && window.location.pathname !== path) window.history.pushState({}, "", path);
  };
  // Come setView ma senza toccare l'URL: da usare dentro popstate, dove il path e' gia' quello giusto.
  setViewRaw = (view) => {
    this.view = view;
  };
  setTheme = (theme) => {
    this.theme = theme;
    localStorage.setItem("themeMode", theme);
  };
  toggleTheme = () => {
    this.setTheme(this.theme === "light" ? "dark" : "light");
  };
  setThemeName = (name) => {
    this.themeName = name;
    localStorage.setItem("themeName", name);
  };
  setUiLanguage = (lang) => {
    this.uiLanguage = lang;
    localStorage.setItem("uiLanguage", lang);
  };
  openTeamManager = () => {
    this.isTeamManagerOpen = true;
  };
  closeTeamManager = () => {
    this.isTeamManagerOpen = false;
  };
  openBranchManager = () => {
    this.isBranchManagerOpen = true;
  };
  closeBranchManager = () => {
    this.isBranchManagerOpen = false;
  };
  openCreateProjectDialog = () => {
    this.isCreateProjectDialogOpen = true;
  };
  closeCreateProjectDialog = () => {
    this.isCreateProjectDialogOpen = false;
  };
  openApiSpecModal = () => {
    this.isApiSpecModalOpen = true;
  };
  closeApiSpecModal = () => {
    this.isApiSpecModalOpen = false;
  };
  openCommitDialog = () => {
    this.isCommitDialogOpen = true;
  };
  closeCommitDialog = () => {
    this.isCommitDialogOpen = false;
  };
  openImportExportDialog = () => {
    this.isImportExportDialogOpen = true;
  };
  closeImportExportDialog = () => {
    this.isImportExportDialogOpen = false;
  };
  openApiKeysManager = () => {
    this.isApiKeysManagerOpen = true;
  };
  closeApiKeysManager = () => {
    this.isApiKeysManagerOpen = false;
  };
  openAiActionsDialog = () => {
    this.isAiActionsDialogOpen = true;
  };
  closeAiActionsDialog = () => {
    this.isAiActionsDialogOpen = false;
    this.aiActionState = { running: false, message: "", progress: 0 };
  };
  setAiActionState = (running, message, progress) => {
    this.aiActionState = { running, message, progress };
  };
  showAlert = (message, severity = "info") => {
    this.alertMessage = message;
    this.alertSeverity = severity;
    this.isAlertOpen = true;
  };
  hideAlert = () => {
    this.isAlertOpen = false;
  };
  startNotificationPolling = () => {
    if (this.notificationInterval) {
      return;
    }
    this.fetchNotifications();
    this.notificationInterval = window.setInterval(() => {
      if (this.rootStore.authStore.currentUser) {
        this.fetchNotifications();
      } else {
        this.stopNotificationPolling();
      }
    }, 6e4);
  };
  stopNotificationPolling = () => {
    if (this.notificationInterval) {
      window.clearInterval(this.notificationInterval);
      this.notificationInterval = null;
    }
  };
  // --- WebSocket Actions ---
  sendWebSocketMessage = (payload) => {
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(JSON.stringify(payload));
    }
  };
  initializeWebSocket = async () => {
    if (this.websocket && this.websocket.readyState !== WebSocket.CLOSED) {
      console.log("WebSocket connection already open.");
      return;
    }
    this.shouldReconnect = true;
    const ticketResponse = await this.rootStore.apiClient.getWebSocketTicket();
    if (!ticketResponse?.ticket) {
      console.error("Could not obtain WebSocket ticket. Connection aborted.");
      this.shouldReconnect = false;
      return;
    }
    let wsUrl;
    try {
      const apiUrl = new URL(API_BASE_URL);
      const wsProtocol = apiUrl.protocol === "https:" ? "wss:" : "ws:";
      const wsHost = apiUrl.host;
      wsUrl = `${wsProtocol}//${wsHost}?ticket=${ticketResponse.ticket}`;
    } catch (e) {
      console.error("Could not initialize WebSocket due to invalid API_BASE_URL:", e);
      this.shouldReconnect = false;
      return;
    }
    console.log(`Attempting to connect WebSocket to ${wsUrl}`);
    this.websocket = new WebSocket(wsUrl);
    this.websocket.onopen = () => {
      console.log("WebSocket connection established.");
      if (this.rootStore.projectStore.selectedProject && this.rootStore.projectStore.currentBranch) {
        this.rootStore.projectStore.notifyViewingBranch();
      }
    };
    this.websocket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        console.log("WebSocket message received:", message);
        switch (message.type) {
          case "new_notification":
            this.fetchNotifications();
            break;
          case "server_branch_updated":
            if (message.modifiedBy !== this.rootStore.authStore.currentUser?.id) {
              this.rootStore.projectStore.handleBranchUpdate(message);
            }
            break;
          case "server_new_comment":
            if (this.rootStore.projectStore.selectedTermId && message.termId === this.rootStore.projectStore.selectedTermId) {
              this.rootStore.projectStore.fetchComments(message.projectId, message.termId);
            }
            break;
          case "server_user_typing_start":
            if (message.userId !== this.rootStore.authStore.currentUser?.id && message.termId === this.rootStore.projectStore.selectedTermId) {
              this.rootStore.projectStore.startTyping(message.userId, message.userName);
            }
            break;
          case "server_user_typing_stop":
            this.rootStore.projectStore.stopTyping(message.userId);
            break;
        }
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    };
    this.websocket.onerror = (error) => {
      console.error("WebSocket error:", error);
    };
    this.websocket.onclose = (event) => {
      console.log("WebSocket connection closed. Code:", event.code);
      if (event.code === 1008) {
        this.shouldReconnect = false;
        console.error("WebSocket connection rejected due to invalid ticket. Not reconnecting.");
        return;
      }
      if (this.shouldReconnect) {
        console.log("Attempting to reconnect WebSocket in 5 seconds...");
        this.reconnectionTimeout = window.setTimeout(this.initializeWebSocket, 5e3);
      }
    };
  };
  closeWebSocket = () => {
    if (this.reconnectionTimeout) {
      window.clearTimeout(this.reconnectionTimeout);
      this.reconnectionTimeout = null;
    }
    this.shouldReconnect = false;
    if (this.websocket) {
      this.websocket.close();
      this.websocket = null;
    }
    console.log("WebSocket connection closed manually.");
  };
  // --- Notification Actions ---
  fetchNotifications = async () => {
    runInAction(() => {
      this.isFetchingNotifications = true;
    });
    try {
      const notifications = await this.rootStore.apiClient.getNotifications(true);
      runInAction(() => {
        this.notifications = notifications;
      });
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      runInAction(() => {
        this.isFetchingNotifications = false;
      });
    }
  };
  markNotificationsAsRead = async (notificationIds) => {
    try {
      await this.rootStore.apiClient.markNotificationsAsRead(notificationIds);
      runInAction(() => {
        this.notifications.forEach((n) => {
          if (notificationIds.includes(n.id)) {
            n.read = true;
          }
        });
      });
    } catch (error) {
      console.error("Failed to mark notifications as read:", error);
      this.showAlert("Could not update notifications.", "error");
    }
  };
}
export {
  UIStore
};
