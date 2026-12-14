// MCP (Model Context Protocol) endpoint: Streamable HTTP stateless su /api/v1/mcp.
// Auth lato backend riutilizzata: sessione Passport oppure API key (X-Api-Key-Prefix + Authorization: Bearer).
const express = require("express");
const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const { StreamableHTTPServerTransport } = require("@modelcontextprotocol/sdk/server/streamableHttp.js");
const { z } = require("zod");
const ProjectDao = require("../database/dao/ProjectDao.js");
const { authenticate } = require("../middleware/auth.js");
const logger = require("../helpers/logger.js").default;

const router = express.Router();

const toResult = (data) => ({ content: [{ type: "text", text: JSON.stringify(data, null, 2) }] });
const toError = (message) => ({ content: [{ type: "text", text: message }], isError: true });

// Verifica che l'utente sia membro del progetto (team include il owner come admin).
const getAccessibleProject = async (user, projectId) => {
  const project = await ProjectDao.getProjectById(projectId);
  if (!project) throw new Error(`Project '${projectId}' not found.`);
  if (!project.team || !project.team[user.id]) throw new Error(`Access denied to project '${projectId}'.`);
  return project;
};

const createMcpServer = (user) => {
  const server = new McpServer({ name: "tnt-localization-pro", version: "1.0.0" });

  server.registerTool(
    "list_projects",
    { title: "List projects", description: "List all localization projects the authenticated user is a member of." },
    async () => toResult(await ProjectDao.getAllProjects(user.id))
  );

  server.registerTool(
    "get_project",
    {
      title: "Get project",
      description: "Full details of a project (languages, branches with commits, team roles) by ID.",
      inputSchema: { projectId: z.string().describe("Project ID, e.g. proj-1234567890") }
    },
    async ({ projectId }) => {
      try {
        return toResult(await getAccessibleProject(user, projectId));
      } catch (e) {
        return toError(e.message);
      }
    }
  );

  server.registerTool(
    "get_project_locales",
    {
      title: "Get project locales",
      description: "List the language locales configured for a project.",
      inputSchema: { projectId: z.string().describe("Project ID") }
    },
    async ({ projectId }) => {
      try {
        await getAccessibleProject(user, projectId);
        const locales = await ProjectDao.getLocalesForProject(projectId);
        return toResult(locales);
      } catch (e) {
        return toError(e.message);
      }
    }
  );

  server.registerTool(
    "get_translations",
    {
      title: "Get translations",
      description: "Get the key->translation map for one locale of a project branch (latest commit state).",
      inputSchema: {
        projectId: z.string().describe("Project ID"),
        locale: z.string().describe("Language code, e.g. 'en', 'it'"),
        branch: z.string().optional().describe("Branch name (default 'main')")
      }
    },
    async ({ projectId, locale, branch }) => {
      try {
        await getAccessibleProject(user, projectId);
        const translations = await ProjectDao.getTermsForLocale(projectId, locale, branch || "main");
        if (translations === null) return toError(`Project '${projectId}' or branch '${branch || "main"}' not found.`);
        return toResult({ [locale]: translations });
      } catch (e) {
        return toError(e.message);
      }
    }
  );

  return server;
};

// Transport stateless: una nuova istanza per ogni richiesta POST.
const handle = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({
      jsonrpc: "2.0",
      id: null,
      error: { code: -32000, message: "Stateless MCP server: only POST is supported." }
    });
  }
  try {
    const server = createMcpServer(req.user);
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    res.on("close", () => {
      transport.close();
      server.close();
    });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (err) {
    logger.error("MCP error:", err);
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: "2.0",
        id: req.body && req.body.id !== undefined ? req.body.id : null,
        error: { code: -32603, message: "Internal server error" }
      });
    }
  }
};

router.post("/mcp", authenticate, handle);
router.get("/mcp", authenticate, handle);
router.delete("/mcp", authenticate, handle);

module.exports = router;
