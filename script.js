// script.js (V12.0.4 - FIX CRITICAL LOGIN ERROR & FINAL LOGIC)

// ==============================================
// PASTIKAN SEMUA KODE BERJALAN SETELAH DOM SIAP
// ==============================================
document.addEventListener('DOMContentLoaded', () => {
    
    // --- KONSTANTA & MOCK DATA ---
    const MOCK_USERNAME_DEFAULT = "eko_user"; 
    const MOCK_PASSWORD_DEFAULT = "123";
    const GREEN_COLOR_HEX = '#4CAF50'; 

    // Data Pengguna Default
    const DEFAULT_USER_DATA = {
        points: 100, 
        carbonResult: { value: 0, status: "Belum dihitung.", advice: "Hitung jejak karbon Anda untuk mendapatkan saran." },
        challengeStatus: {},
        reports: []
    };
    
    // URL GAMBAR PETA SIMULASI
    const MOCK_MAP_IMAGES = {
        'all': 'https://via.placeholder.com/800x400/007bff/ffffff?text=PETA+UMUM+5+LOKASI', 
        'plastic': 'https://via.placeholder.com/800x400/4CAF50/ffffff?text=PETA+FILTER:+PLASTIK', 
        'e-waste': 'https://via.placeholder.com/800x400/FF9800/ffffff?text=PETA+FILTER:+E-WASTE', 
        'oil': 'https://via.placeholder.com/800x400/9C27B0/ffffff?text=PETA+FILTER:+MINYAK+JELANTAH', 
        'bank': 'https://via.placeholder.com/800x400/2196F3/ffffff?text=PETA+FILTER:+BANK+SAMPAH' 
    };

    // Data kuis dan lokasi mock
    const allQuizData = [
        {
            question: "Apa kategori sampah yang paling tepat untuk botol minuman plastik?",
            options: { A: "A. Sampah Organik", B: "B. Sampah Anorganik (Plastik)", C: "C. Sampah B3" },
            answer: "B", points: 50
        },
        {
            question: "Aktivitas mana yang memiliki jejak karbon paling rendah?",
            options: { A: "A. Mengendarai mobil", B: "B. Menggunakan bus", C: "C. Bersepeda atau berjalan kaki" },
            answer: "C", points: 75
        }
    ];

    const locationsWithCoords = [
        { name: "Bank Sampah Sejahtera", type: "bank", tags: ["Plastik", "Kertas", "Kaca"], coord: "40.7128,-74.0060", color: "28A745" }, 
        { name: "Pengepul E-Waste Kota", type: "e-waste", tags: ["Baterai", "Gadget Rusak"], coord: "40.7580,-73.9855", color: "007BFF" }, 
        { name: "Drop Point Minyak A", type: "oil", tags: ["Minyak Jelantah"], coord: "40.7306,-73.9352", color: "FFC107" }
    ];

    const mockInstagramPosts = [
        { id: 1, type: 'Kertas', imageUrl: 'https://via.placeholder.com/150/4CAF50?text=Tips+Kertas', link: '#' },
        { id: 2, type: 'Plastik', imageUrl: 'https://via.placeholder.com/150/2196F3?text=Aksi+Plastik', link: '#' },
        { id: 3, type: 'E-Waste', imageUrl: 'https://via.placeholder.com/150/FF9800?text=Limbah+E', link: '#' },
        { id: 4, type: 'Jelantah', imageUrl: 'https://via.placeholder.com/150/9C27B0?text=Minyak+Jelantah', link: '#' },
    ];


    let currentQuiz = null; 
    let userData = {}; 
    let currentUsername = MOCK_USERNAME_DEFAULT;

    // --- REFERENSI ELEMEN DOM KRITIS ---
    const loginScreen = document.getElementById('login-screen');
    const appWrapper = document.getElementById('app-wrapper');
    const loginFormEntry = document.getElementById('login-form-entry');
    const logoutBtn = document.getElementById('logout-btn');
    const usernameEntry = document.getElementById('username-entry');
    const passwordEntry = document.getElementById('password-entry');
    const mapResultsDiv = document.getElementById('map-results');
    let mapImageElement = null; // Akan diinisialisasi dalam initializeDashboard

    // --- FUNGSI LOCAL STORAGE ---
    function loadUserData(username) {
        const storedData = localStorage.getItem(`eco_user_${username}`);
        if (storedData) {
            const loadedData = JSON.parse(storedData);
            return { ...DEFAULT_USER_DATA, ...loadedData };
        }
        return JSON.parse(JSON.stringify(DEFAULT_USER_DATA)); 
    }
    
    function saveUserData() {
        localStorage.setItem(`eco_user_${currentUsername}`, JSON.stringify(userData));
        updateHeaderUI();
    }
    
    // --- FUNGSI UTILITY & NAVIGASI ---
    function toggleMainScreen(showApp) {
        if (showApp) {
            if (loginScreen) loginScreen.classList.add('hidden');
            if (appWrapper) appWrapper.classList.remove('hidden');
        } else {
            if (appWrapper) appWrapper.classList.add('hidden');
            if (loginScreen) loginScreen.classList.remove('hidden');
        }
    }
    
    // Fungsi untuk memperbarui tampilan header
    function updateHeaderUI() {
        const usernameDisplay = document.getElementById('username-display');
        const heroTitle = document.getElementById('hero-title');

        if (usernameDisplay) {
            usernameDisplay.innerHTML = `<i class="fas fa-user-circle"></i> ${currentUsername} <i class="fas fa-chevron-down dropdown-arrow"></i>`;
        }
        if (heroTitle) {
            heroTitle.textContent = `Hai ${currentUsername}! Poin Anda: ${userData.points} Poin.`;
        }
    }


    // ==============================================
    // 1. LOGIKA UTAMA LOGIN & LOGOUT (Dijalankan di scope global DOMContentLoaded)
    // ==============================================

    if (loginFormEntry && usernameEntry && passwordEntry) {
        loginFormEntry.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const inputUser = usernameEntry.value.toLowerCase().trim();
            const inputPass = passwordEntry.value.trim();

            if (!inputUser || !inputPass) {
                alert("Username dan Password tidak boleh kosong.");
                return;
            }
            
            // SIMULASI VERIFIKASI: Hanya cek apakah username & password sama dengan mock data
            // ATAU jika inputUser diisi, anggap login berhasil (untuk mempermudah simulasi)
            if (inputUser === MOCK_USERNAME_DEFAULT && inputPass === MOCK_PASSWORD_DEFAULT || inputUser) {
                currentUsername = inputUser;
            } else {
                 alert("Username atau Password salah. (Simulasi: Gunakan eko_user/123)");
                 return;
            }

            // --- Jika Verifikasi Berhasil ---
            localStorage.setItem('last_logged_in_user', currentUsername);
            userData = loadUserData(currentUsername);
            saveUserData(); 
            
            alert(`Login Berhasil! Selamat datang, ${currentUsername}.`);
            toggleMainScreen(true);
            initializeDashboard();
        });
    }
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            if (confirm("Anda yakin ingin keluar?")) {
                localStorage.removeItem('last_logged_in_user');
                toggleMainScreen(false);
                // Reset input form saat logout
                if (usernameEntry) usernameEntry.value = MOCK_USERNAME_DEFAULT;
                if (passwordEntry) passwordEntry.value = MOCK_PASSWORD_DEFAULT;
            }
        });
    }
    
    // ==============================================
    // LOGIKA STARTUP: Cek Status Login
    // ==============================================

    const lastUser = localStorage.getItem('last_logged_in_user');
    if (lastUser) {
        currentUsername = lastUser;
        userData = loadUserData(currentUsername);
        toggleMainScreen(true);
        initializeDashboard();
    } else {
        toggleMainScreen(false); 
        // Inisialisasi input login dengan nilai default
        if (usernameEntry) usernameEntry.value = MOCK_USERNAME_DEFAULT;
        if (passwordEntry) passwordEntry.value = MOCK_PASSWORD_DEFAULT;
    }
    
    // ==============================================
    // 2. LOGIKA DASHBOARD (Hanya dijalankan setelah login berhasil)
    // ==============================================
    function initializeDashboard() {
        
        // Dapatkan elemen DOM setelah login berhasil
        const appPages = document.querySelectorAll('.app-page');
        const navLinks = document.querySelectorAll('.nav-link'); 
        const viewProfileBtn = document.getElementById('view-profile-btn');
        const profileModal = document.getElementById('profile-modal');
        const reportFormModal = document.getElementById('report-form-modal');
        const modalCloseButtons = document.querySelectorAll('.modal .close-btn, #close-profile-btn');
        const carbonForm = document.getElementById('carbon-calculator-form');
        const wasteFilter = document.getElementById('waste-filter');
        const newReportForm = document.getElementById('new-report-form');
        const reportModalTrigger = document.querySelector('.btn[data-modal="report-form"]');
        const quizOptionButtons = document.querySelectorAll('.quiz-option-btn');
        const challengeListItems = document.querySelectorAll('#challenge-list li');
        const claimChallengeBtn = document.getElementById('claim-challenge-btn');
        const userReportsList = document.getElementById('user-reports-list');
        const ruteSimBtn = document.getElementById('rute-sim-btn');
        const ruteLoadingIndicator = document.getElementById('rute-loading-indicator');
        const instagramFeedDiv = document.getElementById('instagram-feed-mock');
        
        
        // --- Setup Peta: Pastikan gambar peta ada ---
        if (!mapImageElement) {
            mapImageElement = document.createElement('img');
            mapImageElement.id = 'dynamic-map-image';
            mapImageElement.classList.add('map-view-image');
            mapImageElement.alt = 'Peta Simulasi Lokasi Sampah';
            if(mapResultsDiv) mapResultsDiv.insertBefore(mapImageElement, mapResultsDiv.firstChild); 
        }

        // --- FUNGSI MODAL ---
        function toggleModal(modal, show) {
            if (!modal) return;
            modal.style.display = show ? 'flex' : 'none'; 
            if (show && modal.id === 'profile-modal') {
                 updateProfileModalUI();
            }
        }
        
        // --- FUNGSI NAVIGASI ---
        function navigateToPage(targetId) {
            appPages.forEach(page => {
                page.classList.remove('active');
                page.classList.add('hidden');
            });
            
            const targetPage = document.getElementById(targetId);
            if (!targetPage) return; 

            targetPage.classList.remove('hidden');
            targetPage.classList.add('active');

            document.querySelectorAll('.nav-link').forEach(link => { link.classList.remove('active'); }); 
            const activeNav = document.querySelector(`.nav-link[data-target="${targetId}"]`);
            if (activeNav) { activeNav.classList.add('active'); }
            
            if (targetId === 'community-page') {
                renderUserReports();
                renderInstagramFeed(); 
            } else if (targetId === 'calculator-page') {
                renderCarbonResult(userData.carbonResult);
            } else if (targetId === 'map-page') {
                 if (wasteFilter) renderLocations(wasteFilter.value); 
            }
        }

        // --- Event Listeners Navigasi & Modal ---
        if(viewProfileBtn) viewProfileBtn.onclick = () => toggleModal(profileModal, true);
        if(reportModalTrigger) reportModalTrigger.onclick = () => toggleModal(reportFormModal, true);

        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                navigateToPage(e.currentTarget.getAttribute('data-target'));
            });
        });
        document.querySelectorAll('.quick-card').forEach(card => {
             card.addEventListener('click', (e) => {
                e.preventDefault();
                navigateToPage(e.currentTarget.getAttribute('data-target'));
            });
        });

        modalCloseButtons.forEach(btn => {
            btn.onclick = (e) => {
                e.stopPropagation();
                toggleModal(profileModal, false);
                toggleModal(reportFormModal, false);
            };
        });
        
        // ----------------------------------------------------
        // 3. LOGIKA INTERNAL DASHBOARD (Daur ulang dari versi sebelumnya)
        // ----------------------------------------------------

        // A. LOGIKA PROFIL (Modal)
        function updateProfileModalUI() {
            const currentPoints = userData.points;
            const targetPoints = 1000;
            const progressPercent = Math.min(100, (currentPoints / targetPoints) * 100);
            
            const userPointsEl = document.getElementById('user-points');
            const progressBarEl = document.getElementById('badge-progress-bar');
            const usernameModalEl = document.getElementById('username-profile-modal');
            const profilePicEl = document.getElementById('profile-picture-modal');
            
            if (userPointsEl) userPointsEl.textContent = `${currentPoints} Poin`;
            if (progressBarEl) progressBarEl.style.width = `${progressPercent}%`;
            if (usernameModalEl) usernameModalEl.textContent = currentUsername;
            
            if (profilePicEl) {
                const initials = currentUsername.toUpperCase().substring(0, 2);
                profilePicEl.src = `https://via.placeholder.com/150/4CAF50/ffffff?text=${initials}`;
            }
        }

        // B. LOGIKA CALCULATOR KARBON
        function calculateCarbonFootprint(transportasi_km, listrik_kwh, daging_porsi_minggu) {
            const FACTOR_TRANSPORT = 0.15; // kg CO2e per km
            const FACTOR_LISTRIK = 0.85;   // kg CO2e per kWh
            const FACTOR_MEAT = 1.5;      // kg CO2e per porsi/minggu (simulasi)

            const total_carbon = (transportasi_km * 30 * FACTOR_TRANSPORT) + 
                                 (listrik_kwh * FACTOR_LISTRIK) + 
                                 (daging_porsi_minggu * 4 * FACTOR_MEAT);

            let status = (total_carbon < 150) ? "Luar Biasa!" : (total_carbon <= 400) ? "Cukup Baik." : "Waspada!";
            let advice = (total_carbon < 150) ? "Pertahankan kebiasaan hijau Anda." : (total_carbon <= 400) ? "Coba kurangi konsumsi daging merah atau beralih ke transportasi umum lebih sering." : "Fokus pada pengurangan perjalanan dengan mobil atau hemat listrik di rumah.";

            return { value: total_carbon.toFixed(2), status: status, advice: advice };
        }

        function renderCarbonResult(result) {
            const carbonResultBox = document.getElementById('carbon-result');
            if (!carbonResultBox || parseFloat(result.value) === 0) {
                if (carbonResultBox) carbonResultBox.classList.add('hidden');
                return;
            }
            
            const totalCarbon = parseFloat(result.value);
            const highTarget = 600; 
            const progressPercent = Math.min(100, (totalCarbon / highTarget) * 100);

            document.getElementById('carbon-value').textContent = `${result.value} kg CO2e`;
            document.getElementById('carbon-status').textContent = result.status;
            document.getElementById('carbon-advice').textContent = result.advice;
            
            const carbonProgress = document.getElementById('carbon-progress');
            if (carbonProgress) {
                carbonProgress.style.width = `${progressPercent}%`;
                carbonResultBox.classList.remove('hidden');
                carbonProgress.style.backgroundColor = (totalCarbon > 400) ? '#d32f2f' : GREEN_COLOR_HEX; 
            }
        }

        if (carbonForm) {
            carbonForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const transport_val = parseFloat(document.getElementById('transportasi').value);
                const listrik_val = parseFloat(document.getElementById('listrik').value);
                const meat_val = parseFloat(document.getElementById('meat-servings').value);
                
                const result = calculateCarbonFootprint(transport_val, listrik_val, meat_val);
                userData.carbonResult = result;
                saveUserData();
                renderCarbonResult(result);
                alert(`Jejak Karbon Anda: ${result.value} kg CO2e/bulan.`);
            });
        }
        
        // C. LOGIKA PETA & LOKASI
        function getRandomDistance(min, max) { return (Math.random() * (max - min) + min).toFixed(1); }

        function renderLocations(filterType) {
            let filteredLocations = locationsWithCoords.filter(loc => filterType === 'all' || loc.type === filterType);
            
            if (mapImageElement) mapImageElement.src = MOCK_MAP_IMAGES[filterType] || MOCK_MAP_IMAGES['all'];
            
            if (!mapResultsDiv) return;

            const locationListHtml = filteredLocations.map(loc => `
                <div class="location-item card-stable" style="margin-top: 10px; padding: 15px;">
                    <div class="location-info">
                        <h4><i class="fas fa-map-marker-alt" style="color:#${loc.color};"></i> ${loc.name}</h4>
                        <p class="small-text">Dapat menerima: ${loc.tags.join(', ')}</p>
                    </div>
                    <span class="location-distance">${getRandomDistance(0.5, 10)} km</span>
                </div>
            `).join('');

            const oldList = mapResultsDiv.querySelectorAll('.location-item');
            oldList.forEach(item => item.remove());
            
            mapResultsDiv.insertAdjacentHTML('beforeend', locationListHtml);
        }

        if(wasteFilter) {
            wasteFilter.addEventListener('change', (e) => {
                renderLocations(e.target.value);
            });
        }
        
        // Simulasi Rute
        if (ruteSimBtn && ruteLoadingIndicator) {
            ruteSimBtn.onclick = (e) => {
                e.preventDefault();
                ruteLoadingIndicator.classList.remove('hidden');
                ruteSimBtn.disabled = true;
                
                setTimeout(() => {
                    ruteLoadingIndicator.classList.add('hidden');
                    ruteSimBtn.disabled = false;
                    alert("Simulasi Rute Optimal Selesai! Rute terpendek ke 3 lokasi telah disiapkan.");
                }, 1500); 
            };
        }
        
        // D. LOGIKA KUIS HARIAN
        function loadRandomQuiz() {
            if (allQuizData.length === 0) return;
            
            const randomQuizIndex = Math.floor(Math.random() * allQuizData.length);
            currentQuiz = allQuizData[randomQuizIndex];
            
            const questionText = document.querySelector('#quiz-question .question-text');
            const optionsDiv = document.getElementById('quiz-options');
            const resultMsg = document.getElementById('quiz-result');
            
            if (!questionText || !optionsDiv || !resultMsg) return;

            questionText.textContent = currentQuiz.question;
            resultMsg.classList.add('hidden');
            
            Object.keys(currentQuiz.options).forEach(key => {
                const btn = optionsDiv.querySelector(`.quiz-option-btn[data-answer="${key}"]`);
                if (btn) {
                    btn.textContent = currentQuiz.options[key];
                    btn.classList.remove('correct', 'wrong');
                    btn.disabled = false;
                }
            });
        }
        
        function handleQuizAnswer(selectedAnswer) {
            if (!currentQuiz) return;

            const isCorrect = selectedAnswer === currentQuiz.answer;
            const resultMsg = document.getElementById('quiz-result');
            if (!resultMsg) return;

            document.querySelectorAll('.quiz-option-btn').forEach(btn => {
                const answerKey = btn.getAttribute('data-answer');
                btn.disabled = true;
                if (answerKey === currentQuiz.answer) {
                    btn.classList.add('correct');
                } else if (answerKey === selectedAnswer) {
                    btn.classList.add('wrong');
                }
            });

            if (isCorrect) {
                const points = currentQuiz.points;
                userData.points += points;
                saveUserData();
                resultMsg.textContent = `Jawaban BENAR! Anda mendapatkan ${points} Poin.`;
                resultMsg.style.backgroundColor = '#d4edda';
            } else {
                resultMsg.textContent = `Jawaban SALAH. Jawaban benar adalah ${currentQuiz.answer}.`;
                resultMsg.style.backgroundColor = '#f8d7da';
            }
            resultMsg.classList.remove('hidden');
            
            setTimeout(loadRandomQuiz, 3000);
        }

        quizOptionButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                handleQuizAnswer(e.target.getAttribute('data-answer'));
            });
        });
        
        // E. LOGIKA CHALLENGE
        function renderChallengeStatus() {
            if (!claimChallengeBtn) return;
            
            let allCompleted = true;
            let completedCount = 0;
            
            challengeListItems.forEach(li => {
                const day = li.getAttribute('data-day');
                const isCompleted = userData.challengeStatus && userData.challengeStatus[day] || false;
                const icon = li.querySelector('i');
                
                li.classList.toggle('completed', isCompleted);
                if (icon) icon.className = isCompleted ? 'fas fa-check-square' : 'far fa-square';
                
                if (isCompleted) {
                    completedCount++;
                } else {
                    allCompleted = false;
                }
            });
            
            claimChallengeBtn.disabled = !allCompleted;
            if (allCompleted) {
                claimChallengeBtn.textContent = 'Semua Selesai! Klik untuk Klaim Hadiah!';
            } else {
                claimChallengeBtn.textContent = `Selesaikan (${completedCount}/7) untuk Klaim Hadiah`;
            }
        }

        challengeListItems.forEach(li => {
            li.addEventListener('click', () => {
                const day = li.getAttribute('data-day');
                
                if (!userData.challengeStatus) {
                    userData.challengeStatus = {};
                }
                
                const isCompleted = userData.challengeStatus[day] || false;
                
                userData.challengeStatus[day] = !isCompleted;
                saveUserData();
                renderChallengeStatus();
            });
        });
        
        if (claimChallengeBtn) {
            claimChallengeBtn.onclick = () => {
                if (!claimChallengeBtn.disabled) {
                    const bonusPoints = 500;
                    userData.points += bonusPoints;
                    userData.challengeStatus = {}; 
                    saveUserData();
                    alert(`Selamat! Anda menyelesaikan tantangan dan mendapatkan ${bonusPoints} Poin!`);
                    renderChallengeStatus();
                }
            };
        }

        // F. LOGIKA KOMUNITAS & LAPORAN
        if (newReportForm) {
            newReportForm.addEventListener('submit', function(e) {
                e.preventDefault();
                
                const title = document.getElementById('report-title').value;
                const description = document.getElementById('report-description').value;
                const photoFile = document.getElementById('report-photo').files[0];
                
                const newReport = {
                    id: Date.now(),
                    title: title,
                    date: new Date().toLocaleDateString('id-ID'),
                    status: 'Pending',
                    description: description,
                    photo: photoFile ? photoFile.name : 'Tidak ada foto',
                    location: document.getElementById('report-location-mock').value
                };
                
                userData.reports.unshift(newReport); 
                userData.points += 100; 
                saveUserData();
                renderUserReports();
                
                toggleModal(reportFormModal, false);
                newReportForm.reset();
                alert(`Laporan berhasil dikirim dan 100 Poin ditambahkan!`);
            });
        }

        function renderUserReports() {
            if (!userReportsList) return;
            
            const reports = userData.reports || [];
            const noReportsMsg = document.getElementById('no-reports-msg');
            
            if (reports.length === 0) {
                if(noReportsMsg) noReportsMsg.style.display = 'block';
                userReportsList.innerHTML = '';
                if(noReportsMsg) userReportsList.appendChild(noReportsMsg);
                return;
            }
            
            if(noReportsMsg) noReportsMsg.style.display = 'none';
            userReportsList.innerHTML = reports.map(report => `
                <div class="report-item">
                    <div>
                        <h4>${report.title}</h4>
                        <p class="small-text">Dibuat: ${report.date} | Lokasi: ${report.location}</p>
                    </div>
                    <span class="report-status-badge status-${report.status.toLowerCase()}">
                        ${report.status}
                    </span>
                </div>
            `).join('');
        }

        function renderInstagramFeed() {
            if (!instagramFeedDiv) return;
            instagramFeedDiv.innerHTML = mockInstagramPosts.map(post => `
                <a href="${post.link}" target="_blank" class="instagram-post-mock" style="background-image: url('${post.imageUrl}'); background-size: cover; background-position: center;">
                    #${post.type}
                </a>
            `).join('');
        }
        
        
        // --- FINAL INISIALISASI DASHBOARD ---
        updateHeaderUI();
        loadRandomQuiz();
        renderChallengeStatus();
        
        // Atur halaman aktif ke 'home' saat dashboard dimuat.
        navigateToPage('home'); 
    }
});