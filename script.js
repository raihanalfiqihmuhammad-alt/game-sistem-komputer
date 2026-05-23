document.addEventListener("DOMContentLoaded", () => {
    // --- SISTEM NAVIGASI LAYAR (MENU) ---
    const screens = {
        loading: document.getElementById('loading-screen'),
        start: document.getElementById('start-screen'),
        mainMenu: document.getElementById('main-menu'),
        kompetensi: document.getElementById('menu-kompetensi'),
        aturan: document.getElementById('menu-aturan'),
        perancang: document.getElementById('menu-perancang'),
        materi: document.getElementById('menu-materi'),
        registration: document.getElementById('registration-screen'),
        game: document.getElementById('game-screen'),
        gameOver: document.getElementById('game-over-screen'),
        globalLeaderboard: document.getElementById('global-leaderboard-screen')
    };

    const bgmAudio = document.getElementById('bgm-audio');
    const menuBgmAudio = document.getElementById('menu-bgm-audio');
    const loadingBgmAudio = document.getElementById('loading-bgm-audio');
    let isBgmPlaying = false;
    let isMenuBgmAllowed = true; // State apakah musik menu diizinkan berbunyi

    // --- SISTEM MUSIK GLOBAL ---
    const btnGlobalBgm = document.getElementById('btn-global-bgm');
    const bgmVolumeSlider = document.getElementById('bgm-volume-slider');
    let isMusicMuted = false;
    let currentGlobalVolume = 0.5; // Default volume (50%)

    btnGlobalBgm?.addEventListener('click', () => {
        isMusicMuted = !isMusicMuted;
        const icon = isMusicMuted ? "🔈" : "🔊";
        const title = isMusicMuted ? "Hidupkan Musik" : "Matikan Musik";
        
        btnGlobalBgm.textContent = icon;
        btnGlobalBgm.title = title;

        if (bgmAudio) bgmAudio.muted = isMusicMuted;
        if (menuBgmAudio) menuBgmAudio.muted = isMusicMuted;
        if (loadingBgmAudio) loadingBgmAudio.muted = isMusicMuted;
    });

    // Event listener untuk slider volume
    bgmVolumeSlider?.addEventListener('input', (e) => {
        currentGlobalVolume = parseFloat(e.target.value);
        if (bgmAudio) bgmAudio.volume = currentGlobalVolume;
        if (menuBgmAudio) menuBgmAudio.volume = currentGlobalVolume;
        if (loadingBgmAudio) loadingBgmAudio.volume = currentGlobalVolume;
    });

    // --- FITUR INSTALASI PWA (Progressive Web App) ---
    let deferredPrompt;
    const btnInstall = document.getElementById('btn-install-pwa');

    window.addEventListener('beforeinstallprompt', (e) => {
        // Mencegah prompt bawaan browser muncul secara otomatis untuk sementara waktu
        e.preventDefault();
        deferredPrompt = e;
        // Tampilkan tombol instal di Menu Utama
        if (btnInstall) btnInstall.classList.remove('hidden');
    });

    btnInstall?.addEventListener('click', async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt(); // Munculkan pop-up instalasi browser otomatis
            const { outcome } = await deferredPrompt.userChoice;
            if (outcome === 'accepted') {
                btnInstall.classList.add('hidden'); // Sembunyikan tombol setelah user setuju instal
            }
            deferredPrompt = null;
        }
    });

    // Pre-load Sound Effects (SFX) agar tidak delay atau error
    const sfxDice = new Audio('dice-roll.mp3');
    const sfxWin = new Audio('win.mp3');
    const sfxCorrect = new Audio('correct.mp3'); // SFX Jawaban Benar
    const sfxWrong = new Audio('wrong.mp3');     // SFX Jawaban Salah
    
    // Pastikan volume maksimal dan file dipramuat (preload)
    sfxCorrect.volume = 1.0;
    sfxCorrect.preload = 'auto';
    sfxWrong.volume = 1.0;
    sfxWrong.preload = 'auto';
    
    // Gunakan teknik "Audio Pool" untuk efek langkah kaki (5 antrean suara) agar selalu bunyi
    const sfxStepPool = [];
    for (let i = 0; i < 5; i++) {
        let audio = new Audio('nama-file-baru-anda.mp3'); // Ganti dengan nama file sound yang baru
        audio.volume = 1.0; // Memastikan volume suara langkah kaki maksimal (100%)
        sfxStepPool.push(audio);
    }
    let sfxStepIndex = 0;

    // Pre-load SFX untuk klik tombol (Audio Pool)
    const sfxClickPool = [];
    for (let i = 0; i < 3; i++) { // 3 antrean cukup untuk klik cepat
        let audio = new Audio('klik.mp3');
        audio.volume = 0.7; // Atur volume agar tidak terlalu keras
        sfxClickPool.push(audio);
    }
    let sfxClickIndex = 0;

    // Menambahkan event listener global dengan fase Capture (true) agar suara klik bunyi sebelum elemen di-disable
    document.body.addEventListener('click', (e) => {
        // Deteksi elemen interaktif (tombol, ikon silang, tautan, atau dropdown select)
        const isClickable = e.target.closest('button:not(:disabled)') || 
                            e.target.matches('.close-icon') || 
                            e.target.closest('a') || 
                            e.target.closest('select');

        // Pengecualian: Dadu sudah memiliki efek suaranya sendiri ('dice-roll.mp3')
        const isDice = e.target.closest('#rollDiceBtn') || e.target.closest('#visual-dice-container');

        if (isClickable && !isDice) {
            sfxClickPool[sfxClickIndex].currentTime = 0;
            sfxClickPool[sfxClickIndex].play().catch(err => console.log("Click SFX error:", err));
            sfxClickIndex = (sfxClickIndex + 1) % sfxClickPool.length;
        }
    }, true);

    let currentActiveScreen = 'loading';
    let returnScreenForPopup = 'mainMenu';

    // Fungsi untuk memunculkan layar tertentu dan menyembunyikan yang lain
    function showScreen(screenName) {
        if (screenName === 'aturan' || screenName === 'perancang') {
            returnScreenForPopup = currentActiveScreen;
        }
        currentActiveScreen = screenName;

        Object.values(screens).forEach(screen => {
            if (screen) screen.classList.add('hidden');
        });
        if (screens[screenName]) {
            screens[screenName].classList.remove('hidden');
        }

        // Logika untuk menyembunyikan ikon Aturan Permainan
        const btnAturan = document.getElementById('btn-menu-aturan');
        if (btnAturan) {
            if (screenName !== 'registration') {
                btnAturan.classList.add('hidden');
            } else {
                btnAturan.classList.remove('hidden');
            }
        }

        // Logika untuk menampilkan/menyembunyikan ikon Tentang Perancang
        const btnPerancang = document.getElementById('btn-menu-perancang');
        if (btnPerancang) {
            const hiddenScreens = ['loading', 'start', 'game', 'gameOver'];
            if (hiddenScreens.includes(screenName)) {
                btnPerancang.classList.add('hidden');
            } else {
                btnPerancang.classList.remove('hidden');
            }
        }

        // Mengontrol background video: Pause saat di menu materi, Play di menu lain
        const bgVideo = document.getElementById('bg-video');
        if (bgVideo) {
            if (screenName === 'materi') {
                bgVideo.pause();
            } else {
                bgVideo.play().catch(e => console.log("Bg video play error:", e));
            }
        }
    }

    // Memulai musik Loading Screen (bisa terblokir browser jika belum ada klik)
    if (loadingBgmAudio) {
        loadingBgmAudio.volume = currentGlobalVolume;
        loadingBgmAudio.play().catch(e => console.log("Loading BGM autoplay prevented:", e));
    }

    // 1. Loading Screen berpindah ke Start Screen otomatis antara 2 - 4 detik
    const loadingTime = Math.floor(Math.random() * 2000) + 2000; // 2000ms - 4000ms
    setTimeout(() => {
        showScreen('start');
    }, loadingTime);

    // 2. Tombol di Start Screen
    document.getElementById('btn-masuk')?.addEventListener('click', () => {
        showScreen('mainMenu');
        
        // Matikan musik loading
        if (loadingBgmAudio) {
            loadingBgmAudio.pause();
            loadingBgmAudio.currentTime = 0;
        }
        
        // Memainkan musik BGM khusus Menu Utama
        if (menuBgmAudio && isMenuBgmAllowed) {
            menuBgmAudio.volume = currentGlobalVolume;
            menuBgmAudio.play().catch(e => console.log("Menu BGM play error:", e));
        }
    });
    document.getElementById('btn-keluar')?.addEventListener('click', () => {
        if (loadingBgmAudio) loadingBgmAudio.pause();
        alert("Anda telah keluar dari permainan. Silakan tutup tab browser ini.");
        
        // Mencoba menutup tab/jendela secara otomatis
        window.open('', '_self', '');
        window.close();
        
        // Fallback jika browser mencegah penutupan tab otomatis
        alert("Anda telah keluar dari permainan. Jika tab tidak tertutup otomatis, silakan tutup tab browser ini secara manual.");
    });

    // 3. Tombol di Main Menu
    document.getElementById('btn-menu-kompetensi')?.addEventListener('click', () => showScreen('kompetensi'));
    document.getElementById('btn-menu-aturan')?.addEventListener('click', () => showScreen('aturan'));
    document.getElementById('btn-menu-perancang')?.addEventListener('click', () => showScreen('perancang'));
    document.getElementById('btn-menu-materi')?.addEventListener('click', () => showScreen('materi'));
    document.getElementById('btn-menu-play')?.addEventListener('click', () => showScreen('registration'));
    document.getElementById('btn-menu-leaderboard')?.addEventListener('click', () => {
        try {
            updateGlobalLeaderboardUI(true);
            showScreen('globalLeaderboard');
        } catch (error) {
            console.error("Error memuat leaderboard:", error);
            alert("Gagal memuat papan peringkat karena format data rusak. Silakan mainkan 1 game untuk mereset data.");
        }
    });

    // Tombol Reset Leaderboard
    document.getElementById('btn-reset-leaderboard')?.addEventListener('click', () => {
        if (confirm("Apakah Anda yakin ingin menghapus seluruh data Papan Peringkat Global? Tindakan ini tidak dapat dibatalkan.")) {
            localStorage.removeItem('ludoGlobalScores');
            updateGlobalLeaderboardUI(true);
        }
    });

    // Tombol Ekspor CSV
    document.getElementById('btn-export-csv')?.addEventListener('click', () => {
        let globalScores = [];
        try {
            const parsedData = JSON.parse(localStorage.getItem('ludoGlobalScores'));
            globalScores = Array.isArray(parsedData) ? parsedData : [];
        } catch (e) {
            globalScores = [];
        }

        const filterSelect = document.getElementById('filter-kelas');
        const searchInput = document.getElementById('search-nama');
        const currentFilter = filterSelect ? filterSelect.value : 'all';
        const currentSearch = searchInput ? searchInput.value.toLowerCase() : '';
        
        let exportScores = globalScores;
        if (currentFilter !== 'all') {
            exportScores = exportScores.filter(entry => (entry.kelas || '-') === currentFilter);
        }
        if (currentSearch !== '') {
            exportScores = exportScores.filter(entry => (entry.name || '').toLowerCase().includes(currentSearch));
        }

        if (exportScores.length === 0) {
            alert("Belum ada data untuk diekspor pada kategori ini.");
            return;
        }

        // Urutkan data
        exportScores.sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            return (a.wrongScore || 0) - (b.wrongScore || 0);
        });

        let csvContent = "Peringkat,Nama Pemain,Kelas,Nomor Absen,Skor Benar,Skor Salah\n";
        exportScores.forEach((entry, index) => {
            const nama = `"${entry.name.replace(/"/g, '""')}"`;
            const kelas = `"${(entry.kelas || '-').replace(/"/g, '""')}"`;
            const absen = `"${(entry.absen || '-').replace(/"/g, '""')}"`;
            csvContent += `${index + 1},${nama},${kelas},${absen},${entry.score},${entry.wrongScore || 0}\n`;
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = currentFilter === 'all' ? "Papan_Peringkat_Ludo_Semua.csv" : `Papan_Peringkat_Ludo_${currentFilter}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });

    // Event Listener untuk Filter Kelas di Leaderboard
    document.getElementById('filter-kelas')?.addEventListener('change', () => {
        updateGlobalLeaderboardUI(false);
    });

    // Event Listener untuk Pencarian Nama
    document.getElementById('search-nama')?.addEventListener('input', () => {
        updateGlobalLeaderboardUI(false);
    });

    // --- KONTROL VIDEO MATERI ---
    const videoMateri = document.getElementById('materi-video');
    document.getElementById('btn-play-video')?.addEventListener('click', () => {
        if (videoMateri) videoMateri.play().catch(e => console.log("Video error:", e));
    });
    document.getElementById('btn-pause-video')?.addEventListener('click', () => {
        if (videoMateri) videoMateri.pause();
    });

    // 4. Tombol Navigasi Kembali ("Kembali ke Menu Utama/Sebelumnya")
    document.querySelectorAll('.btn-back').forEach(btn => {
        btn.addEventListener('click', (e) => {
            let targetScreen = e.target.getAttribute('data-target');
            
            // Mengembalikan ke halaman terakhir jika keluar dari Aturan atau Perancang
            if (currentActiveScreen === 'aturan' || currentActiveScreen === 'perancang') {
                targetScreen = returnScreenForPopup;
            }

            if (targetScreen) {
                showScreen(targetScreen);
                
                // Hentikan video secara otomatis jika pengguna pindah ke menu lain
                if (videoMateri) videoMateri.pause();

                // Hidupkan kembali musik menu jika kembali ke Menu Utama dari layar Game Over
                if (targetScreen === 'mainMenu' && menuBgmAudio && isMenuBgmAllowed) {
                    menuBgmAudio.play().catch(err => console.log(err));
                }
            }
        });
    });

    // 5. Pop-up di Menu Kompetensi
    document.querySelectorAll('.show-popup').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const popupId = e.target.getAttribute('data-popup');
            document.getElementById(popupId)?.classList.remove('hidden');
        });
    });
    document.querySelectorAll('.close-popup').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.popup').classList.add('hidden');
        });
    });

    // 6. Tombol Mulai Permainan dari Form Registrasi
    document.getElementById('btn-start-game')?.addEventListener('click', () => {
        const defaultNames = ["Pemain Merah", "Pemain Hijau", "Pemain Biru", "Pemain Kuning"];
        const inputKelas = document.getElementById('reg-kelas').value.trim() || '-';
        const inputAbsen = document.getElementById('reg-absen').value.trim() || '-';

        for (let i = 0; i < 4; i++) {
            const nameInput = document.getElementById(`name-${i}`).value;
            players[i].name = nameInput.trim() !== "" ? nameInput.trim() : defaultNames[i];
            players[i].type = document.getElementById(`type-${i}`).value;
            players[i].kelas = inputKelas; // Simpan data kelas
            players[i].absen = inputAbsen; // Simpan data absen
        }

        // Validasi minimal 2 pemain yang ikut bermain
        const activePlayers = players.filter(p => p.type !== 'none');
        if (activePlayers.length < 2) {
            alert("Minimal harus ada 2 pemain yang berpartisipasi!");
            return;
        }

        // Menampilkan daftar nama pemain yang berpartisipasi di header game
        const activeNames = activePlayers.map(p => p.name).join(", ");
        document.getElementById('display-nama-pemain').textContent = activeNames;

        // Tetapkan giliran ke pemain pertama yang ikut (bukan 'none')
        currentPlayerIndex = players.findIndex(p => p.type !== 'none');
        const firstPlayer = players[currentPlayerIndex];
        currentPlayerText.textContent = firstPlayer.name;
        currentPlayerText.style.color = firstPlayer.colorHex;

        updateLeaderboard(); // Perbarui nama di papan skor
        isGameActive = true; // Tandai game sedang aktif
        render(); // Gambar ulang papan dan hilangkan bidak pemain yang "Tidak Ikut"
        showScreen('game');
        showDiceForCurrentPlayer(); // Tampilkan dadu di markas pemain pertama
        
        // Pemicu otomatis jika giliran pertama adalah Bot
        if (players[currentPlayerIndex].type === 'bot') {
            setTimeout(() => { if(isGameActive) playBotTurn(); }, 1000);
        }
        
        // Matikan musik BGM Menu Utama
        if (menuBgmAudio) menuBgmAudio.pause();
        
        // Memulai musik latar (BGM)
        bgmAudio.volume = currentGlobalVolume; // Mengatur volume dasar BGM sesuai slider
        bgmAudio.play().catch(e => console.log("BGM autoplay prevented:", e));
        isBgmPlaying = true;
    });

    // Fungsi utilitas untuk mereset game
    function resetGameLogic() {
        isGameActive = false; // Matikan status aktif agar semua antrean animasi berhenti
        clearInterval(diceRollInterval); // Hentikan dadu jika sedang berputar
        
        // Kembalikan semua bidak ke markas awal
        pawns.forEach(pawn => {
            pawn.state = "home";
            pawn.pathIndex = -1;
            pawn.currentC = pawn.homeC;
            pawn.currentR = pawn.homeR;
            pawn.stepsWalked = 0;
        });
        
        // Reset giliran dan UI
        currentPlayerIndex = players.findIndex(p => p.type !== 'none');
        if (currentPlayerIndex === -1) currentPlayerIndex = 0; // Fallback aman
        
        currentPlayerText.textContent = players[currentPlayerIndex].name;
        currentPlayerText.style.color = players[currentPlayerIndex].colorHex;
        
        players.forEach(p => {
            p.score = 0; // Reset skor benar
            p.wrongScore = 0; // Reset skor salah
        });
        updateLeaderboard(); // Segarkan tampilan skor
        selectedPawn = null;
        waitingForPawnSelection = false;
        diceResultText.textContent = '-';
        rollDiceBtn.disabled = false;
        optionBtns.forEach(btn => btn.disabled = false);
        clearInterval(quizInterval);
        quizBox.classList.add('hidden');
        document.getElementById('wrong-answer-popup')?.classList.add('hidden');
        document.getElementById('correct-answer-popup')?.classList.add('hidden');
        document.getElementById('eat-pawn-popup')?.classList.add('hidden');
        
        render(); // Gambar ulang papan ke kondisi bersih
        showDiceForCurrentPlayer(); // Tampilkan dadu di markas pemain pertama
        
        // Matikan musik latar saat reset/keluar
        bgmAudio.pause();
        bgmAudio.currentTime = 0;
        isBgmPlaying = false; // Reset status musik
    }

    // Fungsi untuk menampilkan layar Game Over
    function showGameOverScreen(winnerName) {
        document.getElementById('winner-text').textContent = `Selamat, ${winnerName}!`;
        
        const finalScoreList = document.getElementById('final-score-list');
        if (finalScoreList) {
            finalScoreList.innerHTML = '';
            players.forEach(p => {
                if (p.type !== 'none') {
                    const li = document.createElement('li');
                    li.style.color = p.colorHex;
                    li.style.marginBottom = '12px';
                    li.style.fontWeight = 'bold';
                    li.textContent = `${p.name.replace('Pemain ', '')}: ${p.score} Benar, ${p.wrongScore} Salah`;
                    finalScoreList.appendChild(li);
                }
            });
        }

        // Simpan skor ke LocalStorage (Papan Peringkat Global)
        let globalScores = [];
        try {
            const parsedData = JSON.parse(localStorage.getItem('ludoGlobalScores'));
            globalScores = Array.isArray(parsedData) ? parsedData : [];
        } catch (e) {
            console.log("Data peringkat sebelumnya rusak, direset ulang.");
            globalScores = [];
        }
        
        players.forEach(p => {
            if (p.type === 'human' && p.score > 0) { // Hanya simpan pemain manusia yang punya skor
                globalScores.push({ name: p.name, score: p.score, wrongScore: p.wrongScore, kelas: p.kelas, absen: p.absen });
            }
        });
        globalScores.sort((a, b) => {
            if (b.score !== a.score) {
                return b.score - a.score; // Prioritas utama: Urutkan skor benar dari tertinggi
            } else {
                return (a.wrongScore || 0) - (b.wrongScore || 0); // Prioritas kedua: Jika seri, urutkan skor salah dari terendah
            }
        });
        globalScores = globalScores.slice(0, 100); // Simpan Top 100 agar cukup data saat difilter per kelas
        
        try {
            localStorage.setItem('ludoGlobalScores', JSON.stringify(globalScores));
        } catch (e) {
            console.log("Penyimpanan lokal tidak didukung di browser ini.");
        }

        resetGameLogic();
        showScreen('gameOver');
        
        // Mainkan efek suara kemenangan (terompet/hore)
        sfxWin.currentTime = 0; // Rewind audio ke awal
        sfxWin.play().catch(e => console.log("Audio play error:", e));

        // Munculkan animasi taburan confetti
        if (typeof confetti === 'function') {
            const duration = 3000; // Animasi berlangsung selama 3 detik
            const end = Date.now() + duration;

            // Efek meriam confetti dari dua sisi layar (Kiri dan Kanan)
            (function frame() {
                confetti({
                    particleCount: 5,
                    angle: 60,
                    spread: 55,
                    origin: { x: 0 }, // Pojok kiri
                    colors: ['#e74c3c', '#2ecc71', '#3498db', '#f1c40f'] // Warna Ludo
                });
                confetti({
                    particleCount: 5,
                    angle: 120,
                    spread: 55,
                    origin: { x: 1 }, // Pojok kanan
                    colors: ['#e74c3c', '#2ecc71', '#3498db', '#f1c40f']
                });
                if (Date.now() < end) {
                    requestAnimationFrame(frame);
                }
            }());
        }
    }

    // Fungsi untuk memperbarui tampilan Papan Peringkat Global
    function updateGlobalLeaderboardUI(isInit = false) {
        const tbody = document.getElementById('global-leaderboard-body');
        const filterSelect = document.getElementById('filter-kelas');
        const searchInput = document.getElementById('search-nama');
        if (!tbody) return;
        tbody.innerHTML = '';
        
        let globalScores = [];
        try {
            const parsedData = JSON.parse(localStorage.getItem('ludoGlobalScores'));
            globalScores = Array.isArray(parsedData) ? parsedData : [];
        } catch (e) {
            globalScores = []; // Reset jika terjadi error pembacaan data
        }
        
        // Perbarui opsi dropdown filter kelas agar dinamis membaca dari data yang tersimpan
        if (isInit && filterSelect) {
            const uniqueClasses = [...new Set(globalScores.map(entry => entry.kelas || '-'))].filter(c => c !== '-');
            filterSelect.innerHTML = '<option value="all">Semua Kelas</option>';
            uniqueClasses.forEach(c => {
                const opt = document.createElement('option');
                opt.value = c;
                opt.textContent = c;
                filterSelect.appendChild(opt);
            });
            filterSelect.value = 'all';
            if (searchInput) searchInput.value = '';
        }

        const filterClass = filterSelect ? filterSelect.value : 'all';
        const searchQuery = searchInput ? searchInput.value.toLowerCase() : '';

        // Terapkan filter kelas dan pencarian nama sesuai pilihan pengguna
        let filteredScores = globalScores;
        if (filterClass !== 'all') {
            filteredScores = filteredScores.filter(entry => (entry.kelas || '-') === filterClass);
        }
        if (searchQuery !== '') {
            filteredScores = filteredScores.filter(entry => (entry.name || '').toLowerCase().includes(searchQuery));
        }

        // Urutkan data untuk memastikan tabel langsung ter-update dengan logika baru
        filteredScores.sort((a, b) => {
            if (b.score !== a.score) {
                return b.score - a.score;
            } else {
                return (a.wrongScore || 0) - (b.wrongScore || 0);
            }
        });

        filteredScores = filteredScores.slice(0, 10); // Hanya tampilkan Top 10 di UI per kategori

        if (filteredScores.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="padding: 10px; text-align: center;">Belum ada data peringkat untuk kategori ini.</td></tr>';
            return;
        }

        filteredScores.forEach((entry, index) => {
            let rankDisplay = index + 1;
            if (index === 0) rankDisplay = '🥇 1';
            else if (index === 1) rankDisplay = '🥈 2';
            else if (index === 2) rankDisplay = '🥉 3';

            const tr = document.createElement('tr');
            tr.style.borderBottom = '1px solid #ecf0f1';
            tr.innerHTML = `
                <td style="padding: 10px; font-weight: bold; color: ${index < 3 ? '#e74c3c' : '#333'};">${rankDisplay}</td>
                <td style="padding: 10px; max-width: 180px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${entry.name}">${entry.name}</td>
                <td style="padding: 10px;">${entry.kelas || '-'}</td>
                <td style="padding: 10px; font-weight: bold; color: #27ae60;">${entry.score}</td>
                <td style="padding: 10px; font-weight: bold; color: #e74c3c;">${entry.wrongScore || 0}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    // 7. Tombol Keluar dari Permainan di Layar Game
    const exitConfirmPopup = document.getElementById('exit-confirm-popup');

    document.getElementById('btn-exit-game')?.addEventListener('click', () => {
        if (exitConfirmPopup) {
            exitConfirmPopup.classList.remove('hidden');
            // Tambahkan animasi pop-in agar muncul dengan elegan
            exitConfirmPopup.classList.remove('popup-correct');
            void exitConfirmPopup.offsetWidth; // Trigger reflow animasi
            exitConfirmPopup.classList.add('popup-correct'); // Meminjam class animasi pop-in yang sudah ada
        }
    });

    document.getElementById('btn-confirm-exit-yes')?.addEventListener('click', () => {
        if (exitConfirmPopup) exitConfirmPopup.classList.add('hidden');
        showScreen('mainMenu');
        resetGameLogic();
        // Hidupkan kembali musik BGM Menu Utama
        if (menuBgmAudio && isMenuBgmAllowed) {
            menuBgmAudio.play().catch(e => console.log(e));
        }
    });

    document.getElementById('btn-confirm-exit-no')?.addEventListener('click', () => {
        if (exitConfirmPopup) exitConfirmPopup.classList.add('hidden');
    });

    // --- FUNGSI TAMPILKAN TOAST ---
    function showToast(message) {
        const toastContainer = document.getElementById('toast-container');
        if (!toastContainer) return;

        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;

        toastContainer.appendChild(toast);

        // Hapus elemen toast dari DOM setelah 3 detik
        setTimeout(() => { toast.remove(); }, 3000);
    }

    // --- LOGIKA PERMAINAN LUDO ---
    const canvas = document.getElementById('ludoBoard');
    const ctx = canvas.getContext('2d');
    
    const rollDiceBtn = document.getElementById('rollDiceBtn');
    const diceResultText = document.querySelector('#diceResult span');
    const quizBox = document.getElementById('quizBox');
    const timerText = document.getElementById('timerText');
    const questionText = document.getElementById('questionText');
    const optionBtns = document.querySelectorAll('.btn-option');
    const feedbackText = document.getElementById('feedbackText');
    const currentPlayerText = document.getElementById('currentPlayer');

    const visualDiceContainer = document.getElementById('visual-dice-container');
    const visualDice1 = document.getElementById('visual-dice-1');
    const visualDice2 = document.getElementById('visual-dice-2');
    const diceFaces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"]; // Ikon unicode dadu

    let currentDiceValue = 0;
    let hasRolledSix = false;
    let hasExtraTurn = false;
    let currentQuestion = null;
    let quizInterval = null;
    let quizTimeLeft = 15;
    let diceRollInterval = null;
    let isGameActive = false;
    let waitingForPawnSelection = false; // State baru: menunggu pemain memilih bidak

    const players = [
        { name: "Pemain Merah", colorHex: "#e74c3c", score: 0, wrongScore: 0, kelas: "-", absen: "-", type: "human" },
        { name: "Pemain Hijau", colorHex: "#2ecc71", score: 0, wrongScore: 0, kelas: "-", absen: "-", type: "bot" },
        { name: "Pemain Biru", colorHex: "#3498db", score: 0, wrongScore: 0, kelas: "-", absen: "-", type: "bot" },
        { name: "Pemain Kuning", colorHex: "#f1c40f", score: 0, wrongScore: 0, kelas: "-", absen: "-", type: "bot" }
    ];
    let currentPlayerIndex = 0;
    let selectedPawn = null; // Menyimpan data bidak yang sedang diklik

    // Fungsi untuk mengupdate teks skor pada UI Papan Skor
    function updateLeaderboard() {
        players.forEach((player, index) => {
            const scoreElement = document.getElementById(`score-${index}`);
            if (scoreElement) {
                if (player.type === 'none') {
                    scoreElement.style.display = 'none'; // Sembunyikan pemain yang tidak ikut
                } else {
                    scoreElement.style.display = 'block';
                    scoreElement.textContent = `${player.name.replace('Pemain ', '')}: ${player.score}`;
                }
            }
        });
    }

    // --- ARRAY 16 BIDAK (PAWN) ---
    // Tiap bidak menyimpan posisi markas (homeC/R), posisi saat ini (currentC/R),
    // status perjalanan (state), dan index lokasi pada lintasan mainPath (pathIndex)
    const pawns = [
        // Bidak Merah (Player 0) - Markas Kiri Atas
        { player: 0, color: "#c0392b", homeC: 2, homeR: 2, currentC: 2, currentR: 2, state: "home", pathIndex: -1 },
        { player: 0, color: "#c0392b", homeC: 3, homeR: 2, currentC: 3, currentR: 2, state: "home", pathIndex: -1 },
        { player: 0, color: "#c0392b", homeC: 2, homeR: 3, currentC: 2, currentR: 3, state: "home", pathIndex: -1 },
        { player: 0, color: "#c0392b", homeC: 3, homeR: 3, currentC: 3, currentR: 3, state: "home", pathIndex: -1 },
        // Bidak Hijau (Player 1) - Markas Kanan Atas
        { player: 1, color: "#27ae60", homeC: 11, homeR: 2, currentC: 11, currentR: 2, state: "home", pathIndex: -1 },
        { player: 1, color: "#27ae60", homeC: 12, homeR: 2, currentC: 12, currentR: 2, state: "home", pathIndex: -1 },
        { player: 1, color: "#27ae60", homeC: 11, homeR: 3, currentC: 11, currentR: 3, state: "home", pathIndex: -1 },
        { player: 1, color: "#27ae60", homeC: 12, homeR: 3, currentC: 12, currentR: 3, state: "home", pathIndex: -1 },
        // Bidak Biru (Player 2) - Markas Kiri Bawah
        { player: 2, color: "#2980b9", homeC: 2, homeR: 11, currentC: 2, currentR: 11, state: "home", pathIndex: -1 },
        { player: 2, color: "#2980b9", homeC: 3, homeR: 11, currentC: 3, currentR: 11, state: "home", pathIndex: -1 },
        { player: 2, color: "#2980b9", homeC: 2, homeR: 12, currentC: 2, currentR: 12, state: "home", pathIndex: -1 },
        { player: 2, color: "#2980b9", homeC: 3, homeR: 12, currentC: 3, currentR: 12, state: "home", pathIndex: -1 },
        // Bidak Kuning (Player 3) - Markas Kanan Bawah
        { player: 3, color: "#f39c12", homeC: 11, homeR: 11, currentC: 11, currentR: 11, state: "home", pathIndex: -1 },
        { player: 3, color: "#f39c12", homeC: 12, homeR: 11, currentC: 12, currentR: 11, state: "home", pathIndex: -1 },
        { player: 3, color: "#f39c12", homeC: 11, homeR: 12, currentC: 11, currentR: 12, state: "home", pathIndex: -1 },
        { player: 3, color: "#f39c12", homeC: 12, homeR: 12, currentC: 12, currentR: 12, state: "home", pathIndex: -1 }
    ];

    pawns.forEach(p => p.stepsWalked = 0); // Menambahkan properti pelacak jumlah langkah

    // Bank Soal Pilihan Ganda (30 Pertanyaan Bab Sistem Komputer)
    const questionBank = [
        { question: "Apa yang dimaksud dengan Teknologi Informasi (TI)?", options: { A: "A. Teknologi untuk bercocok tanam secara modern", B: "B. Teknologi yang menggunakan komputer untuk menyimpan, mengambil, dan mengirim data", C: "C. Alat transportasi bertenaga listrik", D: "D. Sistem komunikasi tanpa kabel" }, answer: "B", explanation: "Teknologi Informasi (TI) berfokus pada penggunaan komputer untuk mengelola informasi dan data." },
        { question: "Perangkat keras (hardware) komputer adalah...", options: { A: "A. Program yang menjalankan perintah", B: "B. Komponen fisik komputer yang dapat dilihat dan disentuh", C: "C. Kumpulan data dalam memori", D: "D. Gelombang sinyal internet" }, answer: "B", explanation: "Hardware adalah komponen fisik pada komputer, berkebalikan dengan software yang tidak memiliki bentuk fisik." },
        { question: "Manakah dari berikut ini yang merupakan contoh perangkat lunak (software)?", options: { A: "A. Monitor", B: "B. Keyboard", C: "C. Sistem Operasi (Windows/Android)", D: "D. Kabel Power" }, answer: "C", explanation: "Sistem Operasi merupakan perangkat lunak (software), sementara Monitor, Keyboard, dan Kabel Power adalah perangkat keras (hardware)." },
        { question: "Komponen yang berfungsi sebagai 'otak' komputer untuk memproses instruksi adalah...", options: { A: "A. RAM", B: "B. CPU (Central Processing Unit)", C: "C. Harddisk", D: "D. Speaker" }, answer: "B", explanation: "CPU bertugas memproses semua instruksi dan operasi matematika, menjadikannya 'otak' dari komputer." },
        { question: "RAM (Random Access Memory) berfungsi sebagai...", options: { A: "A. Tempat penyimpanan data secara permanen", B: "B. Alat untuk mencetak dokumen", C: "C. Tempat penyimpanan sementara data yang sedang diproses CPU", D: "D. Perangkat untuk menampilkan gambar" }, answer: "C", explanation: "RAM menyimpan data sementara untuk mempercepat akses baca CPU terhadap program yang sedang berjalan." },
        { question: "Apa perbedaan utama antara SSD dan HDD?", options: { A: "A. SSD lebih lambat dari HDD", B: "B. SSD menggunakan piringan logam, HDD menggunakan flash memory", C: "C. SSD lebih cepat dan lebih tahan guncangan dibanding HDD", D: "D. HDD tidak memerlukan listrik untuk bekerja" }, answer: "C", explanation: "SSD menggunakan memori flash sehingga proses baca/tulis jauh lebih cepat dan tidak rentan rusak akibat guncangan dibanding HDD." },
        { question: "Perangkat lunak yang menjembatani interaksi antara pengguna dan perangkat keras adalah...", options: { A: "A. Microsoft Word", B: "B. Sistem Operasi (Operating System)", C: "C. Antivirus", D: "D. Game Online" }, answer: "B", explanation: "Sistem Operasi berfungsi sebagai manajer yang mengoordinasikan perangkat keras dengan aplikasi pengguna." },
        { question: "Papan sirkuit utama tempat terhubungnya semua komponen komputer disebut...", options: { A: "A. Casing", B: "B. Power Supply", C: "C. Motherboard", D: "D. Processor" }, answer: "C", explanation: "Motherboard (papan induk) adalah sirkuit utama yang menghubungkan prosesor, memori, dan semua periferal lainnya." },
        { question: "Manakah yang termasuk perangkat masukan (input device)?", options: { A: "A. Monitor", B: "B. Printer", C: "C. Mouse", D: "D. Speaker" }, answer: "C", explanation: "Mouse digunakan untuk memasukkan perintah pergerakan kursor ke dalam komputer." },
        { question: "Perangkat yang digunakan untuk menampilkan hasil pengolahan data secara visual disebut...", options: { A: "A. Keyboard", B: "B. Scanner", C: "C. Monitor", D: "D. Microphone" }, answer: "C", explanation: "Monitor adalah output device (perangkat keluaran) yang menampilkan data secara visual." },
        { question: "Sistem bilangan yang menjadi dasar kerja komputer adalah...", options: { A: "A. Desimal (0-9)", B: "B. Biner (0 dan 1)", C: "C. Oktal (0-7)", D: "D. Heksadesimal" }, answer: "B", explanation: "Komputer bekerja berdasarkan sinyal listrik hidup (1) dan mati (0), yang disebut sistem bilangan biner." },
        { question: "Mengapa komputer menggunakan kode biner?", options: { A: "A. Karena manusia lebih mudah membacanya", B: "B. Karena sirkuit elektronik hanya mengenal kondisi 'nyala' atau 'mati'", C: "C. Agar kapasitas penyimpanan menjadi lebih sedikit", D: "D. Karena biner adalah bahasa kuno" }, answer: "B", explanation: "Transistor di dalam CPU hanya dapat membaca dua arus keadaan: On (Nyala) dan Off (Mati)." },
        { question: "Program aplikasi yang digunakan khusus untuk mengolah angka dan tabel adalah...", options: { A: "A. Microsoft Word", B: "B. Adobe Photoshop", C: "C. Microsoft Excel", D: "D. Windows Media Player" }, answer: "C", explanation: "Microsoft Excel adalah aplikasi spreadsheet yang dirancang khusus untuk perhitungan dan pengolahan angka/tabel." },
        { question: "Contoh aplikasi pengolah kata (word processing) adalah...", options: { A: "A. Google Sheets", B: "B. Google Docs", C: "C. VLC Player", D: "D. WhatsApp" }, answer: "B", explanation: "Google Docs adalah contoh aplikasi word processing (pengolah kata) yang beroperasi secara online." },
        { question: "Apa fungsi dari Power Supply Unit (PSU)?", options: { A: "A. Mendinginkan suhu processor", B: "B. Mengubah arus listrik menjadi tegangan yang dibutuhkan komponen komputer", C: "C. Menyimpan data saat mati lampu", D: "D. Menghubungkan komputer ke internet" }, answer: "B", explanation: "PSU mendistribusikan dan mengubah arus listrik dari stopkontak (AC) menjadi arus listrik stabil (DC) ke dalam komponen." },
        { question: "Bagian dari sistem operasi yang melakukan tugas utama seperti pengelolaan memori disebut...", options: { A: "A. Kernel", B: "B. Browser", C: "C. Icon", D: "D. Folder" }, answer: "A", explanation: "Kernel adalah inti dari sistem operasi yang mengontrol dan menjembatani operasi antara hardware dan software." },
        { question: "Apa kegunaan dari aplikasi *Utility* seperti Winrar atau Antivirus?", options: { A: "A. Membuat desain grafis", B: "B. Membantu pemeliharaan dan meningkatkan kinerja komputer", C: "C. Menonton film secara online", D: "D. Mengetik surat resmi" }, answer: "B", explanation: "Program utility (utilitas) bertugas merawat, menjaga keamanan, dan mengoptimalkan fungsi sistem komputer." },
        { question: "Perangkat 'ponsel pintar' (smartphone) pada dasarnya adalah...", options: { A: "A. Alat komunikasi suara saja", B: "B. Sistem komputer dalam bentuk yang lebih kecil", C: "C. Perangkat keras tanpa perangkat lunak", D: "D. Mesin ketik elektronik" }, answer: "B", explanation: "Smartphone memiliki komponen lengkap seperti CPU, RAM, memori, dan OS persis seperti sebuah sistem komputer mini." },
        { question: "Transaksi jual beli yang dilakukan secara virtual/online disebut...", options: { A: "A. E-learning", B: "B. E-payment", C: "C. E-commerce", D: "D. E-mail" }, answer: "C", explanation: "E-commerce (Electronic Commerce) adalah penyebaran, pembelian, penjualan, atau pemasaran barang melalui sistem elektronik." },
        { question: "Layanan yang memungkinkan kita bertemu dokter secara virtual disebut...", options: { A: "A. Tele-medicine", B: "B. Video Call biasa", C: "C. E-wallet", D: "D. Live Streaming" }, answer: "A", explanation: "Tele-medicine adalah penggunaan teknologi komunikasi untuk memberikan layanan kesehatan klinis dari jarak jauh." },
        { question: "Aplikasi seperti Spotify dan Youtube Music termasuk dalam kategori...", options: { A: "A. Streaming Video", B: "B. Streaming Musik", C: "C. Pengolah Grafis", D: "D. Manajemen Tugas" }, answer: "B", explanation: "Layanan ini memungkinkan pengguna mendengarkan audio secara real-time lewat internet, yang disebut Streaming Musik." },
        { question: "Apa yang dimaksud dengan *Live Streaming*?", options: { A: "A. Menonton video yang sudah diunduh", B: "B. Penyajian konten secara real-time melalui internet", C: "C. Mengirim surat melalui kotak pos", D: "D. Menyimpan file di flashdisk" }, answer: "B", explanation: "Live streaming adalah metode siaran langsung atas suatu kegiatan yang disiarkan serentak lewat media internet." },
        { question: "Manakah yang termasuk perangkat penyimpanan sekunder?", options: { A: "A. CPU", B: "B. RAM", C: "C. Harddisk/Flashdisk", D: "D. Monitor" }, answer: "C", explanation: "Penyimpanan sekunder (Secondary Storage) digunakan untuk menyimpan data jangka panjang secara permanen." },
        { question: "Hubungan antara data dan aplikasi adalah...", options: { A: "A. Data tidak membutuhkan aplikasi", B: "B. Aplikasi mengolah data untuk menghasilkan informasi bermanfaat", C: "C. Data hanya bisa berupa angka", D: "D. Aplikasi bisa bekerja tanpa data sama sekali" }, answer: "B", explanation: "Aplikasi komputer didesain untuk memproses data mentah agar diubah menjadi informasi yang berguna bagi user." },
        { question: "Apa penyebab utama baterai smartphone bisa menggelembung?", options: { A: "A. Terlalu sering digunakan untuk menelepon", B: "B. Panas berlebih atau penggunaan charger yang tidak sesuai", C: "C. Karena memori internal penuh", D: "D. Karena layar terlalu terang" }, answer: "B", explanation: "Overheating (kepanasan) yang sering terjadi akibat charger palsu/daya salah akan memicu reaksi kimia berbahaya di dalam baterai." },
        { question: "Istilah 'Hang' pada komputer atau HP berarti...", options: { A: "A. Perangkat sedang melakukan update otomatis", B: "B. Perangkat tiba-tiba diam dan tidak merespons perintah", C: "C. Perangkat kehabisan baterai", D: "D. Perangkat terhubung ke internet" }, answer: "B", explanation: "Hang adalah kondisi macet di mana sistem berhenti merespons input dari pengguna karena kewalahan dalam pemrosesan." },
        { question: "Salah satu cara mencegah kerusakan perangkat keras akibat suhu panas adalah dengan...", options: { A: "A. Menutup semua ventilasi udara", B: "B. Menggunakan sistem pendingin (kipas) yang berfungsi baik", C: "C. Menjemur komputer di bawah sinar matahari", D: "D. Mematikan komputer setiap 5 menit" }, answer: "B", explanation: "Sirkulasi udara dan penggunaan pendingin (seperti HSF/Fan) yang baik sangat krusial untuk membuang panas pada perangkat keras." },
        { question: "Komponen yang bertugas menghasilkan output visual (gambar) ke layar monitor adalah...", options: { A: "A. Sound Card", B: "B. Kartu Grafis (VGA/GPU)", C: "C. Network Card", D: "D. RAM" }, answer: "B", explanation: "GPU atau VGA Card berfungsi menerjemahkan sinyal digital menjadi gambar visual untuk ditampilkan ke monitor." },
        { question: "Perangkat lunak yang bebas digunakan, dimodifikasi, dan didistribusikan biasanya disebut...", options: { A: "A. Closed Source", B: "B. Malware", C: "C. Open Source", D: "D. Paid Software" }, answer: "C", explanation: "Open Source adalah software dengan kode sumber yang sengaja dibuka agar bebas dikembangkan dan dipakai tanpa biaya lisensi." },
        { question: "Urutan cara kerja sistem komputer yang benar adalah...", options: { A: "A. Proses -> Input -> Output", B: "B. Input -> Proses -> Output", C: "C. Output -> Proses -> Input", D: "D. Proses -> Output -> Input" }, answer: "B", explanation: "Siklus pemrosesan informasi (IPO) selalu diawali dengan memasukkan data (Input), lalu diolah (Process), dan ditampilkan hasilnya (Output)." },
        { question: "Komponen fisik dari sebuah sistem komputer yang dapat dilihat dan disentuh secara langsung disebut dengan...", options: { A: "Software", B: "Hardware", C: "Brainware", D: "Operating System" }, answer: "B", explanation: "Hardware adalah semua bagian fisik dari komputer, berbeda dengan software (perangkat lunak) yang tidak berwujud." },
        { question: "Perangkat yang sering disebut sebagai 'otak' komputer karena bertugas mengeksekusi instruksi dan memproses data adalah...", options: { A: "RAM", B: "Motherboard", C: "CPU (Central Processing Unit)", D: "Power Supply" }, answer: "C", explanation: "CPU adalah pusat pemrosesan yang menjalankan semua perhitungan dan instruksi utama dalam sistem komputer." },
        { question: "Di bawah ini yang termasuk dalam kategori perangkat keras masukan (input device) adalah...", options: { A: "Monitor", B: "Printer", C: "Speaker", D: "Keyboard" }, answer: "D", explanation: "Keyboard digunakan untuk memasukkan data berupa teks dan perintah ke dalam komputer, sehingga tergolong sebagai perangkat masukan." },
        { question: "Kumpulan instruksi atau program komputer yang memberikan panduan kepada perangkat keras untuk melakukan tugas tertentu disebut...", options: { A: "Software", B: "Harddisk", C: "Processor", D: "User" }, answer: "A", explanation: "Software (perangkat lunak) adalah kumpulan program yang tidak berwujud fisik dan berfungsi untuk mengontrol perangkat keras." },
        { question: "Perangkat lunak utama yang menjembatani pengguna sehingga dapat berinteraksi dengan komputer dan pertama kali dijalankan saat komputer menyala adalah...", options: { A: "Program Aplikasi", B: "Sistem Operasi (Operating System)", C: "Microsoft Word", D: "Antivirus" }, answer: "B", explanation: "Sistem Operasi adalah software paling dasar yang mengelola semua sumber daya komputer dan menjadi platform untuk menjalankan aplikasi lain." },
        { question: "Istilah untuk pengguna atau manusia yang terlibat dalam mengoperasikan serta mengatur sistem komputer adalah...", options: { A: "Malware", B: "Hardware", C: "Brainware", D: "Firmware" }, answer: "C", explanation: "Brainware adalah istilah untuk pengguna atau operator komputer yang memiliki kemampuan untuk menggunakan dan mengelola sistem." },
        { question: "Manakah di bawah ini yang merupakan contoh dari sistem operasi untuk perangkat smartphone?", options: { A: "Windows 11", B: "Android dan iOS", C: "MacOS", D: "Linux Ubuntu" }, answer: "B", explanation: "Android (dari Google) dan iOS (dari Apple) adalah dua sistem operasi paling populer yang dirancang khusus untuk perangkat mobile seperti smartphone." },
        { question: "Tempat penyimpanan data sementara untuk instruksi yang sedang digunakan oleh CPU agar akses data menjadi lebih cepat disebut...", options: { A: "SSD", B: "Harddisk", C: "RAM (Random Access Memory)", D: "Flashdisk" }, answer: "C", explanation: "RAM berfungsi sebagai memori kerja yang sangat cepat untuk menyimpan data yang sedang aktif digunakan oleh CPU, dan datanya bersifat sementara (hilang saat listrik mati)." },
        { question: "Aplikasi seperti Microsoft Excel dan Google Sheets termasuk dalam kategori perangkat lunak...", options: { A: "Pengolah Kata", B: "Pengolah Lembar Kerja (Spreadsheet)", C: "Sistem Operasi", D: "Pemrograman" }, answer: "B", explanation: "Aplikasi spreadsheet dirancang khusus untuk mengelola, menghitung, dan menganalisis data dalam bentuk tabel atau lembar kerja." },
        { question: "Seorang 'Programmer' dalam sistem komputer dikategorikan sebagai...", options: { A: "Hardware", B: "Software", C: "Brainware", D: "Perangkat bantu" }, answer: "C", explanation: "Programmer adalah orang yang membuat perangkat lunak, sehingga ia termasuk dalam kategori pengguna (Brainware) dengan keahlian khusus." },
        { question: "Perangkat keras yang berfungsi untuk menampilkan hasil pengolahan data dalam bentuk visual pada layar adalah...", options: { A: "Proyektor", B: "Printer", C: "Monitor", D: "Scanner" }, answer: "C", explanation: "Monitor adalah perangkat keluaran (output device) standar yang menampilkan informasi visual dari komputer." },
        { question: "Perangkat lunak yang dirancang untuk membantu individu bekerja lebih efisien, seperti mengelola tugas atau membuat dokumen, disebut...", options: { A: "Perkakas hiburan", B: "Perkakas produktivitas", C: "Perkakas komunikasi", D: "Sistem komputer" }, answer: "B", explanation: "Perangkat lunak produktivitas (productivity tools) mencakup aplikasi seperti pengolah kata, spreadsheet, dan presentasi yang bertujuan meningkatkan efisiensi kerja." },
        { question: "Manakah dari perangkat berikut yang berfungsi sebagai media penyimpanan permanen menggunakan teknologi flash memory?", options: { A: "RAM", B: "SSD (Solid State Drive)", C: "Cache Memory", D: "Processor" }, answer: "B", explanation: "SSD adalah media penyimpanan modern yang menggunakan chip memori flash (seperti pada flashdisk) untuk menyimpan data secara permanen, membuatnya lebih cepat dari HDD." },
        { question: "Tugas utama dari seorang administrator jaringan adalah...", options: { A: "Menjual perangkat keras komputer", B: "Mengetik dokumen teks", C: "Mengelola dan menjaga kelancaran jaringan TI", D: "Membuat desain kover buku" }, answer: "C", explanation: "Administrator jaringan (Network Administrator) bertanggung jawab atas instalasi, konfigurasi, dan pemeliharaan infrastruktur jaringan komputer." },
        { question: "Perangkat keras yang bertugas mengubah arus listrik AC menjadi tegangan yang diperlukan oleh komponen komputer adalah...", options: { A: "UPS", B: "PSU (Power Supply Unit)", C: "CPU", D: "GPU" }, answer: "B", explanation: "PSU adalah komponen vital yang mengkonversi arus listrik bolak-balik (AC) dari stopkontak menjadi arus searah (DC) dengan tegangan yang sesuai untuk komponen internal komputer." },
        { question: "Perangkat keras yang berfungsi untuk menyimpan data secara permanen dengan piringan magnetik yang berputar di dalamnya disebut...", options: { A: "RAM", B: "Hard Disk Drive (HDD)", C: "Central Processing Unit (CPU)", D: "Motherboard" }, answer: "B", explanation: "HDD (Hard Disk Drive) adalah media penyimpanan tradisional yang menggunakan piringan magnetik berputar untuk membaca dan menulis data secara permanen." },
        { question: "Jenis perangkat lunak yang dirancang untuk membantu pengguna melakukan tugas spesifik seperti mengedit video, memutar musik, atau menjelajahi internet adalah...", options: { A: "Perangkat Lunak Sistem", B: "Perangkat Lunak Aplikasi", C: "Kernel", D: "BIOS" }, answer: "B", explanation: "Perangkat Lunak Aplikasi (Application Software) adalah program yang dirancang untuk tujuan spesifik pengguna, seperti browser, pemutar media, atau game." },
        { question: "Di dalam sebuah sistem komputer, pihak yang bertanggung jawab untuk merancang alur logika program dan menulis kode instruksi disebut...", options: { A: "Operator", B: "Database Administrator", C: "Programmer", D: "Teknisi" }, answer: "C", explanation: "Programmer adalah profesi dalam kategori Brainware yang memiliki keahlian khusus untuk merancang, menulis, dan menguji kode program untuk membuat perangkat lunak." },
        { question: "Komponen hardware yang berfungsi untuk mendinginkan suhu processor saat sedang bekerja agar tidak terjadi overheat adalah...", options: { A: "Power Supply", B: "Heatsink dan Kipas (Cooling Fan)", C: "Casing", D: "Sound Card" }, answer: "B", explanation: "Heatsink (penyerap panas) dan kipas (Cooling Fan) bekerja sama untuk membuang panas yang dihasilkan oleh CPU agar suhunya tetap stabil dan tidak overheat." },
        { question: "Antarmuka yang memungkinkan pengguna berinteraksi dengan perangkat lunak melalui simbol visual, ikon, dan menu (bukan mengetik perintah teks) disebut...", options: { A: "CLI (Command Line Interface)", B: "BIOS", C: "GUI (Graphical User Interface)", D: "DOS" }, answer: "C", explanation: "GUI (Graphical User Interface) memudahkan interaksi pengguna dengan komputer melalui elemen visual seperti ikon, jendela, dan tombol, tanpa perlu menghafal perintah teks." },
        { question: "Contoh dari perangkat keras keluaran (output device) yang berfungsi memproyeksikan gambar atau video ke dinding atau layar besar adalah...", options: { A: "Scanner", B: "Proyektor", C: "Webcam", D: "Barcode Reader" }, answer: "B", explanation: "Proyektor menerima sinyal video dari komputer dan menampilkannya sebagai output visual dalam ukuran besar di permukaan datar seperti dinding atau layar." },
        { question: "Perangkat lunak yang bersifat gratis untuk digunakan tetapi biasanya dibatasi oleh waktu tertentu atau fitur tertentu yang dikunci disebut...", options: { A: "Open Source", B: "Freeware", C: "Shareware", D: "Firmware" }, answer: "C", explanation: "Shareware adalah model distribusi perangkat lunak yang memungkinkan pengguna mencobanya secara gratis dalam periode waktu atau dengan fitur terbatas sebelum memutuskan untuk membeli versi lengkapnya." },
        { question: "Seseorang yang bertugas untuk mengelola, mengamankan, dan memelihara basis data dalam sebuah perusahaan disebut...", options: { A: "System Analyst", B: "Web Designer", C: "Database Administrator", D: "Network Engineer" }, answer: "C", explanation: "Database Administrator (DBA) adalah seorang Brainware yang bertanggung jawab penuh atas pengelolaan, keamanan, dan pemeliharaan sistem basis data." },
        { question: "Slot atau jalur komunikasi pada motherboard yang digunakan untuk memasang kartu tambahan seperti kartu grafis atau kartu suara disebut...", options: { A: "Port USB", B: "Slot Ekspansi (PCIe)", C: "Socket CPU", D: "Chipset" }, answer: "B", explanation: "Slot Ekspansi seperti PCIe (Peripheral Component Interconnect Express) pada motherboard berfungsi sebagai konektor untuk menambahkan kartu-kartu fungsional seperti kartu grafis (VGA) atau kartu jaringan." },
        { question: "Manakah pernyataan yang paling tepat mengenai hubungan antara hardware, software, dan brainware?", options: { A: "Hardware adalah komponen paling penting dibandingkan lainnya.", B: "Brainware hanya dibutuhkan saat komputer pertama kali dibeli.", C: "Ketiganya merupakan satu kesatuan yang saling membutuhkan agar sistem komputer dapat berfungsi.", D: "Software dapat berjalan sendiri tanpa adanya hardware asalkan ada brainware." }, answer: "C", explanation: "Sistem komputer tidak dapat berfungsi jika salah satu dari tiga komponen utama (Hardware, Software, Brainware) tidak ada. Ketiganya saling bergantung dan membentuk satu kesatuan." }
    ];

    // --- LOGIKA GRID DAN LINTASAN LUDO ---
    const tileSize = 40; // Lebar/Tinggi 1 kotak = 600 / 15

    // Array Koordinat 52 langkah lintasan luar (Searah jarum jam, mulai dari kiri)
    const mainPath = [
        {c:0, r:6}, {c:1, r:6}, {c:2, r:6}, {c:3, r:6}, {c:4, r:6}, {c:5, r:6}, // Jalur kiri ke tengah
        {c:6, r:5}, {c:6, r:4}, {c:6, r:3}, {c:6, r:2}, {c:6, r:1}, {c:6, r:0}, // Jalur tengah ke atas
        {c:7, r:0}, {c:8, r:0}, // Ujung atas
        {c:8, r:1}, {c:8, r:2}, {c:8, r:3}, {c:8, r:4}, {c:8, r:5}, // Jalur atas ke tengah
        {c:9, r:6}, {c:10, r:6}, {c:11, r:6}, {c:12, r:6}, {c:13, r:6}, {c:14, r:6}, // Jalur tengah ke kanan
        {c:14, r:7}, {c:14, r:8}, // Ujung kanan
        {c:13, r:8}, {c:12, r:8}, {c:11, r:8}, {c:10, r:8}, {c:9, r:8}, // Jalur kanan ke tengah
        {c:8, r:9}, {c:8, r:10}, {c:8, r:11}, {c:8, r:12}, {c:8, r:13}, {c:8, r:14}, // Jalur tengah ke bawah
        {c:7, r:14}, {c:6, r:14}, // Ujung bawah
        {c:6, r:13}, {c:6, r:12}, {c:6, r:11}, {c:6, r:10}, {c:6, r:9}, // Jalur bawah ke tengah
        {c:5, r:8}, {c:4, r:8}, {c:3, r:8}, {c:2, r:8}, {c:1, r:8}, {c:0, r:8}, // Jalur tengah ke kiri
        {c:0, r:7} // Ujung kiri
    ];
    
    // 15 Kotak Tantangan (11 di lintasan utama, 4 di jalur masuk finish/home stretch)
    const quizSquares = [
        {c:4, r:6}, {c:6, r:2}, {c:7, r:0}, {c:8, r:4}, {c:12, r:6}, {c:14, r:7}, 
        {c:10, r:8}, {c:8, r:11}, {c:7, r:14}, {c:4, r:8}, {c:1, r:8}, // 11 lintasan utama
        {c:3, r:7}, {c:7, r:3}, {c:7, r:11}, {c:11, r:7} // 4 jalur finish
    ];

    function drawBoard() {
        // 1. Gambar Markas Besar (Home) - Ukuran 6x6 Kotak
        ctx.fillStyle = "#e74c3c"; ctx.fillRect(0, 0, tileSize * 6, tileSize * 6); // Merah
        ctx.fillStyle = "#2ecc71"; ctx.fillRect(tileSize * 9, 0, tileSize * 6, tileSize * 6); // Hijau
        ctx.fillStyle = "#3498db"; ctx.fillRect(0, tileSize * 9, tileSize * 6, tileSize * 6); // Biru
        ctx.fillStyle = "#f1c40f"; ctx.fillRect(tileSize * 9, tileSize * 9, tileSize * 6, tileSize * 6); // Kuning

        // Gambar kotak area putih di dalam markas
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(tileSize * 1, tileSize * 1, tileSize * 4, tileSize * 4); // Merah
        ctx.fillRect(tileSize * 10, tileSize * 1, tileSize * 4, tileSize * 4); // Hijau
        ctx.fillRect(tileSize * 1, tileSize * 10, tileSize * 4, tileSize * 4); // Biru
        ctx.fillRect(tileSize * 10, tileSize * 10, tileSize * 4, tileSize * 4); // Kuning

        // 2. Gambar Lintasan (Grid Kotak-kotak)
        for (let r = 0; r < 15; r++) {
            for (let c = 0; c < 15; c++) {
                // Cek apakah posisi koordinat ini adalah area lintasan
                if ((c >= 6 && c <= 8) || (r >= 6 && r <= 8)) {
                    if (c >= 6 && c <= 8 && r >= 6 && r <= 8) continue; // Lewati area tengah 3x3 (Finish)

                    const isQuiz = quizSquares.some(q => q.c === c && q.r === r);

                    ctx.fillStyle = "#ffffff";
                    ctx.strokeStyle = "#2c3e50";
                    ctx.lineWidth = 1;

                    // Warnai Kotak Kuis (Tantangan)
                    if (isQuiz) {
                        ctx.fillStyle = "#9b59b6"; // Ungu terang untuk kotak pertanyaan
                    }
                    // Warnai jalur finish khusus (Home Stretch)
                    else if (r === 7 && c >= 1 && c <= 5) ctx.fillStyle = "#e74c3c"; // Merah
                    else if (c === 7 && r >= 1 && r <= 5) ctx.fillStyle = "#2ecc71"; // Hijau
                    else if (r === 7 && c >= 9 && c <= 13) ctx.fillStyle = "#f1c40f"; // Kuning
                    else if (c === 7 && r >= 9 && r <= 13) ctx.fillStyle = "#3498db"; // Biru
                    
                    // Warnai titik Start
                    else if (c === 1 && r === 6) ctx.fillStyle = "#e74c3c"; // Start Merah
                    else if (c === 8 && r === 1) ctx.fillStyle = "#2ecc71"; // Start Hijau
                    else if (c === 13 && r === 8) ctx.fillStyle = "#f1c40f"; // Start Kuning
                    else if (c === 6 && r === 13) ctx.fillStyle = "#3498db"; // Start Biru

                    // Gambar dan bingkai kotak
                    ctx.fillRect(c * tileSize, r * tileSize, tileSize, tileSize);
                    ctx.strokeRect(c * tileSize, r * tileSize, tileSize, tileSize);

                    // Tambahkan simbol '?' untuk kotak kuis
                    if (isQuiz) {
                        ctx.fillStyle = "#ffffff";
                        ctx.font = "bold 20px Arial";
                        ctx.textAlign = "center";
                        ctx.textBaseline = "middle";
                        ctx.fillText("?", (c * tileSize) + (tileSize / 2), (r * tileSize) + (tileSize / 2) + 2);
                    }
                }
            }
        }

        // 3. Gambar Area Finish di Tengah (Segitiga)
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        
        // Array warna dan titik ujung segitiga untuk Finish
        const triangles = [
            { color: "#e74c3c", x1: tileSize*6, y1: tileSize*6, x2: tileSize*6, y2: tileSize*9 }, // Merah (Kiri)
            { color: "#2ecc71", x1: tileSize*6, y1: tileSize*6, x2: tileSize*9, y2: tileSize*6 }, // Hijau (Atas)
            { color: "#f1c40f", x1: tileSize*9, y1: tileSize*6, x2: tileSize*9, y2: tileSize*9 }, // Kuning (Kanan)
            { color: "#3498db", x1: tileSize*6, y1: tileSize*9, x2: tileSize*9, y2: tileSize*9 }  // Biru (Bawah)
        ];

        triangles.forEach(t => {
            ctx.fillStyle = t.color;
            ctx.beginPath();
            ctx.moveTo(t.x1, t.y1); ctx.lineTo(centerX, centerY); ctx.lineTo(t.x2, t.y2);
            ctx.fill(); ctx.stroke();
        });
    }

    // Fungsi bantuan untuk menggambar bidak (pawn) dengan fitur offset penumpukan
    function drawPawn(pawn, offsetX = 0, offsetY = 0, isStacked = false) {
        const c = pawn.currentC;
        const r = pawn.currentR;
        const colorHex = pawn.color;
        
        const x = (c * tileSize) + (tileSize / 2) + offsetX; // Posisi X
        const y = (r * tileSize) + (tileSize / 2) + offsetY; // Posisi Y
        
        // Perkecil ukuran bidak sedikit jika sedang menumpuk agar muat di dalam 1 kotak
        const radius = isStacked ? tileSize * 0.25 : tileSize * 0.35;
        
        ctx.fillStyle = colorHex;
        ctx.strokeStyle = "#2c3e50";
        ctx.lineWidth = 1.5;

        if (players[pawn.player].type === 'none') {
            // Gambar pion lingkaran datar sederhana jika pemain Tidak Ikut
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill(); 
            ctx.stroke();
        } else {
            // 1. Bagian Dasar (Base) berbentuk Elips
            ctx.beginPath();
            ctx.ellipse(x, y + radius * 0.6, radius * 0.8, radius * 0.3, 0, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();

            // 2. Bagian Badan (Body) berbentuk Lengkungan
            ctx.beginPath();
            ctx.moveTo(x - radius * 0.7, y + radius * 0.6);
            ctx.bezierCurveTo(x - radius * 0.2, y + radius * 0.2, x - radius * 0.2, y - radius * 0.2, x - radius * 0.3, y - radius * 0.6);
            ctx.lineTo(x + radius * 0.3, y - radius * 0.6);
            ctx.bezierCurveTo(x + radius * 0.2, y - radius * 0.2, x + radius * 0.2, y + radius * 0.2, x + radius * 0.7, y + radius * 0.6);
            ctx.closePath();
            ctx.fill(); ctx.stroke();

            // 3. Bagian Kepala (Head) berbentuk Lingkaran
            ctx.beginPath();
            ctx.arc(x, y - radius * 0.6, radius * 0.45, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.arc(x - radius * 0.15, y - radius * 0.75, radius * 0.15, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
            ctx.fill();

            // 5. Gambar Ikon Tema Sistem Komputer di Kepala
            const icons = ["🖱️", "⌨️", "🖥️", "💻"];
            const icon = icons[pawn.player];
            ctx.font = `${radius * 0.6}px Arial`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(icon, x, y - radius * 0.6);
        }
    }

    // Fungsi untuk menggambar seluruh 16 bidak berdasarkan posisinya
    function drawAllPawns() {
        const cellMap = {};

        // 1. Kelompokkan bidak berdasarkan koordinat kotak yang sama
        pawns.forEach(pawn => {
            const key = `${pawn.currentC},${pawn.currentR}`;
            if (!cellMap[key]) cellMap[key] = [];
            cellMap[key].push(pawn);
        });

        // 2. Gambar setiap bidak dengan penyesuaian posisi jika ada yang menumpuk
        Object.values(cellMap).forEach(pawnGroup => {
            const count = pawnGroup.length;
            pawnGroup.forEach((pawn, index) => {
                let offsetX = 0;
                let offsetY = 0;

                // Jika ada lebih dari 1 bidak di kotak yang sama, geser polanya (2x2 grid)
                if (count > 1) {
                    const shift = tileSize * 0.2; // Geser 20% dari ukuran kotak
                    const posIndex = index % 4; // Ulangi pola jika lebih dari 4 bidak
                    
                    if (posIndex === 0) { offsetX = -shift; offsetY = -shift; }
                    else if (posIndex === 1) { offsetX = shift; offsetY = -shift; }
                    else if (posIndex === 2) { offsetX = -shift; offsetY = shift; }
                    else if (posIndex === 3) { offsetX = shift; offsetY = shift; }
                }

                // Beri efek sorotan (highlight) jika bidak ini sedang dipilih
                if (pawn === selectedPawn) {
                    const x = (pawn.currentC * tileSize) + (tileSize / 2) + offsetX;
                    const y = (pawn.currentR * tileSize) + (tileSize / 2) + offsetY;
                    ctx.beginPath();
                    const highlightRadius = count > 1 ? tileSize * 0.35 : tileSize * 0.45;
                    ctx.arc(x, y, highlightRadius, 0, Math.PI * 2);
                    ctx.fillStyle = "rgba(255, 255, 0, 0.6)"; // Lingkaran kuning transparan
                    ctx.fill();
                }
                
                drawPawn(pawn, offsetX, offsetY, count > 1);

                // Tambahkan teks dan panah penunjuk SETELAH bidak digambar agar posisinya paling depan
                if (pawn === selectedPawn) {
                    const x = (pawn.currentC * tileSize) + (tileSize / 2) + offsetX;
                    const y = (pawn.currentR * tileSize) + (tileSize / 2) + offsetY;
                    const highlightRadius = count > 1 ? tileSize * 0.35 : tileSize * 0.45;
                    
                    const textY = y - highlightRadius - 2; // Posisi teks melayang di atas bidak
                    ctx.font = "bold 14px Arial";
                    ctx.textAlign = "center";
                    ctx.textBaseline = "bottom";
                    
                    // Efek garis tepi (outline) putih agar teks tetap kontras dan terbaca jelas
                    ctx.lineWidth = 3;
                    ctx.strokeStyle = "#ffffff";
                    ctx.strokeText("👇 Giliran", x, textY);
                    
                    ctx.fillStyle = "#e74c3c"; // Merah
                    ctx.fillText("👇 Giliran", x, textY);
                }
            });
        });
    }

    // --- FUNGSI TAMPILKAN DADU DI MARKAS PEMAIN ---
    function showDiceForCurrentPlayer() {
        const positions = [
            { top: '36.6%', left: '20%' }, // Merah (Bawah area markas)
            { top: '36.6%', left: '80%' }, // Hijau
            { top: '96.6%', left: '20%' }, // Biru
            { top: '96.6%', left: '80%' }  // Kuning
        ];
        
        visualDiceContainer.style.top = positions[currentPlayerIndex].top;
        visualDiceContainer.style.left = positions[currentPlayerIndex].left;
        visualDiceContainer.classList.remove('hidden');

        // Tambahkan efek animasi getar (shake) untuk mengundang klik
        visualDiceContainer.classList.add('shake-dice-active');
        rollDiceBtn.classList.add('shake-btn-active');

        const diceCount = document.getElementById('dice-count') ? parseInt(document.getElementById('dice-count').value) : 1;
        visualDice1.style.color = players[currentPlayerIndex].colorHex;
        visualDice2.style.color = players[currentPlayerIndex].colorHex;

        if (diceCount === 2) {
            visualDice2.classList.remove('hidden');
        } else {
            visualDice2.classList.add('hidden');
        }
    }

    // Perbarui jumlah dadu visual secara instan jika pemain mengganti pengaturan di tengah permainan
    document.getElementById('dice-count')?.addEventListener('change', () => {
        if (!visualDiceContainer.classList.contains('hidden') && !rollDiceBtn.disabled) {
            showDiceForCurrentPlayer();
        }
    });

    // Klik langsung pada animasi dadu berfungsi sama seperti tombol "Kocok Dadu"
    visualDiceContainer.addEventListener('click', () => {
        if (!rollDiceBtn.disabled) rollDiceBtn.click();
    });

    // Fungsi utama untuk me-render ulang kanvas
    function render() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawBoard();
        drawAllPawns();
    }

    // Panggil render pertama kali saat game dimuat
    render();

    // Event Listener untuk mendeteksi klik pemain pada kanvas
    canvas.addEventListener('click', (e) => {
        // Cegah pemain campur tangan mengklik papan jika sedang giliran bot
        if (players[currentPlayerIndex].type === 'bot') return;

        // 1. Dapatkan posisi klik kursor relatif terhadap batas kanvas
        const rect = canvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;

        // 2. Sesuaikan koordinat berdasarkan skala kanvas saat ini (agar responsif di layar HP)
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        // 3. Konversi posisi koordinat pixel menjadi indeks grid (kolom dan baris)
        const clickedC = Math.floor((clickX * scaleX) / tileSize);
        const clickedR = Math.floor((clickY * scaleY) / tileSize);

        // 4. Cari apakah ada bidak di kotak yang diklik menggunakan find()
        const clickedPawn = pawns.find(p => p.currentC === clickedC && p.currentR === clickedR);

        // 4. Jika ada bidak di sana, milik pemain yang sedang giliran, dan belum mencapai finish
        if (clickedPawn && clickedPawn.player === currentPlayerIndex && clickedPawn.state !== "finished") {
            // Mainkan suara klik saat bidak valid disentuh/diklik oleh pemain
            sfxClickPool[sfxClickIndex].currentTime = 0;
            sfxClickPool[sfxClickIndex].play().catch(err => console.log("Click SFX error:", err));
            sfxClickIndex = (sfxClickIndex + 1) % sfxClickPool.length;

            if (waitingForPawnSelection) {
                // Validasi apakah bidak yang diklik bisa dijalankan
                let isValid = false;
                if (clickedPawn.state === "home") {
                    isValid = hasRolledSix;
                } else {
                    isValid = (clickedPawn.stepsWalked + currentDiceValue <= 56);
                }

                if (isValid) {
                    selectedPawn = clickedPawn;
                    waitingForPawnSelection = false;
                    diceResultText.textContent = currentDiceValue; // Reset teks instruksi
                    render();
                    checkAndMove();
                } else {
                    alert("Bidak ini tidak dapat dijalankan dengan angka dadu saat ini.");
                }
            } else {
                // Jika pemain mengklik bidak sebelum kocok dadu (hanya sekadar menyorot)
                if (!rollDiceBtn.disabled) {
                    selectedPawn = clickedPawn;
                    render();
                }
            }
        }
    });

    rollDiceBtn.addEventListener('click', () => {
        // Hilangkan animasi getar setelah tombol diklik / dadu dikocok
        visualDiceContainer.classList.remove('shake-dice-active');
        rollDiceBtn.classList.remove('shake-btn-active');

        // Mainkan efek suara kocok dadu (pastikan file dice-roll.mp3 ada di folder Anda)
        sfxDice.currentTime = 0;
        sfxDice.play().catch(e => console.log("Audio play error:", e));

        rollDiceBtn.disabled = true;
        
        let rollTime = 0;
        const maxRollTime = 1000; // Total waktu animasi (1000ms = 1 detik)
        const updateInterval = 100; // Kecepatan pergantian angka (100ms)
        const diceCount = document.getElementById('dice-count') ? parseInt(document.getElementById('dice-count').value) : 1;
        
        visualDice1.classList.add('rolling');
        if (diceCount === 2) visualDice2.classList.add('rolling');

        diceRollInterval = setInterval(() => {
            // Tampilkan angka acak sementara
            let tempSum = 0;
            
            let temp1 = Math.floor(Math.random() * 6);
            visualDice1.textContent = diceFaces[temp1];
            tempSum += temp1 + 1;
            
            if (diceCount === 2) {
                let temp2 = Math.floor(Math.random() * 6);
                visualDice2.textContent = diceFaces[temp2];
                tempSum += temp2 + 1;
            }
            
            diceResultText.textContent = tempSum;
            rollTime += updateInterval;
            
            if (rollTime >= maxRollTime) {
                clearInterval(diceRollInterval); // Hentikan animasi
                
                visualDice1.classList.remove('rolling');
                visualDice2.classList.remove('rolling');

                // Tetapkan hasil akhir
                let finalSum = 0;
                hasRolledSix = false;
                hasExtraTurn = false;
                
                let roll1 = Math.floor(Math.random() * 6) + 1;
                visualDice1.textContent = diceFaces[roll1 - 1];
                if (roll1 === 6) hasRolledSix = true;
                finalSum += roll1;
                
                if (diceCount === 2) {
                    let roll2 = Math.floor(Math.random() * 6) + 1;
                    visualDice2.textContent = diceFaces[roll2 - 1];
                    if (roll2 === 6) hasRolledSix = true;
                    if (roll1 === 6 && roll2 === 6) hasExtraTurn = true;
                    finalSum += roll2;
                } else {
                    if (roll1 === 6) hasExtraTurn = true;
                }
                
                currentDiceValue = finalSum;
                diceResultText.textContent = currentDiceValue;
                
                // Beri jeda 0.3 detik agar hasil akhir dadu terlihat jelas sebelum memproses gerakan
                setTimeout(() => {
                    if(!isGameActive) return;
                    processDiceResult();
                }, 300);
            }
        }, updateInterval);
    });

    // --- FUNGSI BARU UNTUK MEMPROSES HASIL DADU DAN PEMILIHAN BIDAK ---
    function processDiceResult() {
        const activePlayer = players[currentPlayerIndex];

        // Temukan semua bidak milik pemain saat ini yang BISA berjalan
        const validPawns = pawns.filter(p => {
            if (p.player !== currentPlayerIndex || p.state === "finished") return false;
            if (p.state === "home") return hasRolledSix;
            return p.stepsWalked + currentDiceValue <= 56;
        });

        if (validPawns.length === 0) {
            showMessage("Tidak ada bidak yang bisa berjalan.", "#c0392b", 1500, hasExtraTurn);
            return;
        }

        const homePawns = validPawns.filter(p => p.state === "home");
        const activePawns = validPawns.filter(p => p.state !== "home");

        // Aturan 1: Jika semua pion masih di markas dan dadu 6, otomatis keluar 1 pion
        const allMyPawns = pawns.filter(p => p.player === currentPlayerIndex);
        const allAtHomeOrFinished = allMyPawns.every(p => p.state === "home" || p.state === "finished");
        
        if (allAtHomeOrFinished && hasRolledSix && homePawns.length > 0) {
            selectedPawn = homePawns[0];
            render();
            checkAndMove();
            return;
        }

        // Jika hanya ada 1 pilihan bidak yang bisa jalan
        if (validPawns.length === 1) {
            selectedPawn = validPawns[0];
            render();
            checkAndMove();
            return;
        }

        // Aturan untuk BOT: Memilih secara otomatis jika ada banyak opsi
        if (activePlayer.type === 'bot') {
            let pawnToPick;
            if (hasRolledSix && homePawns.length > 0) {
                // Bot memilih mengeluarkan bidak baru jika bidak di luar masih kurang dari 2
                if (activePawns.length < 2) {
                    pawnToPick = homePawns[0];
                } else {
                    pawnToPick = activePawns[0];
                }
            } else {
                // Jika tidak keluar markas, utamakan bidak yang paling jauh jalannya
                pawnToPick = activePawns.sort((a, b) => b.stepsWalked - a.stepsWalked)[0];
            }
            
            selectedPawn = pawnToPick;
            render();
            setTimeout(() => { if(isGameActive) checkAndMove(); }, 500);
            return;
        }

        // Aturan 2 & 3 untuk MANUSIA: Berhak memilih jika ada lebih dari 1 opsi
        diceResultText.innerHTML = `${currentDiceValue} <br><small style="color:#e74c3c; font-size:14px; font-weight:bold;">Pilih Bidak di Papan!</small>`;
        waitingForPawnSelection = true;
    }

    // --- LOGIKA PENGCEKAN JALUR & KUIS ---
    function showMessage(msg, color, delay, extraTurn = false) {
        quizBox.classList.remove('hidden');
        const optionsContainer = quizBox.querySelector('#options-container');
        if (optionsContainer) optionsContainer.style.display = 'none';
        if (timerText) timerText.style.display = 'none';
        
        questionText.textContent = "";
        feedbackText.style.color = color;
        feedbackText.textContent = msg;
        
        const quizTitle = document.querySelector('#quizBox h3');
        quizTitle.textContent = "Info Ludo";
        quizTitle.style.color = color;

        setTimeout(() => {
            if(!isGameActive) return;
            quizBox.classList.add('hidden');
            closeQuizAndFinishTurn(extraTurn);
        }, delay);
    }

    function checkAndMove() {
        // Simpan posisi awal sebelum pion berjalan, untuk berjaga-jaga jika gagal kuis
        selectedPawn.previousState = {
            state: selectedPawn.state,
            pathIndex: selectedPawn.pathIndex,
            currentC: selectedPawn.currentC,
            currentR: selectedPawn.currentR,
            stepsWalked: selectedPawn.stepsWalked
        };

        if (selectedPawn.state === "home") {
            if (hasRolledSix) {
                executeMove(true);
            } else {
                showMessage(`Butuh dadu angka 6 untuk keluar dari markas.`, "#c0392b", 500, false);
            }
        } else {
            if (selectedPawn.stepsWalked + currentDiceValue > 56) {
                showMessage(`Gagal maju! Butuh angka dadu pas untuk masuk ke Finish.`, "#c0392b", 2000, hasExtraTurn);
            } else {
                executeMove(true); // Langsung eksekusi pergerakan (pion berjalan dulu)
            }
        }
    }

    function showQuiz() {
        quizBox.classList.remove('hidden');
        const optionsContainer = quizBox.querySelector('#options-container');
        if (optionsContainer) optionsContainer.style.display = 'flex';
        if (timerText) timerText.style.display = 'block';
        feedbackText.textContent = "";
        
        const quizTitle = document.querySelector('#quizBox h3');
        if (selectedPawn.previousState && selectedPawn.previousState.state === "home") {
            quizTitle.textContent = "Kuis Spesial Keluar Markas!";
            quizTitle.style.color = "#e74c3c"; // Beri warna merah agar lebih spesial
        } else {
            quizTitle.textContent = "Kuis Edukasi!";
            quizTitle.style.color = "#2980b9"; // Kembali ke warna awal
        }
        
        const randomIndex = Math.floor(Math.random() * questionBank.length);
        currentQuestion = questionBank[randomIndex];
        questionText.textContent = currentQuestion.question;

        // Menampilkan teks opsi pada tombol dan mengaktifkannya
        optionBtns.forEach(btn => {
            const optLetter = btn.getAttribute('data-opt');
            btn.textContent = currentQuestion.options[optLetter];
            btn.disabled = false;
        });

        // --- Logika Timer 15 Detik ---
        quizTimeLeft = 15;
        if (timerText) timerText.textContent = `Waktu: ${quizTimeLeft}s`;
        clearInterval(quizInterval);
        
        quizInterval = setInterval(() => {
            quizTimeLeft--;
            if (timerText) timerText.textContent = `Waktu: ${quizTimeLeft}s`;
            
            if (quizTimeLeft <= 0) {
                clearInterval(quizInterval);
                evaluateAnswer(true); // Panggil cek jawaban dengan status timeout
            }
        }, 1000);

        // Jika giliran bot, otomatis jawab pertanyaan kuis setelah 1.5 detik
        if (players[currentPlayerIndex].type === 'bot') {
            setTimeout(() => {
                if(!isGameActive) return;
                const optionsContainer = quizBox.querySelector('#options-container');
                if (!quizBox.classList.contains('hidden') && optionsContainer && optionsContainer.style.display !== 'none') {
                    const correctBtn = Array.from(optionBtns).find(btn => btn.getAttribute('data-opt') === currentQuestion.answer);
                    if(correctBtn) correctBtn.click();
                }
            }, 1500);
        }
    }

    function nextPlayerTurn() {
        // Lewati giliran pemain jika tipenya "none"
        do {
            currentPlayerIndex = (currentPlayerIndex + 1) % players.length;
        } while (players[currentPlayerIndex].type === 'none');
        
        const activePlayer = players[currentPlayerIndex];

        currentPlayerText.textContent = activePlayer.name;
        currentPlayerText.style.color = activePlayer.colorHex;

        selectedPawn = null; // Reset status pilihan bidak
        waitingForPawnSelection = false;
        render(); // Hilangkan highlight dari bidak sebelumnya
        showDiceForCurrentPlayer(); // Tampilkan dadu di markas pemain baru
        
        // Pemicu otomatis AI untuk giliran selanjutnya
        if (activePlayer.type === 'bot') {
            setTimeout(() => { if(isGameActive) playBotTurn(); }, 1000);
        }
    }

    // Memasang event click ke ke-4 tombol A, B, C, dan D
    optionBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const selectedAnswer = e.target.getAttribute('data-opt');
            evaluateAnswer(false, selectedAnswer);
        });
    });

    function evaluateAnswer(isTimeout, selectedAnswer = "") {
        clearInterval(quizInterval); // Hentikan timer jika pemain menjawab manual
        
        const timeout = isTimeout === true;
        const userAnswer = timeout ? "" : selectedAnswer;
        const correctAnswer = currentQuestion.answer;
        const activePlayerName = players[currentPlayerIndex].name;
        
        let extraTurn = false; // Penanda untuk giliran tambahan
        
        // Matikan tombol opsi sementara agar tidak di-spam klik
        optionBtns.forEach(btn => btn.disabled = true);

        if (!timeout && userAnswer === correctAnswer) {
            feedbackText.style.color = "#27ae60";
            
            // Mainkan efek suara jawaban benar
            sfxCorrect.currentTime = 0;
            sfxCorrect.play().catch(e => console.log("Audio play error:", e));

            // Tambahkan 1 poin ke rekap pemain saat menjawab dengan benar
            players[currentPlayerIndex].score += 1;
            updateLeaderboard();
            
            feedbackText.textContent = `Benar! Bidak ${activePlayerName} aman di sini.`;
            
            // Jeda sebentar lalu tutup kuis dan selesaikan giliran (finalize)
            setTimeout(() => {
                if(!isGameActive) return;
                quizBox.classList.add('hidden');
                
                // Tampilkan pop-up penjelasan jawaban benar
                document.getElementById('correct-answer-explanation').textContent = currentQuestion.explanation || "Terus semangat belajar ya!";
                const correctPopup = document.getElementById('correct-answer-popup');
                
                correctPopup.classList.remove('hidden');
                correctPopup.classList.remove('popup-correct');
                void correctPopup.offsetWidth; // Trigger reflow animasi
                correctPopup.classList.add('popup-correct');
                
                // Antisipasi bot
                if (players[currentPlayerIndex].type === 'bot') {
                    setTimeout(() => { if(isGameActive && !correctPopup.classList.contains('hidden')) document.getElementById('btn-close-correct-answer').click(); }, 3000);
                }
            }, 1500);
        } else {
            feedbackText.style.color = "#c0392b";
            
            // Mainkan efek suara jawaban salah
            sfxWrong.currentTime = 0;
            sfxWrong.play().catch(e => console.log("Audio play error:", e));

            if (timeout) {
                feedbackText.textContent = `Waktu Habis! Jawaban yang benar adalah: ${correctAnswer}.`;
            } else {
                feedbackText.textContent = `Salah! Jawaban yang benar adalah: ${correctAnswer}.`;
            }
            
            // Tambahkan 1 poin ke rekap salah pemain
            players[currentPlayerIndex].wrongScore += 1;
            
            // KEMBALIKAN pion ke posisi semula karena salah jawab
            if (selectedPawn.previousState) {
                selectedPawn.state = selectedPawn.previousState.state;
                selectedPawn.pathIndex = selectedPawn.previousState.pathIndex;
                selectedPawn.currentC = selectedPawn.previousState.currentC;
                selectedPawn.currentR = selectedPawn.previousState.currentR;
                selectedPawn.stepsWalked = selectedPawn.previousState.stepsWalked;
            }

            // Tampilkan pop-up penjelasan setelah jeda 1.5 detik
            setTimeout(() => {
                if(!isGameActive) return;
                quizBox.classList.add('hidden');
                render(); // Gambar ulang agar pion terlihat kembali ke tempat awal
                document.getElementById('wrong-answer-explanation').textContent = currentQuestion.explanation || "Terus semangat belajar ya!";
                
                const wrongPopup = document.getElementById('wrong-answer-popup');
                wrongPopup.classList.remove('hidden');
                wrongPopup.classList.remove('popup-wrong');
                void wrongPopup.offsetWidth; // Trigger reflow animasi
                wrongPopup.classList.add('popup-wrong');
                
                // Antisipasi: Jika bot di masa depan dikonfigurasi bisa salah jawab
                if (players[currentPlayerIndex].type === 'bot') {
                    setTimeout(() => { if(isGameActive && !wrongPopup.classList.contains('hidden')) document.getElementById('btn-close-wrong-answer').click(); }, 3000);
                }
            }, 1500);
        }
    }

    // Event Listener tombol tutup pada pop-up penjelasan
    document.getElementById('btn-close-wrong-answer')?.addEventListener('click', () => {
        document.getElementById('wrong-answer-popup').classList.add('hidden');
        closeQuizAndFinishTurn(false);
    });

    // Event Listener tombol tutup pada pop-up penjelasan jawaban benar
    document.getElementById('btn-close-correct-answer')?.addEventListener('click', () => {
        document.getElementById('correct-answer-popup').classList.add('hidden');
        const activePlayerName = players[currentPlayerIndex].name;
        finalizePawnLanding(selectedPawn, activePlayerName, hasExtraTurn);
    });

    // Event Listener ikon 'X' untuk menutup pop-up penjelasan jawaban salah
    document.getElementById('close-icon-wrong')?.addEventListener('click', () => {
        document.getElementById('btn-close-wrong-answer').click();
    });

    // Event Listener ikon 'X' untuk menutup pop-up penjelasan jawaban benar
    document.getElementById('close-icon-correct')?.addEventListener('click', () => {
        document.getElementById('btn-close-correct-answer').click();
    });

    // Menambahkan deteksi pemutaran video agar BGM tidak bertabrakan
    if (videoMateri) {
        videoMateri.addEventListener('play', () => {
            if (menuBgmAudio) menuBgmAudio.pause(); // Matikan backsound saat video diputar
        });

        videoMateri.addEventListener('pause', () => {
            if (menuBgmAudio && isMenuBgmAllowed) {
                menuBgmAudio.play().catch(e => console.log("Menu BGM play error:", e)); // Hidupkan backsound saat video dijeda
            }
        });

        videoMateri.addEventListener('ended', () => {
            if (menuBgmAudio && isMenuBgmAllowed) {
                menuBgmAudio.play().catch(e => console.log("Menu BGM play error:", e)); // Hidupkan backsound saat video selesai
            }
        });
    }

    function executeMove(isCorrect) {
        const activePlayerName = players[currentPlayerIndex].name;
        let extraTurn = hasExtraTurn;
        
        if (isCorrect) {
            if (selectedPawn.state === "home") {
                const startIndices = [1, 14, 40, 27]; 
                const startIndex = startIndices[selectedPawn.player];
                
                selectedPawn.state = "active";
                selectedPawn.pathIndex = startIndex;
                selectedPawn.currentC = mainPath[startIndex].c;
                selectedPawn.currentR = mainPath[startIndex].r;
                selectedPawn.stepsWalked = 0; 
                
                render(); // Memperbarui posisi bidak di kanvas
                
                // Cek apakah saat mendarat di luar markas adalah kotak kuis
                const isQuiz = quizSquares.some(q => q.c === selectedPawn.currentC && q.r === selectedPawn.currentR);
                if (isQuiz) {
                    setTimeout(() => { showQuiz(); }, 500);
                } else {
                    setTimeout(() => { if(isGameActive) finalizePawnLanding(selectedPawn, activePlayerName, extraTurn); }, 500);
                }
            } else {
                animatePawnMovement(selectedPawn, currentDiceValue, activePlayerName, extraTurn);
            }
        }
    }

    // --- FUNGSI FINALIZE PENDARATAN (Mengecek Makan Lawan & Menang) ---
    function finalizePawnLanding(pawn, activePlayerName, extraTurn) {
        let opponentEaten = false;

        if (pawn.state === "active") {
            const safeZones = [1, 14, 27, 40];
            if (!safeZones.includes(pawn.pathIndex)) {
                pawns.forEach(otherPawn => {
                    if (otherPawn.player !== pawn.player && 
                        otherPawn.currentC === pawn.currentC && 
                        otherPawn.currentR === pawn.currentR &&
                        otherPawn.state === "active") {
                        
                        otherPawn.state = "home"; otherPawn.currentC = otherPawn.homeC; 
                        otherPawn.currentR = otherPawn.homeR; otherPawn.pathIndex = -1; otherPawn.stepsWalked = 0;
                        
                        opponentEaten = true;
                        extraTurn = true;
                    }
                });
            }
        }
        
        render();
        
        const playerPawns = pawns.filter(p => p.player === pawn.player);
        if (playerPawns.every(p => p.state === "finished")) {
            setTimeout(() => { if(isGameActive) showGameOverScreen(activePlayerName); }, 500);
            return; // Hentikan fungsi agar tidak lanjut ganti giliran
        }
        
        if (opponentEaten) {
            const eatPawnPopup = document.getElementById('eat-pawn-popup');
            const eatPawnMsg = document.getElementById('eat-pawn-message');
            if (eatPawnPopup && eatPawnMsg) {
                eatPawnMsg.textContent = `Bidak lawan berhasil dimakan! ${activePlayerName} dapat kocokan dadu tambahan.`;
                eatPawnPopup.classList.remove('hidden');
                
                const closeBtn = document.getElementById('btn-close-eat-pawn');
                closeBtn.onclick = () => {
                    eatPawnPopup.classList.add('hidden');
                    closeQuizAndFinishTurn(extraTurn);
                };

                // Jika pemain bot, otomatis tutup pop-up setelah 2 detik agar tidak tersangkut
                if (players[currentPlayerIndex].type === 'bot') {
                    setTimeout(() => { if(isGameActive && !eatPawnPopup.classList.contains('hidden')) closeBtn.click(); }, 2000);
                }
            } else {
                closeQuizAndFinishTurn(extraTurn);
            }
        } else {
            closeQuizAndFinishTurn(extraTurn);
        }
    }

    // --- FUNGSI ANIMASI JALAN BIDAK KOTAK DEMI KOTAK ---
    function animatePawnMovement(pawn, stepsLeft, activePlayerName, extraTurn) {
        // Jika langkah sudah habis, lakukan pengecekan kuis atau selesaikan giliran
        if (stepsLeft === 0) {
            // Cek apakah mendarat di Kotak Kuis
            const isQuiz = quizSquares.some(q => q.c === pawn.currentC && q.r === pawn.currentR);
            if (isQuiz) {
                setTimeout(() => { showQuiz(); }, 300); // Munculkan kuis setelah pion SAMPAI di kotak
                return; // Berhenti di sini, giliran akan dilanjutkan setelah kuis dijawab
            }

            finalizePawnLanding(pawn, activePlayerName, extraTurn);
            return;
        }

        // Mainkan efek suara langkah kaki menggunakan Audio Pool secara bergiliran
        const stepSound = sfxStepPool[sfxStepIndex];
        stepSound.currentTime = 0;
        stepSound.play().catch(e => console.log("Audio play error:", e));
        sfxStepIndex = (sfxStepIndex + 1) % sfxStepPool.length;

        // Logika Melangkah 1 Kotak
        pawn.stepsWalked += 1;
        
        if (pawn.stepsWalked === 56) {
            pawn.state = "finished";
            pawn.currentC = 7;
            pawn.currentR = 7;
            showToast(`Bidak ${activePlayerName} berhasil masuk ke Finish!`);
        } else if (pawn.stepsWalked > 50) {
            pawn.state = "homeStretch";
            const stretchIndex = pawn.stepsWalked - 51;
            const homeStretchPaths = [
                [{c:1, r:7}, {c:2, r:7}, {c:3, r:7}, {c:4, r:7}, {c:5, r:7}],
                [{c:7, r:1}, {c:7, r:2}, {c:7, r:3}, {c:7, r:4}, {c:7, r:5}],
                [{c:7, r:13}, {c:7, r:12}, {c:7, r:11}, {c:7, r:10}, {c:7, r:9}],
                [{c:13, r:7}, {c:12, r:7}, {c:11, r:7}, {c:10, r:7}, {c:9, r:7}]
            ];
            pawn.currentC = homeStretchPaths[pawn.player][stretchIndex].c;
            pawn.currentR = homeStretchPaths[pawn.player][stretchIndex].r;
        } else {
            pawn.pathIndex = (pawn.pathIndex + 1) % mainPath.length;
            pawn.currentC = mainPath[pawn.pathIndex].c;
            pawn.currentR = mainPath[pawn.pathIndex].r;
        }

        render(); // Gambar ulang bidak di posisinya yang baru

        // Ulangi langkah selanjutnya dengan jeda berdasarkan opsi kecepatan
        const animSpeed = document.getElementById('anim-speed') ? parseInt(document.getElementById('anim-speed').value) : 300;
        setTimeout(() => {
            if(isGameActive) animatePawnMovement(pawn, stepsLeft - 1, activePlayerName, extraTurn);
        }, animSpeed);
    }

    // Fungsi utilitas untuk menutup jendela kuis dan berpindah giliran/mengulang
    function closeQuizAndFinishTurn(extraTurn) {
        clearInterval(quizInterval);
        quizBox.classList.add('hidden');
        rollDiceBtn.disabled = false;
        optionBtns.forEach(btn => btn.disabled = false);
        waitingForPawnSelection = false;
        
        if (extraTurn) {
            selectedPawn = null;
            render();
            showDiceForCurrentPlayer(); // Tampilkan dadu lagi untuk giliran ekstra
            // Bot lanjut mengeksekusi giliran extra
            if (players[currentPlayerIndex].type === 'bot') {
                setTimeout(() => { if(isGameActive) playBotTurn(); }, 1000);
            }
        } else {
            nextPlayerTurn();
        }

        diceResultText.textContent = '-';
    }

    // --- LOGIKA KECERDASAN BUATAN (AI / BOT) ---
    function playBotTurn() {
        // Klik tombol kocok dadu setelah jeda 1 detik (mensimulasikan jeda mikir bot)
        setTimeout(() => {
            if(!isGameActive) return;
            rollDiceBtn.click();
        }, 1000);
    }
});