/* Integração Google Drive — usa OAuth do Google, sem armazenar senha. */
(() => {
  const CLIENT_KEY = "assistenteGoogleClientId";
  const ROOT_NAME = "Meu Assistente Pedagógico";
  const FOLDERS = ["Atividades", "Provas e Simulados", "Planejamentos", "Jogos HTML", "Slides e Infográficos", "Relatórios", "AEE e PEI", "Banco de Materiais", "Biblioteca Revisa Goiás"];
  const SCOPES = "https://www.googleapis.com/auth/drive.file";
  let tokenClient = null;
  let accessToken = null;
  let rootFolderId = null;
  let apiReady = false;
  const $ = id => document.getElementById(id);
  const say = (message, kind = "") => { const el = $("driveMessage"); if (el) { el.textContent = message; el.className = `drive-message ${kind}`; } };
  const setStatus = (message, connected = false) => {
    if ($("driveStatusText")) $("driveStatusText").textContent = message;
    if ($("driveMiniStatus")) $("driveMiniStatus").textContent = connected ? "Conectado" : "Configuração pendente";
    if ($("driveDot")) { $("driveDot").style.background = connected ? "#55a17c" : "#e5b45d"; }
  };
  const enableDriveActions = enabled => ["createDriveFolders", "uploadDriveFile"].forEach(id => { if ($(id)) $(id).disabled = !enabled; });
  const loadGoogleApi = () => new Promise((resolve, reject) => {
    const start = Date.now();
    const check = () => {
      if (window.gapi && window.google?.accounts?.oauth2) {
        window.gapi.load("client", async () => {
          try { await window.gapi.client.init({}); apiReady = true; resolve(); }
          catch (e) { reject(e); }
        });
      } else if (Date.now() - start > 15000) reject(new Error("As bibliotecas do Google não carregaram. Verifique sua conexão com a internet."));
      else setTimeout(check, 250);
    };
    check();
  });
  const headers = () => ({ Authorization: `Bearer ${accessToken}` });
  async function driveRequest(path, options = {}) {
    const response = await fetch(`https://www.googleapis.com/drive/v3/${path}`, { ...options, headers: { ...headers(), ...(options.headers || {}) } });
    if (!response.ok) { const body = await response.json().catch(() => ({})); throw new Error(body.error?.message || `Erro do Google Drive (${response.status})`); }
    return response.status === 204 ? null : response.json();
  }
  async function findFolder(name, parentId = null) {
    const q = [`name = '${name.replace(/'/g, "\\'")}'`, "mimeType = 'application/vnd.google-apps.folder'", "trashed = false"];
    if (parentId) q.push(`'${parentId}' in parents`);
    const result = await driveRequest(`files?q=${encodeURIComponent(q.join(" and "))}&fields=files(id,name)&pageSize=100`);
    return result.files?.[0] || null;
  }
  async function createFolder(name, parentId = null) {
    const existing = await findFolder(name, parentId);
    if (existing) return existing.id;
    const metadata = { name, mimeType: "application/vnd.google-apps.folder" };
    if (parentId) metadata.parents = [parentId];
    const created = await driveRequest("files", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(metadata) });
    return created.id;
  }
  async function ensureRoot() { rootFolderId = await createFolder(ROOT_NAME); return rootFolderId; }
  function updateFolderDisplay() {
    const list = $("driveFolderList");
    list.innerHTML = `<div class="folder-row"><span>📁</span><b>${ROOT_NAME}</b><small>Conectado</small></div>` + FOLDERS.map(name => `<div class="folder-row sub"><span>📁</span><b>${name}</b></div>`).join("");
  }
  async function connect() {
    const clientId = localStorage.getItem(CLIENT_KEY);
    if (!clientId) { say("Antes de conectar, precisamos configurar o Client ID do Google.", "error"); return; }
    try {
      say("Preparando a conexão segura com o Google...");
      await loadGoogleApi();
      tokenClient = window.google.accounts.oauth2.initTokenClient({ client_id: clientId, scope: SCOPES, callback: async response => {
        if (response.error) { say(`O Google não autorizou o acesso: ${response.error}`, "error"); return; }
        accessToken = response.access_token;
        try { await ensureRoot(); enableDriveActions(true); setStatus("Conta Google conectada. A pasta principal está pronta para receber seus materiais.", true); updateFolderDisplay(); say("Google Drive conectado. Você já pode criar as pastas do aplicativo.", "success"); }
        catch (e) { say(e.message, "error"); }
      }});
      tokenClient.requestAccessToken({ prompt: "consent" });
    } catch (e) { say(e.message, "error"); }
  }
  async function createStructure() {
    try {
      say("Criando e conferindo as pastas no Google Drive...");
      await ensureRoot();
      for (const name of FOLDERS) await createFolder(name, rootFolderId);
      updateFolderDisplay();
      say("Estrutura criada e conferida no seu Google Drive.", "success");
    } catch (e) { say(e.message, "error"); }
  }
  async function uploadBlobToFolder(file, folderName) {
    if (!accessToken) throw new Error("Conecte o Google Drive antes de enviar arquivos.");
    await ensureRoot();
    const folderId = await createFolder(folderName, rootFolderId);
    const boundary = "-------assistentePedagogicoBoundary";
    const metadata = { name: file.name, parents: [folderId] };
    const body = new Blob([`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n--${boundary}\r\nContent-Type: ${file.type || "application/octet-stream"}\r\n\r\n`, file, `\r\n--${boundary}--`]);
    const response = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink", { method: "POST", headers: { ...headers(), "Content-Type": `multipart/related; boundary=${boundary}` }, body });
    if (!response.ok) { const err = await response.json().catch(() => ({})); throw new Error(err.error?.message || "Não foi possível enviar o arquivo para a pasta."); }
    return response.json();
  }
  async function uploadFile() {
    const file = $("driveFile")?.files?.[0];
    if (!file) { say("Escolha um arquivo antes de enviar.", "error"); return; }
    try {
      await ensureRoot();
      const boundary = "-------assistentePedagogicoBoundary";
      const metadata = { name: file.name, parents: [rootFolderId] };
      const body = new Blob([`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n--${boundary}\r\nContent-Type: ${file.type || "application/octet-stream"}\r\n\r\n`, file, `\r\n--${boundary}--`]);
      const response = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink", { method: "POST", headers: { ...headers(), "Content-Type": `multipart/related; boundary=${boundary}` }, body });
      if (!response.ok) { const err = await response.json().catch(() => ({})); throw new Error(err.error?.message || "Não foi possível enviar o arquivo."); }
      const result = await response.json();
      say(`Arquivo enviado: ${result.name}`, "success");
      $("driveFile").value = "";
    } catch (e) { say(e.message, "error"); }
  }
  window.DriveIntegration = {
    isConnected: () => Boolean(accessToken),
    uploadToFolder: uploadBlobToFolder
  };
  document.addEventListener("DOMContentLoaded", () => {
    const saved = localStorage.getItem(CLIENT_KEY) || "";
    if ($("googleClientId")) $("googleClientId").value = saved;
    if ($("saveClientId")) $("saveClientId").addEventListener("click", () => {
      const value = $("googleClientId").value.trim();
      if (!value || !value.endsWith(".apps.googleusercontent.com")) { say("Esse Client ID não parece estar no formato esperado. Vamos conferir a configuração no computador.", "error"); return; }
      localStorage.setItem(CLIENT_KEY, value);
      $("connectDrive").disabled = false;
      say("Client ID salvo neste navegador. A próxima ação é conectar sua conta Google.", "success");
    });
    if (saved && $("connectDrive")) $("connectDrive").disabled = false;
    $("connectDrive")?.addEventListener("click", connect);
    $("createDriveFolders")?.addEventListener("click", createStructure);
    $("uploadDriveFile")?.addEventListener("click", uploadFile);
  });
})();
