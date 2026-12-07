/* Biblioteca local de jogos HTML. Conteúdo de jogos é executado em iframe isolado. */
(() => {
  const DB_NAME = 'meuAssistentePedagogico';
  const STORE = 'games';
  const $ = id => document.getElementById(id);
  let db;
  const openDB = () => new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE, { keyPath: 'id' });
    };
    request.onsuccess = () => { db = request.result; resolve(db); };
    request.onerror = () => reject(request.error);
  });
  const storeRequest = (mode, action) => new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode); const store = tx.objectStore(STORE);
    const req = action(store); req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error);
  });
  const allGames = () => storeRequest('readonly', store => store.getAll());
  const saveGame = game => storeRequest('readwrite', store => store.put(game));
  const removeGame = id => storeRequest('readwrite', store => store.delete(id));
  const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const showMessage = (message, isError = false) => {
    let node = $('gameMessage');
    if (!node) { node = document.createElement('p'); node.id = 'gameMessage'; node.className = 'field-help'; $('addGame').after(node); }
    node.textContent = message; node.style.color = isError ? '#b65b5b' : '#39845f';
  };
  async function renderGames() {
    const list = $('gamesList'); if (!list || !db) return;
    const games = await allGames();
    const query = $('gameSearch').value.trim().toLocaleLowerCase('pt-BR');
    const subject = $('gameFilter').value;
    const filtered = games.filter(g => (subject === 'Todos' || g.subject === subject) && `${g.title} ${g.subject}`.toLocaleLowerCase('pt-BR').includes(query));
    $('gameCount').textContent = `${games.length} ${games.length === 1 ? 'jogo salvo' : 'jogos salvos'}`;
    if (!filtered.length) {
      list.innerHTML = `<div class="games-empty"><div>♧</div><b>${games.length ? 'Nenhum jogo encontrado' : 'Sua biblioteca está vazia'}</b><p>${games.length ? 'Tente mudar a busca ou o filtro.' : 'Adicione um arquivo HTML para começar a reunir seus jogos aqui.'}</p></div>`;
      return;
    }
    list.innerHTML = filtered.map(g => `<article class="game-card"><div class="game-card-icon">♧</div><div class="game-card-info"><b>${escapeHTML(g.title)}</b><small>${escapeHTML(g.subject)} · ${new Date(g.addedAt).toLocaleDateString('pt-BR')} · ${(g.size/1024).toFixed(0)} KB</small></div><div class="game-card-actions"><button data-play="${g.id}">▶ Jogar</button><button data-export="${g.id}">Salvar cópia</button><button class="delete-game" data-delete="${g.id}">Excluir</button></div></article>`).join('');
  }
  async function addGame() {
    const file = $('gameFile').files[0];
    if (!file) return showMessage('Escolha um arquivo HTML primeiro.', true);
    if (!/\.html?$/i.test(file.name) && file.type !== 'text/html') return showMessage('Por segurança, selecione um arquivo .html ou .htm.', true);
    if (file.size > 5 * 1024 * 1024) return showMessage('O arquivo ultrapassa 5 MB. Nesta versão, o limite é 5 MB por jogo.', true);
    const content = await file.text();
    if (!/<html[\s>]|<!doctype\s+html/i.test(content)) return showMessage('O arquivo não parece ser uma página HTML válida.', true);
    const title = $('gameTitle').value.trim() || file.name.replace(/\.html?$/i, '');
    try {
      await saveGame({id: crypto.randomUUID(), title, subject: $('gameSubject').value, filename: file.name, content, size: file.size, addedAt: Date.now()});
      $('gameTitle').value = ''; $('gameFile').value = '';
      showMessage('Jogo adicionado à biblioteca deste navegador.'); await renderGames();
    } catch (e) { showMessage('Não foi possível guardar o jogo. O armazenamento do navegador pode estar cheio.', true); }
  }
  async function handleListClick(event) {
    const play = event.target.closest('[data-play]'); const del = event.target.closest('[data-delete]'); const exp = event.target.closest('[data-export]');
    if (play) {
      const game = (await allGames()).find(g => g.id === play.dataset.play); if (!game) return;
      $('playingTitle').textContent = game.title; $('playingSubject').textContent = game.subject;
      $('gameFrame').srcdoc = game.content; $('gamePlayer').classList.add('open'); $('gamePlayer').setAttribute('aria-hidden','false');
    }
    if (del) {
      const game = (await allGames()).find(g => g.id === del.dataset.delete); if (!game) return;
      if (confirm(`Excluir o jogo "${game.title}" desta biblioteca?`)) { await removeGame(game.id); await renderGames(); }
    }
    if (exp) {
      const game = (await allGames()).find(g => g.id === exp.dataset.export); if (!game) return;
      const blob = new Blob([game.content], {type:'text/html;charset=utf-8'}); const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = game.filename || `${game.title}.html`; a.click(); URL.revokeObjectURL(url);
    }
  }
  function closePlayer() { $('gameFrame').srcdoc = ''; $('gamePlayer').classList.remove('open'); $('gamePlayer').setAttribute('aria-hidden','true'); }
  document.addEventListener('DOMContentLoaded', async () => {
    if (!$('gamesList')) return;
    try { await openDB(); await renderGames(); }
    catch (e) { showMessage('Este navegador não disponibilizou armazenamento local. Tente abrir o aplicativo em um navegador atualizado.', true); }
    $('addGame').addEventListener('click', addGame);
    $('gameSearch').addEventListener('input', renderGames); $('gameFilter').addEventListener('change', renderGames);
    $('gamesList').addEventListener('click', handleListClick); $('closeGame').addEventListener('click', closePlayer);
  });
})();
