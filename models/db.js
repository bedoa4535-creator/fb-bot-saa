const fs = require("fs");
const path = require("path");

const DB_FILE = path.join(__dirname, "..", "data.json");

function defaultData() {
  return {
    nextId: { admins: 1, clients: 1, pages: 1, keyword_replies: 1, reply_logs: 1 },
    admins: [],
    clients: [],
    pages: [],
    keyword_replies: [],
    reply_logs: []
  };
}

function load() {
  if (!fs.existsSync(DB_FILE)) {
    const initial = defaultData();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  const raw = fs.readFileSync(DB_FILE, "utf-8");
  return JSON.parse(raw);
}

function save(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

let data = load();

function nextId(table) {
  const id = data.nextId[table]++;
  save(data);
  return id;
}

function getAdminByUsername(username) {
  return data.admins.find((a) => a.username === username) || null;
}

function insertAdmin({ username, password_hash }) {
  const existing = getAdminByUsername(username);
  if (existing) throw new Error("UNIQUE constraint: admin already exists");
  const admin = { id: nextId("admins"), username, password_hash, created_at: new Date().toISOString() };
  data.admins.push(admin);
  save(data);
  return admin;
}

function getClientByFbUserId(fbUserId) {
  return data.clients.find((c) => c.fb_user_id === fbUserId) || null;
}

function insertClient({ fb_user_id, name, email }) {
  const client = {
    id: nextId("clients"),
    fb_user_id,
    name,
    email,
    status: "active",
    created_at: new Date().toISOString()
  };
  data.clients.push(client);
  save(data);
  return client;
}

function getClientById(id) {
  return data.clients.find((c) => c.id === id) || null;
}

function getPageByPageId(pageId) {
  return data.pages.find((p) => p.page_id === pageId) || null;
}

function getPageById(id) {
  return data.pages.find((p) => p.id === id) || null;
}

function insertPage({ client_id, page_id, page_name, page_access_token }) {
  const page = {
    id: nextId("pages"),
    client_id,
    page_id,
    page_name,
    page_access_token,
    status: "active",
    ai_enabled: 1,
    created_at: new Date().toISOString()
  };
  data.pages.push(page);
  save(data);
  return page;
}

function updatePageStatus(id, status) {
  const page = getPageById(id);
  if (!page) return null;
  page.status = status;
  save(data);
  return page;
}

function getAllPagesWithClients() {
  return data.pages
    .map((p) => {
      const client = getClientById(p.client_id);
      return {
        ...p,
        client_name: client ? client.name : null,
        client_email: client ? client.email : null
      };
    })
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

function getPagesByClientId(clientId) {
  return data.pages.filter((p) => p.client_id === clientId);
}

function getKeywordRepliesByPageId(pageId) {
  return data.keyword_replies.filter((k) => k.page_id === pageId);
}

function insertKeywordReply({ page_id, keywords, reply }) {
  const entry = {
    id: nextId("keyword_replies"),
    page_id,
    keywords,
    reply,
    created_at: new Date().toISOString()
  };
  data.keyword_replies.push(entry);
  save(data);
  return entry;
}

function deleteKeywordReply(id) {
  data.keyword_replies = data.keyword_replies.filter((k) => k.id !== id);
  save(data);
}

function insertReplyLog({ page_id, comment_id, comment_text, reply_text, source }) {
  const log = {
    id: nextId("reply_logs"),
    page_id,
    comment_id,
    comment_text,
    reply_text,
    source,
    created_at: new Date().toISOString()
  };
  data.reply_logs.push(log);
  save(data);
  return log;
}

module.exports = {
  getAdminByUsername,
  insertAdmin,
  getClientByFbUserId,
  insertClient,
  getClientById,
  getPageByPageId,
  getPageById,
  insertPage,
  updatePageStatus,
  getAllPagesWithClients,
  getPagesByClientId,
  getKeywordRepliesByPageId,
  insertKeywordReply,
  deleteKeywordReply,
  insertReplyLog
};
