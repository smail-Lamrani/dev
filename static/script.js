// Coder Buddy Web Interface - JavaScript

// Store the current project folder name for download
let currentProjectFolder = null;

async function generateProject() {
    const promptInput = document.getElementById('prompt');
    const prompt = promptInput.value.trim();

    if (!prompt) {
        alert('Please enter a project description');
        return;
    }

    // Show loading state
    showStatus();
    setButtonLoading(true);

    try {
        const response = await fetch('/api/generate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ prompt })
        });

        const data = await response.json();

        if (data.success) {
            showResult(data);
        } else {
            showError(data.error || 'Unknown error occurred');
        }
    } catch (error) {
        showError(error.message || 'Failed to connect to server');
    } finally {
        setButtonLoading(false);
    }
}

function showStatus() {
    document.getElementById('status-section').classList.remove('hidden');
    document.getElementById('result-section').classList.add('hidden');
    document.getElementById('error-section').classList.add('hidden');

    // Animate progress bar
    let progress = 0;
    const progressBar = document.getElementById('progress');
    const statusText = document.getElementById('status-text');

    const messages = [
        '🧠 Planner Agent: Analyzing your request...',
        '📐 Architect Agent: Designing project structure...',
        '💻 Coder Agent: Writing code...',
        '📝 Generating files...',
        '✨ Finalizing project...'
    ];

    let msgIndex = 0;

    const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress > 95) progress = 95;
        progressBar.style.width = `${progress}%`;

        if (msgIndex < messages.length && progress > (msgIndex + 1) * 20) {
            statusText.textContent = messages[msgIndex];
            msgIndex++;
        }
    }, 500);

    // Store interval ID for cleanup
    window.statusInterval = interval;
}

function showResult(data) {
    // Clean up interval
    if (window.statusInterval) {
        clearInterval(window.statusInterval);
    }

    // Store the project folder for download
    currentProjectFolder = data.project_folder;

    // Complete progress bar
    document.getElementById('progress').style.width = '100%';

    setTimeout(() => {
        document.getElementById('status-section').classList.add('hidden');
        document.getElementById('result-section').classList.remove('hidden');

        const project = data.project;

        document.getElementById('project-name').textContent = project.name;
        document.getElementById('project-description').textContent = project.description;
        document.getElementById('project-techstack').textContent = project.techstack;

        // Populate features
        const featuresList = document.getElementById('features-list');
        featuresList.innerHTML = '';
        project.features.forEach(feature => {
            const li = document.createElement('li');
            li.textContent = feature;
            featuresList.appendChild(li);
        });

        // Populate files
        const filesList = document.getElementById('files-list');
        filesList.innerHTML = '';
        project.files.forEach(file => {
            const card = document.createElement('div');
            card.className = 'file-card';
            card.innerHTML = `
                <div class="file-path">📄 ${file.path}</div>
                <div class="file-purpose">${file.purpose}</div>
            `;
            filesList.appendChild(card);
        });
    }, 500);
}

function showError(message) {
    // Clean up interval
    if (window.statusInterval) {
        clearInterval(window.statusInterval);
    }

    document.getElementById('status-section').classList.add('hidden');
    document.getElementById('result-section').classList.add('hidden');
    document.getElementById('error-section').classList.remove('hidden');
    document.getElementById('error-message').textContent = message;
}

function setButtonLoading(loading) {
    const btn = document.getElementById('generate-btn');
    const btnText = btn.querySelector('.btn-text');
    const spinner = btn.querySelector('.spinner');

    btn.disabled = loading;

    if (loading) {
        btnText.textContent = 'Generating...';
        spinner.classList.remove('hidden');
    } else {
        btnText.textContent = '🚀 Generate Project';
        spinner.classList.add('hidden');
    }
}

function resetForm() {
    document.getElementById('status-section').classList.add('hidden');
    document.getElementById('result-section').classList.add('hidden');
    document.getElementById('error-section').classList.add('hidden');
    document.getElementById('prompt').value = '';
    document.getElementById('prompt').focus();
}

function downloadProject() {
    // Trigger download of the generated project ZIP
    if (currentProjectFolder) {
        window.location.href = `/api/download?folder=${encodeURIComponent(currentProjectFolder)}`;
    } else {
        window.location.href = '/api/download';
    }
}

// Allow Enter key to submit (with Ctrl/Cmd)
document.getElementById('prompt').addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        generateProject();
    }
});
