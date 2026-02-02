import './style.css';
import '@fortawesome/fontawesome-free/css/all.min.css';

// --- UTILITIES ---
function getEl(id) { return document.getElementById(id); }

// Menampilkan Tanggal
const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
const dateEl = getEl('current-date');
if (dateEl) dateEl.innerText = new Date().toLocaleDateString('id-ID', options);

// --- UI UTILS (Modal & Toast) ---
window.showConfirm = function (message, onConfirm) {
    getEl('modal-msg').innerText = message;
    getEl('modal-confirm').classList.remove('hidden');

    // Setup Confirm Button
    const btn = getEl('modal-yes-btn');
    // Clone to remove old listeners
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);

    newBtn.addEventListener('click', () => {
        onConfirm();
        window.closeModal();
    });
}

window.closeModal = function () {
    getEl('modal-confirm').classList.add('hidden');
}

window.showToast = function (msg, type = 'info') {
    const toast = getEl('toast');
    const icon = getEl('toast-icon');
    const txt = getEl('toast-msg');

    txt.innerText = msg;

    // Reset base classes
    toast.className = "fixed bottom-5 right-5 z-50 px-5 py-3 rounded-lg shadow-xl flex items-center gap-3 border backdrop-blur-md transform transition-all duration-300";

    if (type === 'error') {
        toast.classList.add("bg-red-500", "text-white", "border-red-600");
        icon.className = "fas fa-exclamation-circle text-lg";
    } else if (type === 'success') {
        toast.classList.add("bg-green-500", "text-white", "border-green-600");
        icon.className = "fas fa-check-circle text-lg";
    } else {
        toast.classList.add("bg-gray-800", "text-white", "border-gray-700");
        icon.className = "fas fa-info-circle text-lg";
    }

    // Show
    setTimeout(() => {
        toast.classList.remove('translate-y-20', 'opacity-0');
    }, 10);

    // Hide after 3s
    setTimeout(() => {
        toast.classList.add('translate-y-20', 'opacity-0');
    }, 3000);
}

// --- 1. TIMER LOGIC ---
let timerInterval;
let timeLeft = 0; // dalam detik
let totalTime = 0;
let isRunning = false;

const inputMin = getEl('timer-min');
const inputSec = getEl('timer-sec');

window.validateTime = function (el) {
    if (el.value < 0) el.value = 0;
    if (el.id === 'timer-sec' && el.value > 59) el.value = 59;
    // Pad with zero if single digit
    if (el.value.length === 1) el.value = '0' + el.value;
}

function updateInputs(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    if (inputMin) inputMin.value = m;
    if (inputSec) inputSec.value = s;
}

function updateDisplay() {
    // Update UI Progress Bar only (inputs are updated manually in loop)
    const progressBar = getEl('timer-progress');
    if (!progressBar) return;

    if (totalTime > 0) {
        const percentage = ((totalTime - timeLeft) / totalTime) * 100;
        progressBar.style.width = `${percentage}%`;
    } else {
        progressBar.style.width = `0%`;
    }
}

window.setTimer = function (minutes) {
    stopTimer();
    timeLeft = minutes * 60;
    totalTime = timeLeft;
    updateInputs(timeLeft);
    updateDisplay();
    getEl('timer-status').innerText = "Siap Mulai";
    getEl('timer-status').className = "text-sm text-gray-500 mt-2";
}

window.toggleTimer = function () {
    if (isRunning) {
        stopTimer();
    } else {
        // Ambil nilai dari input saat ini
        const m = parseInt(inputMin.value) || 0;
        const s = parseInt(inputSec.value) || 0;
        const currentInputTime = (m * 60) + s;

        if (currentInputTime <= 0) return;

        // Jika input berubah drastis dari timeLeft yang tersimpan, anggap set baru
        // Atau jika timer belum pernah diset (totalTime 0)
        if (totalTime === 0 || Math.abs(timeLeft - currentInputTime) > 1) {
            timeLeft = currentInputTime;
            totalTime = timeLeft;
        }

        startTimer();
    }
}

function startTimer() {
    if (timeLeft <= 0) return;

    isRunning = true;
    inputMin.disabled = true;
    inputSec.disabled = true;

    getEl('btn-start').innerHTML = '<i class="fas fa-pause"></i> Jeda';
    getEl('btn-start').classList.remove('bg-primary');
    getEl('btn-start').classList.add('bg-yellow-500');
    getEl('timer-status').innerText = "Sedang Berjalan...";
    getEl('timer-status').className = "text-sm text-yellow-600 mt-2 animate-pulse";

    timerInterval = setInterval(() => {
        if (timeLeft > 0) {
            timeLeft--;
            updateInputs(timeLeft);
            updateDisplay();
        } else {
            playAlarm();
            stopTimer();
            getEl('timer-status').innerText = "Waktu Habis!";
            getEl('timer-status').className = "text-sm text-red-600 font-bold mt-2";
            inputMin.classList.add('text-red-500', 'animate-bounce');
            inputSec.classList.add('text-red-500', 'animate-bounce');
        }
    }, 1000);
}

function stopTimer() {
    isRunning = false;
    clearInterval(timerInterval);

    inputMin.disabled = false;
    inputSec.disabled = false;

    getEl('btn-start').innerHTML = '<i class="fas fa-play"></i> Lanjut';
    getEl('btn-start').classList.add('bg-primary');
    getEl('btn-start').classList.remove('bg-yellow-500');
    getEl('timer-status').innerText = "Dijeda / Ketik Waktu Baru";

    inputMin.classList.remove('text-red-500', 'animate-bounce');
    inputSec.classList.remove('text-red-500', 'animate-bounce');
}

window.resetTimer = function () {
    stopTimer();
    timeLeft = 0;
    totalTime = 0;
    inputMin.value = "00";
    inputSec.value = "00";
    updateDisplay();
    getEl('btn-start').innerHTML = '<i class="fas fa-play"></i> Mulai';
    getEl('timer-status').innerText = "Reset";
}

function playAlarm() {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.5, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
}

// --- 2. STUDENT PICKER LOGIC ---
const studentInput = getEl('student-names');
const saveStatusEl = getEl('save-status');
const groupInput = getEl('group-names-input'); // Reference to Group Tool input

// Load saved students on startup
let savedStudents = localStorage.getItem('guruStudents');
// Load backup (original full list)
let backupStudents = localStorage.getItem('guruStudentsBackup');

if (savedStudents && studentInput) {
    studentInput.value = savedStudents;
    if (groupInput) groupInput.value = savedStudents; // Sync to group tool
    updateStudentCount(savedStudents);
}

// Helper to update count
function updateStudentCount(text) {
    const count = text.split(/[\n,]+/).filter(s => s.trim().length > 0).length;
    getEl('student-count').innerText = count;
}

// Event Listener: User Manual Typing
if (studentInput) {
    studentInput.addEventListener('input', () => {
        saveStatusEl.innerHTML = '<i class="fas fa-sync fa-spin text-yellow-500"></i> Menyimpan...';

        const text = studentInput.value;
        // Saat user mengetik manual, kita update Current DAN Backup
        localStorage.setItem('guruStudents', text);
        localStorage.setItem('guruStudentsBackup', text);

        // Sync to Group Tool as well
        if (groupInput) groupInput.value = text;

        updateStudentCount(text);

        clearTimeout(window.saveTimeout);
        window.saveTimeout = setTimeout(() => {
            saveStatusEl.innerHTML = '<i class="fas fa-check-circle text-green-500"></i> Tersimpan Otomatis';
        }, 800);
    });
}

window.pickRandomStudent = function () {
    const raw = studentInput.value;
    // Split dan bersihkan array
    let names = raw.split(/[\n,]+/).map(s => s.trim()).filter(s => s.length > 0);

    if (names.length === 0) {
        // Cek apakah ada backup untuk di-restore?
        const backup = localStorage.getItem('guruStudentsBackup');
        if (backup && backup.trim().length > 0) {
            studentInput.value = backup;
            localStorage.setItem('guruStudents', backup);
            updateStudentCount(backup);
            window.showToast("Semua siswa telah terpilih! Daftar di-reset.", 'info');
        } else {
            window.showToast("Silakan masukkan nama siswa terlebih dahulu!", 'error');
        }
        return;
    }

    // Hide Input, Show Result
    getEl('picker-input-view').classList.add('hidden');
    getEl('picker-result-view').classList.remove('hidden');
    const resultEl = getEl('picked-name');

    // Animasi Acak
    let duration = 0;
    const interval = setInterval(() => {
        const randomName = names[Math.floor(Math.random() * names.length)];
        resultEl.innerText = randomName;
        resultEl.classList.remove('winner-anim');
        resultEl.style.color = '#9CA3AF';

        duration += 50;
        if (duration > 1500) {
            clearInterval(interval);

            // --- MENENTUKAN PEMENANG ---
            const winnerIndex = Math.floor(Math.random() * names.length);
            const winner = names[winnerIndex];

            resultEl.innerText = winner;
            resultEl.style.color = '#EC4899';
            resultEl.classList.add('winner-anim');

            // --- LOGIKA PENGHAPUSAN OTOMATIS ---
            // Hapus pemenang dari array
            names.splice(winnerIndex, 1);

            // Update tampilan textarea dengan sisa siswa
            const newText = names.join('\n');
            studentInput.value = newText;

            // Update LocalStorage (Hanya Current, Backup jangan diubah)
            localStorage.setItem('guruStudents', newText);
            updateStudentCount(newText);

            // Cek jika habis, siapkan pesan untuk reset nanti
            if (names.length === 0) {
                setTimeout(() => {
                    window.showToast("Siswa terakhir! Daftar akan reset setelah ini.", 'info');
                }, 1000);
            }
        }
    }, 50);
}

window.backToPickerInput = function () {
    // Cek apakah daftar kosong saat kembali
    const raw = studentInput.value;
    const names = raw.split(/[\n,]+/).map(s => s.trim()).filter(s => s.length > 0);

    if (names.length === 0) {
        // Restore otomatis dari backup
        const backup = localStorage.getItem('guruStudentsBackup');
        if (backup) {
            studentInput.value = backup;
            localStorage.setItem('guruStudents', backup);
            updateStudentCount(backup);
            window.showToast("Daftar siswa telah di-reset ke semula.", 'success');
        }
    }

    getEl('picker-result-view').classList.add('hidden');
    getEl('picker-input-view').classList.remove('hidden');
}

// --- 3. NOTES LOGIC (LocalStorage) ---
let notes = JSON.parse(localStorage.getItem('guruNotes')) || [];

function renderNotes() {
    const list = getEl('notes-list');
    if (!list) return;
    list.innerHTML = '';

    if (notes.length === 0) {
        list.innerHTML = '<li class="text-center text-gray-400 text-sm py-4">Belum ada catatan.</li>';
        return;
    }

    notes.forEach((note, index) => {
        const li = document.createElement('li');
        li.className = "flex items-center justify-between bg-gray-50 p-2 rounded hover:bg-gray-100 transition group";
        li.innerHTML = `
            <div class="flex items-center gap-2 overflow-hidden">
                <input type="checkbox" ${note.done ? 'checked' : ''} 
                    onchange="toggleNote(${index})" 
                    class="w-4 h-4 text-accent rounded border-gray-300 focus:ring-accent cursor-pointer">
                <span class="text-sm truncate ${note.done ? 'line-through text-gray-400' : 'text-gray-700'}">${note.text}</span>
            </div>
            <button onclick="deleteNote(${index})" class="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition px-2">
                <i class="fas fa-times"></i>
            </button>
        `;
        list.appendChild(li);
    });
}

window.addNote = function () {
    const input = getEl('note-input');
    const text = input.value.trim();
    if (!text) return;

    notes.unshift({ text: text, done: false });
    saveNotes();
    input.value = '';
    renderNotes();
}

window.handleNoteEnter = function (e) {
    if (e.key === 'Enter') window.addNote();
}

window.toggleNote = function (index) {
    notes[index].done = !notes[index].done;
    saveNotes();
    renderNotes();
}

window.deleteNote = function (index) {
    notes.splice(index, 1);
    saveNotes();
    renderNotes();
}

window.clearCompletedNotes = function () {
    const initialLength = notes.length;
    notes = notes.filter(n => !n.done);

    if (notes.length === initialLength) {
        window.showToast("Tidak ada catatan selesai untuk dihapus.", 'info');
    } else {
        saveNotes();
        renderNotes();
        window.showToast("Catatan selesai telah dibersihkan.", 'success');
    }
}

function saveNotes() {
    localStorage.setItem('guruNotes', JSON.stringify(notes));
}

renderNotes();

// --- 4. GRADE RECAP LOGIC ---
let gradeList = JSON.parse(localStorage.getItem('guruGrades')) || [];
let editingIndex = -1;

function renderGrades() {
    // Sort data A-Z
    gradeList.sort((a, b) => a.name.localeCompare(b.name, 'id', { sensitivity: 'base' }));

    const container = getEl('grades-table');
    const tbody = getEl('grades-list-body');
    const emptyMsg = getEl('empty-grades-msg');
    const avgDisplay = getEl('class-avg');
    const countDisplay = getEl('student-count-grade');
    const predikatDisplay = getEl('class-predikat');

    if (!tbody) return;

    tbody.innerHTML = '';

    if (gradeList.length === 0) {
        container.classList.add('hidden');
        emptyMsg.classList.remove('hidden');
        avgDisplay.innerText = '-';
        countDisplay.innerText = '0';
        predikatDisplay.innerText = '';
        return;
    }

    container.classList.remove('hidden');
    emptyMsg.classList.add('hidden');

    let totalScore = 0;

    gradeList.forEach((item, index) => {
        totalScore += parseFloat(item.score);
        const tr = document.createElement('tr');
        const subject = item.subject || '-';
        const desc = item.desc || '-';
        const note = item.note || '-';

        if (index === editingIndex) {
            // MODE EDIT
            tr.className = "bg-yellow-50";
            tr.innerHTML = `
                <td class="p-2 pl-3 flex-[2]">
                    <input type="text" id="edit-name-${index}" value="${item.name}" class="w-full border border-yellow-300 rounded px-2 py-1 text-xs focus:ring-2 focus:ring-yellow-400 focus:outline-none" placeholder="Nama" onkeypress="handleEditEnter(event, ${index})">
                </td>
                    <td class="p-2 flex-1 hidden md:table-cell">
                    <input type="text" id="edit-subject-${index}" value="${subject === '-' ? '' : subject}" class="w-full border border-yellow-300 rounded px-2 py-1 text-xs focus:ring-2 focus:ring-yellow-400 focus:outline-none" placeholder="Mapel" onkeypress="handleEditEnter(event, ${index})">
                </td>
                    <td class="p-2 flex-1">
                    <input type="text" id="edit-note-${index}" value="${note === '-' ? '' : note}" class="w-full border border-yellow-300 rounded px-2 py-1 text-xs focus:ring-2 focus:ring-yellow-400 focus:outline-none" placeholder="Catatan" onkeypress="handleEditEnter(event, ${index})">
                </td>
                <td class="p-2 w-14 text-center">
                    <input type="number" id="edit-score-${index}" value="${item.score}" class="w-full border border-yellow-300 rounded px-2 py-1 text-xs text-center focus:ring-2 focus:ring-yellow-400 focus:outline-none" onkeypress="handleEditEnter(event, ${index})">
                </td>
                <td class="p-2 w-16 text-right pr-3 flex justify-end gap-2 items-center h-full">
                    <button onclick="saveEdit(${index})" class="text-green-600 hover:text-green-800 transition" title="Simpan">
                        <i class="fas fa-check"></i>
                    </button>
                    <button onclick="cancelEdit()" class="text-red-400 hover:text-red-600 transition" title="Batal">
                        <i class="fas fa-times"></i>
                    </button>
                </td>
            `;
        } else {
            // MODE TAMPIL BIASA
            tr.className = "hover:bg-yellow-50/50 transition group";

            let scoreColor = "text-gray-600";
            if (item.score < 70) scoreColor = "text-red-500 font-medium";
            else if (item.score >= 90) scoreColor = "text-green-600 font-medium";

            tr.innerHTML = `
                <td class="p-2 pl-3 flex-[2] truncate max-w-[100px]" title="${item.name}">
                    <div class="font-medium">${item.name}</div>
                    <div class="text-[10px] text-gray-400 md:hidden">${subject}</div>
                </td>
                <td class="p-2 flex-1 text-xs text-gray-500 truncate max-w-[70px] hidden md:table-cell" title="${subject}">${subject}</td>
                <td class="p-2 flex-1 text-xs text-gray-500 truncate max-w-[70px]" title="${note}">${note}</td>
                <td class="p-2 w-14 text-center ${scoreColor}">${item.score}</td>
                <td class="p-2 w-16 text-right pr-3 flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition">
                    <button onclick="startEdit(${index})" class="text-blue-400 hover:text-blue-600" title="Edit">
                        <i class="fas fa-pen"></i>
                    </button>
                    <button onclick="deleteGrade(${index})" class="text-gray-300 hover:text-red-500" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
        }
        tbody.appendChild(tr);
    });

    const count = gradeList.length;
    const avg = totalScore / count;

    countDisplay.innerText = count;
    avgDisplay.innerText = avg.toFixed(1);

    if (avg >= 90) { predikatDisplay.innerText = "A (Unggul)"; predikatDisplay.className = "text-[10px] font-bold text-green-600 mb-1"; }
    else if (avg >= 80) { predikatDisplay.innerText = "B (Baik)"; predikatDisplay.className = "text-[10px] font-bold text-blue-600 mb-1"; }
    else if (avg >= 70) { predikatDisplay.innerText = "C (Cukup)"; predikatDisplay.className = "text-[10px] font-bold text-yellow-600 mb-1"; }
    else { predikatDisplay.innerText = "D (Kurang)"; predikatDisplay.className = "text-[10px] font-bold text-red-500 mb-1"; }
}

window.startEdit = function (index) {
    editingIndex = index;
    renderGrades();
    setTimeout(() => {
        const el = document.getElementById(`edit-name-${index}`);
        if (el) {
            el.focus();
            const val = el.value;
            el.value = '';
            el.value = val;
        }
    }, 50);
}

window.cancelEdit = function () {
    editingIndex = -1;
    renderGrades();
}

window.saveEdit = function (index) {
    const nameInput = document.getElementById(`edit-name-${index}`);
    const subjectInput = document.getElementById(`edit-subject-${index}`);
    const noteInput = document.getElementById(`edit-note-${index}`);
    const scoreInput = document.getElementById(`edit-score-${index}`);

    const newName = nameInput.value.trim();
    const newSubject = subjectInput.value.trim() || '-';
    const newNote = noteInput.value.trim() || '-';
    const newScore = parseFloat(scoreInput.value);

    if (!newName) {
        window.showToast("Nama tidak boleh kosong", 'error');
        return;
    }
    // Allow empty score/0
    const finalScore = isNaN(newScore) ? 0 : newScore;
    if (finalScore < 0 || finalScore > 100) {
        window.showToast("Nilai harus 0-100", 'error');
        return;
    }

    gradeList[index].name = newName;
    gradeList[index].subject = newSubject;
    gradeList[index].note = newNote;
    gradeList[index].score = finalScore;

    editingIndex = -1;
    saveGrades();
    renderGrades();
    window.showToast("Data berhasil diperbarui", 'success');
}

window.handleEditEnter = function (e, index) {
    if (e.key === 'Enter') window.saveEdit(index);
}

window.addStudentGrade = function () {
    const nameInput = getEl('input-student-name');
    const subjectInput = getEl('input-student-subject');
    const noteInput = getEl('input-student-note');
    const scoreInput = getEl('input-student-score');

    const name = nameInput.value.trim();
    const subject = subjectInput.value.trim() || '-';
    const note = noteInput.value.trim() || '-';

    let score = parseFloat(scoreInput.value);

    if (!name) {
        window.showToast("Mohon isi nama siswa.", 'error');
        return;
    }

    if (isNaN(score)) {
        score = 0;
    }

    if (score < 0 || score > 100) {
        window.showToast("Mohon isi nilai antara 0 - 100.", 'error');
        return;
    }

    gradeList.push({ name, subject, note, score });
    saveGrades();

    nameInput.value = '';
    scoreInput.value = '';
    noteInput.value = '';

    nameInput.focus();

    renderGrades();
    window.showToast("Nilai berhasil ditambahkan", 'success');
}

window.deleteGrade = function (index) {
    if (index === editingIndex) {
        window.cancelEdit();
        return;
    }

    window.showConfirm(`Hapus nilai siswa ${gradeList[index].name}?`, () => {
        gradeList.splice(index, 1);
        if (editingIndex > index) editingIndex--;
        saveGrades();
        renderGrades();
        window.showToast("Data dihapus.", 'success');
    });
}

window.clearAllGrades = function () {
    if (gradeList.length > 0) {
        window.showConfirm("Yakin ingin menghapus SEMUA data nilai?", () => {
            gradeList = [];
            editingIndex = -1;
            saveGrades();
            renderGrades();
            window.showToast("Semua data berhasil direset.", 'success');
        });
    } else {
        window.showToast("Data sudah kosong.", 'info');
    }
}

function saveGrades() {
    localStorage.setItem('guruGrades', JSON.stringify(gradeList));
}

window.handleGradeEnter = function (e) {
    if (e.key === 'Enter') window.addStudentGrade();
}

renderGrades();

// --- 5. GROUP RANDOMIZER LOGIC (NEW) ---
window.generateGroups = function () {
    const input = getEl('group-names-input');
    const countInput = getEl('group-count');

    const raw = input.value;
    let names = raw.split(/[\n,]+/).map(s => s.trim()).filter(s => s.length > 0);
    const numGroups = parseInt(countInput.value);

    if (names.length === 0) {
        window.showToast("Tidak ada nama siswa untuk dibagi!", 'error');
        return;
    }
    if (numGroups < 2) {
        window.showToast("Minimal buat 2 kelompok.", 'error');
        return;
    }
    if (names.length < numGroups) {
        window.showToast(`Jumlah siswa (${names.length}) kurang dari jumlah kelompok (${numGroups}).`, 'error');
        return;
    }

    // Shuffle algorithm (Fisher-Yates)
    for (let i = names.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [names[i], names[j]] = [names[j], names[i]];
    }

    // Distribute
    const groups = Array.from({ length: numGroups }, () => []);
    names.forEach((name, index) => {
        groups[index % numGroups].push(name);
    });

    // Render
    const container = getEl('group-results-container');
    const emptyMsg = getEl('group-empty-msg');
    container.innerHTML = '';
    container.classList.remove('hidden');
    emptyMsg.classList.add('hidden');

    // Add Toolbar for Re-roll
    const toolbar = document.createElement('div');
    toolbar.className = "col-span-1 sm:col-span-2 flex justify-between items-center mb-2 pb-2 border-b border-purple-200";
    toolbar.innerHTML = `
        <span class="text-xs font-bold text-purple-700">Hasil Pembagian (${names.length} Siswa):</span>
        <button onclick="generateGroups()" class="text-xs bg-white border border-purple-300 text-purple-600 px-3 py-1 rounded hover:bg-purple-50 transition shadow-sm flex items-center gap-1">
            <i class="fas fa-sync-alt"></i> Acak Ulang
        </button>
    `;
    container.appendChild(toolbar);

    groups.forEach((group, i) => {
        const div = document.createElement('div');
        div.className = "bg-white p-3 rounded-lg border border-purple-200 shadow-sm hover:shadow-md transition";

        let listHtml = `<ul class="list-disc list-inside text-xs text-gray-600 space-y-1">`;
        group.forEach(n => {
            listHtml += `<li>${n}</li>`;
        });
        listHtml += `</ul>`;

        div.innerHTML = `
            <h4 class="font-bold text-sm text-purple-600 mb-2 border-b border-purple-100 pb-1 flex justify-between">
                Kelompok ${i + 1} <span class="text-xs text-gray-400 font-normal bg-gray-100 px-2 rounded-full">${group.length}</span>
            </h4>
            ${listHtml}
        `;
        container.appendChild(div);
    });

    window.showToast(`Berhasil mengacak menjadi ${numGroups} kelompok.`, 'success');
}

window.clearGroups = function () {
    const container = getEl('group-results-container');
    const emptyMsg = getEl('group-empty-msg');
    container.innerHTML = '';
    container.classList.add('hidden');
    emptyMsg.classList.remove('hidden');
}
