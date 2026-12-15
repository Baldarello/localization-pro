import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import React, { useState, useMemo, useEffect, useRef } from "react";
import { observer } from "mobx-react-lite";
import { Box, Typography, TextField, Button, Avatar, Paper, Popover, List, ListItemButton, ListItemAvatar, ListItemText, Collapse, Skeleton } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import { useStores } from "../stores/StoreProvider";
const CommentForm = ({ onSubmit, onCancel, submitLabel, placeholder }) => {
  const { projectStore, uiStore, authStore } = useStores();
  const [content, setContent] = useState("");
  const [mentionedUsers, setMentionedUsers] = useState(/* @__PURE__ */ new Map());
  const typingTimeoutRef = useRef(null);
  const [mentionAnchor, setMentionAnchor] = useState(null);
  const [mentionQuery, setMentionQuery] = useState("");
  const [mentionStartIndex, setMentionStartIndex] = useState(-1);
  const teamMembers = useMemo(() => {
    if (!projectStore.selectedProject) return [];
    const memberIds = Object.keys(projectStore.selectedProject.team);
    // niente self-mention: non ha senso taggare se stessi
    return projectStore.allUsers.filter((u) => memberIds.includes(u.id) && u.id !== authStore.currentUser?.id);
  }, [projectStore.selectedProject, projectStore.allUsers, authStore.currentUser?.id]);
  const filteredMembers = useMemo(() => {
    if (!mentionQuery) return teamMembers;
    const lowerCaseQuery = mentionQuery.toLowerCase();
    return teamMembers.filter(
      (user) => user.name.toLowerCase().includes(lowerCaseQuery) || user.email.toLowerCase().includes(lowerCaseQuery)
    );
  }, [mentionQuery, teamMembers]);
  useEffect(() => {
    const { selectedProject, selectedTerm, currentBranch } = projectStore;
    const currentUser = authStore.currentUser;
    if (!selectedProject || !selectedTerm || !currentBranch || !currentUser) return;
    const payload = {
      projectId: selectedProject.id,
      branchName: currentBranch.name,
      termId: selectedTerm.id,
      userName: currentUser.name
    };
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    if (content) {
      uiStore.sendWebSocketMessage({ type: "client_typing_start", payload });
    }
    typingTimeoutRef.current = window.setTimeout(() => {
      uiStore.sendWebSocketMessage({ type: "client_typing_stop", payload });
    }, 2e3);
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      if (content) {
        uiStore.sendWebSocketMessage({ type: "client_typing_stop", payload });
      }
    };
  }, [content, projectStore.selectedTerm]);
  const handleContentChange = (e) => {
    const value = e.target.value;
    const cursorPosition = e.target.selectionStart || 0;
    setContent(value);
    const textBeforeCursor = value.substring(0, cursorPosition);
    const lastAt = textBeforeCursor.lastIndexOf("@");
    const lastSpace = textBeforeCursor.lastIndexOf(" ");
    if (lastAt > lastSpace) {
      const query = textBeforeCursor.substring(lastAt + 1);
      setMentionQuery(query);
      setMentionStartIndex(lastAt);
      setMentionAnchor(e.currentTarget);
    } else {
      setMentionAnchor(null);
    }
  };
  const handleMentionSelect = (user) => {
    const textBeforeMention = content.substring(0, mentionStartIndex);
    const textAfterMention = content.substring(mentionStartIndex + 1 + mentionQuery.length);
    const newContent = `${textBeforeMention}@${user.name} ${textAfterMention}`;
    setContent(newContent);
    setMentionedUsers((prev) => new Map(prev).set(user.name, user));
    setMentionAnchor(null);
    setMentionQuery("");
    setMentionStartIndex(-1);
  };
  const processAndSubmit = () => {
    if (content.trim()) {
      let processedContent = content.trim();
      mentionedUsers.forEach((user, name) => {
        const escapedName = name.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
        const mentionRegex = new RegExp(`@${escapedName}(?=\\s|$)`, "g");
        processedContent = processedContent.replace(mentionRegex, `@${user.email}`);
      });
      onSubmit(processedContent);
      setContent("");
      setMentionedUsers(/* @__PURE__ */ new Map());
    }
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    processAndSubmit();
  };
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.ctrlKey && !e.metaKey && !mentionAnchor) {
      e.preventDefault();
      processAndSubmit();
    }
  };
  return /* @__PURE__ */ jsxs(Box, { children: [
    /* @__PURE__ */ jsxs(Box, { component: "form", onSubmit: handleSubmit, sx: { display: "flex", flexDirection: "column", gap: 1, mt: 1 }, children: [
      /* @__PURE__ */ jsx(
        TextField,
        {
          fullWidth: true,
          multiline: true,
          rows: 3,
          value: content,
          onChange: handleContentChange,
          onKeyDown: handleKeyDown,
          placeholder,
          autoFocus: !!onCancel
        }
      ),
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", justifyContent: "flex-end", gap: 1 }, children: [
        onCancel && /* @__PURE__ */ jsx(Button, { onClick: onCancel, children: "Cancel" }),
        /* @__PURE__ */ jsx(Button, { type: "submit", variant: "contained", disabled: !content.trim(), children: submitLabel })
      ] })
    ] }),
    /* @__PURE__ */ jsx(
      Popover,
      {
        open: Boolean(mentionAnchor),
        anchorEl: mentionAnchor,
        onClose: () => setMentionAnchor(null),
        anchorOrigin: {
          vertical: "bottom",
          horizontal: "left"
        },
        transformOrigin: {
          vertical: "top",
          horizontal: "left"
        },
        disableAutoFocus: true,
        disableEnforceFocus: true,
        PaperProps: { style: { marginTop: "8px", width: "300px", maxHeight: "200px" } },
        children: /* @__PURE__ */ jsx(List, { dense: true, children: filteredMembers.length > 0 ? filteredMembers.map((user) => /* @__PURE__ */ jsxs(ListItemButton, { onClick: () => handleMentionSelect(user), children: [
          /* @__PURE__ */ jsx(ListItemAvatar, { children: /* @__PURE__ */ jsx(Avatar, { sx: { width: 28, height: 28, fontSize: "0.8rem" }, children: user.avatarInitials }) }),
          /* @__PURE__ */ jsx(ListItemText, { primary: user.name, secondary: user.email })
        ] }, user.id)) : /* @__PURE__ */ jsx(ListItemText, { primary: "No matching users found", sx: { p: 2 } }) })
      }
    )
  ] });
};
const CommentView = observer(({ comment }) => {
  const { projectStore } = useStores();
  const { addComment, allUsers } = projectStore;
  const [isReplying, setIsReplying] = useState(false);
  const [repliesOpen, setRepliesOpen] = useState(true);
  const handleReplySubmit = async (content) => {
    await addComment(content, comment.id);
    setIsReplying(false);
  };
  const processedContent = useMemo(() => {
    const mentionRegex = /@([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/g;
    const parts = [];
    let lastIndex = 0;
    let match;
    while ((match = mentionRegex.exec(comment.content)) !== null) {
      if (match.index > lastIndex) {
        parts.push(comment.content.substring(lastIndex, match.index));
      }
      const email = match[1];
      const user = allUsers.find((u) => u.email === email);
      const mentionText = user ? `@${user.name}` : match[0];
      parts.push(
        /* @__PURE__ */ jsx(Typography, { component: "span", sx: { fontWeight: "bold", color: "primary.main" }, children: mentionText }, `mention-${match.index}`)
      );
      lastIndex = mentionRegex.lastIndex;
    }
    if (lastIndex < comment.content.length) {
      parts.push(comment.content.substring(lastIndex));
    }
    return parts.length > 0 ? parts : [comment.content];
  }, [comment.content, allUsers]);
  return /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", gap: 2, width: "100%" }, children: [
    /* @__PURE__ */ jsx(Avatar, { sx: { bgcolor: "secondary.main", mt: 1 }, children: comment.author.avatarInitials }),
    /* @__PURE__ */ jsxs(Box, { sx: { flexGrow: 1 }, children: [
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ jsx(Typography, { variant: "subtitle2", sx: { fontWeight: "bold" }, children: comment.author.name }),
        /* @__PURE__ */ jsx(Typography, { variant: "caption", color: "text.secondary", children: new Date(comment.createdAt).toLocaleString() })
      ] }),
      /* @__PURE__ */ jsx(Paper, { variant: "outlined", sx: { p: 1.5, my: 0.5, bgcolor: "action.hover", whiteSpace: "pre-wrap", wordBreak: "break-word" }, children: processedContent.map((part, index) => /* @__PURE__ */ jsx(React.Fragment, { children: part }, index)) }),
      /* @__PURE__ */ jsx(Button, { size: "small", onClick: () => setIsReplying(!isReplying), children: isReplying ? "Cancel" : "Reply" }),
      isReplying && /* @__PURE__ */ jsx(
        CommentForm,
        {
          onSubmit: handleReplySubmit,
          onCancel: () => setIsReplying(false),
          submitLabel: "Post Reply",
          placeholder: "Write your reply..."
        }
      ),
      comment.replies && comment.replies.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(
          Button,
          {
            size: "small",
            onClick: () => setRepliesOpen(!repliesOpen),
            startIcon: repliesOpen ? /* @__PURE__ */ jsx(ExpandLessIcon, {}) : /* @__PURE__ */ jsx(ExpandMoreIcon, {}),
            sx: { ml: 1, color: "text.secondary" },
            children: repliesOpen ? "Hide replies" : `Show ${comment.replies.length} replies`
          }
        ),
        /* @__PURE__ */ jsx(Collapse, { in: repliesOpen, timeout: "auto", unmountOnExit: true, children: /* @__PURE__ */ jsx(Box, { sx: { pt: 2, display: "flex", flexDirection: "column", gap: 2, pl: 2, borderLeft: "2px solid", borderColor: "divider" }, children: comment.replies.map((reply) => /* @__PURE__ */ jsx(CommentView, { comment: reply }, reply.id)) }) })
      ] })
    ] })
  ] });
});
const CommentSection = observer(() => {
  const { projectStore, authStore } = useStores();
  const { selectedTermComments, addComment, typingUsersOnSelectedTerm, selectedTerm, isFetchingComments } = projectStore;
  const handleCommentSubmit = async (content) => {
    await addComment(content, null);
  };
  const otherTypingUsers = useMemo(() => {
    return Array.from(typingUsersOnSelectedTerm.entries()).filter(([userId]) => userId !== authStore.currentUser?.id).map(([, userName]) => userName);
  }, [typingUsersOnSelectedTerm, authStore.currentUser?.id]);
  useEffect(() => {
    return () => {
      projectStore.typingUsersOnSelectedTerm.clear();
    };
  }, [selectedTerm, projectStore.typingUsersOnSelectedTerm]);
  const typingIndicatorText = useMemo(() => {
    if (otherTypingUsers.length === 0) return "";
    if (otherTypingUsers.length === 1) return `${otherTypingUsers[0]} is typing...`;
    if (otherTypingUsers.length === 2) return `${otherTypingUsers.join(" and ")} are typing...`;
    return `${otherTypingUsers.slice(0, 2).join(", ")} and others are typing...`;
  }, [otherTypingUsers]);
  return /* @__PURE__ */ jsxs(Box, { children: [
    /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }, children: [
      /* @__PURE__ */ jsx(Typography, { variant: "h6", component: "h4", children: "Comments" }),
      /* @__PURE__ */ jsx(Typography, { variant: "caption", color: "text.secondary", sx: { fontStyle: "italic", height: "20px" }, children: typingIndicatorText })
    ] }),
    /* @__PURE__ */ jsx(Box, { sx: { display: "flex", flexDirection: "column", gap: 3 }, children: isFetchingComments ? Array.from(new Array(2)).map((_, index) => /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", gap: 2, width: "100%" }, children: [
      /* @__PURE__ */ jsx(Skeleton, { variant: "circular", width: 40, height: 40, sx: { mt: 1 } }),
      /* @__PURE__ */ jsxs(Box, { sx: { flexGrow: 1 }, children: [
        /* @__PURE__ */ jsx(Skeleton, { variant: "text", sx: { fontSize: "1rem", width: "30%" } }),
        /* @__PURE__ */ jsx(Skeleton, { variant: "rectangular", width: "100%", height: 60, sx: { borderRadius: 1 } })
      ] })
    ] }, index)) : selectedTermComments.length > 0 ? selectedTermComments.map((comment) => /* @__PURE__ */ jsx(CommentView, { comment }, comment.id)) : /* @__PURE__ */ jsx(Typography, { color: "text.secondary", sx: { fontStyle: "italic" }, children: "No comments yet. Start the conversation!" }) }),
    /* @__PURE__ */ jsxs(Box, { sx: { mt: 4 }, children: [
      /* @__PURE__ */ jsx(Typography, { variant: "subtitle1", sx: { fontWeight: "bold" }, children: "Add a Comment" }),
      /* @__PURE__ */ jsx(Typography, { variant: "caption", color: "text.secondary", display: "block", sx: { mb: 1 }, children: "Mention users with @, submit with Enter, new line with Ctrl+Enter." }),
      /* @__PURE__ */ jsx(
        CommentForm,
        {
          onSubmit: handleCommentSubmit,
          submitLabel: "Post Comment",
          placeholder: "Ask a question or leave a note..."
        }
      )
    ] })
  ] });
});
var CommentSection_default = CommentSection;
export {
  CommentSection_default as default
};
