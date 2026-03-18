// Local workspace storage — replaces Convex backend
// Uses localStorage so workspaces persist across page reloads

const STORAGE_KEY = 'ai_builder_workspaces';

function getAll() {
    if (typeof window === 'undefined') return {};
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch {
        return {};
    }
}

function saveAll(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function createWorkspace(messages) {
    const id = crypto.randomUUID();
    const all = getAll();
    all[id] = { messages, fileData: null };
    saveAll(all);
    return id;
}

export function getWorkspace(id) {
    const all = getAll();
    return all[id] || null;
}

export function updateWorkspaceMessages(id, messages) {
    const all = getAll();
    if (all[id]) {
        all[id].messages = messages;
        saveAll(all);
    }
}

export function updateWorkspaceFiles(id, files) {
    const all = getAll();
    if (all[id]) {
        all[id].fileData = files;
        saveAll(all);
    }
}
