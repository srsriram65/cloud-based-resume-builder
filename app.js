/**
 * Cloud Resume Builder - Core Application & Backend REST API Sync Logic
 */

(function () {
    'use strict';

    // Key for localStorage persistence
    const STORAGE_KEY = 'resumeCraftData_v1';
    
    // Determine Backend API Endpoint (works for both http://localhost:5000 and direct file://)
    const API_URL = (window.location.protocol === 'file:') 
        ? 'http://localhost:5000/api/resume' 
        : '/api/resume';

    // Sample Profile Dataset
    const sampleData = {
        theme: 'theme-navy',
        personal: {
            fullName: 'Alex Morgan',
            title: 'Senior Full Stack Software Engineer',
            email: 'alex.morgan@example.com',
            phone: '+1 (555) 019-2834',
            location: 'San Francisco, CA',
            linkedin: 'linkedin.com/in/alexmorgan',
            github: 'github.com/alexmorgan'
        },
        summary: 'Accomplished software engineer with 6+ years of experience building resilient cloud-native web applications. Specialized in TypeScript, React, Node.js, and automated CI/CD pipelines. Proven track record of scaling high-throughput APIs and leading engineering teams to deliver user-centric software.',
        experience: [
            {
                id: 'exp-1',
                company: 'TechScale Solutions',
                position: 'Senior Software Engineer',
                dates: '2022 - Present',
                location: 'San Francisco, CA',
                description: 'Architected microservices processing 15M+ daily API requests with 99.99% uptime.\nLed cross-functional team of 6 engineers to migrate legacy monolith to AWS Lambda & Docker.\nReduced database query latency by 45% through Redis caching strategies.'
            },
            {
                id: 'exp-2',
                company: 'Innovate Labs',
                position: 'Full Stack Developer',
                dates: '2019 - 2022',
                location: 'Austin, TX',
                description: 'Developed real-time analytics dashboard using React, Tailwind CSS, and WebSockets.\nIntegrated Stripe payment workflows generating $2.4M in annual recurring revenue.\nAutomated end-to-end testing with Playwright, increasing code coverage to 92%.'
            }
        ],
        education: [
            {
                id: 'edu-1',
                institution: 'University of California, Berkeley',
                degree: 'B.S. in Computer Science',
                dates: '2015 - 2019',
                details: 'GPA: 3.8 / 4.0 • Magna Cum Laude • President of Web Development Club'
            }
        ],
        projects: [
            {
                id: 'proj-1',
                title: 'CloudTrace Monitoring SDK',
                tech: 'Go, Prometheus, Grafana, Docker',
                link: 'github.com/alexmorgan/cloudtrace',
                description: 'Open-source distributed tracing library for microservices with zero CPU overhead.'
            },
            {
                id: 'proj-2',
                title: 'AI Document Summarizer',
                tech: 'Python, FastAPI, OpenAI API, React',
                link: 'github.com/alexmorgan/doc-summarizer',
                description: 'SaaS application converting lengthy PDF reports into structured executive bullet points.'
            }
        ],
        skills: [
            {
                id: 'skill-1',
                category: 'Languages & Core',
                tags: 'JavaScript (ES6+), TypeScript, Python, Go, HTML5, CSS3, SQL'
            },
            {
                id: 'skill-2',
                category: 'Frameworks & Cloud',
                tags: 'React, Next.js, Node.js, Express, Tailwind CSS, AWS, Docker, Kubernetes, PostgreSQL, Git'
            }
        ]
    };

    // Application State initialization
    let state = loadLocalState() || JSON.parse(JSON.stringify(sampleData));
    let backendConnected = false;

    // DOM Elements Cache
    const DOM = {
        themeSelect: document.getElementById('themeSelect'),
        loadSampleBtn: document.getElementById('loadSampleBtn'),
        clearDataBtn: document.getElementById('clearDataBtn'),
        exportJsonBtn: document.getElementById('exportJsonBtn'),
        importJsonTrigger: document.getElementById('importJsonTrigger'),
        importJsonInput: document.getElementById('importJsonInput'),
        downloadPdfBtn: document.getElementById('downloadPdfBtn'),
        backendStatusBadge: document.getElementById('backendStatusBadge'),
        
        // Form Inputs
        inputFullName: document.getElementById('inputFullName'),
        inputTitle: document.getElementById('inputTitle'),
        inputEmail: document.getElementById('inputEmail'),
        inputPhone: document.getElementById('inputPhone'),
        inputLocation: document.getElementById('inputLocation'),
        inputLinkedin: document.getElementById('inputLinkedin'),
        inputGithub: document.getElementById('inputGithub'),
        inputSummary: document.getElementById('inputSummary'),

        // Form Item Lists
        experienceList: document.getElementById('experienceList'),
        educationList: document.getElementById('educationList'),
        projectsList: document.getElementById('projectsList'),
        skillsList: document.getElementById('skillsList'),

        // Add Buttons
        addExperienceBtn: document.getElementById('addExperienceBtn'),
        addEducationBtn: document.getElementById('addEducationBtn'),
        addProjectBtn: document.getElementById('addProjectBtn'),
        addSkillGroupBtn: document.getElementById('addSkillGroupBtn'),

        // Preview Elements
        previewFullName: document.getElementById('previewFullName'),
        previewTitle: document.getElementById('previewTitle'),
        previewEmail: document.getElementById('previewEmail'),
        previewEmailWrap: document.getElementById('previewEmailWrap'),
        previewPhone: document.getElementById('previewPhone'),
        previewPhoneWrap: document.getElementById('previewPhoneWrap'),
        previewLocation: document.getElementById('previewLocation'),
        previewLocationWrap: document.getElementById('previewLocationWrap'),
        previewLinkedin: document.getElementById('previewLinkedin'),
        previewLinkedinWrap: document.getElementById('previewLinkedinWrap'),
        previewGithub: document.getElementById('previewGithub'),
        previewGithubWrap: document.getElementById('previewGithubWrap'),
        previewSummary: document.getElementById('previewSummary'),
        previewSummarySection: document.getElementById('previewSummarySection'),
        
        // Preview Lists & Sections
        previewExperienceList: document.getElementById('previewExperienceList'),
        previewExperienceSection: document.getElementById('previewExperienceSection'),
        previewProjectsList: document.getElementById('previewProjectsList'),
        previewProjectsSection: document.getElementById('previewProjectsSection'),
        previewEducationList: document.getElementById('previewEducationList'),
        previewEducationSection: document.getElementById('previewEducationSection'),
        previewSkillsList: document.getElementById('previewSkillsList'),
        previewSkillsSection: document.getElementById('previewSkillsSection'),

        // Toast
        toast: document.getElementById('toast'),
        toastIcon: document.getElementById('toastIcon'),
        toastMessage: document.getElementById('toastMessage')
    };

    /**
     * Initialize Application & Backend Sync
     */
    async function init() {
        applyTheme(state.theme || 'theme-navy');
        renderEditor();
        renderPreview();
        bindEvents();

        // Attempt initial sync with REST API Backend
        await syncFromBackend();
    }

    /**
     * Backend REST API Functions
     */
    async function syncFromBackend() {
        try {
            const response = await fetch(API_URL, { method: 'GET' });
            if (response.ok) {
                const data = await response.json();
                if (data && data.personal) {
                    state = data;
                    applyTheme(state.theme || 'theme-navy');
                    renderEditor();
                    renderPreview();
                    saveLocalState();
                }
                updateBackendBadge(true);
            } else {
                updateBackendBadge(false);
            }
        } catch (err) {
            updateBackendBadge(false);
        }
    }

    let saveTimeout;
    function saveState() {
        saveLocalState();

        // Debounced REST API POST call to backend
        clearTimeout(saveTimeout);
        saveTimeout = setTimeout(async () => {
            try {
                const response = await fetch(API_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(state)
                });
                if (response.ok) {
                    updateBackendBadge(true);
                } else {
                    updateBackendBadge(false);
                }
            } catch (err) {
                updateBackendBadge(false);
            }
        }, 500);
    }

    function updateBackendBadge(isConnected) {
        backendConnected = isConnected;
        if (!DOM.backendStatusBadge) return;

        if (isConnected) {
            DOM.backendStatusBadge.innerHTML = `
                <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span class="text-emerald-400 font-medium">Backend Connected (REST API)</span>
            `;
        } else {
            DOM.backendStatusBadge.innerHTML = `
                <span class="w-2 h-2 rounded-full bg-amber-400"></span>
                <span class="text-amber-400 font-medium">Offline Mode (LocalStorage Active)</span>
            `;
        }
    }

    /**
     * LocalStorage Helper Functions
     */
    function saveLocalState() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
            console.error('Failed to save to localStorage:', e);
        }
    }

    function loadLocalState() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('Failed to load state from localStorage:', e);
            return null;
        }
    }

    /**
     * Theme Handler
     */
    function applyTheme(themeName) {
        document.body.classList.remove('theme-navy', 'theme-slate', 'theme-emerald', 'theme-executive');
        document.body.classList.add(themeName);
        state.theme = themeName;
        if (DOM.themeSelect) DOM.themeSelect.value = themeName;
        saveState();
    }

    /**
     * Render Editor Form Inputs from State
     */
    function renderEditor() {
        // Personal Details
        DOM.inputFullName.value = state.personal.fullName || '';
        DOM.inputTitle.value = state.personal.title || '';
        DOM.inputEmail.value = state.personal.email || '';
        DOM.inputPhone.value = state.personal.phone || '';
        DOM.inputLocation.value = state.personal.location || '';
        DOM.inputLinkedin.value = state.personal.linkedin || '';
        DOM.inputGithub.value = state.personal.github || '';

        // Summary
        DOM.inputSummary.value = state.summary || '';

        // Experience Dynamic Form Items
        renderExperienceFormItems();

        // Education Dynamic Form Items
        renderEducationFormItems();

        // Projects Dynamic Form Items
        renderProjectsFormItems();

        // Skills Dynamic Form Items
        renderSkillsFormItems();
    }

    /**
     * Render Dynamic Form Sections
     */
    function renderExperienceFormItems() {
        DOM.experienceList.innerHTML = '';
        state.experience.forEach((exp, index) => {
            const card = document.createElement('div');
            card.className = 'bg-slate-900/90 border border-slate-700/80 rounded-lg p-3 space-y-3 relative group';
            card.innerHTML = `
                <div class="flex justify-between items-center pb-2 border-b border-slate-800">
                    <span class="text-xs font-semibold text-blue-400">Position #${index + 1}</span>
                    <button type="button" class="delete-exp-btn text-slate-400 hover:text-red-400 text-xs transition" data-id="${exp.id}">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input type="text" placeholder="Company Name" value="${escapeHtml(exp.company)}" class="exp-company bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500" data-id="${exp.id}">
                    <input type="text" placeholder="Job Title" value="${escapeHtml(exp.position)}" class="exp-position bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500" data-id="${exp.id}">
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input type="text" placeholder="Dates (e.g. 2021 - Present)" value="${escapeHtml(exp.dates)}" class="exp-dates bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500" data-id="${exp.id}">
                    <input type="text" placeholder="Location (e.g. Remote / SF)" value="${escapeHtml(exp.location)}" class="exp-location bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500" data-id="${exp.id}">
                </div>
                <div>
                    <textarea rows="3" placeholder="Key responsibilities & accomplishments (one per line)..." class="exp-description w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500 resize-y" data-id="${exp.id}">${escapeHtml(exp.description)}</textarea>
                </div>
            `;
            DOM.experienceList.appendChild(card);
        });
    }

    function renderEducationFormItems() {
        DOM.educationList.innerHTML = '';
        state.education.forEach((edu, index) => {
            const card = document.createElement('div');
            card.className = 'bg-slate-900/90 border border-slate-700/80 rounded-lg p-3 space-y-3 relative group';
            card.innerHTML = `
                <div class="flex justify-between items-center pb-2 border-b border-slate-800">
                    <span class="text-xs font-semibold text-blue-400">Education #${index + 1}</span>
                    <button type="button" class="delete-edu-btn text-slate-400 hover:text-red-400 text-xs transition" data-id="${edu.id}">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input type="text" placeholder="Institution / University" value="${escapeHtml(edu.institution)}" class="edu-institution bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500" data-id="${edu.id}">
                    <input type="text" placeholder="Degree / Certificate" value="${escapeHtml(edu.degree)}" class="edu-degree bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500" data-id="${edu.id}">
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input type="text" placeholder="Dates (e.g. 2018 - 2022)" value="${escapeHtml(edu.dates)}" class="edu-dates bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500" data-id="${edu.id}">
                    <input type="text" placeholder="Honors / Details" value="${escapeHtml(edu.details)}" class="edu-details bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500" data-id="${edu.id}">
                </div>
            `;
            DOM.educationList.appendChild(card);
        });
    }

    function renderProjectsFormItems() {
        DOM.projectsList.innerHTML = '';
        state.projects.forEach((proj, index) => {
            const card = document.createElement('div');
            card.className = 'bg-slate-900/90 border border-slate-700/80 rounded-lg p-3 space-y-3 relative group';
            card.innerHTML = `
                <div class="flex justify-between items-center pb-2 border-b border-slate-800">
                    <span class="text-xs font-semibold text-blue-400">Project #${index + 1}</span>
                    <button type="button" class="delete-proj-btn text-slate-400 hover:text-red-400 text-xs transition" data-id="${proj.id}">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input type="text" placeholder="Project Title" value="${escapeHtml(proj.title)}" class="proj-title bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500" data-id="${proj.id}">
                    <input type="text" placeholder="Technologies Used" value="${escapeHtml(proj.tech)}" class="proj-tech bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500" data-id="${proj.id}">
                </div>
                <div>
                    <input type="text" placeholder="Project Link / URL" value="${escapeHtml(proj.link)}" class="proj-link w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500 mb-2" data-id="${proj.id}">
                    <textarea rows="2" placeholder="Brief project overview & achievements..." class="proj-description w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500 resize-y" data-id="${proj.id}">${escapeHtml(proj.description)}</textarea>
                </div>
            `;
            DOM.projectsList.appendChild(card);
        });
    }

    function renderSkillsFormItems() {
        DOM.skillsList.innerHTML = '';
        state.skills.forEach((skill, index) => {
            const card = document.createElement('div');
            card.className = 'bg-slate-900/90 border border-slate-700/80 rounded-lg p-3 space-y-2 relative group';
            card.innerHTML = `
                <div class="flex justify-between items-center pb-2 border-b border-slate-800">
                    <span class="text-xs font-semibold text-blue-400">Skill Category #${index + 1}</span>
                    <button type="button" class="delete-skill-btn text-slate-400 hover:text-red-400 text-xs transition" data-id="${skill.id}">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input type="text" placeholder="Category Name" value="${escapeHtml(skill.category)}" class="skill-category bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500" data-id="${skill.id}">
                    <input type="text" placeholder="Skills (comma separated)" value="${escapeHtml(skill.tags)}" class="skill-tags sm:col-span-2 bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500" data-id="${skill.id}">
                </div>
            `;
            DOM.skillsList.appendChild(card);
        });
    }

    /**
     * Render Live Resume Preview Panel
     */
    function renderPreview() {
        // Personal Details
        DOM.previewFullName.textContent = state.personal.fullName || 'Your Name';
        DOM.previewTitle.textContent = state.personal.title || 'Professional Title';

        // Contact Items Visibility
        updateContactItem(DOM.previewEmail, DOM.previewEmailWrap, state.personal.email);
        updateContactItem(DOM.previewPhone, DOM.previewPhoneWrap, state.personal.phone);
        updateContactItem(DOM.previewLocation, DOM.previewLocationWrap, state.personal.location);
        updateContactItem(DOM.previewLinkedin, DOM.previewLinkedinWrap, state.personal.linkedin);
        updateContactItem(DOM.previewGithub, DOM.previewGithubWrap, state.personal.github);

        // Summary
        if (state.summary && state.summary.trim() !== '') {
            DOM.previewSummary.textContent = state.summary;
            DOM.previewSummarySection.style.display = 'block';
        } else {
            DOM.previewSummarySection.style.display = 'none';
        }

        // Work Experience List
        if (state.experience && state.experience.length > 0) {
            DOM.previewExperienceSection.style.display = 'block';
            DOM.previewExperienceList.innerHTML = state.experience.map(exp => `
                <div class="border-l-2 border-gray-200 pl-3 py-0.5">
                    <div class="flex flex-wrap justify-between items-baseline gap-2">
                        <h3 class="font-bold text-gray-900 text-xs">${escapeHtml(exp.position)}</h3>
                        <span class="text-[11px] font-semibold text-gray-500">${escapeHtml(exp.dates)}</span>
                    </div>
                    <div class="flex flex-wrap justify-between items-baseline gap-2 text-xs text-theme-accent font-medium mb-1">
                        <span>${escapeHtml(exp.company)}</span>
                        <span class="text-[11px] text-gray-500">${escapeHtml(exp.location)}</span>
                    </div>
                    ${exp.description ? `
                        <ul class="list-disc list-inside text-xs text-gray-700 space-y-0.5 mt-1">
                            ${exp.description.split('\n').filter(line => line.trim() !== '').map(line => `<li>${escapeHtml(line)}</li>`).join('')}
                        </ul>
                    ` : ''}
                </div>
            `).join('');
        } else {
            DOM.previewExperienceSection.style.display = 'none';
        }

        // Projects List
        if (state.projects && state.projects.length > 0) {
            DOM.previewProjectsSection.style.display = 'block';
            DOM.previewProjectsList.innerHTML = state.projects.map(proj => `
                <div class="bg-gray-50 p-2.5 rounded border border-gray-100">
                    <div class="flex flex-wrap justify-between items-baseline gap-2 mb-1">
                        <div class="flex items-center gap-2">
                            <h3 class="font-bold text-gray-900 text-xs">${escapeHtml(proj.title)}</h3>
                            ${proj.link ? `<span class="text-[10px] text-blue-600 font-normal">(${escapeHtml(proj.link)})</span>` : ''}
                        </div>
                        <span class="text-[10px] bg-theme-badge font-semibold px-2 py-0.5 rounded">${escapeHtml(proj.tech)}</span>
                    </div>
                    <p class="text-xs text-gray-700 leading-normal">${escapeHtml(proj.description)}</p>
                </div>
            `).join('');
        } else {
            DOM.previewProjectsSection.style.display = 'none';
        }

        // Education List
        if (state.education && state.education.length > 0) {
            DOM.previewEducationSection.style.display = 'block';
            DOM.previewEducationList.innerHTML = state.education.map(edu => `
                <div class="flex flex-wrap justify-between items-start gap-2">
                    <div>
                        <h3 class="font-bold text-gray-900 text-xs">${escapeHtml(edu.degree)}</h3>
                        <p class="text-xs text-theme-accent font-medium">${escapeHtml(edu.institution)}</p>
                        ${edu.details ? `<p class="text-[11px] text-gray-600 mt-0.5">${escapeHtml(edu.details)}</p>` : ''}
                    </div>
                    <span class="text-[11px] font-semibold text-gray-500">${escapeHtml(edu.dates)}</span>
                </div>
            `).join('');
        } else {
            DOM.previewEducationSection.style.display = 'none';
        }

        // Skills List
        if (state.skills && state.skills.length > 0) {
            DOM.previewSkillsSection.style.display = 'block';
            DOM.previewSkillsList.innerHTML = state.skills.map(skill => `
                <div class="flex flex-wrap items-baseline gap-2 text-xs">
                    <span class="font-bold text-gray-900 min-w-[130px]">${escapeHtml(skill.category)}:</span>
                    <div class="flex flex-wrap gap-1 flex-1">
                        ${skill.tags.split(',').map(tag => tag.trim()).filter(Boolean).map(tag => `
                            <span class="bg-gray-100 text-gray-800 text-[11px] px-2 py-0.5 rounded border border-gray-200 font-medium">${escapeHtml(tag)}</span>
                        `).join('')}
                    </div>
                </div>
            `).join('');
        } else {
            DOM.previewSkillsSection.style.display = 'none';
        }
    }

    function updateContactItem(textElement, wrapElement, value) {
        if (value && value.trim() !== '') {
            textElement.textContent = value;
            wrapElement.style.display = 'flex';
        } else {
            wrapElement.style.display = 'none';
        }
    }

    /**
     * Event Handlers and Bindings
     */
    function bindEvents() {
        // Theme Select Listener
        DOM.themeSelect.addEventListener('change', (e) => {
            applyTheme(e.target.value);
            showToast('Theme updated to ' + e.target.options[e.target.selectedIndex].text);
        });

        // Static Personal Information Inputs
        const personalInputs = [
            { el: DOM.inputFullName, key: 'fullName' },
            { el: DOM.inputTitle, key: 'title' },
            { el: DOM.inputEmail, key: 'email' },
            { el: DOM.inputPhone, key: 'phone' },
            { el: DOM.inputLocation, key: 'location' },
            { el: DOM.inputLinkedin, key: 'linkedin' },
            { el: DOM.inputGithub, key: 'github' }
        ];

        personalInputs.forEach(({ el, key }) => {
            el.addEventListener('input', (e) => {
                state.personal[key] = e.target.value;
                renderPreview();
                saveState();
            });
        });

        // Summary Input
        DOM.inputSummary.addEventListener('input', (e) => {
            state.summary = e.target.value;
            renderPreview();
            saveState();
        });

        // Accordion Toggle Handlers
        document.querySelectorAll('.accordion-toggle').forEach(button => {
            button.addEventListener('click', () => {
                const targetId = button.getAttribute('data-target');
                const targetEl = document.getElementById(targetId);
                if (targetEl) {
                    const isHidden = targetEl.classList.contains('hidden');
                    if (isHidden) {
                        targetEl.classList.remove('hidden');
                        button.classList.add('active');
                    } else {
                        targetEl.classList.add('hidden');
                        button.classList.remove('active');
                    }
                }
            });
        });

        // Add Entry Buttons
        DOM.addExperienceBtn.addEventListener('click', () => {
            const newExp = {
                id: 'exp-' + Date.now(),
                company: 'Company Name',
                position: 'Role / Job Title',
                dates: '2023 - Present',
                location: 'City, Country',
                description: 'Key contribution or achievement...'
            };
            state.experience.push(newExp);
            renderExperienceFormItems();
            renderPreview();
            saveState();
        });

        DOM.addEducationBtn.addEventListener('click', () => {
            const newEdu = {
                id: 'edu-' + Date.now(),
                institution: 'University / Institute Name',
                degree: 'Degree / Specialization',
                dates: '2020 - 2024',
                details: 'Honors / GPA / Activities'
            };
            state.education.push(newEdu);
            renderEducationFormItems();
            renderPreview();
            saveState();
        });

        DOM.addProjectBtn.addEventListener('click', () => {
            const newProj = {
                id: 'proj-' + Date.now(),
                title: 'New Project Title',
                tech: 'Tech Stack',
                link: 'github.com/username/project',
                description: 'Project details and highlights...'
            };
            state.projects.push(newProj);
            renderProjectsFormItems();
            renderPreview();
            saveState();
        });

        DOM.addSkillGroupBtn.addEventListener('click', () => {
            const newSkill = {
                id: 'skill-' + Date.now(),
                category: 'Category Name',
                tags: 'Skill 1, Skill 2, Skill 3'
            };
            state.skills.push(newSkill);
            renderSkillsFormItems();
            renderPreview();
            saveState();
        });

        // Delegated Inputs & Deletions for Experience List
        DOM.experienceList.addEventListener('input', (e) => {
            const id = e.target.getAttribute('data-id');
            const item = state.experience.find(exp => exp.id === id);
            if (!item) return;

            if (e.target.classList.contains('exp-company')) item.company = e.target.value;
            if (e.target.classList.contains('exp-position')) item.position = e.target.value;
            if (e.target.classList.contains('exp-dates')) item.dates = e.target.value;
            if (e.target.classList.contains('exp-location')) item.location = e.target.value;
            if (e.target.classList.contains('exp-description')) item.description = e.target.value;

            renderPreview();
            saveState();
        });

        DOM.experienceList.addEventListener('click', (e) => {
            const btn = e.target.closest('.delete-exp-btn');
            if (btn) {
                const id = btn.getAttribute('data-id');
                state.experience = state.experience.filter(exp => exp.id !== id);
                renderExperienceFormItems();
                renderPreview();
                saveState();
            }
        });

        // Delegated Inputs & Deletions for Education List
        DOM.educationList.addEventListener('input', (e) => {
            const id = e.target.getAttribute('data-id');
            const item = state.education.find(edu => edu.id === id);
            if (!item) return;

            if (e.target.classList.contains('edu-institution')) item.institution = e.target.value;
            if (e.target.classList.contains('edu-degree')) item.degree = e.target.value;
            if (e.target.classList.contains('edu-dates')) item.dates = e.target.value;
            if (e.target.classList.contains('edu-details')) item.details = e.target.value;

            renderPreview();
            saveState();
        });

        DOM.educationList.addEventListener('click', (e) => {
            const btn = e.target.closest('.delete-edu-btn');
            if (btn) {
                const id = btn.getAttribute('data-id');
                state.education = state.education.filter(edu => edu.id !== id);
                renderEducationFormItems();
                renderPreview();
                saveState();
            }
        });

        // Delegated Inputs & Deletions for Projects List
        DOM.projectsList.addEventListener('input', (e) => {
            const id = e.target.getAttribute('data-id');
            const item = state.projects.find(proj => proj.id === id);
            if (!item) return;

            if (e.target.classList.contains('proj-title')) item.title = e.target.value;
            if (e.target.classList.contains('proj-tech')) item.tech = e.target.value;
            if (e.target.classList.contains('proj-link')) item.link = e.target.value;
            if (e.target.classList.contains('proj-description')) item.description = e.target.value;

            renderPreview();
            saveState();
        });

        DOM.projectsList.addEventListener('click', (e) => {
            const btn = e.target.closest('.delete-proj-btn');
            if (btn) {
                const id = btn.getAttribute('data-id');
                state.projects = state.projects.filter(proj => proj.id !== id);
                renderProjectsFormItems();
                renderPreview();
                saveState();
            }
        });

        // Delegated Inputs & Deletions for Skills List
        DOM.skillsList.addEventListener('input', (e) => {
            const id = e.target.getAttribute('data-id');
            const item = state.skills.find(skill => skill.id === id);
            if (!item) return;

            if (e.target.classList.contains('skill-category')) item.category = e.target.value;
            if (e.target.classList.contains('skill-tags')) item.tags = e.target.value;

            renderPreview();
            saveState();
        });

        DOM.skillsList.addEventListener('click', (e) => {
            const btn = e.target.closest('.delete-skill-btn');
            if (btn) {
                const id = btn.getAttribute('data-id');
                state.skills = state.skills.filter(skill => skill.id !== id);
                renderSkillsFormItems();
                renderPreview();
                saveState();
            }
        });

        // Load Sample Data Button
        DOM.loadSampleBtn.addEventListener('click', () => {
            state = JSON.parse(JSON.stringify(sampleData));
            applyTheme(state.theme);
            renderEditor();
            renderPreview();
            saveState();
            showToast('Sample profile data loaded!');
        });

        // Reset / Clear Form Button
        DOM.clearDataBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to reset all resume fields?')) {
                state = {
                    theme: state.theme || 'theme-navy',
                    personal: { fullName: '', title: '', email: '', phone: '', location: '', linkedin: '', github: '' },
                    summary: '',
                    experience: [],
                    education: [],
                    projects: [],
                    skills: []
                };
                renderEditor();
                renderPreview();
                saveState();
                showToast('Resume content reset.');
            }
        });

        // JSON Export Handler
        DOM.exportJsonBtn.addEventListener('click', () => {
            const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state, null, 2));
            const downloadAnchor = document.createElement('a');
            downloadAnchor.setAttribute('href', dataStr);
            const fileName = (state.personal.fullName || 'resume').toLowerCase().replace(/\s+/g, '-') + '-config.json';
            downloadAnchor.setAttribute('download', fileName);
            document.body.appendChild(downloadAnchor);
            downloadAnchor.click();
            downloadAnchor.remove();
            showToast('JSON resume configuration downloaded!');
        });

        // JSON Import Handler
        DOM.importJsonTrigger.addEventListener('click', () => {
            DOM.importJsonInput.click();
        });

        DOM.importJsonInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const importedState = JSON.parse(event.target.result);
                    if (importedState && typeof importedState === 'object' && importedState.personal) {
                        state = importedState;
                        applyTheme(state.theme || 'theme-navy');
                        renderEditor();
                        renderPreview();
                        saveState();
                        showToast('Resume imported successfully!');
                    } else {
                        alert('Invalid JSON structure. Please select a valid ResumeCraft JSON file.');
                    }
                } catch (err) {
                    alert('Error parsing JSON file: ' + err.message);
                }
            };
            reader.readAsText(file);
            DOM.importJsonInput.value = '';
        });

        // Download PDF / Print Button
        DOM.downloadPdfBtn.addEventListener('click', () => {
            showToast('Preparing document for print / PDF export...');
            setTimeout(() => {
                window.print();
            }, 300);
        });
    }

    /**
     * Helper: Escape HTML string to prevent XSS
     */
    function escapeHtml(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    /**
     * Helper: Toast notification popup
     */
    let toastTimeout;
    function showToast(msg) {
        DOM.toastMessage.textContent = msg;
        DOM.toast.classList.remove('translate-y-20', 'opacity-0');
        DOM.toast.classList.add('translate-y-0', 'opacity-100');

        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            DOM.toast.classList.remove('translate-y-0', 'opacity-100');
            DOM.toast.classList.add('translate-y-20', 'opacity-0');
        }, 3000);
    }

    // Run Initialization on DOM Ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
