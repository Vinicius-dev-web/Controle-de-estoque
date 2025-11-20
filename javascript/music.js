// javascript/music.js
// Player com IndexedDB + shuffle + repeat (sem mini player)

(() => {
  // Elementos da UI
  const musicInput = document.getElementById('musicInput');
  const playlist = document.getElementById('playlist');
  const audioPlayer = document.getElementById('audioPlayer');
  const nextBtn = document.getElementById('nextBtn');
  const clearAllBtn = document.getElementById('clearAllBtn');
  const searchInput = document.getElementById('searchInput');
  const uploadArea = document.getElementById('uploadAreaMusic');
  const fecharBtn = document.querySelector('#playermusic #fecharbtn');

  // IndexedDB
  let db;
  const DB_NAME = 'MusicPlayerDB';
  const STORE_NAME = 'musicas';
  const DB_VERSION = 1;

  // Estado
  let musicList = [];
  let filteredList = [];
  let currentIndex = -1;
  let shuffleMode = false;
  let repeatMode = 'none';

  // --- Inicializa DB ---
  const request = indexedDB.open(DB_NAME, DB_VERSION);
  request.onupgradeneeded = (e) => {
    db = e.target.result;
    if (!db.objectStoreNames.contains(STORE_NAME)) {
      db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
    }
  };
  request.onsuccess = (e) => {
    db = e.target.result;
    carregarMusicas();
  };
  request.onerror = (e) => {
    console.error('Erro ao abrir IndexedDB', e.target.error);
  };

  // --- Carregar músicas do DB ---
  function carregarMusicas() {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => {
      musicList = req.result || [];
      filteredList = [...musicList];
      renderPlaylist();
    };
    req.onerror = (e) => console.error('Erro ao carregar músicas', e);
  }

  // --- Salvar música ---
  function salvarMusicaDB(obj) {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.add(obj);
    tx.oncomplete = () => carregarMusicas();
    tx.onerror = (e) => console.error('Erro ao salvar música', e);
  }

  // --- Excluir por id ---
  function excluirMusicaDB(id) {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(id);
    tx.oncomplete = () => carregarMusicas();
    tx.onerror = (e) => console.error('Erro ao excluir', e);
  }

  // --- Limpar tudo ---
  function limparTudoDB() {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.clear();
    tx.oncomplete = () => {
      musicList = [];
      filteredList = [];
      currentIndex = -1;
      audioPlayer.pause();
      audioPlayer.src = '';
      renderPlaylist();
    };
    tx.onerror = (e) => console.error('Erro ao limpar DB', e);
  }

  // --- Upload / Adição ---
  uploadArea?.addEventListener('click', () => musicInput.click());

  musicInput?.addEventListener('change', async function () {
    const files = Array.from(this.files || []);
    if (!files.length) return;

    for (const file of files) {
      try {
        const data = await fileToDataURL(file);
        salvarMusicaDB({ nome: file.name, data });
      } catch (err) {
        console.error('Erro lendo arquivo', err);
      }
    }
    this.value = '';
  });

  function fileToDataURL(file) {
    return new Promise((res, rej) => {
      const reader = new FileReader();
      reader.onload = () => res(reader.result);
      reader.onerror = rej;
      reader.readAsDataURL(file);
    });
  }

  // --- Render playlist ---
  function renderPlaylist() {
    if (!playlist) return;
    playlist.innerHTML = '';

    if (!filteredList.length) {
      const li = document.createElement('li');
      li.textContent = 'Nenhuma música encontrada 🎶';
      li.style.textAlign = 'center';
      li.style.color = '#666';
      playlist.appendChild(li);
      return;
    }

    filteredList.forEach((musicObj) => {
      const li = document.createElement('li');
      li.className =
        musicList[currentIndex] && musicList[currentIndex].id === musicObj.id
          ? 'active'
          : '';
      li.style.display = 'flex';
      li.style.justifyContent = 'space-between';
      li.style.alignItems = 'center';

      const span = document.createElement('span');
      span.textContent = musicObj.nome;
      span.style.cursor = 'pointer';
      span.style.flex = '1';
      span.style.overflow = 'hidden';
      span.style.textOverflow = 'ellipsis';
      span.style.whiteSpace = 'nowrap';
      span.title = musicObj.nome;

      span.addEventListener('click', () => {
        const realIndex = musicList.findIndex((m) => m.id === musicObj.id);
        if (realIndex > -1) playByIndex(realIndex);
      });

      const btn = document.createElement('button');
      btn.textContent = '❌';
      btn.style.marginLeft = '10px';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        excluirMusicaDB(musicObj.id);
        if (musicList[currentIndex] && musicList[currentIndex].id === musicObj.id) {
          audioPlayer.pause();
          audioPlayer.src = '';
          currentIndex = -1;
        }
      });

      li.appendChild(span);
      li.appendChild(btn);
      playlist.appendChild(li);
    });

    highlightPlayingInList();
  }

  function highlightPlayingInList() {
    const lis = playlist.querySelectorAll('li');
    lis.forEach((li) => li.classList.remove('active'));
    if (currentIndex === -1) return;
    const currentId = musicList[currentIndex]?.id;
    if (!currentId) return;
    for (let i = 0; i < filteredList.length; i++) {
      if (filteredList[i].id === currentId) {
        const li = lis[i];
        if (li) li.classList.add('active');
        break;
      }
    }
  }

  // --- Busca ---
  searchInput?.addEventListener('input', (e) => {
    const term = (e.target.value || '').toLowerCase().trim();
    filteredList = !term
      ? [...musicList]
      : musicList.filter((m) => m.nome.toLowerCase().includes(term));
    renderPlaylist();
  });

  // --- Reproduzir por índice ---
  function playByIndex(index) {
    if (index < 0 || index >= musicList.length) return;
    currentIndex = index;
    const music = musicList[currentIndex];
    audioPlayer.src = music.data;
    audioPlayer.play().catch(() => {});
    renderPlaylist();
  }

  // --- Próxima música ---
  function playNext() {
    if (!musicList.length) return;
    if (shuffleMode) {
      if (musicList.length === 1) {
        playByIndex(0);
        return;
      }
      let next;
      do {
        next = Math.floor(Math.random() * musicList.length);
      } while (next === currentIndex);
      playByIndex(next);
      return;
    }

    const atEnd = currentIndex >= musicList.length - 1;
    if (!atEnd) playByIndex(currentIndex + 1);
    else {
      if (repeatMode === 'all') playByIndex(0);
      else {
        audioPlayer.pause();
        audioPlayer.src = '';
        currentIndex = -1;
        renderPlaylist();
      }
    }
  }

  // --- Evento ended ---
  audioPlayer?.addEventListener('ended', () => {
    if (repeatMode === 'one') {
      if (currentIndex !== -1) playByIndex(currentIndex);
    } else playNext();
  });

  // --- Botão next ---
  nextBtn?.addEventListener('click', () => {
    if (!musicList.length) return;
    if (currentIndex === -1) {
      playByIndex(0);
      return;
    }
    playNext();
  });

  // --- Limpar tudo ---
  clearAllBtn?.addEventListener('click', () => {
    if (!confirm('Deseja apagar todas as músicas?')) return;
    limparTudoDB();
  });

  // --- Controle externo ---
  function playById(id) {
    const idx = musicList.findIndex((m) => m.id === id);
    if (idx > -1) playByIndex(idx);
  }

  window._musicPlayer = {
    playByIndex,
    playById,
    getState: () => ({
      musicList,
      filteredList,
      currentIndex,
      shuffleMode,
      repeatMode,
    }),
  };

  if (fecharBtn) {
    fecharBtn.addEventListener('click', () => {
      const mainPlayer = document.querySelector('.player');
      if (mainPlayer) mainPlayer.style.display = 'none';
    });
  }
})();
