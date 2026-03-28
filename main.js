// Data Source (from provided file content)
const activityData = [
    { 
        stage: "읽기 전", 
        question: "표지를 보고 주인공의 마음을 맞춰보세요!", 
        colorClass: "badge-pink" 
    },
    { 
        stage: "읽기 중", 
        question: "주인공이 위기에 빠졌을 때 내 기분은?", 
        colorClass: "badge-yellow" 
    },
    { 
        stage: "읽기 후", 
        question: "나만의 뒷이야기를 상상해 그려보세요.", 
        colorClass: "badge-green" 
    }
];

const STORAGE_KEY = 'pictureBookActivities';

// DOM Elements
const activityContainer = document.getElementById('activity-container');
const btnSave = document.getElementById('btn-save');
const btnPrint = document.getElementById('btn-print');
const btnClear = document.getElementById('btn-clear');
const historyList = document.getElementById('history-list');
const currentDateEl = document.getElementById('current-date');
const studentNameInput = document.getElementById('student-name');
const toast = document.getElementById('toast');

// State
let currentId = null; 

// Initialization
function init() {
    renderCards();
    loadHistory();
    setCurrentDate();
}

function setCurrentDate() {
    const now = new Date();
    currentDateEl.innerText = now.toLocaleDateString('ko-KR', { 
        year: 'numeric', month: 'long', day: 'numeric' 
    });
}

function renderCards() {
    activityContainer.innerHTML = '';
    activityData.forEach((item, index) => {
        const card = document.createElement('div');
        card.className = 'activity-card float-anim';
        card.innerHTML = `
            <span class="stage-badge ${item.colorClass}">${item.stage}</span>
            <h3 class="card-question">${item.question}</h3>
            <textarea class="card-input-area" placeholder="여기에 생각을 적거나 그림을 그려보세요..." data-index="${index}"></textarea>
        `;
        activityContainer.appendChild(card);
    });

    // Add focus listeners to stop animation on focus (optional usability tweak)
    const textareas = document.querySelectorAll('textarea');
    textareas.forEach(ta => {
        ta.addEventListener('focus', () => {
            ta.closest('.activity-card').classList.remove('float-anim');
        });
        ta.addEventListener('blur', () => {
            if(ta.value.trim() === '') {
                ta.closest('.activity-card').classList.add('float-anim');
            }
        });
    });
}

// Actions
function saveRecord() {
    const name = studentNameInput.value.trim();
    if (!name) {
        alert("이름을 입력해주세요!");
        return;
    }

    const answers = [];
    document.querySelectorAll('.card-input-area').forEach(ta => {
        answers.push(ta.value);
    });

    const record = {
        id: currentId || Date.now(),
        date: new Date().toISOString(),
        name: name,
        answers: answers
    };

    const history = getHistory();
    
    if (currentId) {
        // Update existing
        const index = history.findIndex(h => h.id === currentId);
        if (index !== -1) history[index] = record;
    } else {
        // Create new
        history.push(record);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    
    showToast();
    loadHistory();
    currentId = record.id; // Set current ID to the saved one
}

function getHistory() {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

function loadHistory() {
    historyList.innerHTML = '';
    const history = getHistory();
    
    // Sort by newest first
    history.sort((a, b) => new Date(b.date) - new Date(a.date));

    history.forEach(item => {
        const li = document.createElement('li');
        li.className = 'history-item';
        li.innerHTML = `
            <span class="name">${item.name}</span>
            <span class="date">${new Date(item.date).toLocaleDateString()}</span>
            <button class="delete-btn" onclick="deleteRecord(event, ${item.id})">&times;</button>
        `;
        li.addEventListener('click', () => loadRecordToView(item));
        historyList.appendChild(li);
    });
}

function loadRecordToView(record) {
    currentId = record.id;
    studentNameInput.value = record.name;
    const textareas = document.querySelectorAll('.card-input-area');
    record.answers.forEach((ans, idx) => {
        if (textareas[idx]) {
            textareas[idx].value = ans;
            // Stop animation if has content
            textareas[idx].closest('.activity-card').classList.remove('float-anim');
        }
    });
}

window.deleteRecord = function(e, id) {
    e.stopPropagation(); // Prevent loading the record
    if(confirm('정말 삭제하시겠습니까?')) {
        let history = getHistory();
        history = history.filter(h => h.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
        
        if (currentId === id) {
            clearForm();
        }
        loadHistory();
    }
}

function clearForm() {
    currentId = null;
    studentNameInput.value = '';
    document.querySelectorAll('.card-input-area').forEach(ta => {
        ta.value = '';
        ta.closest('.activity-card').classList.add('float-anim');
    });
}

function showToast() {
    toast.classList.remove('hidden');
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 2000);
}

// Event Listeners
btnSave.addEventListener('click', saveRecord);
btnPrint.addEventListener('click', () => window.print());
btnClear.addEventListener('click', clearForm);

// Start
init();
