/**
 * script.js - Universal Digital Library & Companion Explorer Engine
 * 
 * Integrated with Firebase 12.16.0 Modular SDK, PDF.js, ePub.js Dual Engine,
 * Dynamic Multi-Universe Chronicles, Visual Theme Presets, Typography Engine,
 * Settings Modal, Reading Progress Tracking, and Service Worker PWA.
 */

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, collection, getDocs } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

// ============================================================================
// FIREBASE INITIALIZATION & STATE
// ============================================================================
const firebaseConfig = {
    apiKey: "AIzaSyADznHPxzuRifo6xthH_p8Y4u_88sKZlW8",
    authDomain: "hobbitreader-622ea.firebaseapp.com",
    projectId: "hobbitreader-622ea",
    storageBucket: "hobbitreader-622ea.firebasestorage.app",
    messagingSenderId: "961917082256",
    appId: "1:961917082256:web:633cd51d2b36a31d115615",
    measurementId: "G-WJ8S6CD6HC"
};

let app, auth, db;
try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
} catch (err) {
    console.error("Firebase init error:", err);
}

const ADMIN_EMAIL = "shapagatooon@gmail.com";
let isGuest = false;
let savedPageToLoad = null;

// ============================================================================
// DEFAULT SEED DATASETS (Universes, Categories & Lore Cards)
// ============================================================================
const DEFAULT_UNIVERSES = [
    { id: "middleearth", name: "Middle-earth (Tolkien)", icon: "🏰" },
    { id: "dune", name: "Dune Universe (Herbert)", icon: "⏳" },
    { id: "cyberpunk", name: "Cyberpunk Lore (Sci-Fi)", icon: "⚡" }
];

const DEFAULT_CHRONICLES = [
    {
        id: "bilbo",
        universeId: "middleearth",
        category: "Companions",
        name: "Bilbo Baggins",
        role: "The Burglar & Hero",
        race: "Hobbit",
        home: "The Shire (Bag End)",
        weapon: "Sting (Elven Dagger)",
        description: "A comfortable, respectable hobbit of the Shire, whose quiet life is turned upside down when Gandalf the Wizard and thirteen Dwarves recruit him as their professional 'burglar'. Bilbo possesses unexpected resourcefulness, courage, and a secret ring of invisibility. During his journey, he grows from a timid homebody into a brave companion who saves his friends from giant spiders and woodland elves.",
        quote: "If ever you are passing my way, don't wait to knock! Tea is at four, but any of you are welcome at any time!",
        quoteAuthor: "Bilbo Baggins"
    },
    {
        id: "gandalf",
        universeId: "middleearth",
        category: "Wizards",
        name: "Gandalf the Grey",
        role: "Wizard of the Istari",
        race: "Maia (Spirit)",
        home: "Valinor (Wanderer)",
        weapon: "Glamdring & Staff",
        description: "One of the powerful Wizards (Istari) sent to Middle-earth to oppose the shadow. Gandalf orchestrates the quest to reclaim Erebor, selecting Bilbo as the critical fourteenth member of Thorin's company. He is wise, quick-tempered, and deeply knowledgeable about ancient lore.",
        quote: "May the wind under your wings bear you where the sun sails and the moon walks.",
        quoteAuthor: "Gandalf the Grey"
    },
    {
        id: "thorin",
        universeId: "middleearth",
        category: "Companions",
        name: "Thorin Oakenshield",
        role: "King under the Mountain",
        race: "Dwarf",
        home: "Erebor (The Lonely Mountain)",
        weapon: "Orcrist (Goblin-cleaver)",
        description: "The proud heir to the Kingdom under the Mountain. Thorin leads the company of Dwarves to reclaim their lost homeland and treasure from the dragon Smaug. While he is a brave warrior and a noble leader, he is also stubborn and susceptible to dragon-sickness.",
        quote: "If more of us valued food and cheer and song above hoarded gold, it would be a merrier world.",
        quoteAuthor: "Thorin Oakenshield"
    },
    {
        id: "smaug",
        universeId: "middleearth",
        category: "Antagonists",
        name: "Smaug the Tremendous",
        role: "The Golden Dragon",
        race: "Fire-drake",
        home: "Erebor (The Lonely Mountain)",
        weapon: "Fire, Claws & Teeth",
        description: "A massive, golden-red fire-drake who conquered Erebor and slept atop its vast hoard of gold for generations. Smaug is incredibly intelligent, arrogant, and possesses a cruel wit.",
        quote: "My armor is like tenfold shields, my teeth are swords, my claws spears, the shock of my tail a thunderbolt!",
        quoteAuthor: "Smaug"
    },
    {
        id: "paul_atreides",
        universeId: "dune",
        category: "House Atreides",
        name: "Paul Atreides (Muad'Dib)",
        role: "Duke of Arrakis & Kwisatz Haderach",
        race: "Human (Prescient)",
        home: "Caladan / Arrakis",
        weapon: "Crysknife & Prescience",
        description: "Son of Duke Leto Atreides and Lady Jessica. Trained in Mentat computation, Bene Gesserit Way, and sword master techniques. On the desert planet Arrakis, he embraces the Fremen culture, rising as their messianic leader Muad'Dib to command the spice melange.",
        quote: "Fear is the mind-killer. Fear is the little-death that brings total obliteration.",
        quoteAuthor: "Paul Atreides"
    },
    {
        id: "chani",
        universeId: "dune",
        category: "Fremen",
        name: "Chani Kynes",
        role: "Fremen Warrior & Sayyadina",
        race: "Fremen",
        home: "Sietch Tabr (Arrakis)",
        weapon: "Crysknife & Maker Hooks",
        description: "Fierce Fremen warrior of Sietch Tabr, daughter of Planetologist Liet-Kynes. She becomes Paul Atreides' beloved companion and teacher in the ways of desert survival and sandworm riding.",
        quote: "Tell me of your homeworld, Usul.",
        quoteAuthor: "Chani"
    },
    {
        id: "v_cyberpunk",
        universeId: "cyberpunk",
        category: "Mercenaries",
        name: "V (Valerie / Vincent)",
        role: "Night City Edgerunner",
        race: "Cyber-enhanced Human",
        home: "Night City (Heywood / Watson)",
        weapon: "Mantis Blades & Cyberdeck",
        description: "A mercenary operating out of Night City. After a heist involving the Relic biochip goes wrong, V is haunted by the digital construct of legendary rockerboy Johnny Silverhand while racing against time for survival.",
        quote: "High tech, low life. Never stop fighting for your freedom in Night City.",
        quoteAuthor: "V"
    }
];

const DEFAULT_CATALOG = [
    { id: "hobbit_default", title: "The Hobbit", author: "J.R.R. Tolkien", format: "pdf", url: "hobbitbook/the_hobbit.pdf" }
];

// ============================================================================
// GLOBAL STATE VARIABLES
// ============================================================================
let pdfDoc = null;
let epubBook = null;
let epubRendition = null;
let currentBookFormat = "pdf";

let pageNum = 1;
let pageRendering = false;
let pageNumPending = null;
let pdfScale = 1.0;

let currentBookId = null;
let activeBookmarks = [];
let activeNotes = [];
let bookCatalog = [];

let activeUniverses = [];
let activeChronicles = [];
let currentUniverseId = "middleearth";
let currentCategoryFilter = "ALL";

let typographySettings = {
    fontSize: 100,
    fontFamily: "serif",
    lineHeight: 1.6
};

if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
}

// ============================================================================
// UTILITY & NULL-SAFETY HELPERS
// ============================================================================
function safeEl(id) {
    return document.getElementById(id);
}

function escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function parseSimpleMarkdown(text) {
    if (!text) return '';
    let html = escapeHTML(text);
    // Bold
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Italic
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    // Paragraphs / linebreaks
    html = html.replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>');
    return `<p>${html}</p>`;
}

function safeGetLocalStorage(key, defaultValue = null) {
    try {
        const item = localStorage.getItem(key);
        return item !== null ? item : defaultValue;
    } catch (e) {
        console.error(`LocalStorage read error for key "${key}":`, e);
        return defaultValue;
    }
}

function safeSetLocalStorage(key, value) {
    try {
        localStorage.setItem(key, value);
        return true;
    } catch (e) {
        console.error(`LocalStorage write error for key "${key}":`, e);
        return false;
    }
}

function validateBookmarks(data) {
    if (!Array.isArray(data)) return [];
    return data
        .map(n => parseInt(n, 10))
        .filter(n => !isNaN(n) && n > 0)
        .filter((value, index, self) => self.indexOf(value) === index)
        .sort((a, b) => a - b);
}

function validateNotes(data) {
    if (!Array.isArray(data)) return [];
    return data.filter(item => {
        return (
            item &&
            typeof item === 'object' &&
            typeof item.id === 'string' &&
            typeof item.page === 'number' &&
            !isNaN(item.page) &&
            typeof item.text === 'string'
        );
    });
}

// ============================================================================
// SERVICE WORKER & PWA REGISTRATION
// ============================================================================
function initServiceWorker() {
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js')
                .then(reg => console.log('[ServiceWorker] Registered with scope:', reg.scope))
                .catch(err => console.warn('[ServiceWorker] Registration failed:', err));
        });
    }
}

// ============================================================================
// THEME & VISUAL PRESETS ENGINE
// ============================================================================
function initThemeEngine() {
    const savedTheme = safeGetLocalStorage("app_theme", "parchment");
    const savedMode = safeGetLocalStorage("app_mode", "dark");
    applyTheme(savedTheme, savedMode);

    const themeSelect = safeEl("theme-preset-select");
    const modeToggle = safeEl("dark-mode-toggle");

    if (themeSelect) {
        themeSelect.value = savedTheme;
        themeSelect.addEventListener("change", (e) => {
            const newTheme = e.target.value;
            const currentMode = safeEl("dark-mode-toggle")?.checked ? "dark" : "light";
            applyTheme(newTheme, currentMode);
        });
    }

    if (modeToggle) {
        modeToggle.checked = savedMode === "dark";
        modeToggle.addEventListener("change", (e) => {
            const newMode = e.target.checked ? "dark" : "light";
            const currentTheme = safeEl("theme-preset-select")?.value || "parchment";
            applyTheme(currentTheme, newMode);
        });
    }
}

function applyTheme(themeName, modeName) {
    document.documentElement.setAttribute("data-theme", themeName);
    document.documentElement.setAttribute("data-mode", modeName);
    safeSetLocalStorage("app_theme", themeName);
    safeSetLocalStorage("app_mode", modeName);

    const themeSelect = safeEl("theme-preset-select");
    if (themeSelect && themeSelect.value !== themeName) themeSelect.value = themeName;

    const modeToggle = safeEl("dark-mode-toggle");
    if (modeToggle && modeToggle.checked !== (modeName === "dark")) modeToggle.checked = (modeName === "dark");
}

// ============================================================================
// TYPOGRAPHY ENGINE
// ============================================================================
function initTypographyEngine() {
    const rawSaved = safeGetLocalStorage("reader_typography");
    if (rawSaved) {
        try { typographySettings = JSON.parse(rawSaved); } catch (e) { }
    }

    applyTypography(typographySettings);

    const sizeSlider = safeEl("font-size-slider");
    const sizeDisplay = safeEl("font-size-val");
    const familySelect = safeEl("font-family-select");
    const lineSlider = safeEl("line-height-slider");
    const lineDisplay = safeEl("line-height-val");

    if (sizeSlider) {
        sizeSlider.value = typographySettings.fontSize || 100;
        if (sizeDisplay) sizeDisplay.textContent = `${sizeSlider.value}%`;
        sizeSlider.addEventListener("input", (e) => {
            typographySettings.fontSize = parseInt(e.target.value, 10);
            if (sizeDisplay) sizeDisplay.textContent = `${typographySettings.fontSize}%`;
            applyTypography(typographySettings);
        });
    }

    if (familySelect) {
        familySelect.value = typographySettings.fontFamily || "serif";
        familySelect.addEventListener("change", (e) => {
            typographySettings.fontFamily = e.target.value;
            applyTypography(typographySettings);
        });
    }

    if (lineSlider) {
        lineSlider.value = typographySettings.lineHeight || 1.6;
        if (lineDisplay) lineDisplay.textContent = lineSlider.value;
        lineSlider.addEventListener("input", (e) => {
            typographySettings.lineHeight = parseFloat(e.target.value);
            if (lineDisplay) lineDisplay.textContent = typographySettings.lineHeight;
            applyTypography(typographySettings);
        });
    }
}

function applyTypography(settings) {
    document.documentElement.style.setProperty("--user-font-size", `${settings.fontSize}%`);
    document.documentElement.style.setProperty("--user-line-height", settings.lineHeight);

    let fontStack = "var(--font-body)";
    if (settings.fontFamily === "sans-serif") fontStack = "var(--font-sans)";
    else if (settings.fontFamily === "monospace") fontStack = "var(--font-mono)";

    document.documentElement.style.setProperty("--font-body", fontStack);

    if (epubRendition) {
        try {
            epubRendition.themes.fontSize(`${settings.fontSize}%`);
        } catch (e) { }
    }

    safeSetLocalStorage("reader_typography", JSON.stringify(settings));
}

// ============================================================================
// APP INIT & CATALOG MANAGEMENT
// ============================================================================
function initApplication() {
    initServiceWorker();
    initThemeEngine();
    initTypographyEngine();
    initChroniclesModule();
    initTabNavigation();
    initPdfListeners();
    initCatalogAndAdmin();
    initSettingsModal();
    initFirebaseAuth();

    loadCatalogFromStorage();
    if (bookCatalog.length > 0) {
        loadBookFromCatalog(bookCatalog[0].id);
    }
}

function loadCatalogFromStorage() {
    const rawCatalog = safeGetLocalStorage("redbook_catalog");
    if (rawCatalog) {
        try { bookCatalog = JSON.parse(rawCatalog); } catch (e) { bookCatalog = [...DEFAULT_CATALOG]; }
    } else {
        bookCatalog = [...DEFAULT_CATALOG];
        safeSetLocalStorage("redbook_catalog", JSON.stringify(bookCatalog));
    }
    renderCatalogDropdown();
}

function renderCatalogDropdown() {
    const bookCatalogSelect = safeEl("book-catalog-select");
    if (!bookCatalogSelect) return;
    bookCatalogSelect.innerHTML = "";
    bookCatalog.forEach(book => {
        const opt = document.createElement("option");
        opt.value = book.id;
        opt.textContent = `${book.title} (${(book.format || 'pdf').toUpperCase()})`;
        bookCatalogSelect.appendChild(opt);
    });
}

function loadBookFromCatalog(bookId) {
    const book = bookCatalog.find(b => b.id === bookId);
    if (!book) return;

    currentBookId = book.id;
    currentBookFormat = book.format || "pdf";

    const bookCatalogSelect = safeEl("book-catalog-select");
    if (bookCatalogSelect) bookCatalogSelect.value = book.id;

    const epubViewer = safeEl("epub-viewer");
    const pdfScrollWrapper = safeEl("pdf-scroll-wrapper");

    if (currentBookFormat === "pdf") {
        if (epubViewer) epubViewer.style.display = "none";
        if (pdfScrollWrapper) pdfScrollWrapper.style.display = "flex";
        loadPdfFromUrl(book.url);
    } else if (currentBookFormat === "epub") {
        if (pdfScrollWrapper) pdfScrollWrapper.style.display = "none";
        if (epubViewer) epubViewer.style.display = "block";
        loadEpubFromUrl(book.url);
    }
}

// ============================================================================
// EPUB ENGINE IMPLEMENTATION
// ============================================================================
function loadEpubFromUrl(url) {
    showPdfOverlay("Opening EPUB volume...");
    if (epubRendition) {
        try { epubRendition.destroy(); } catch (e) { }
    }

    epubBook = ePub(url);
    epubRendition = epubBook.renderTo("epub-viewer", {
        width: "100%",
        height: "600px",
        spread: "always"
    });

    epubRendition.display().then(() => {
        hidePdfOverlay();
        loadBookData(currentBookId);
        const pageCountEl = safeEl("page-count");
        if (pageCountEl) pageCountEl.textContent = "EPUB";
        
        const pageJumpInput = safeEl("page-jump-input");
        if (pageJumpInput) pageJumpInput.disabled = true;

        const prevBtn = safeEl("prev-page-btn");
        const nextBtn = safeEl("next-page-btn");
        if (prevBtn) prevBtn.disabled = false;
        if (nextBtn) nextBtn.disabled = false;
        
        applyTypography(typographySettings);
        updateProgressBar();
    }).catch(err => {
        console.error("EPUB render error:", err);
        hidePdfOverlay();
    });

    epubRendition.on("relocated", (location) => {
        if (location && location.start) {
            pageNum = location.start.displayed.page || 1;
            const pageJumpInput = safeEl("page-jump-input");
            if (pageJumpInput) pageJumpInput.value = pageNum;
            saveBookLastPage(pageNum);
            saveCurrentPage(pageNum);
            updateBookmarkButtonState();
            updateProgressBar();
        }
    });
}

// ============================================================================
// FIREBASE AUTH & POSITIONAL SYNC
// ============================================================================
function initFirebaseAuth() {
    const loginModal = safeEl("login-modal");
    if (loginModal) loginModal.style.display = 'flex';

    const googleLoginBtn = safeEl("google-login");
    if (googleLoginBtn && auth) {
        googleLoginBtn.onclick = async () => {
            try {
                await signInWithPopup(auth, new GoogleAuthProvider());
            } catch (error) {
                alert("Auth error: " + error.message);
            }
        };
    }

    const guestLoginBtn = safeEl("guest-login");
    if (guestLoginBtn) {
        guestLoginBtn.onclick = () => {
            isGuest = true;
            if (loginModal) loginModal.style.display = 'none';
            loadSavedPageGuest();
        };
    }

    if (auth) {
        onAuthStateChanged(auth, (user) => {
            if (user) {
                if (loginModal) loginModal.style.display = 'none';
                const userInfoEl = safeEl("user-info");
                if (userInfoEl) userInfoEl.textContent = `User: ${user.displayName || user.email}`;
                loadSavedPageUser(user.uid);
            } else if (!isGuest) {
                if (loginModal) loginModal.style.display = 'flex';
            }
        });
    }
}

async function saveCurrentPage(page) {
    if (isGuest) {
        safeSetLocalStorage('savedPage', page.toString());
    } else if (auth?.currentUser && db) {
        try {
            await setDoc(doc(db, "users", auth.currentUser.uid), { page: page }, { merge: true });
        } catch (e) {
            console.error("Firestore page save error:", e);
        }
    }
}

async function loadSavedPageUser(uid) {
    if (!db) return;
    try {
        const docRef = doc(db, "users", uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists() && docSnap.data().page) {
            savedPageToLoad = docSnap.data().page;
            if (pdfDoc && currentBookFormat === "pdf") {
                pageNum = savedPageToLoad;
                renderPdfPage(pageNum);
            }
        }
    } catch (e) {
        console.error("Firestore page load error:", e);
    }
}

function loadSavedPageGuest() {
    const saved = safeGetLocalStorage('savedPage');
    if (saved) {
        savedPageToLoad = parseInt(saved, 10);
        if (pdfDoc && currentBookFormat === "pdf") {
            pageNum = savedPageToLoad;
            renderPdfPage(pageNum);
        }
    }
}

// ============================================================================
// UNIVERSAL CHRONICLES MODULE (MULTI-UNIVERSE LORE)
// ============================================================================
function initChroniclesModule() {
    loadChroniclesData();
    renderUniverseDropdown();
    renderCategoryChips();
    renderSidebarList();
}

function loadChroniclesData() {
    const rawUniv = safeGetLocalStorage("redbook_universes");
    if (rawUniv) {
        try { activeUniverses = JSON.parse(rawUniv); } catch (e) { activeUniverses = [...DEFAULT_UNIVERSES]; }
    } else {
        activeUniverses = [...DEFAULT_UNIVERSES];
        safeSetLocalStorage("redbook_universes", JSON.stringify(activeUniverses));
    }

    const rawCards = safeGetLocalStorage("redbook_chronicles");
    if (rawCards) {
        try { activeChronicles = JSON.parse(rawCards); } catch (e) { activeChronicles = [...DEFAULT_CHRONICLES]; }
    } else {
        activeChronicles = [...DEFAULT_CHRONICLES];
        safeSetLocalStorage("redbook_chronicles", JSON.stringify(activeChronicles));
    }
}

function renderUniverseDropdown() {
    const universeSelect = safeEl("universe-select");
    if (!universeSelect) return;

    universeSelect.innerHTML = "";
    activeUniverses.forEach(u => {
        const opt = document.createElement("option");
        opt.value = u.id;
        opt.textContent = `${u.icon || '🌌'} ${u.name}`;
        universeSelect.appendChild(opt);
    });

    universeSelect.value = currentUniverseId;
    universeSelect.onchange = (e) => {
        currentUniverseId = e.target.value;
        currentCategoryFilter = "ALL";
        renderCategoryChips();
        renderSidebarList();
    };
}

function renderCategoryChips() {
    const chipContainer = safeEl("category-filter-container");
    if (!chipContainer) return;

    const cardsInUniv = activeChronicles.filter(c => c.universeId === currentUniverseId);
    const categories = ["ALL", ...new Set(cardsInUniv.map(c => c.category || "General"))];

    chipContainer.innerHTML = "";
    categories.forEach(cat => {
        const chip = document.createElement("button");
        chip.className = `category-chip ${cat === currentCategoryFilter ? 'active' : ''}`;
        chip.textContent = cat;
        chip.onclick = () => {
            currentCategoryFilter = cat;
            renderCategoryChips();
            renderSidebarList();
        };
        chipContainer.appendChild(chip);
    });
}

function renderSidebarList() {
    const characterListEl = safeEl("character-list");
    const countBadge = safeEl("chronicles-count-badge");
    if (!characterListEl) return;

    characterListEl.innerHTML = "";

    let filteredCards = activeChronicles.filter(c => c.universeId === currentUniverseId);
    if (currentCategoryFilter !== "ALL") {
        filteredCards = filteredCards.filter(c => c.category === currentCategoryFilter);
    }

    if (countBadge) countBadge.textContent = filteredCards.length;

    filteredCards.forEach(char => {
        const listItem = document.createElement("li");
        listItem.className = "character-item";
        listItem.setAttribute("role", "tab");
        listItem.dataset.id = char.id;

        const nameDiv = document.createElement("div");
        nameDiv.className = "item-name";
        nameDiv.textContent = char.name;

        const roleDiv = document.createElement("div");
        roleDiv.className = "item-role";
        roleDiv.textContent = `${char.role} (${char.category || 'Lore'})`;

        listItem.appendChild(nameDiv);
        listItem.appendChild(roleDiv);

        listItem.addEventListener("click", () => selectCharacter(char.id));
        characterListEl.appendChild(listItem);
    });
}

function selectCharacter(id) {
    const characterListEl = safeEl("character-list");
    if (characterListEl) {
        characterListEl.querySelectorAll(".character-item").forEach(item => {
            item.classList.toggle("active", item.dataset.id === id);
        });
    }

    const character = activeChronicles.find(c => c.id === id);
    if (!character) return;

    const detailName = safeEl("detail-name");
    const detailMeta = safeEl("detail-meta");
    const detailDesc = safeEl("detail-description");
    const detailAttrs = safeEl("detail-attributes");
    const detailQuote = safeEl("detail-quote");
    const detailAuthor = safeEl("detail-quote-author");
    const placeholder = safeEl("placeholder-view");
    const detailsView = safeEl("character-details");

    if (detailName) detailName.textContent = character.name;
    if (detailMeta) detailMeta.textContent = `${character.role} — ${character.category || 'Lore'}`;
    if (detailDesc) detailDesc.innerHTML = parseSimpleMarkdown(character.description);

    if (detailAttrs) {
        detailAttrs.innerHTML = `
            <div class="attribute-badge"><strong>Race/Type:</strong> <span>${escapeHTML(character.race || 'N/A')}</span></div>
            <div class="attribute-badge"><strong>Origin:</strong> <span>${escapeHTML(character.home || 'N/A')}</span></div>
            <div class="attribute-badge"><strong>Weapon/Item:</strong> <span>${escapeHTML(character.weapon || 'N/A')}</span></div>
        `;
    }

    if (detailQuote) detailQuote.textContent = `“${character.quote || 'No quote recorded.'}”`;
    if (detailAuthor) detailAuthor.textContent = `— ${character.quoteAuthor || character.name}`;

    if (placeholder) placeholder.style.display = "none";
    if (detailsView) {
        detailsView.classList.remove("active");
        void detailsView.offsetWidth;
        detailsView.classList.add("active");
    }
}

function initTabNavigation() {
    const tabButtons = document.querySelectorAll(".tab-button");
    tabButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            tabButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            const targetId = btn.dataset.target;
            const chroniclesMod = safeEl("chronicles-module");
            const readerMod = safeEl("reader-module");

            if (targetId === "chronicles-module") {
                if (chroniclesMod) chroniclesMod.style.display = "grid";
                if (readerMod) readerMod.style.display = "none";
            } else {
                if (chroniclesMod) chroniclesMod.style.display = "none";
                if (readerMod) readerMod.style.display = "block";
            }
        });
    });
}

// ============================================================================
// SETTINGS MODAL ENGINE (#settings-modal)
// ============================================================================
function initSettingsModal() {
    const modalBtn = safeEl("settings-modal-btn");
    const settingsModal = safeEl("settings-modal");
    const closeBtn = safeEl("settings-modal-close");

    if (modalBtn && settingsModal) {
        modalBtn.onclick = () => {
            syncSettingsModalControls();
            settingsModal.style.display = "flex";
        };
    }

    if (closeBtn && settingsModal) {
        closeBtn.onclick = () => {
            settingsModal.style.display = "none";
        };
    }

    // Secondary action triggers inside Settings modal
    const modalBookmark = safeEl("modal-bookmark-btn");
    if (modalBookmark) {
        modalBookmark.onclick = () => {
            toggleCurrentPageBookmark();
            syncSettingsModalControls();
        };
    }

    const modalAddNote = safeEl("modal-add-note-btn");
    if (modalAddNote) {
        modalAddNote.onclick = () => {
            if (settingsModal) settingsModal.style.display = "none";
            openSidePanel("tab-notes");
            safeEl("note-text-input")?.focus();
        };
    }

    const modalTogglePanel = safeEl("modal-toggle-panel-btn");
    if (modalTogglePanel) {
        modalTogglePanel.onclick = () => {
            toggleSidePanel();
            if (settingsModal) settingsModal.style.display = "none";
        };
    }

    const modalSearchBtn = safeEl("modal-search-btn");
    const modalSearchInput = safeEl("modal-search-input");
    if (modalSearchBtn && modalSearchInput) {
        modalSearchBtn.onclick = () => {
            executeBookSearch(modalSearchInput.value);
            if (settingsModal) settingsModal.style.display = "none";
        };
    }

    const modalZoomIn = safeEl("modal-zoom-in-btn");
    const modalZoomOut = safeEl("modal-zoom-out-btn");
    if (modalZoomIn) modalZoomIn.onclick = () => { onZoomIn(); syncSettingsModalControls(); };
    if (modalZoomOut) modalZoomOut.onclick = () => { onZoomOut(); syncSettingsModalControls(); };
}

function syncSettingsModalControls() {
    const isBookmarked = activeBookmarks.includes(pageNum);
    const modalBookmarkText = safeEl("modal-bookmark-text");
    if (modalBookmarkText) modalBookmarkText.textContent = isBookmarked ? "Bookmarked" : "Bookmark Page";

    const modalZoomPercent = safeEl("modal-zoom-percent");
    if (modalZoomPercent) modalZoomPercent.textContent = `${Math.round(pdfScale * 100)}%`;
}

// ============================================================================
// ADMIN PANEL & CATALOG CONTROLS
// ============================================================================
function initCatalogAndAdmin() {
    const bookCatalogSelect = safeEl("book-catalog-select");
    if (bookCatalogSelect) {
        bookCatalogSelect.addEventListener("change", (e) => loadBookFromCatalog(e.target.value));
    }

    const adminPanelBtn = safeEl("admin-panel-btn");
    const adminModal = safeEl("admin-modal");
    const adminModalClose = safeEl("admin-modal-close");

    if (adminPanelBtn && adminModal) {
        adminPanelBtn.onclick = () => adminModal.style.display = "flex";
    }

    if (adminModalClose && adminModal) {
        adminModalClose.onclick = () => adminModal.style.display = "none";
    }

    // Admin Password Auth
    const adminLoginBtn = safeEl("admin-login-btn");
    if (adminLoginBtn) {
        adminLoginBtn.onclick = () => {
            const pwd = safeEl("admin-password-input")?.value.trim();
            if (pwd === "admin123" || auth?.currentUser?.email === ADMIN_EMAIL) {
                safeEl("admin-auth-view").style.display = "none";
                safeEl("admin-dashboard-view").style.display = "block";
                renderAdminCatalogList();
                renderAdminChroniclesList();
            } else {
                alert("Incorrect Admin Password.");
            }
        };
    }

    // Admin Dashboard Tabs
    document.querySelectorAll(".admin-tab-btn").forEach(btn => {
        btn.onclick = () => {
            document.querySelectorAll(".admin-tab-btn").forEach(b => b.classList.remove("active"));
            document.querySelectorAll(".admin-section-content").forEach(s => s.style.display = "none");
            btn.classList.add("active");
            const targetSection = safeEl(btn.dataset.tab);
            if (targetSection) targetSection.style.display = "block";
        };
    });

    // Add Book Form
    const adminAddBookForm = safeEl("admin-add-book-form");
    if (adminAddBookForm) {
        adminAddBookForm.onsubmit = (e) => {
            e.preventDefault();
            const titleInput = safeEl("new-book-title");
            const authorInput = safeEl("new-book-author");
            const formatInput = safeEl("new-book-format");
            const fileInput = safeEl("new-book-file");

            if (!fileInput.files || !fileInput.files[0]) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                const newBook = {
                    id: "book_" + Date.now(),
                    title: titleInput.value.trim() || "Untitled Book",
                    author: authorInput.value.trim() || "Unknown",
                    format: formatInput.value || "pdf",
                    url: event.target.result
                };

                bookCatalog.push(newBook);
                safeSetLocalStorage("redbook_catalog", JSON.stringify(bookCatalog));
                renderCatalogDropdown();
                renderAdminCatalogList();

                titleInput.value = "";
                authorInput.value = "";
                fileInput.value = "";
                alert("Book uploaded successfully to library catalog!");
            };
            reader.readAsDataURL(fileInput.files[0]);
        };
    }

    // Add Universe Form
    const adminAddUniverseForm = safeEl("admin-add-universe-form");
    if (adminAddUniverseForm) {
        adminAddUniverseForm.onsubmit = (e) => {
            e.preventDefault();
            const uId = safeEl("new-universe-id")?.value.trim().toLowerCase();
            const uName = safeEl("new-universe-name")?.value.trim();

            if (!uId || !uName) return;

            if (activeUniverses.some(u => u.id === uId)) {
                alert("Universe ID already exists.");
                return;
            }

            activeUniverses.push({ id: uId, name: uName, icon: "🌌" });
            safeSetLocalStorage("redbook_universes", JSON.stringify(activeUniverses));
            renderUniverseDropdown();
            renderAdminChroniclesList();

            safeEl("new-universe-id").value = "";
            safeEl("new-universe-name").value = "";
            alert("Universe created successfully!");
        };
    }

    // Add Card Form
    const adminAddCardForm = safeEl("admin-add-card-form");
    if (adminAddCardForm) {
        adminAddCardForm.onsubmit = (e) => {
            e.preventDefault();
            const univ = safeEl("new-card-universe")?.value;
            const cat = safeEl("new-card-category")?.value.trim();
            const name = safeEl("new-card-name")?.value.trim();
            const role = safeEl("new-card-role")?.value.trim();
            const race = safeEl("new-card-race")?.value.trim();
            const home = safeEl("new-card-home")?.value.trim();
            const weapon = safeEl("new-card-weapon")?.value.trim();
            const desc = safeEl("new-card-desc")?.value.trim();
            const quote = safeEl("new-card-quote")?.value.trim();
            const author = safeEl("new-card-quote-author")?.value.trim();

            if (!univ || !cat || !name || !role || !desc) return;

            const newCard = {
                id: "card_" + Date.now(),
                universeId: univ,
                category: cat,
                name: name,
                role: role,
                race: race || "N/A",
                home: home || "N/A",
                weapon: weapon || "N/A",
                description: desc,
                quote: quote || "",
                quoteAuthor: author || name
            };

            activeChronicles.push(newCard);
            safeSetLocalStorage("redbook_chronicles", JSON.stringify(activeChronicles));
            renderCategoryChips();
            renderSidebarList();
            renderAdminChroniclesList();

            adminAddCardForm.reset();
            alert("Lore Card created successfully!");
        };
    }
}

function renderAdminCatalogList() {
    const list = safeEl("admin-catalog-list");
    if (!list) return;
    list.innerHTML = "";

    bookCatalog.forEach((book) => {
        const item = document.createElement("div");
        item.className = "admin-book-item";
        item.innerHTML = `
            <div>
                <span class="admin-book-title">${escapeHTML(book.title)}</span>
                <span class="format-badge">${escapeHTML(book.format)}</span>
                <div class="admin-book-meta">${escapeHTML(book.author || "Unknown Author")}</div>
            </div>
            ${book.id !== "hobbit_default" ? `<button class="delete-btn delete-book-btn">🗑️ Delete</button>` : ''}
        `;

        const deleteBtn = item.querySelector(".delete-book-btn");
        if (deleteBtn) {
            deleteBtn.onclick = () => {
                bookCatalog = bookCatalog.filter(b => b.id !== book.id);
                safeSetLocalStorage("redbook_catalog", JSON.stringify(bookCatalog));
                renderCatalogDropdown();
                renderAdminCatalogList();
            };
        }
        list.appendChild(item);
    });
}

function renderAdminChroniclesList() {
    const cardUnivSelect = safeEl("new-card-universe");
    if (cardUnivSelect) {
        cardUnivSelect.innerHTML = "";
        activeUniverses.forEach(u => {
            const opt = document.createElement("option");
            opt.value = u.id;
            opt.textContent = u.name;
            cardUnivSelect.appendChild(opt);
        });
    }

    const list = safeEl("admin-chronicles-list");
    if (!list) return;
    list.innerHTML = "";

    activeChronicles.forEach(card => {
        const item = document.createElement("div");
        item.className = "admin-book-item";
        item.innerHTML = `
            <div>
                <span class="admin-book-title">${escapeHTML(card.name)}</span>
                <span class="format-badge">${escapeHTML(card.universeId)}</span>
                <div class="admin-book-meta">${escapeHTML(card.role)}</div>
            </div>
            <button class="delete-btn delete-card-btn">🗑️ Delete</button>
        `;

        item.querySelector(".delete-card-btn").onclick = () => {
            activeChronicles = activeChronicles.filter(c => c.id !== card.id);
            safeSetLocalStorage("redbook_chronicles", JSON.stringify(activeChronicles));
            renderCategoryChips();
            renderSidebarList();
            renderAdminChroniclesList();
        };

        list.appendChild(item);
    });
}

// ============================================================================
// PDF READER CONTROLS & LISTENERS
// ============================================================================
function initPdfListeners() {
    const prevBtn = safeEl("prev-page-btn");
    const nextBtn = safeEl("next-page-btn");
    const zoomIn = safeEl("zoom-in-btn");
    const zoomOut = safeEl("zoom-out-btn");

    if (prevBtn) prevBtn.addEventListener("click", onPrevPage);
    if (nextBtn) nextBtn.addEventListener("click", onNextPage);
    if (zoomIn) zoomIn.addEventListener("click", onZoomIn);
    if (zoomOut) zoomOut.addEventListener("click", onZoomOut);

    const clickL = safeEl("click-left");
    const clickR = safeEl("click-right");
    const prevFloat = safeEl("prev-btn");
    const nextFloat = safeEl("next-btn");

    if (clickL) clickL.addEventListener("click", onPrevPage);
    if (clickR) clickR.addEventListener("click", onNextPage);
    if (prevFloat) prevFloat.addEventListener("click", onPrevPage);
    if (nextFloat) nextFloat.addEventListener("click", onNextPage);

    const pageJumpInput = safeEl("page-jump-input");
    if (pageJumpInput) {
        pageJumpInput.addEventListener("change", (e) => jumpToPage(e.target.value));
        pageJumpInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") jumpToPage(e.target.value);
        });
    }

    const bookmarkToggleBtn = safeEl("bookmark-toggle-btn");
    if (bookmarkToggleBtn) bookmarkToggleBtn.addEventListener("click", toggleCurrentPageBookmark);

    const searchBtn = safeEl("pdf-search-btn");
    const searchInput = safeEl("pdf-search-input");
    if (searchBtn && searchInput) {
        searchBtn.addEventListener("click", () => executeBookSearch(searchInput.value));
        searchInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") executeBookSearch(searchInput.value);
        });
    }

    const addNoteBtn = safeEl("add-note-btn");
    const saveNoteBtn = safeEl("save-note-btn");
    if (addNoteBtn) {
        addNoteBtn.addEventListener("click", () => {
            openSidePanel("tab-notes");
            safeEl("note-text-input")?.focus();
        });
    }
    if (saveNoteBtn) saveNoteBtn.addEventListener("click", saveCurrentPageNote);

    const togglePanelBtn = safeEl("toggle-panel-btn");
    const closePanelBtn = safeEl("close-panel-btn");
    if (togglePanelBtn) togglePanelBtn.addEventListener("click", toggleSidePanel);
    if (closePanelBtn) {
        closePanelBtn.addEventListener("click", () => safeEl("reader-side-panel")?.classList.add("collapsed"));
    }

    document.querySelectorAll(".panel-tab-btn").forEach(btn => {
        btn.addEventListener("click", () => switchPanelTab(btn.dataset.tab));
    });

    const exportBtn = safeEl("export-backup-btn");
    const importBtn = safeEl("import-backup-btn");
    const importFileInput = safeEl("import-file-input");

    if (exportBtn) exportBtn.addEventListener("click", exportBackupData);
    if (importBtn && importFileInput) {
        importBtn.addEventListener("click", () => importFileInput.click());
        importFileInput.addEventListener("change", (e) => {
            if (e.target.files && e.target.files[0]) {
                importBackupData(e.target.files[0]);
                e.target.value = "";
            }
        });
    }
}

function updateProgressBar() {
    const progressEl = safeEl("reading-progress-bar");
    if (!progressEl) return;

    let percentage = 0;
    if (currentBookFormat === "pdf" && pdfDoc) {
        percentage = (pageNum / pdfDoc.numPages) * 100;
    } else if (currentBookFormat === "epub" && epubBook && epubBook.locations) {
        percentage = epubBook.locations.percentageFromCfi(epubRendition?.location?.start?.cfi) * 100;
    } else if (currentBookFormat === "epub") {
        percentage = pageNum > 1 ? 50 : 5;
    }

    percentage = Math.max(0, Math.min(100, percentage));
    progressEl.style.width = `${percentage}%`;
    progressEl.setAttribute("aria-valuenow", Math.round(percentage));
}

function loadPdfFromUrl(url) {
    showPdfOverlay("Loading document...");
    pdfjsLib.getDocument(url).promise
        .then(pdf => setupPdfDocument(pdf, url))
        .catch(err => {
            console.error("PDF fetch error:", err);
            hidePdfOverlay();
        });
}

function setupPdfDocument(pdf, url) {
    pdfDoc = pdf;
    const pageCountEl = safeEl("page-count");
    if (pageCountEl) pageCountEl.textContent = pdf.numPages;

    loadBookData(currentBookId);

    const localLastPage = loadBookLastPage(currentBookId);
    pageNum = localLastPage || savedPageToLoad || 1;

    pdfScale = 1.0;
    const zoomDisplay = safeEl("zoom-percent");
    if (zoomDisplay) zoomDisplay.textContent = "100%";

    renderPdfPage(pageNum);
}

function renderPdfPage(num) {
    if (!pdfDoc || currentBookFormat !== "pdf") return;
    pageRendering = true;

    const pageJumpInput = safeEl("page-jump-input");
    if (pageJumpInput) pageJumpInput.disabled = true;

    showPdfOverlay(`Reading page ${num} of ${pdfDoc.numPages}...`);

    pdfDoc.getPage(num).then(page => {
        const pdfCanvas = safeEl("pdf-canvas");
        if (!pdfCanvas) return;

        const pdfContext = pdfCanvas.getContext("2d");
        const viewport = page.getViewport({ scale: pdfScale });
        pdfCanvas.height = viewport.height;
        pdfCanvas.width = viewport.width;

        const renderContext = { canvasContext: pdfContext, viewport: viewport };
        const renderTask = page.render(renderContext);

        renderTask.promise.then(() => {
            pageRendering = false;
            hidePdfOverlay();

            if (pageJumpInput) {
                pageJumpInput.value = num;
                pageJumpInput.disabled = false;
            }

            const prevBtn = safeEl("prev-page-btn");
            const nextBtn = safeEl("next-page-btn");
            const zoomIn = safeEl("zoom-in-btn");
            const zoomOut = safeEl("zoom-out-btn");

            if (prevBtn) prevBtn.disabled = num <= 1;
            if (nextBtn) nextBtn.disabled = num >= pdfDoc.numPages;
            if (zoomIn) zoomIn.disabled = false;
            if (zoomOut) zoomOut.disabled = false;

            saveBookLastPage(num);
            saveCurrentPage(num);

            updateBookmarkButtonState();
            updateProgressBar();

            const notePageDisplay = safeEl("note-current-page-num");
            if (notePageDisplay) notePageDisplay.textContent = num;

            if (pageNumPending !== null) {
                renderPdfPage(pageNumPending);
                pageNumPending = null;
            }
        });
    }).catch(err => {
        console.error("Page render error:", err);
        pageRendering = false;
        if (pageJumpInput) pageJumpInput.disabled = false;
        hidePdfOverlay();
    });
}

function queueRenderPage(num) {
    if (pageRendering) {
        pageNumPending = num;
    } else {
        renderPdfPage(num);
    }
}

function jumpToPage(inputVal) {
    if (currentBookFormat === "epub" && epubRendition) return;
    if (!pdfDoc) return;

    let targetPage = parseInt(inputVal, 10);
    if (isNaN(targetPage) || targetPage < 1) targetPage = 1;
    else if (targetPage > pdfDoc.numPages) targetPage = pdfDoc.numPages;

    if (targetPage !== pageNum) {
        pageNum = targetPage;
        queueRenderPage(pageNum);
    }
}

function onPrevPage() {
    if (currentBookFormat === "epub" && epubRendition) {
        epubRendition.prev();
        return;
    }
    if (pageNum <= 1 || pageRendering) return;
    pageNum--;
    queueRenderPage(pageNum);
}

function onNextPage() {
    if (currentBookFormat === "epub" && epubRendition) {
        epubRendition.next();
        return;
    }
    if (!pdfDoc || pageNum >= pdfDoc.numPages || pageRendering) return;
    pageNum++;
    queueRenderPage(pageNum);
}

function onZoomIn() {
    if (pdfScale >= 3.0) return;
    pdfScale += 0.25;
    const zoomDisplay = safeEl("zoom-percent");
    if (zoomDisplay) zoomDisplay.textContent = `${Math.round(pdfScale * 100)}%`;
    queueRenderPage(pageNum);
}

function onZoomOut() {
    if (pdfScale <= 0.5) return;
    pdfScale -= 0.25;
    const zoomDisplay = safeEl("zoom-percent");
    if (zoomDisplay) zoomDisplay.textContent = `${Math.round(pdfScale * 100)}%`;
    queueRenderPage(pageNum);
}

function showPdfOverlay(msg) {
    const loadingText = safeEl("pdf-loading-text");
    const loadingOverlay = safeEl("pdf-loading-overlay");
    if (loadingText) loadingText.textContent = msg;
    if (loadingOverlay) loadingOverlay.style.display = "flex";
}

function hidePdfOverlay() {
    const loadingOverlay = safeEl("pdf-loading-overlay");
    if (loadingOverlay) loadingOverlay.style.display = "none";
}

// ============================================================================
// BOOKMARKS, NOTES, SEARCH & BACKUP UTILITIES
// ============================================================================
function loadBookData(bookId) {
    currentBookId = bookId;
    if (!currentBookId) return;

    const rawBookmarks = safeGetLocalStorage(`pdf_bookmarks_${currentBookId}`);
    activeBookmarks = rawBookmarks ? validateBookmarks(JSON.parse(rawBookmarks)) : [];

    const rawNotes = safeGetLocalStorage(`pdf_notes_${currentBookId}`);
    activeNotes = rawNotes ? validateNotes(JSON.parse(rawNotes)) : [];

    renderBookmarksList();
    renderNotesList();
    updateBookmarkButtonState();
}

function saveBookLastPage(pageNum) {
    if (!currentBookId) return;
    safeSetLocalStorage(`pdf_last_page_${currentBookId}`, pageNum.toString());
}

function loadBookLastPage(bookId) {
    if (!bookId) return null;
    const saved = safeGetLocalStorage(`pdf_last_page_${bookId}`);
    return saved ? parseInt(saved, 10) : null;
}

function updateBookmarkButtonState() {
    const bookmarkBtn = safeEl("bookmark-toggle-btn");
    const bookmarkText = safeEl("bookmark-btn-text");
    if (!bookmarkBtn) return;

    const isBookmarked = activeBookmarks.includes(pageNum);
    if (isBookmarked) {
        bookmarkBtn.classList.add("active");
        if (bookmarkText) bookmarkText.textContent = "Bookmarked";
    } else {
        bookmarkBtn.classList.remove("active");
        if (bookmarkText) bookmarkText.textContent = "Bookmark";
    }
}

function toggleCurrentPageBookmark() {
    if (!currentBookId) return;
    const index = activeBookmarks.indexOf(pageNum);
    if (index > -1) {
        activeBookmarks.splice(index, 1);
    } else {
        activeBookmarks.push(pageNum);
        activeBookmarks.sort((a, b) => a - b);
    }

    safeSetLocalStorage(`pdf_bookmarks_${currentBookId}`, JSON.stringify(activeBookmarks));
    updateBookmarkButtonState();
    renderBookmarksList();
}

function renderBookmarksList() {
    const listEl = safeEl("bookmarks-list");
    const countEl = safeEl("bookmarks-count");
    if (!listEl) return;

    if (countEl) countEl.textContent = activeBookmarks.length;

    if (activeBookmarks.length === 0) {
        listEl.innerHTML = `<p class="panel-empty-text">No bookmarks saved yet.</p>`;
        return;
    }

    listEl.innerHTML = "";
    activeBookmarks.forEach(pNum => {
        const safePage = parseInt(pNum, 10);
        const item = document.createElement("div");
        item.className = "bookmark-card";
        item.innerHTML = `
            <div class="card-top-row">
                <span class="bookmark-page-tag">📌 Page ${safePage}</span>
                <button class="delete-btn delete-bookmark-btn" title="Delete Bookmark">🗑️ Delete</button>
            </div>
        `;

        item.querySelector(".bookmark-page-tag").addEventListener("click", () => jumpToPage(safePage));
        item.querySelector(".delete-bookmark-btn").addEventListener("click", (e) => {
            e.stopPropagation();
            removeBookmark(safePage);
        });
        listEl.appendChild(item);
    });
}

function removeBookmark(pNum) {
    const index = activeBookmarks.indexOf(pNum);
    if (index > -1) {
        activeBookmarks.splice(index, 1);
        safeSetLocalStorage(`pdf_bookmarks_${currentBookId}`, JSON.stringify(activeBookmarks));
        updateBookmarkButtonState();
        renderBookmarksList();
    }
}

async function executeBookSearch(query) {
    if (!pdfDoc || !query || !query.trim() || currentBookFormat !== "pdf") return;
    const searchTerm = query.trim().toLowerCase();

    openSidePanel("tab-search");
    const statusEl = safeEl("search-status");
    const listEl = safeEl("search-results-list");

    if (statusEl) {
        statusEl.style.display = "block";
        statusEl.textContent = `Searching for "${escapeHTML(searchTerm)}"...`;
    }

    const totalPages = pdfDoc.numPages;
    const matches = [];

    for (let p = 1; p <= totalPages; p++) {
        try {
            const page = await pdfDoc.getPage(p);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(" ");
            const lowerPageText = pageText.toLowerCase();

            let matchPos = lowerPageText.indexOf(searchTerm);
            while (matchPos !== -1) {
                const snippetStart = Math.max(0, matchPos - 35);
                const snippetEnd = Math.min(pageText.length, matchPos + searchTerm.length + 35);
                let snippet = pageText.substring(snippetStart, snippetEnd);

                matches.push({ page: p, snippet: snippet });
                matchPos = lowerPageText.indexOf(searchTerm, matchPos + searchTerm.length);
            }
        } catch (e) { }
    }

    renderSearchResults(matches, query.trim());
}

function renderSearchResults(matches, searchTerm) {
    const statusEl = safeEl("search-status");
    const listEl = safeEl("search-results-list");

    if (statusEl) statusEl.textContent = `Found ${matches.length} result(s)`;
    if (!listEl) return;

    if (matches.length === 0) {
        listEl.innerHTML = `<p class="panel-empty-text">No matches found.</p>`;
        return;
    }

    listEl.innerHTML = "";
    matches.forEach(m => {
        const item = document.createElement("div");
        item.className = "result-item";
        item.innerHTML = `
            <div class="result-header"><span class="result-page-badge">Page ${m.page}</span></div>
            <div class="result-snippet">${escapeHTML(m.snippet)}</div>
        `;
        item.addEventListener("click", () => jumpToPage(m.page));
        listEl.appendChild(item);
    });
}

function saveCurrentPageNote() {
    const textInput = safeEl("note-text-input");
    if (!textInput || !currentBookId) return;

    const text = textInput.value.trim();
    if (!text) return;

    const newNote = {
        id: "note_" + Date.now(),
        page: pageNum,
        text: text,
        date: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" })
    };

    activeNotes.push(newNote);
    safeSetLocalStorage(`pdf_notes_${currentBookId}`, JSON.stringify(activeNotes));
    textInput.value = "";
    renderNotesList();
}

function deleteNote(noteId) {
    activeNotes = activeNotes.filter(n => n.id !== noteId);
    safeSetLocalStorage(`pdf_notes_${currentBookId}`, JSON.stringify(activeNotes));
    renderNotesList();
}

function renderNotesList() {
    const listEl = safeEl("notes-list");
    const countEl = safeEl("notes-count");
    if (!listEl) return;

    if (countEl) countEl.textContent = activeNotes.length;

    if (activeNotes.length === 0) {
        listEl.innerHTML = `<p class="panel-empty-text">No notes recorded yet.</p>`;
        return;
    }

    listEl.innerHTML = "";
    activeNotes.forEach(note => {
        const card = document.createElement("div");
        card.className = "note-card";
        card.innerHTML = `
            <div class="card-top-row">
                <span class="note-page-tag">Page ${note.page}</span>
                <span class="note-date">${note.date || ''}</span>
                <button class="delete-btn delete-note-btn">🗑️</button>
            </div>
            <div class="note-text-body"></div>
        `;
        card.querySelector(".note-text-body").textContent = note.text;
        card.querySelector(".note-page-tag").addEventListener("click", () => jumpToPage(note.page));
        card.querySelector(".delete-note-btn").addEventListener("click", () => deleteNote(note.id));
        listEl.appendChild(card);
    });
}

function exportBackupData() {
    const backupPayload = {
        bookId: currentBookId,
        bookmarks: activeBookmarks,
        notes: activeNotes
    };
    const jsonString = JSON.stringify(backupPayload, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `${currentBookId}_backup.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function importBackupData(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            if (data.bookmarks) activeBookmarks = validateBookmarks(data.bookmarks);
            if (data.notes) activeNotes = validateNotes(data.notes);

            safeSetLocalStorage(`pdf_bookmarks_${currentBookId}`, JSON.stringify(activeBookmarks));
            safeSetLocalStorage(`pdf_notes_${currentBookId}`, JSON.stringify(activeNotes));

            renderBookmarksList();
            renderNotesList();
            updateBookmarkButtonState();
            alert("Backup imported successfully!");
        } catch (err) {
            alert("Import failed: invalid JSON format.");
        }
    };
    reader.readAsText(file);
}

function openSidePanel(tabId) {
    const panel = safeEl("reader-side-panel");
    if (panel) panel.classList.remove("collapsed");
    if (tabId) switchPanelTab(tabId);
}

function toggleSidePanel() {
    const panel = safeEl("reader-side-panel");
    if (panel) panel.classList.toggle("collapsed");
}

function switchPanelTab(tabId) {
    document.querySelectorAll(".panel-tab-btn").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.tab === tabId);
    });
    document.querySelectorAll(".panel-tab-content").forEach(content => {
        content.classList.toggle("active", content.id === tabId);
    });
}

document.addEventListener("DOMContentLoaded", initApplication);