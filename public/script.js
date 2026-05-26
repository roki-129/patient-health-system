// API Base URL - Dynamic based on current host
const API_BASE = window.location.protocol + '//' + window.location.hostname + ':3000/api';

// State
let selectedSymptoms = [];
let allSymptoms = [];
let domReady = false;

// DOM Elements
let diagnoseForm;
let symptomInput;
let addSymptomBtn;
let symptomSuggestions;
let selectedSymptomsContainer;
let resultsContainer;
let emptyState;
let printResultsBtn;
let resetBtn;

// Wait for DOM to be ready
window.addEventListener('DOMContentLoaded', initializePage);

function initializePage() {
    console.log('Page loaded, initializing...');
    
    // Get all DOM elements
    diagnoseForm = document.getElementById('diagnoseForm');
    symptomInput = document.getElementById('symptomInput');
    addSymptomBtn = document.getElementById('addSymptomBtn');
    symptomSuggestions = document.getElementById('symptomSuggestions');
    selectedSymptomsContainer = document.getElementById('selectedSymptoms');
    resultsContainer = document.getElementById('resultsContainer');
    emptyState = document.getElementById('emptyState');
    printResultsBtn = document.getElementById('printResultsBtn');
    resetBtn = document.getElementById('resetBtn');

    // Verify all elements exist
    const missingElements = [];
    if (!diagnoseForm) missingElements.push('diagnoseForm');
    if (!symptomInput) missingElements.push('symptomInput');
    if (!addSymptomBtn) missingElements.push('addSymptomBtn');
    if (!resultsContainer) missingElements.push('resultsContainer');
    if (!emptyState) missingElements.push('emptyState');

    if (missingElements.length > 0) {
        console.error('Missing elements:', missingElements);
        return;
    }

    domReady = true;
    console.log('DOM ready, setting up listeners');
    
    // Setup event listeners
    diagnoseForm.addEventListener('submit', handleDiagnose);
    addSymptomBtn.addEventListener('click', addSymptom);
    symptomInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addSymptom();
        }
    });
    symptomInput.addEventListener('input', handleSymptomInput);
    if (printResultsBtn) printResultsBtn.addEventListener('click', printResults);
    if (resetBtn) resetBtn.addEventListener('click', resetForm);

    // Load symptoms
    loadSymptoms();
}

// Load all symptoms
async function loadSymptoms() {
    try {
        console.log('Loading symptoms from API...');
        const response = await fetch(`${API_BASE}/symptoms`);
        allSymptoms = await response.json();
        console.log('Symptoms loaded:', allSymptoms.length);
    } catch (error) {
        console.error('Error loading symptoms:', error);
    }
}

// Handle symptom input
function handleSymptomInput(e) {
    const value = e.target.value.trim().toLowerCase();

    if (value.length === 0) {
        symptomSuggestions.classList.remove('active');
        return;
    }

    const filtered = allSymptoms.filter(symptom =>
        symptom.toLowerCase().includes(value) &&
        !selectedSymptoms.includes(symptom)
    );

    if (filtered.length > 0) {
        symptomSuggestions.innerHTML = filtered
            .slice(0, 8)
            .map(symptom => `
                <div class="suggestion-item" onclick="selectSymptomFromSuggestion('${symptom}')">
                    ${highlightMatch(symptom, value)}
                </div>
            `).join('');
        symptomSuggestions.classList.add('active');
    } else {
        symptomSuggestions.classList.remove('active');
    }
}

// Highlight search match
function highlightMatch(text, search) {
    const regex = new RegExp(`(${search})`, 'gi');
    return text.replace(regex, '<strong>$1</strong>');
}

// Select symptom from suggestion
function selectSymptomFromSuggestion(symptom) {
    selectedSymptoms.push(symptom);
    symptomInput.value = '';
    symptomSuggestions.classList.remove('active');
    renderSelectedSymptoms();
}

// Add symptom manually
function addSymptom() {
    const value = symptomInput.value.trim();

    if (value.length === 0) {
        alert('অনুগ্রহ করে একটি লক্ষণ প্রবেশ করুন');
        return;
    }

    if (selectedSymptoms.includes(value)) {
        alert('এই লক্ষণ ইতিমধ্যে যুক্ত করা হয়েছে');
        return;
    }

    selectedSymptoms.push(value);
    symptomInput.value = '';
    symptomSuggestions.classList.remove('active');
    renderSelectedSymptoms();
}

// Render selected symptoms
function renderSelectedSymptoms() {
    selectedSymptomsContainer.innerHTML = selectedSymptoms
        .map(symptom => `
            <div class="symptom-tag">
                <span>${symptom}</span>
                <button type="button" onclick="removeSymptom('${symptom}')">✕</button>
            </div>
        `).join('');
}

// Remove symptom
function removeSymptom(symptom) {
    selectedSymptoms = selectedSymptoms.filter(s => s !== symptom);
    renderSelectedSymptoms();
}

// Handle form submission (Diagnose)
async function handleDiagnose(e) {
    e.preventDefault();

    if (!domReady) {
        alert('পৃষ্ঠা এখনও লোড হচ্ছে, অপেক্ষা করুন');
        return;
    }

    if (selectedSymptoms.length === 0) {
        alert('অনুগ্রহ করে কমপক্ষে একটি লক্ষণ নির্বাচন করুন');
        return;
    }

    const patientName = document.getElementById('patientName').value;
    const age = document.getElementById('age').value;
    const gender = document.getElementById('gender').value;

    if (!patientName || !age || !gender) {
        alert('সমস্ত প্রয়োজনীয় তথ্য পূরণ করুন');
        return;
    }

    try {
        // Show loading state
        resultsContainer.style.display = 'block';
        const diagnosticResultsEl = document.getElementById('diagnosticResults');
        if (diagnosticResultsEl) {
            diagnosticResultsEl.innerHTML = '<p style="text-align: center; padding: 40px;">🔄 রোগ নির্ণয় করা হচ্ছে...</p>';
        }
        emptyState.style.display = 'none';

        console.log('Sending diagnosis request...');
        const response = await fetch(`${API_BASE}/diagnose`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                symptoms: selectedSymptoms,
                age: parseInt(age),
                gender
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('Got response:', data);

        // Display results
        displayResults(patientName, age, gender, data);
    } catch (error) {
        console.error('Error during diagnosis:', error);
        alert('রোগ নির্ণয়ে ত্রুটি হয়েছে। পুনরায় চেষ্টা করুন।');
        resultsContainer.style.display = 'none';
        emptyState.style.display = 'block';
    }
}

// Display results
function displayResults(patientName, age, gender, data) {
    console.log('Displaying results...');
    
    // Update diagnostic results only (don't replace the whole container)
    const diagnosticResultsEl = document.getElementById('diagnosticResults');
    
    let html = `
        <h3 style="color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px; margin-bottom: 20px;">
            রোগীর তথ্য
        </h3>
        <div style="background: #ecf0f1; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                <div><strong>নাম:</strong> ${patientName}</div>
                <div><strong>বয়স:</strong> ${age} বছর</div>
                <div><strong>লিঙ্গ:</strong> ${gender === 'male' ? 'পুরুষ' : 'মহিলা'}</div>
                <div><strong>লক্ষণ:</strong> ${selectedSymptoms.join(', ')}</div>
            </div>
        </div>

        <div class="diagnosis-main" style="background: #d4edda; padding: 20px; border-radius: 10px; border-left: 5px solid #28a745;">
            🩺 প্রাথমিক রোগ নির্ণয়: <strong>${data.diagnosis}</strong>
        </div>

        <div class="diagnosis-info" style="margin-top: 20px;">
            <div class="info-item">
                <strong>বর্ণনা:</strong>
                <p>${data.description || 'তথ্য উপলব্ধ নেই'}</p>
            </div>
            <div class="info-item">
                <strong>গুরুত্বপূর্ণতার স্তর:</strong>
                <p>${getSeverityLabel(data.severity)}</p>
            </div>
            <div class="info-item">
                <strong>আত্মবিশ্বাস স্তর:</strong>
                <div class="confidence-bar">
                    <div class="confidence-fill" style="width: ${data.confidence}%"></div>
                </div>
                <p>${data.confidence}%</p>
            </div>
        </div>
    `;

    if (diagnosticResultsEl) {
        diagnosticResultsEl.innerHTML = html;
    }

    // Display medicines
    const medicinesListEl = document.getElementById('medicinesList');
    const medicinesSectionEl = document.getElementById('medicinesSection');
    
    if (data.medicines && data.medicines.length > 0 && medicinesListEl && medicinesSectionEl) {
        let medicinesHtml = '';
        data.medicines.forEach(medicine => {
            medicinesHtml += `
                <div class="medicine-item">
                    <div class="medicine-name">💊 ${medicine.name}</div>
                    <div class="medicine-detail">
                        <span class="medicine-label">ডোজ:</span>
                        <span>${medicine.dosage}</span>
                    </div>
                    <div class="medicine-detail">
                        <span class="medicine-label">সময়কাল:</span>
                        <span>${medicine.duration}</span>
                    </div>
                    <div class="medicine-detail">
                        <span class="medicine-label">ধরন:</span>
                        <span>${medicine.type}</span>
                    </div>
                </div>
            `;
        });
        medicinesListEl.innerHTML = medicinesHtml;
        medicinesSectionEl.style.display = 'block';
    } else if (medicinesSectionEl) {
        medicinesSectionEl.style.display = 'none';
    }

    // Display advice
    const adviceTextEl = document.getElementById('adviceText');
    const adviceSectionEl = document.getElementById('adviceSection');
    
    if (data.advice && adviceTextEl && adviceSectionEl) {
        adviceTextEl.textContent = data.advice;
        adviceSectionEl.style.display = 'block';
    } else if (adviceSectionEl) {
        adviceSectionEl.style.display = 'none';
    }

    // Display warning
    const warningTextEl = document.getElementById('warningText');
    const warningSectionEl = document.getElementById('warningSection');
    
    if (data.warning && warningTextEl && warningSectionEl) {
        warningTextEl.textContent = data.warning;
        warningSectionEl.style.display = 'block';
    } else if (warningSectionEl) {
        warningSectionEl.style.display = 'none';
    }

    if (resultsContainer && emptyState) {
        resultsContainer.style.display = 'block';
        emptyState.style.display = 'none';
    }
    console.log('Results displayed successfully');
}

// Get severity label
function getSeverityLabel(severity) {
    const labels = {
        'হালকা': '🟢 হালকা',
        'মাঝারি': '🟡 মাঝারি',
        'গুরুতর': '🔴 গুরুতর'
    };
    return labels[severity] || severity;
}

// Print results
function printResults() {
    window.print();
}

// Reset form
function resetForm() {
    diagnoseForm.reset();
    selectedSymptoms = [];
    renderSelectedSymptoms();
    resultsContainer.style.display = 'none';
    emptyState.style.display = 'block';
    symptomInput.focus();
}
