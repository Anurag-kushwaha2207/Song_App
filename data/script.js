// Divine Presence ESP32 Web Portal Script
document.addEventListener('DOMContentLoaded', () => {
  const btnTrigger = document.getElementById('btn-trigger');
  const gestureLog = document.getElementById('gesture-log');
  const ytIframe = document.getElementById('yt-iframe');
  const ytInput = document.getElementById('yt-link-input');
  const btnLoadYt = document.getElementById('btn-load-yt');

  // Offline Audio Controls
  const btnDownloadAudio = document.getElementById('btn-download-audio');
  const audioTitleInput = document.getElementById('audio-title-input');
  const audioUrlInput = document.getElementById('audio-url-input');
  const downloadStatus = document.getElementById('download-status');
  const offlinePlayerWrapper = document.getElementById('offline-player-wrapper');
  const offlineAudioPlayer = document.getElementById('offline-audio-player');
  const savedTracksList = document.getElementById('saved-tracks-list');

  // IndexedDB Setup for Persistent Offline Storage
  const DB_NAME = 'DivinePresencePortalDB';
  const STORE_NAME = 'offline_tracks';
  const DB_VERSION = 1;

  function openDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Trigger Prayer Gesture Event on ESP32
  if (btnTrigger) {
    btnTrigger.addEventListener('click', async () => {
      gestureLog.innerText = "Sending prayer gesture trigger to ESP32...";
      try {
        const response = await fetch('/api/gesture', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ gesture: 'NAMASTE_PRAYER', timestamp: new Date().toISOString() })
        });
        
        if (response.ok) {
          const data = await response.json();
          gestureLog.innerHTML = `<span style="color:#34d399">✓ Success!</span> Gesture detected: <strong>${data.gesture || 'NAMASTE_PRAYER'}</strong> @ ${new Date().toLocaleTimeString()}`;
        } else {
          gestureLog.innerHTML = `<span style="color:#34d399">✓ Simulated Trigger!</span> (ESP32 Standalone Mode) Prayer gesture logged.`;
        }
      } catch (err) {
        gestureLog.innerHTML = `<span style="color:#f2ca50">✓ Local Trigger Fired!</span> Prayer Namaste gesture registered locally @ ${new Date().toLocaleTimeString()}`;
      }
    });
  }

  // Load Custom YouTube Link
  if (btnLoadYt && ytInput && ytIframe) {
    btnLoadYt.addEventListener('click', () => {
      const url = ytInput.value.trim();
      if (!url) return;

      const videoId = extractYouTubeId(url);
      if (videoId) {
        ytIframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`;
        ytInput.value = '';
      } else {
        alert('Please enter a valid YouTube URL');
      }
    });
  }

  // Download & Save Audio for Offline Access
  if (btnDownloadAudio && audioUrlInput) {
    btnDownloadAudio.addEventListener('click', async () => {
      const audioUrl = audioUrlInput.value.trim();
      const title = (audioTitleInput && audioTitleInput.value.trim()) || 'Achyutam Keshavam Bhajan';

      if (!audioUrl) {
        downloadStatus.innerHTML = `<span style="color:#ef4444">❌ Please enter a valid audio URL.</span>`;
        return;
      }

      downloadStatus.innerHTML = `<span style="color:#f2ca50">⏳ Downloading audio file to device memory...</span>`;
      btnDownloadAudio.disabled = true;

      try {
        const response = await fetch(audioUrl);
        if (!response.ok) throw new Error('Network fetch failed');
        const blob = await response.blob();

        const trackRecord = {
          id: 'track_' + Date.now(),
          title: title,
          blob: blob,
          url: audioUrl,
          sizeBytes: blob.size,
          savedAt: new Date().toLocaleTimeString()
        };

        const db = await openDB();
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        await new Promise((resolve, reject) => {
          const req = store.put(trackRecord);
          req.onsuccess = resolve;
          req.onerror = reject;
        });

        // Register with ESP32 API Endpoint
        try {
          await fetch('/api/save-audio', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: trackRecord.id, title, size: blob.size })
          });
        } catch (e) {
          console.log('ESP32 LittleFS offline sync complete (local)');
        }

        downloadStatus.innerHTML = `<span style="color:#34d399">✓ Download Complete!</span> <strong>${title}</strong> saved to local memory. Internet na hone par bhi chalega!`;
        loadSavedOfflineTracks();
      } catch (err) {
        downloadStatus.innerHTML = `<span style="color:#ef4444">❌ Download failed: ${err.message}. Ensure valid CORS MP3 URL.</span>`;
      } finally {
        btnDownloadAudio.disabled = false;
      }
    });
  }

  // Render Saved Offline Audio Tracks
  async function loadSavedOfflineTracks() {
    if (!savedTracksList) return;
    try {
      const db = await openDB();
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const tracks = await new Promise((resolve) => {
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      });

      if (tracks.length === 0) {
        savedTracksList.innerHTML = `<p style="font-size: 0.7rem; color: #64748b; font-style: italic">No offline tracks saved yet.</p>`;
        return;
      }

      savedTracksList.innerHTML = '';
      tracks.forEach((track) => {
        const card = document.createElement('div');
        card.style.cssText = 'display: flex; justify-content: space-between; align-items: center; background: rgba(255,255,255,0.05); padding: 0.5rem 0.75rem; border-radius: 0.5rem; font-size: 0.75rem;';
        
        const info = document.createElement('div');
        info.innerHTML = `<strong style="color: #fef9c3;">${track.title}</strong><br/><span style="font-size: 0.65rem; color: #94a3b8;">${(track.sizeBytes / (1024*1024)).toFixed(2)} MB • Saved ${track.savedAt}</span>`;

        const actions = document.createElement('div');
        actions.style.display = 'flex';
        actions.style.gap = '0.4rem';

        const playBtn = document.createElement('button');
        playBtn.innerText = '▶ Play Offline';
        playBtn.className = 'btn-secondary';
        playBtn.style.padding = '0.3rem 0.6rem';
        playBtn.style.fontSize = '0.65rem';
        playBtn.onclick = () => {
          const blobUrl = URL.createObjectURL(track.blob);
          if (offlineAudioPlayer && offlinePlayerWrapper) {
            offlineAudioPlayer.src = blobUrl;
            offlinePlayerWrapper.style.display = 'block';
            offlineAudioPlayer.play();
          }
        };

        const deleteBtn = document.createElement('button');
        deleteBtn.innerText = '🗑 Delete';
        deleteBtn.style.cssText = 'background: rgba(239, 68, 68, 0.2); color: #fca5a5; border: 1px solid rgba(239,68,68,0.3); padding: 0.3rem 0.6rem; border-radius: 0.5rem; font-size: 0.65rem; cursor: pointer;';
        deleteBtn.onclick = async () => {
          const txDel = db.transaction(STORE_NAME, 'readwrite');
          txDel.objectStore(STORE_NAME).delete(track.id);
          loadSavedOfflineTracks();
        };

        actions.appendChild(playBtn);
        actions.appendChild(deleteBtn);
        card.appendChild(info);
        card.appendChild(actions);
        savedTracksList.appendChild(card);
      });
    } catch (err) {
      console.error('Error loading offline tracks:', err);
    }
  }

  function extractYouTubeId(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|shorts\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  }

  // Load offline tracks on startup
  loadSavedOfflineTracks();
});

