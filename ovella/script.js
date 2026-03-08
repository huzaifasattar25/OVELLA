// ================= DATABASE =================
function getMedicines() {
    return JSON.parse(localStorage.getItem("medicines")) || [];
}
function saveMedicines(data) {
    localStorage.setItem("medicines", JSON.stringify(data));
}

// Ensure unique IDs for medicines to avoid indexing bugs
function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

// ================= MEDICINE FORM =================
const form = document.getElementById("medicineForm");
form.addEventListener("submit", function(e) {
    e.preventDefault();
    const medicine = {
        id: generateId(),
        name: document.getElementById("name").value,
        dose: document.getElementById("dose").value,
        pills: parseInt(document.getElementById("pills").value) || 0,
        time: document.getElementById("time").value,
        lastActionDate: null, 
        lastActionStatus: null 
    };
    const medicines = getMedicines();
    medicines.push(medicine);
    saveMedicines(medicines);
    loadDashboard();
    form.reset();
});

// ================= DASHBOARD LOGIC =================
function loadDashboard() {
    const medicines = getMedicines();
    const takenList = document.getElementById("takenList");
    const missedList = document.getElementById("missedList");
    const upcomingList = document.getElementById("upcomingList");

    takenList.innerHTML = "";
    missedList.innerHTML = "";
    upcomingList.innerHTML = "";

    const todayDate = new Date().toLocaleDateString();
    
    // Get current time in HH:MM format for comparison
    const now = new Date();
    const currentTime = now.getHours().toString().padStart(2,'0') + ":" + now.getMinutes().toString().padStart(2,'0');

    medicines.forEach((m) => {
        const li = document.createElement("li");
        
        // Formatted internal HTML
        const infoHtml = `<div class="med-info"><strong>${m.name} ${m.dose ? `(${m.dose})` : ''}</strong><span>⏰ ${m.time} | 💊 ${m.pills} left</span></div>`;
        const actionHtml = `<div class="med-actions"><button class="btn-take" onclick="handleDose('${m.id}', 'taken')"><i class="fa-solid fa-check"></i></button><button class="btn-skip" onclick="handleDose('${m.id}', 'skipped')"><i class="fa-solid fa-xmark"></i></button></div>`;

        // Check if action was taken today
        if (m.lastActionDate === todayDate) {
            li.innerHTML = infoHtml + `<div class="med-actions"><span style="color: var(--${m.lastActionStatus === 'taken' ? 'accent' : 'text-muted'})">${m.lastActionStatus.toUpperCase()}</span></div>`;
            takenList.appendChild(li);
        } else {
            // Needs action today. Is it past due?
            li.innerHTML = infoHtml + actionHtml;
            if (currentTime > m.time) {
                missedList.appendChild(li);
            } else {
                upcomingList.appendChild(li);
            }
        }
    });

    // Fallbacks if empty
    if(takenList.children.length === 0) takenList.innerHTML = "<li><span style='color:#64748b'>No medicines taken yet today.</span></li>";
    if(missedList.children.length === 0) missedList.innerHTML = "<li><span style='color:#64748b'>You are all caught up!</span></li>";
    if(upcomingList.children.length === 0) upcomingList.innerHTML = "<li><span style='color:#64748b'>No upcoming reminders today.</span></li>";
}

// ================= DOSE HANDLING =================
function handleDose(id, status) {
    let medicines = getMedicines();
    let mIndex = medicines.findIndex(med => med.id === id);
    if(mIndex === -1) return;

    let m = medicines[mIndex];
    m.lastActionDate = new Date().toLocaleDateString();
    m.lastActionStatus = status;

    if (status === 'taken' && m.pills > 0) {
        m.pills--;
    }

    if (m.pills === 0 && status === 'taken') {
        alert(`Warning: You are out of ${m.name}!`);
        // Optional: Remove it, or keep it so user can refill. We will keep it but it shows 0 pills.
    }

    saveMedicines(medicines);
    loadDashboard();
}

// Initialize Dashboard
loadDashboard();

// ================= REMINDER SYSTEM =================
setInterval(() => {
    const now = new Date();
    const currentTime = now.getHours().toString().padStart(2,'0') + ":" + now.getMinutes().toString().padStart(2,'0');
    const todayDate = new Date().toLocaleDateString();
    
    const medicines = getMedicines();
    let dashboardNeedsUpdate = false;

    medicines.forEach(m => {
        if(m.time === currentTime && m.lastActionDate !== todayDate) {
            alert("⏰ Reminder: It's time to take " + m.name);
        }
        // If an upcoming medicine just passed the current time, refresh dashboard to move it to "Missed"
        if(m.time === currentTime && m.lastActionDate !== todayDate) {
            dashboardNeedsUpdate = true;
        }
    });

    if(dashboardNeedsUpdate) loadDashboard();
}, 60000); // Check every minute

// ================= LIVE CALENDAR =================
let currentDate = new Date();

function renderCalendar() {
    const calendar = document.getElementById("calendar");
    calendar.innerHTML = "";

    const month = currentDate.getMonth();
    const year = currentDate.getFullYear();
    document.getElementById("monthYear").innerText = currentDate.toLocaleString("default", {month:"long", year:"numeric"});

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month+1, 0).getDate();

    // Empty slots for previous month
    for(let i=0; i<firstDay; i++) {
        const emptyDiv = document.createElement("div");
        calendar.appendChild(emptyDiv);
    }

    for(let day=1; day<=daysInMonth; day++) {
        const div = document.createElement("div");
        div.classList.add("day");
        
        const today = new Date();
        if(day === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
            div.classList.add("today");
        }

        div.innerText = day;
        // Simple click interaction for future tracking expansion
        div.addEventListener('click', () => {
            div.style.background = div.style.background === 'var(--accent)' ? '' : 'var(--accent)';
            div.style.color = div.style.background === 'var(--accent)' ? 'white' : '';
        });

        calendar.appendChild(div);
    }
}

function prevMonth(){ currentDate.setMonth(currentDate.getMonth()-1); renderCalendar(); }
function nextMonth(){ currentDate.setMonth(currentDate.getMonth()+1); renderCalendar(); }

renderCalendar();

// ================= EMERGENCY CHAT BOT =================
const chatContainer = document.getElementById("chatContainer");
const chatMessages = document.getElementById("chatMessages");
const userMessageInput = document.getElementById("userMessage");

function emergency() { 
    chatContainer.classList.remove("hidden");
    if(chatMessages.children.length === 0) {
        addMessage("bot", "Hello! I am MediBot. How can I assist you today? If this is a medical emergency, please call your local emergency line immediately.");
    }
}
function closeChat() { chatContainer.classList.add("hidden"); }

const faqAnswers = {
    sideEffects: "Common side effects for many medications include nausea, dizziness, or headache. Always report severe or allergic reactions to your doctor immediately.",
    interactions: "Avoid combining medications or supplements without asking your doctor. Grapefruit juice and alcohol frequently interact with prescriptions.",
    dosing: "Take your medicine exactly as prescribed. Do not crush or chew extended-release pills.",
    missedDose: "Generally, if you miss a dose, take it as soon as you remember. If it's close to your next dose, skip the missed one. Never double up.",
};

function faq(key) { addMessage("bot", faqAnswers[key]); }
function callDoctor() { addMessage("bot","Initiating call to your primary care physician... (Simulation)"); }

function handleEnter(e) {
    if(e.key === 'Enter') sendMessage();
}

function sendMessage() {
    const msg = userMessageInput.value.trim();
    if(!msg) return;
    
    addMessage("user", msg);
    userMessageInput.value = "";
    
    const lower = msg.toLowerCase();
    
    setTimeout(() => {
        if(lower.includes("side effect") || lower.includes("sick")) faq("sideEffects");
        else if(lower.includes("interaction") || lower.includes("food")) faq("interactions");
        else if(lower.includes("dose") || lower.includes("how much")) faq("dosing");
        else if(lower.includes("missed") || lower.includes("forgot")) faq("missedDose");
        else if(lower.includes("hello") || lower.includes("hi")) addMessage("bot", "Hello there! Do you have a question about your medication?");
        else addMessage("bot", "I'm a simple bot and might not understand that. You can use the quick buttons above or press 'Call Doctor' to speak with a human.");
    }, 500); // 500ms delay to simulate typing
}

function addMessage(sender, text) {
    const div = document.createElement("div");
    div.classList.add("msg", sender);
    div.innerHTML = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}