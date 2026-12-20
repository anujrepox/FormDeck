// FormDeck Chrome Extension — Standalone Side Panel (Manifest V3)
// Works 100% locally on ANY website without needing the FormDeck website open:
// - Smart multilingual Clerk (EN / HI / BN) with validation, normalization & jargon glossary
// - Live Voice Input via Chrome's built-in SpeechRecognition + spoken replies via speechSynthesis
// - Local IndexedDB Document Vault + DataTransfer auto-attach for <input type="file">
// - DOM Map, Field Highlighting & Read-Aloud Safety Review
// - Optional Backend URL in Settings for server-side AI OCR on ID card photos

const DOC_SLOTS = [
  { slot: "photo", label: "Passport Photo", hint: "JPG/PNG · auto-fits ≤ 50 KB", accept: "image/*", maxKb: 50 },
  { slot: "signature", label: "Signature Scan", hint: "JPG/PNG · auto-fits ≤ 20 KB", accept: "image/*", maxKb: 20 },
  { slot: "aadhaar", label: "Aadhaar / ID Proof", hint: "PDF/JPG · ≤ 200 KB", accept: "image/*,application/pdf", maxKb: 200 },
  { slot: "pan", label: "PAN Card Copy", hint: "PDF/JPG · ≤ 200 KB", accept: "image/*,application/pdf", maxKb: 200 },
  { slot: "address_proof", label: "Address Proof", hint: "PDF/JPG · ≤ 200 KB", accept: "image/*,application/pdf", maxKb: 200 },
];

const LANG_LOCALES = { EN: "en-IN", HI: "hi-IN", HG: "en-IN", BN: "bn-IN" };

const COPY = {
  EN: {
    intro: "Ready to fill this page. Speak, type, or attach files from Docs.",
    ask: (lbl) => `${lbl}?`,
    filled: (_lbl, _val, nextLbl) =>
      nextLbl ? `Got it. ${nextLbl}?` : "All fields done. Please review and enter any OTP manually.",
    skipped: (_lbl, nextLbl) =>
      nextLbl ? `Skipped. ${nextLbl}?` : "All remaining fields are ready for review.",
    done: "All fields filled! Please review, enter any OTP yourself, then click Submit.",
    otpSafe: "For your safety, please type OTPs, passwords, or CVVs directly into the webpage yourself.",
    noEmpty: "No empty fillable fields found on this page.",
    summaryHead: (title) => `Summary for ${title}: `,
    summaryEmpty: "No filled details found yet.",
    summaryEnd: " Please verify, enter any OTP yourself, and click Submit.",
    invalidPhone: "Please share a valid 10-digit mobile number.",
    invalidEmail: "That doesn't look like a valid email. Try again.",
    invalidPan: "PAN should be 10 characters like ABCDE1234F.",
    invalidAadhaar: "Aadhaar should be 12 digits.",
    invalidIfsc: "IFSC should be 11 characters like SBIN0001234.",
    invalidPin: "PIN code should be 6 digits.",
    invalidDate: "Please give a valid date like 14/08/1992.",
    noMatchSelect: (opts) => `Try one of: ${opts.slice(0, 5).join(", ")}.`,
  },
  HI: {
    intro: "इस पेज के लिए तैयार। बोलें, लिखें या Docs से फ़ाइलें जोड़ें।",
    ask: (lbl) => `${lbl}?`,
    filled: (_lbl, _val, nextLbl) =>
      nextLbl ? `ठीक है, ${nextLbl}?` : "सभी फ़ील्ड भर गए। कृपया जाँचें और OTP खुद दर्ज करें।",
    skipped: (_lbl, nextLbl) =>
      nextLbl ? `छोड़ दिया। ${nextLbl}?` : "समीक्षा के लिए तैयार है।",
    done: "सभी फ़ील्ड भर गए हैं! कृपया जाँचें, OTP खुद डालें और Submit दबाएँ।",
    otpSafe: "सुरक्षा के लिए OTP, पासवर्ड या CVV खुद ही वेबपेज पर दर्ज करें।",
    noEmpty: "इस पेज पर कोई खाली फ़ील्ड नहीं मिला।",
    summaryHead: (title) => `${title} का सारांश: `,
    summaryEmpty: "अभी कोई जानकारी नहीं भरी गई है।",
    summaryEnd: " कृपया सब जाँच लें, OTP खुद डालें और Submit करें।",
    invalidPhone: "कृपया सही 10 अंकों का मोबाइल नंबर बताइए।",
    invalidEmail: "यह सही ईमेल नहीं लग रहा। दोबारा बताइए।",
    invalidPan: "PAN 10 अक्षरों का होना चाहिए जैसे ABCDE1234F।",
    invalidAadhaar: "आधार नंबर 12 अंकों का होना चाहिए।",
    invalidIfsc: "IFSC कोड 11 अक्षरों का होना चाहिए जैसे SBIN0001234।",
    invalidPin: "पिन कोड 6 अंकों का होना चाहिए।",
    invalidDate: "कृपया सही तारीख बताइए जैसे 14/08/1992।",
    noMatchSelect: (opts) => `उपलब्ध: ${opts.slice(0, 5).join(", ")}।`,
  },
  BN: {
    intro: "এই পেজের জন্য প্রস্তুত। বলুন, লিখুন বা Docs থেকে ফাইল যুক্ত করুন।",
    ask: (lbl) => `${lbl}?`,
    filled: (_lbl, _val, nextLbl) =>
      nextLbl ? `ঠিক আছে, ${nextLbl}?` : "সব ঘর পূরণ হয়েছে। যাচাই করে OTP নিজে দিন।",
    skipped: (_lbl, nextLbl) =>
      nextLbl ? `বাদ দিলাম। ${nextLbl}?` : "রিভিউ করার জন্য প্রস্তুত।",
    done: "সব প্রয়োজনীয় ঘর পূরণ হয়েছে! দয়া করে যাচাই করুন, OTP নিজে দিন এবং Submit চাপুন।",
    otpSafe: "নিরাপত্তার জন্য OTP, পাসওয়ার্ড বা CVV অনুগ্রহ করে নিজেই পেজে লিখুন।",
    noEmpty: "এই পেজে কোনো খালি ফিল্ড পাওয়া যায়নি।",
    summaryHead: (title) => `${title} এর সারসংক্ষেপ: `,
    summaryEmpty: "এখনও কোনো তথ্য পূরণ হয়নি।",
    summaryEnd: " দয়া করে সব যাচাই করে OTP নিজে দিন এবং Submit করুন।",
    invalidPhone: "দয়া করে সঠিক ১০ সংখ্যার মোবাইল নম্বর দিন।",
    invalidEmail: "এটি সঠিক ইমেইল নয়। আবার দিন (যেমন name@gmail.com)।",
    invalidPan: "PAN ১০ অক্ষরের হওয়া উচিত (যেমন ABCDE1234F)।",
    invalidAadhaar: "আধার নম্বর ১২ সংখ্যার হওয়া উচিত।",
    invalidIfsc: "IFSC কোড ১১ অক্ষরের হওয়া উচিত (যেমন SBIN0001234)।",
    invalidPin: "পিন কোড ৬ সংখ্যার হওয়া উচিত।",
    invalidDate: "দয়া করে সঠিক তারিখ দিন (যেমন 14/08/1992)।",
    noMatchSelect: (opts) => `বিকল্পটি পাওয়া যায়নি। উপলব্ধ: ${opts.slice(0, 5).join(", ")}।`,
  },
  HG: {
    intro: "Ready! Hinglish mein boliye — form English mein bharega.",
    ask: (lbl) => `${lbl} kya hai?`,
    filled: (_lbl, _val, nextLbl) =>
      nextLbl ? `Ho gaya! ${nextLbl}?` : "Sab fields bhar gaye! Details check karein aur OTP khud dalein.",
    skipped: (_lbl, nextLbl) =>
      nextLbl ? `Skip kar diya. ${nextLbl}?` : "Baaki fields review ke liye ready hain.",
    done: "Sab fields filled hain! Review karein, OTP khud dalein, aur Submit dabayein.",
    otpSafe: "Safety ke liye OTP, password ya CVV khud webpage par type kijiye.",
    noEmpty: "Is page par koi empty field nahi mila.",
    summaryHead: (title) => `${title} ka summary: `,
    summaryEmpty: "Abhi koi detail nahi bhari gayi hai.",
    summaryEnd: " Sab check karke OTP khud dalein aur Submit karein.",
    invalidPhone: "Exact 10 digits ka mobile number boliye.",
    invalidEmail: "Yeh email sahi nahi lag raha. Dobara boliye.",
    invalidPan: "PAN 10 characters ka hota hai, jaise ABCDE1234F.",
    invalidAadhaar: "Aadhaar 12 digits ka hota hai.",
    invalidIfsc: "IFSC 11 characters ka hota hai, jaise SBIN0001234.",
    invalidPin: "PIN code 6 digits ka hota hai.",
    invalidDate: "Date sahi format mein boliye, jaise 14/08/1992.",
    noMatchSelect: (opts) => `Inmein se boliye: ${opts.slice(0, 5).join(", ")}.`,
  },
};

const JARGON = {
  ifsc: {
    term: "IFSC Code",
    EN: "IFSC is an 11-character code identifying your exact bank branch (example: SBIN0001234). You can find it on your passbook or cheque leaf.",
    HI: "IFSC 11 अक्षरों का कोड है जो आपकी बैंक शाखा की पहचान करता है (उदाहरण: SBIN0001234)। यह आपकी पासबुक या चेक पर लिखा होता है।",
    HG: "IFSC ek 11-character code hai jo aapki bank branch batata hai (jaise SBIN0001234). Yeh passbook ya cheque par hota hai.",
    BN: "IFSC হলো ১১ অক্ষরের কোড যা আপনার ব্যাংকের শাখা চিহ্নিত করে (যেমন: SBIN0001234)। এটি পাসবই বা চেকে থাকে।",
  },
  kyc: {
    term: "KYC",
    EN: "KYC (Know Your Customer) verifies your identity and address using documents like Aadhaar or PAN so banks and services stay safe.",
    HI: "KYC (अपने ग्राहक को जानें) आपकी पहचान और पते की पुष्टि करता है, जैसे आधार या PAN कार्ड से।",
    HG: "KYC ka matlab aapki identity aur address verify karna (Aadhaar ya PAN card se).",
    BN: "KYC মানে আপনার পরিচয় ও ঠিকানা যাচাই করা (আধার বা PAN কার্ডের মাধ্যমে)।",
  },
  pan: {
    term: "PAN",
    EN: "PAN is a 10-character tax ID issued by the Income Tax Department (format: ABCDE1234F).",
    HI: "PAN आयकर विभाग द्वारा जारी 10 अक्षरों का पहचान नंबर है (जैसे ABCDE1234F)।",
    HG: "PAN ek 10-character tax ID hai (format: ABCDE1234F).",
    BN: "PAN হলো আয়কর বিভাগের ১০ অক্ষরের পরিচয় নম্বর (যেমন ABCDE1234F)।",
  },
  aadhaar: {
    term: "Aadhaar",
    EN: "Aadhaar is a 12-digit unique identity number issued by UIDAI, used as identity and address proof across India.",
    HI: "आधार UIDAI द्वारा जारी 12 अंकों की पहचान संख्या है।",
    HG: "Aadhaar aapka 12-digit unique ID number hai jo UIDAI issue karta hai.",
    BN: "আধার হলো UIDAI প্রদত্ত ১২ সংখ্যার ইউনিক পরিচয় নম্বর।",
  },
  nominee: {
    term: "Nominee",
    EN: "A nominee is the family member or person you choose to receive account funds or benefits if something happens to you.",
    HI: "नॉमिनी वह व्यक्ति (जैसे परिवार का सदस्य) है जिसे आपकी अनुपस्थिति में खाते की राशि या लाभ मिलता है।",
    HG: "Nominee woh person (jaise family member) hai jise aapke baad account ka paisa ya benefit milta hai.",
    BN: "নমিনি হলেন সেই ব্যক্তি (সাধারণত পরিবারের সদস্য) যিনি আপনার অনুপস্থিতিতে অ্যাকাউন্টের টাকা পাবেন।",
  },
  otp: {
    term: "OTP",
    EN: "OTP (One-Time Password) is a temporary secret code sent to your phone/email. Never share it — always type it yourself.",
    HI: "OTP एक अस्थायी गुप्त कोड है जो आपके फोन/ईमेल पर आता है। इसे कभी किसी को न बताएँ और खुद दर्ज करें।",
    HG: "OTP ek temporary secret code hai. Kisi ko mat batana — hamesha khud type karein.",
    BN: "OTP হলো আপনার ফোনে আসা একটি গোপন কোড। কখনো কাউকে বলবেন না, নিজেই লিখুন।",
  },
  cvv: {
    term: "CVV",
    EN: "CVV is the 3-digit security number on the back of your card. Always enter it privately yourself.",
    HI: "CVV आपके कार्ड के पीछे लिखा 3 अंकों का सुरक्षा नंबर है। इसे हमेशा खुद ही दर्ज करें।",
    HG: "CVV card ke peeche wala 3-digit security number hai. Ise hamesha khud type karein.",
    BN: "CVV হলো আপনার কার্ডের পেছনের ৩ সংখ্যার সিকিউরিটি নম্বর। এটি নিজেই দিন।",
  },
  pin: {
    term: "PIN Code",
    EN: "Postal Index Number (PIN) is the 6-digit code identifying your delivery post office/area (example: 110001).",
    HI: "पिन कोड आपके इलाके के डाकघर का 6 अंकों का नंबर है (जैसे 110001)।",
    HG: "PIN code aapke area ke post office ka 6-digit number hai (jaise 110001).",
    BN: "পিন কোড হলো আপনার এলাকার পোস্ট অফিসের ৬ সংখ্যার কোড (যেমন 700001)।",
  },
  dob: {
    term: "Date of Birth",
    EN: "Your birth date as printed on your official ID (example: 14/08/1992).",
    HI: "आपकी जन्म तिथि जैसा आपके सरकारी पहचान पत्र पर लिखा है (जैसे 14/08/1992)।",
    HG: "Aapki birth date jaisi ID card par likhi hai (jaise 14/08/1992).",
    BN: "আপনার সরকারি আইডিতে লেখা জন্ম তারিখ (যেমন 14/08/1992)।",
  },
};

const MONTHS = {
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4,
  may: 5, jun: 6, june: 6, jul: 7, july: 7, aug: 8, august: 8,
  sep: 9, sept: 9, september: 9, oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12,
};

// Default public FormDeck backend URL (auto-connects for anyone installing this extension once published)
const DEFAULT_API_BASE = "https://ais-pre-3vgjrekxbt36qshuhj4nxi-926968846097.asia-east1.run.app";

const state = {
  apiBase: DEFAULT_API_BASE,
  apiConnected: false,
  language: "EN",
  activeTab: "clerk",
  autoSpeak: false,
  portalTitle: "Active Tab",
  fields: [],
  messages: [],
  ocrResult: null,
  savedDocs: {},
  voiceGuideActive: false,
  voiceGuideStarting: false,
  activeFieldId: null,
  skippedIds: new Set(),
  recognition: null,
  noSpeechRetries: 0,
  mediaRecorder: null,
  ignoreNextStop: false,
  micStream: null,
  audioCtx: null,
  vadRafId: null,
  maxRecTimer: null,
  camStream: null,
  isListening: false,
  audioEl: null,
};

const $ = (id) => document.getElementById(id);

function showNotice(text, tone = "info") {
  const el = $("fp-notice");
  el.textContent = text;
  el.className = `fp-notice ${tone}`;
  clearTimeout(showNotice._t);
  showNotice._t = setTimeout(() => el.classList.add("hidden"), 3800);
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  return kb < 1024 ? `${Math.round(kb)} KB` : `${(kb / 1024).toFixed(1)} MB`;
}

function openPermissionTab(kind = "mic") {
  try {
    chrome.tabs.create({ url: chrome.runtime.getURL(`permission.html?type=${kind}`) });
  } catch {
    showNotice("Allow Microphone/Camera in Chrome extension settings.", "error");
  }
}

// --- IndexedDB Document Vault (100% Local) ---
function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("formpilot_ext_vault", 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains("docs")) {
        req.result.createObjectStore("docs", { keyPath: "slot" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function loadVault() {
  try {
    const db = await openDb();
    const list = await new Promise((resolve, reject) => {
      const tx = db.transaction("docs", "readonly");
      const req = tx.objectStore("docs").getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
    state.savedDocs = {};
    list.forEach((d) => { state.savedDocs[d.slot] = d; });
  } catch {
    state.savedDocs = {};
  }
}

async function saveVaultDoc(doc) {
  const db = await openDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction("docs", "readwrite");
    tx.objectStore("docs").put(doc);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
  state.savedDocs[doc.slot] = doc;
}

async function deleteVaultDoc(slot) {
  const db = await openDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction("docs", "readwrite");
    tx.objectStore("docs").delete(slot);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
  delete state.savedDocs[slot];
}

function dataUrlByteSize(url) {
  const b64 = url.split(",")[1] || "";
  return Math.max(0, Math.floor((b64.length * 3) / 4) - (b64.endsWith("==") ? 2 : b64.endsWith("=") ? 1 : 0));
}

async function compressIfNeeded(doc, maxKb) {
  const target = maxKb * 1024;
  if (!doc.mimeType.startsWith("image/") || dataUrlByteSize(doc.dataUrl) <= target) {
    return doc;
  }
  const img = await new Promise((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = doc.dataUrl;
  });
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  let scale = 1;
  let best = doc.dataUrl;
  for (let a = 0; a < 5; a++) {
    canvas.width = Math.max(120, Math.round(img.width * scale));
    canvas.height = Math.max(60, Math.round(img.height * scale));
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    for (const q of [0.8, 0.62, 0.45]) {
      best = canvas.toDataURL("image/jpeg", q);
      if (dataUrlByteSize(best) <= target) {
        return {
          ...doc,
          fileName: doc.fileName.replace(/\.[^.]+$/, "") + ".jpg",
          mimeType: "image/jpeg",
          dataUrl: best,
          sizeBytes: dataUrlByteSize(best),
        };
      }
    }
    scale *= 0.72;
  }
  return { ...doc, mimeType: "image/jpeg", dataUrl: best, sizeBytes: dataUrlByteSize(best) };
}

// --- Active Tab Communication ---
async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function sendToPage(payload) {
  const tab = await getActiveTab();
  if (!tab?.id) throw new Error("No active browser tab.");
  try {
    return await chrome.tabs.sendMessage(tab.id, payload);
  } catch {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content.js"] });
    return await chrome.tabs.sendMessage(tab.id, payload);
  }
}

async function scanActivePage(retryIfEmpty = false) {
  try {
    const res = await sendToPage({ type: "FP_SCAN_FIELDS" });
    if (res?.ok) {
      state.portalTitle = res.portalTitle || "Active Page";
      state.fields = res.fields || [];
      renderDomList();
      renderDocsPanel();
      renderReviewList();
      if (retryIfEmpty && state.fields.length === 0) {
        setTimeout(() => scanActivePage(false), 1100);
      }
    }
  } catch {
    state.fields = [];
    state.portalTitle = "Active Tab";
    renderDomList();
    renderDocsPanel();
    renderReviewList();
    const meta = $("fp-dom-meta");
    if (meta) meta.textContent = "Cannot scan this restricted browser page.";
  }
}

// --- Optional Backend Helper (ONLY used if user sets a live public URL) ---
function normalizeApiBase(raw) {
  return String(raw || "").trim().replace(/\/+$/, "");
}

function isStalePrivateUrl(url) {
  return /ais-dev-3vgjrekxbt36qshuhj4nxi/i.test(url || "");
}

async function testBackendUrl(rawUrl) {
  const base = normalizeApiBase(rawUrl);
  const st = $("fp-api-status");
  if (!base) {
    state.apiConnected = false;
    if (st) {
      st.textContent = "Running standalone — no FormDeck website needed.";
      st.style.color = "#a1a1aa";
    }
    return true;
  }
  if (st) {
    st.textContent = "Checking connection…";
    st.style.color = "#a1a1aa";
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(`${base}/api/health`, { method: "GET", signal: controller.signal });
    const ct = res.headers.get("content-type") || "";
    if (res.ok && ct.includes("application/json")) {
      const data = await res.json().catch(() => ({}));
      if (data.ok) {
        state.apiConnected = true;
        if (st) {
          st.textContent = "Connected! AI OCR & cloud voice enabled.";
          st.style.color = "#a7f3d0";
        }
        return true;
      }
    }
    state.apiConnected = false;
    if (st) {
      st.textContent = `Could not connect (HTTP ${res.status}). Staying in standalone mode.`;
      st.style.color = "#fecaca";
    }
    return false;
  } catch {
    state.apiConnected = false;
    if (st) {
      st.textContent = "Unreachable. Staying in standalone mode.";
      st.style.color = "#fecaca";
    }
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function apiPostOptional(path, body, timeoutMs = 20000) {
  const base = normalizeApiBase(state.apiBase);
  if (!base) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${base}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const ct = res.headers.get("content-type") || "";
    if (!res.ok || !ct.includes("application/json")) return null;
    return await res.json().catch(() => null);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// --- Built-in Browser Speech Output (Instant, Zero Server) ---
function stopAudio() {
  if (state.audioEl) {
    state.audioEl.pause();
    state.audioEl = null;
  }
  window.speechSynthesis?.cancel();
}

const ttsCache = new Map();

async function playCachedAudio(dataUrl) {
  await new Promise((resolve) => {
    const audio = new Audio(dataUrl);
    state.audioEl = audio;
    let done = false;
    const finish = () => { if (!done) { done = true; resolve(); } };
    const guard = setTimeout(finish, 12000);
    audio.onended = () => { clearTimeout(guard); finish(); };
    audio.onerror = () => { clearTimeout(guard); finish(); };
    audio.play().catch(() => { clearTimeout(guard); finish(); });
  });
}

async function speakText(text, force = false) {
  if (!force && !state.autoSpeak) return;
  const clean = String(text || "").trim();
  if (!clean) return;
  stopAudio();
  if (state.apiBase && state.apiConnected) {
    const key = `${state.language}:${clean}`;
    const cached = ttsCache.get(key);
    if (cached) {
      await playCachedAudio(cached);
      return;
    }
    const data = await apiPostOptional("/api/tts", { text: clean, language: state.language }, 3500);
    if (data?.audioBase64) {
      const url = `data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`;
      if (ttsCache.size > 40) ttsCache.delete(ttsCache.keys().next().value);
      ttsCache.set(key, url);
      await playCachedAudio(url);
      return;
    }
  }
  await new Promise((resolve) => {
    if (!window.speechSynthesis) { resolve(); return; }
    let done = false;
    const finish = () => { if (!done) { done = true; resolve(); } };
    const guard = setTimeout(finish, Math.min(7000, Math.max(1200, clean.length * 52)));
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = LANG_LOCALES[state.language] || "en-IN";
    u.rate = 1.22;
    u.onend = () => { clearTimeout(guard); finish(); };
    u.onerror = () => { clearTimeout(guard); finish(); };
    try {
      window.speechSynthesis.speak(u);
    } catch {
      clearTimeout(guard);
      finish();
    }
  });
}

// --- Local Smart Validation, Normalization & Field Matching ---
function fieldMeta(f) {
  return `${f.label || ""} ${f.selector || ""} ${f.placeholder || ""} ${f.type || ""}`.toLowerCase();
}

function getNextEmptyField(excludeIds = state.skippedIds) {
  return (
    state.fields.find((f) => !f.sensitiveOtp && f.type !== "file" && !excludeIds.has(f.id) && !f.currentValue) ||
    null
  );
}

function dedupeRepeatedWords(raw) {
  const tokens = String(raw || "").trim().split(/\s+/).filter(Boolean);
  if (tokens.length <= 1) return tokens.join(" ");
  // Remove consecutive repeated single words ("Anuj Anuj" -> "Anuj")
  const single = [];
  for (const tok of tokens) {
    const prev = single[single.length - 1];
    if (prev && prev.toLowerCase() === tok.toLowerCase()) continue;
    single.push(tok);
  }
  // Remove consecutive repeated 2-word phrases ("Anuj Sharma Anuj Sharma" -> "Anuj Sharma")
  const result = [];
  for (let i = 0; i < single.length; i++) {
    if (
      result.length >= 2 &&
      i + 1 < single.length &&
      result[result.length - 2].toLowerCase() === single[i].toLowerCase() &&
      result[result.length - 1].toLowerCase() === single[i + 1].toLowerCase()
    ) {
      i += 1;
      continue;
    }
    result.push(single[i]);
  }
  return result.join(" ");
}

function cleanSpokenAnswer(raw) {
  const stripped = String(raw || "")
    .trim()
    .replace(/[।.!?,]+$/g, "")
    .replace(/^(um+|uh+|er+|hmm+|okay|ok|yes|yeah|actually|basically|like)\s+/i, "")
    .replace(/^(my\s+|mera\s+|আমার\s+)?(first\s+name|last\s+name|full\s+name|name|naam|নাম|email|e-mail|phone|mobile|number|pan|aadhaar|aadhar|ifsc|address|dob|date\s+of\s+birth|pin\s*code|city|state)\s*(is|hai|হয়|:|=)?\s*/i, "")
    .replace(/\s+(hai|please|plz)$/i, "")
    .trim();
  return dedupeRepeatedWords(stripped || String(raw || "").trim());
}

function parseDateValue(raw, inputType) {
  const clean = raw.trim().replace(/,/g, " ").replace(/\s+/g, " ");
  let d, m, y;
  let match = clean.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (match) {
    y = +match[1]; m = +match[2]; d = +match[3];
  } else if ((match = clean.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/))) {
    d = +match[1]; m = +match[2]; y = +match[3];
  } else if ((match = clean.match(/^(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]+)\s+(\d{4})$/i))) {
    d = +match[1]; m = MONTHS[match[2].toLowerCase()]; y = +match[3];
  } else if ((match = clean.match(/^([a-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?\s+(\d{4})$/i))) {
    m = MONTHS[match[1].toLowerCase()]; d = +match[2]; y = +match[3];
  }
  if (!d || !m || !y || m < 1 || m > 12 || d < 1 || d > 31 || y < 1900 || y > 2100) return null;
  const dd = String(d).padStart(2, "0");
  const mm = String(m).padStart(2, "0");
  return inputType === "date" ? `${y}-${mm}-${dd}` : `${dd}/${mm}/${y}`;
}

function normalizeEmailSpoken(raw) {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+at\s+the\s+rate\s+|\s+at\s+/gi, "@")
    .replace(/\s+dot\s+/gi, ".")
    .replace(/\s+/g, "")
    .replace(/[.,;]+$/, "");
}

function validateAndNormalizeField(field, rawValue) {
  const c = COPY[state.language] || COPY.EN;
  const meta = fieldMeta(field);
  const cleaned = dedupeRepeatedWords(String(rawValue || "").trim().replace(/[।.!]+$/, "").trim());
  if (!cleaned) return { ok: false, error: c.ask(field.label) };

  if (field.type === "select" && Array.isArray(field.options) && field.options.length) {
    const low = cleaned.toLowerCase();
    const match =
      field.options.find((o) => o.toLowerCase() === low) ||
      field.options.find((o) => o.toLowerCase().includes(low) || low.includes(o.toLowerCase()));
    if (!match) return { ok: false, error: c.noMatchSelect(field.options) };
    return { ok: true, value: match };
  }

  if (field.type === "radio" || field.type === "checkbox") {
    const low = cleaned.toLowerCase();
    if (/^(no|false|off|uncheck|0)$/i.test(low)) return { ok: true, value: "false" };
    return { ok: true, value: "true" };
  }

  if (field.type === "email" || /\bemail|e-mail\b/.test(meta)) {
    const email = normalizeEmailSpoken(cleaned);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, error: c.invalidEmail };
    return { ok: true, value: email };
  }

  if (/\bpan\b/.test(meta) && !/company|expand/.test(meta)) {
    const pan = cleaned.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan)) return { ok: false, error: c.invalidPan };
    return { ok: true, value: pan };
  }

  if (/\baadhaar|aadhar|uid\b/.test(meta)) {
    const digits = cleaned.replace(/\D/g, "");
    if (digits.length !== 12) return { ok: false, error: c.invalidAadhaar };
    return { ok: true, value: `${digits.slice(0, 4)} ${digits.slice(4, 8)} ${digits.slice(8, 12)}` };
  }

  if (/\bifsc\b/.test(meta)) {
    const ifsc = cleaned.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc)) return { ok: false, error: c.invalidIfsc };
    return { ok: true, value: ifsc };
  }

  if (/\bpin\s*code|pincode|postal\b/.test(meta)) {
    const digits = cleaned.replace(/\D/g, "");
    if (digits.length !== 6) return { ok: false, error: c.invalidPin };
    return { ok: true, value: digits };
  }

  if (field.type === "tel" || /\bmobile|phone|contact\s*no|whatsapp\b/.test(meta)) {
    let digits = cleaned.replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
    if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
    if (digits.length !== 10) return { ok: false, error: c.invalidPhone };
    return { ok: true, value: digits };
  }

  if (field.type === "date" || /\bdob|date\s*of\s*birth|birth\s*date\b/.test(meta)) {
    const parsed = parseDateValue(cleaned, field.type);
    if (!parsed) return { ok: false, error: c.invalidDate };
    return { ok: true, value: parsed };
  }

  // Friendly title-casing for pure lowercase single/multi-word names
  if (/\bname\b/.test(meta) && cleaned === cleaned.toLowerCase()) {
    const titled = cleaned.replace(/\b[a-z]/g, (ch) => ch.toUpperCase());
    return { ok: true, value: titled };
  }

  return { ok: true, value: cleaned };
}

function findJargonExplanation(text) {
  const low = text.toLowerCase();
  const isQuestion = /\?|what\s+is|meaning|explain|মানে|কী|কি|क्या\s+है|मतलब/.test(low);
  if (!isQuestion) return null;
  for (const key of Object.keys(JARGON)) {
    if (new RegExp(`\\b${key}\\b`, "i").test(low)) {
      const entry = JARGON[key];
      return entry[state.language] || entry.EN;
    }
  }
  return null;
}

function findMatchingRadioByLabel(text) {
  const low = text.trim().toLowerCase();
  if (!["male", "female", "other"].includes(low)) return null;
  return state.fields.find((f) => {
    if (f.type !== "radio") return false;
    return fieldMeta(f).includes(low) && (low === "male" ? !fieldMeta(f).includes("female") : true);
  });
}

function matchBestFieldForFreeText(text, currentField) {
  const low = text.toLowerCase();
  const fillable = state.fields.filter((f) => !f.sensitiveOtp && f.type !== "file");

  // Direct email/phone/PAN/Aadhaar/IFSC pattern auto-routing
  if (/\S+@\S+\.\S+/.test(low) || /\s+at\s+.*\s+dot\s+/.test(low)) {
    const em = fillable.find((f) => f.type === "email" || /email/.test(fieldMeta(f)));
    if (em) return em;
  }
  if (/^[A-Za-z]{5}\d{4}[A-Za-z]$/.test(text.trim())) {
    const pan = fillable.find((f) => /\bpan\b/.test(fieldMeta(f)));
    if (pan) return pan;
  }
  if (/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/.test(text.trim())) {
    const ifsc = fillable.find((f) => /\bifsc\b/.test(fieldMeta(f)));
    if (ifsc) return ifsc;
  }
  const radioMatch = findMatchingRadioByLabel(text);
  if (radioMatch) return radioMatch;

  if (currentField && !currentField.sensitiveOtp && currentField.type !== "file") {
    return currentField;
  }
  return getNextEmptyField() || fillable[0] || null;
}

async function runLocalClerk(userText) {
  const c = COPY[state.language] || COPY.EN;
  const trimmed = userText.trim();
  const current =
    state.fields.find((f) => f.id === state.activeFieldId && !f.sensitiveOtp && f.type !== "file") ||
    getNextEmptyField();

  // 1. Refuse OTP/password entries safely
  if (/\b(otp|one[\s_-]*time|cvv|mpin|password)\b/i.test(trimmed) && /\d{3,}/.test(trimmed)) {
    return {
      assistantReply: c.otpSafe,
      extractedFields: [],
      validationIssues: [],
      nextFieldId: "OTP_PAUSE",
    };
  }

  // 2. Skip / Back / Go-to-field navigation commands
  if (/^(skip|next|next\s+field|pass|agla|छोड़ो|स्किप|বাদ|পরবর্তী)$/i.test(trimmed)) {
    if (current) state.skippedIds.add(current.id);
    const next = getNextEmptyField();
    return {
      assistantReply: current ? c.skipped(current.label, next?.label) : (next ? c.ask(next.label) : c.done),
      extractedFields: [],
      validationIssues: [],
      nextFieldId: next ? next.id : "OTP_PAUSE",
    };
  }

  if (/^(back|previous|previous\s+field|go\s+back|pichla|पिछला|আগের)$/i.test(trimmed)) {
    const fillable = state.fields.filter((f) => !f.sensitiveOtp && f.type !== "file");
    const idx = current ? fillable.findIndex((f) => f.id === current.id) : 0;
    const prev = idx > 0 ? fillable[idx - 1] : fillable[0];
    if (prev) {
      state.skippedIds.delete(prev.id);
      return {
        assistantReply: c.ask(prev.label),
        extractedFields: [],
        validationIssues: [],
        nextFieldId: prev.id,
      };
    }
  }

  const gotoMatch = trimmed.match(/^(?:go\s+to|jump\s+to|open\s+field|edit|change)\s+(.+)$/i);
  if (gotoMatch) {
    const wanted = gotoMatch[1].trim().toLowerCase();
    const target = state.fields.find(
      (f) => !f.sensitiveOtp && f.type !== "file" && f.label.toLowerCase().includes(wanted)
    );
    if (target) {
      state.skippedIds.delete(target.id);
      return {
        assistantReply: c.ask(target.label),
        extractedFields: [],
        validationIssues: [],
        nextFieldId: target.id,
      };
    }
  }

  // 3. Jargon explanation
  const explanation = findJargonExplanation(trimmed);
  if (explanation) {
    const follow = current ? ` ${c.ask(current.label)}` : "";
    return {
      assistantReply: `${explanation}${follow}`,
      extractedFields: [],
      validationIssues: [],
      nextFieldId: current ? current.id : "OTP_PAUSE",
    };
  }

  // 4. Multi-field "key value, key value" extraction when commas/colons exist
  const extracted = [];
  const labelPairs = trimmed.split(/[,;\n]+/).map((p) => p.trim()).filter(Boolean);
  if (labelPairs.length > 1) {
    for (const part of labelPairs) {
      const m = part.match(/^([a-zA-Z\s'.]+?)(?:\s*[:=]\s*|\s+is\s+|\s+)(.+)$/);
      if (!m) continue;
      const key = m[1].trim().toLowerCase();
      const val = cleanSpokenAnswer(m[2].trim());
      const matched = state.fields.find(
        (f) => !f.sensitiveOtp && f.type !== "file" && (f.label.toLowerCase().includes(key) || key.includes(f.label.toLowerCase()))
      );
      if (matched) {
        const res = validateAndNormalizeField(matched, val);
        if (res.ok) extracted.push({ fieldId: matched.id, value: res.value });
      }
    }
    if (extracted.length > 0) {
      const filledIds = new Set(extracted.map((e) => e.fieldId));
      const next = state.fields.find((f) => !f.sensitiveOtp && f.type !== "file" && !state.skippedIds.has(f.id) && !f.currentValue && !filledIds.has(f.id));
      const summary = extracted.map((e) => {
        const f = state.fields.find((x) => x.id === e.fieldId);
        return `${f?.label}: ${e.value}`;
      }).join(", ");
      return {
        assistantReply: next ? `Filled ${summary}. Next, ${c.ask(next.label)}` : `Filled ${summary}. ${c.done}`,
        extractedFields: extracted,
        validationIssues: [],
        nextFieldId: next ? next.id : "OTP_PAUSE",
      };
    }
  }

  // 5. Single-field answer (smart-routed & cleaned)
  const target = matchBestFieldForFreeText(trimmed, current);
  if (!target) {
    return { assistantReply: c.noEmpty, extractedFields: [], validationIssues: [], nextFieldId: "OTP_PAUSE" };
  }

  const cleanedAnswer = cleanSpokenAnswer(trimmed);

  // Smart First + Last Name split: if asked for "First Name" and user says "Anuj Sharma"
  if (/first\s*name/i.test(fieldMeta(target))) {
    const words = cleanedAnswer.split(/\s+/).filter(Boolean);
    const lastField = state.fields.find(
      (f) => f.id !== target.id && !f.sensitiveOtp && f.type !== "file" && /last\s*name|surname/i.test(fieldMeta(f))
    );
    if (words.length >= 2 && lastField && !lastField.currentValue) {
      const fn = validateAndNormalizeField(target, words[0]);
      const ln = validateAndNormalizeField(lastField, words.slice(1).join(" "));
      if (fn.ok && ln.ok) {
        const next = state.fields.find(
          (f) => f.id !== target.id && f.id !== lastField.id && !f.sensitiveOtp && f.type !== "file" && !state.skippedIds.has(f.id) && !f.currentValue
        );
        return {
          assistantReply: next
            ? `Filled ${target.label}: ${fn.value}, ${lastField.label}: ${ln.value}. Next, ${c.ask(next.label)}`
            : `Filled ${target.label}: ${fn.value}, ${lastField.label}: ${ln.value}. ${c.done}`,
          extractedFields: [
            { fieldId: target.id, value: fn.value },
            { fieldId: lastField.id, value: ln.value },
          ],
          validationIssues: [],
          nextFieldId: next ? next.id : "OTP_PAUSE",
        };
      }
    }
  }

  const check = validateAndNormalizeField(target, cleanedAnswer);
  if (!check.ok) {
    return {
      assistantReply: check.error,
      extractedFields: [],
      validationIssues: [{ fieldId: target.id, attemptedValue: cleanedAnswer, politeMessage: check.error }],
      nextFieldId: target.id,
    };
  }

  const next = state.fields.find(
    (f) => f.id !== target.id && !f.sensitiveOtp && f.type !== "file" && !state.skippedIds.has(f.id) && !f.currentValue
  );
  const displayVal = target.type === "radio" || target.type === "checkbox" ? target.label : check.value;
  return {
    assistantReply: c.filled(target.label, displayVal, next?.label),
    extractedFields: [{ fieldId: target.id, value: check.value }],
    validationIssues: [],
    nextFieldId: next ? next.id : "OTP_PAUSE",
  };
}

// --- Clerk UI & Execution ---
function addMessage(role, text, opts = {}) {
  state.messages.push({ role, text, ...opts });
  const container = $("fp-messages");
  if (role === "intro") {
    const p = document.createElement("p");
    p.className = "fp-msg-intro";
    p.textContent = text;
    container.appendChild(p);
  } else if (role === "user") {
    const div = document.createElement("div");
    div.className = "fp-msg-user";
    div.textContent = text;
    container.appendChild(div);
  } else {
    const div = document.createElement("div");
    div.className = `fp-msg-bot ${opts.kind || ""}`;
    div.textContent = text;
    if (opts.injected?.length) {
      const list = document.createElement("div");
      list.className = "fp-injected-list";
      opts.injected.forEach((it) => {
        const row = document.createElement("div");
        row.className = "fp-injected-item";
        const l = document.createElement("span");
        l.textContent = `✓ ${it.label}`;
        const v = document.createElement("span");
        v.textContent = it.value;
        row.append(l, v);
        list.appendChild(row);
      });
      div.appendChild(list);
    }
    container.appendChild(div);
  }
  container.parentElement.parentElement.scrollTop = container.parentElement.parentElement.scrollHeight;
}

function getApiFields() {
  return state.fields
    .filter((f) => f.type !== "file")
    .map((f) => ({
      id: f.id,
      label: f.label,
      type: f.type,
      required: f.required,
      sensitiveOtp: f.sensitiveOtp,
      options: f.options,
      validationHint: f.placeholder,
    }));
}

function getFilledValuesMap() {
  const m = {};
  state.fields.forEach((f) => {
    if (!f.sensitiveOtp && f.currentValue) m[f.id] = f.currentValue;
  });
  return m;
}

async function applyClerkData(data) {
  const injected = [];
  for (const item of data.extractedFields || []) {
    const field = state.fields.find((f) => f.id === item.fieldId);
    if (!field || field.sensitiveOtp || field.type === "file") continue;
    try {
      const res = await sendToPage({ type: "FP_FILL_FIELD", fieldId: field.id, value: item.value });
      if (res?.ok) {
        field.currentValue = item.value;
        injected.push({ label: field.label, value: item.value });
      }
    } catch {
      // ignore if restricted tab
    }
  }
  renderDomList();
  renderReviewList();

  const isOtpPause = data.nextFieldId === "OTP_PAUSE";
  addMessage("assistant", data.assistantReply || "Done.", {
    kind: isOtpPause ? "safety" : (data.validationIssues?.length ? "validation" : ""),
    injected,
  });

  // Always advance & highlight the next field like a human (both Voice Guide and manual mode)
  const nextField = isOtpPause
    ? null
    : state.fields.find((f) => f.id === data.nextFieldId && !f.sensitiveOtp && f.type !== "file") ||
      getNextEmptyField();

  if (nextField) {
    state.activeFieldId = nextField.id;
    sendToPage({ type: "FP_FOCUS_FIELD", fieldId: nextField.id }).catch(() => {});
  } else if (isOtpPause) {
    state.activeFieldId = null;
  }

  if (state.voiceGuideActive) {
    if (isOtpPause) {
      stopVoiceGuide();
      switchTab("review");
      showNotice("Paused safely before OTP / Submit.", "success");
      await speakText(data.assistantReply || "", true);
      return;
    }
    if (nextField) {
      $("fp-voice-title").textContent = `Asking: ${nextField.label}`;
    }
    await speakText(data.assistantReply || "", true);
    if (state.voiceGuideActive) startListening();
  } else if (data.assistantReply) {
    speakText(data.assistantReply);
  }
}

async function sendClerkText(text) {
  const trimmed = dedupeRepeatedWords(String(text || "").trim());
  if (!trimmed) return;
  // Natural voice/text tab navigation
  const tabsOrder = ["clerk", "scan", "docs", "review"];
  if (/^(next\s+tab|go\s+to\s+next\s+tab)$/i.test(trimmed)) {
    const nextTab = tabsOrder[(tabsOrder.indexOf(state.activeTab) + 1) % tabsOrder.length];
    switchTab(nextTab);
    showNotice(`Opened ${nextTab.toUpperCase()} tab.`, "info");
    return;
  }
  if (/^(prev(ious)?\s+tab|last\s+tab)$/i.test(trimmed)) {
    const prevTab = tabsOrder[(tabsOrder.indexOf(state.activeTab) - 1 + tabsOrder.length) % tabsOrder.length];
    switchTab(prevTab);
    showNotice(`Opened ${prevTab.toUpperCase()} tab.`, "info");
    return;
  }
  const openTabMatch = trimmed.match(/^(?:open|show|go\s+to|switch\s+to)\s+(clerk|scan|docs|documents|dom|review)\b/i);
  if (openTabMatch) {
    const raw = openTabMatch[1].toLowerCase();
    const mapped = raw === "documents" ? "docs" : raw;
    switchTab(mapped);
    showNotice(`Opened ${mapped.toUpperCase()} tab.`, "info");
    return;
  }
  addMessage("user", trimmed);
  if (/\b(upload|attach)\b.*\b(doc|photo|signature|aadhaar|pan|file|pdf)/i.test(trimmed)) {
    switchTab("docs");
    addMessage("assistant", "Opened Docs tab so you can auto-attach your saved files.");
    return;
  }
  $("fp-busy").classList.remove("hidden");
  try {
    if (!state.fields.length) await scanActivePage();
    // Optional AI upgrade if user connected a live public backend URL
    let data = null;
    if (state.apiBase && state.apiConnected) {
      const asking = state.fields.find((f) => f.id === state.activeFieldId);
      data = await apiPostOptional("/api/clerk", {
        language: state.language,
        portalTitle: state.portalTitle,
        fields: getApiFields(),
        filledValues: getFilledValuesMap(),
        currentFieldId: asking?.id || "",
        currentFieldLabel: asking?.label || "",
        userMessage: trimmed,
        history: state.messages.slice(-4).map((m) => ({ role: m.role === "user" ? "user" : "assistant", text: m.text })),
      });
    }
    if (!data) {
      data = await runLocalClerk(trimmed);
    }
    await applyClerkData(data);
  } finally {
    $("fp-busy").classList.add("hidden");
  }
}

// --- Voice Input (Gemini /api/voice-turn when connected, Web Speech API standalone) ---
function pickSupportedAudioMime() {
  if (typeof MediaRecorder === "undefined") return "";
  const list = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus", "audio/ogg"];
  return list.find((m) => MediaRecorder.isTypeSupported(m)) || "";
}

function stopGeminiMicTracks() {
  if (state.vadRafId !== null) {
    cancelAnimationFrame(state.vadRafId);
    state.vadRafId = null;
  }
  if (state.maxRecTimer !== null) {
    clearTimeout(state.maxRecTimer);
    state.maxRecTimer = null;
  }
  if (state.audioCtx) {
    state.audioCtx.close().catch(() => {});
    state.audioCtx = null;
  }
  if (state.micStream) {
    state.micStream.getTracks().forEach((t) => t.stop());
    state.micStream = null;
  }
}

function stopListening() {
  if (state.recognition) {
    try { state.recognition.stop(); } catch {}
    state.recognition = null;
  }
  if (state.mediaRecorder && state.mediaRecorder.state !== "inactive") {
    state.ignoreNextStop = true;
    try { state.mediaRecorder.stop(); } catch {}
  }
  stopGeminiMicTracks();
  state.isListening = false;
  $("fp-btn-mic").classList.remove("listening");
}

async function startGeminiVoiceTurn() {
  if (!navigator.mediaDevices?.getUserMedia) {
    $("fp-perm-banner").classList.remove("hidden");
    openPermissionTab("mic");
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    $("fp-perm-banner").classList.add("hidden");
    state.micStream = stream;
    const mimeType = pickSupportedAudioMime();
    const chunks = [];
    let mr;
    try {
      mr = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    } catch {
      mr = new MediaRecorder(stream);
    }
    state.mediaRecorder = mr;
    state.ignoreNextStop = false;
    state.isListening = true;
    $("fp-btn-mic").classList.add("listening");
    $("fp-voice-sub").textContent = "Listening (Gemini)… speak now";

    mr.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
    mr.onstop = async () => {
      const finalMime = mr.mimeType || mimeType || "audio/webm";
      state.isListening = false;
      state.mediaRecorder = null;
      $("fp-btn-mic").classList.remove("listening");
      stopGeminiMicTracks();
      if (state.ignoreNextStop) {
        state.ignoreNextStop = false;
        return;
      }
      const blob = new Blob(chunks, { type: finalMime });
      if (blob.size < 650) {
        showNotice("No speech heard — tap Mic and speak clearly.", "info");
        return;
      }
      $("fp-voice-sub").textContent = "Gemini is filling…";
      $("fp-busy").classList.remove("hidden");
      try {
        const audioBase64 = await new Promise((resolve) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result || ""));
          r.readAsDataURL(blob);
        });
        if (!state.fields.length) await scanActivePage();
        const asking = state.fields.find((f) => f.id === state.activeFieldId);
        const data = await apiPostOptional("/api/voice-turn", {
          audioBase64,
          mimeType: finalMime,
          language: state.language,
          portalTitle: state.portalTitle,
          fields: getApiFields(),
          filledValues: getFilledValuesMap(),
          currentFieldId: asking?.id || "",
          currentFieldLabel: asking?.label || "",
        });
        if (!data) {
          addMessage("assistant", "Could not reach Gemini backend. Check Settings.", { kind: "validation" });
          stopVoiceGuide();
          return;
        }
        if (data.transcript) addMessage("user", data.transcript);
        await applyClerkData(data);
      } finally {
        $("fp-busy").classList.add("hidden");
      }
    };

    mr.start(80);

    try {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioContextCtor) {
        const audioCtx = new AudioContextCtor();
        state.audioCtx = audioCtx;
        if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const buf = new Uint8Array(analyser.fftSize);
        const startedAt = performance.now();
        let heardSpeech = false;
        let lastLoudAt = startedAt;
        const tick = () => {
          if (!state.isListening || !state.audioCtx) return;
          analyser.getByteTimeDomainData(buf);
          let sum = 0;
          for (let i = 0; i < buf.length; i++) {
            const v = (buf[i] - 128) / 128;
            sum += v * v;
          }
          const rms = Math.sqrt(sum / buf.length);
          const now = performance.now();
          if (rms > 0.025) {
            if (!heardSpeech) $("fp-voice-sub").textContent = "Heard speech…";
            heardSpeech = true;
            lastLoudAt = now;
          }
          if ((heardSpeech && now - lastLoudAt > 520) || (!heardSpeech && now - startedAt > 4000)) {
            if (mr.state !== "inactive") mr.stop();
            return;
          }
          state.vadRafId = requestAnimationFrame(tick);
        };
        state.vadRafId = requestAnimationFrame(tick);
      }
    } catch {}
    state.maxRecTimer = setTimeout(() => {
      if (mr.state !== "inactive") mr.stop();
    }, 7500);
  } catch (err) {
    state.isListening = false;
    $("fp-btn-mic").classList.remove("listening");
    stopGeminiMicTracks();
    const name = err?.name || "";
    if (name === "NotFoundError") showNotice("No microphone detected.", "error");
    else if (name === "NotReadableError") showNotice("Microphone is used by another app.", "error");
    else {
      $("fp-perm-banner").classList.remove("hidden");
      openPermissionTab("mic");
    }
    stopVoiceGuide();
  }
}

function startListening() {
  if (state.isListening) {
    if (state.mediaRecorder && state.mediaRecorder.state !== "inactive") {
      state.mediaRecorder.stop();
      return;
    }
    stopListening();
    return;
  }
  stopAudio();

  if (state.apiBase && state.apiConnected) {
    startGeminiVoiceTurn();
    return;
  }

  const SpeechCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechCtor) {
    showNotice("Voice recognition is not supported in this browser. Type your answer instead.", "error");
    stopVoiceGuide();
    return;
  }

  let rec;
  try {
    rec = new SpeechCtor();
  } catch {
    showNotice("Could not start voice recognition.", "error");
    stopVoiceGuide();
    return;
  }

  rec.lang = LANG_LOCALES[state.language] || "en-IN";
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 1;

  let finalSegments = [];
  let gotResult = false;
  let sawNoSpeech = false;
  state.recognition = rec;
  state.isListening = true;
  $("fp-btn-mic").classList.add("listening");
  $("fp-voice-sub").textContent = "Listening… speak now";

  rec.onresult = (event) => {
    state.noSpeechRetries = 0;
    let interim = "";
    const rebuilt = [];
    for (let i = 0; i < event.results.length; i++) {
      const piece = String(event.results[i][0]?.transcript || "").trim();
      if (!piece) continue;
      if (event.results[i].isFinal) rebuilt.push(piece);
      else interim += `${piece} `;
    }
    finalSegments = rebuilt;
    const preview = dedupeRepeatedWords((rebuilt.join(" ") || interim).trim());
    if (preview) {
      gotResult = true;
      $("fp-voice-sub").textContent = `Heard: ${preview.slice(0, 36)}`;
    }
  };

  rec.onerror = (event) => {
    const code = event?.error || "";
    if (code === "not-allowed" || code === "service-not-allowed") {
      $("fp-perm-banner").classList.remove("hidden");
      showNotice("Opening permission tab — click Allow Microphone, then tap Mic again.", "info");
      openPermissionTab("mic");
      stopVoiceGuide();
    } else if (code === "audio-capture") {
      showNotice("No microphone detected or it is muted/used by another app.", "error");
      stopVoiceGuide();
    } else if (code === "no-speech") {
      sawNoSpeech = true;
    } else if (code === "aborted") {
      // user stopped/skipped
    } else {
      showNotice(`Voice error (${code || "unknown"}). You can type your answer too.`, "error");
    }
  };

  rec.onend = () => {
    const spoken = dedupeRepeatedWords(finalSegments.join(" ").trim());
    state.isListening = false;
    state.recognition = null;
    $("fp-btn-mic").classList.remove("listening");
    if (spoken) {
      state.noSpeechRetries = 0;
      $("fp-voice-sub").textContent = "Filling form…";
      sendClerkText(spoken);
    } else if (sawNoSpeech && state.voiceGuideActive && state.noSpeechRetries < 2) {
      state.noSpeechRetries += 1;
      $("fp-voice-sub").textContent = "Still listening… go ahead";
      setTimeout(() => {
        if (state.voiceGuideActive && !state.isListening) startListening();
      }, 80);
    } else if (sawNoSpeech) {
      showNotice("No speech heard — check your mic isn't muted and tap Mic to retry.", "info");
      $("fp-voice-sub").textContent = "No speech heard — tap Mic to retry";
    } else if (gotResult) {
      $("fp-voice-sub").textContent = "Tap Mic to speak clearly";
    }
  };

  try {
    rec.start();
    $("fp-perm-banner").classList.add("hidden");
  } catch {
    state.isListening = false;
    state.recognition = null;
    $("fp-btn-mic").classList.remove("listening");
    $("fp-perm-banner").classList.remove("hidden");
    openPermissionTab("mic");
  }
}

function stopVoiceGuide() {
  state.voiceGuideActive = false;
  state.activeFieldId = null;
  stopListening();
  stopAudio();
  $("fp-voice-card").classList.remove("active");
  $("fp-voice-title").textContent = "Voice Guide";
  $("fp-voice-sub").textContent = "Step-by-step voice filling";
  $("fp-btn-guide").textContent = "Start";
  $("fp-btn-guide").classList.remove("stop");
  $("fp-btn-skip").classList.add("hidden");
}

async function toggleVoiceGuide() {
  if (state.voiceGuideActive) {
    stopVoiceGuide();
    return;
  }
  if (state.voiceGuideStarting) return;
  state.voiceGuideStarting = true;
  try {
    await scanActivePage();
    const next = getNextEmptyField();
    if (!next) {
      showNotice((COPY[state.language] || COPY.EN).noEmpty, "info");
      return;
    }
    state.voiceGuideActive = true;
    state.activeFieldId = next.id;
    $("fp-voice-card").classList.add("active");
    $("fp-btn-guide").textContent = "Stop";
    $("fp-btn-guide").classList.add("stop");
    $("fp-btn-skip").classList.remove("hidden");
    $("fp-voice-title").textContent = `Asking: ${next.label}`;
    $("fp-voice-sub").textContent = "Speaking question aloud…";
    sendToPage({ type: "FP_FOCUS_FIELD", fieldId: next.id }).catch(() => {});
    const q = (COPY[state.language] || COPY.EN).ask(next.label);
    const lastMsg = state.messages[state.messages.length - 1];
    if (!lastMsg || lastMsg.role !== "assistant" || lastMsg.text !== q) {
      addMessage("assistant", q);
    }
    await speakText(q, true);
    if (state.voiceGuideActive) startListening();
  } finally {
    state.voiceGuideStarting = false;
  }
}

// --- Webcam & Optional OCR Scanner ---
function stopCam() {
  if (state.camStream) {
    state.camStream.getTracks().forEach((t) => t.stop());
    state.camStream = null;
  }
  $("fp-video").classList.add("hidden");
  $("fp-btn-cam-capture").classList.add("hidden");
  $("fp-btn-cam-stop").classList.add("hidden");
  $("fp-btn-cam-start").classList.remove("hidden");
}

async function runOcr(dataUrl, mimeType) {
  $("fp-scan-preview").src = dataUrl;
  $("fp-scan-preview").classList.remove("hidden");
  $("fp-camera-empty").classList.add("hidden");
  if (!state.apiBase || !state.apiConnected) {
    showNotice("Photo captured! For automatic ID text reading, add a live Backend URL in ⚙ Settings.", "info");
    return;
  }
  showNotice("Reading ID card…", "info");
  const data = await apiPostOptional("/api/ocr", { imageBase64: dataUrl, mimeType, language: state.language });
  if (!data) {
    showNotice("Could not reach OCR server. Check Backend URL in ⚙ Settings.", "error");
    return;
  }
  state.ocrResult = data;
  const dl = $("fp-ocr-list");
  dl.innerHTML = "";
  [
    ["ID Type", data.idType],
    ["ID Number", data.idNumber],
    ["Full Name", data.fullName],
    ["Father's Name", data.fatherName],
    ["DOB", data.dob],
    ["Address", data.address],
    ["PIN", data.pinCode],
  ].forEach(([k, v]) => {
    if (!v) return;
    const row = document.createElement("div");
    row.className = "fp-dl-row";
    const dt = document.createElement("dt"); dt.textContent = k;
    const dd = document.createElement("dd"); dd.textContent = v;
    row.append(dt, dd);
    dl.appendChild(row);
  });
  $("fp-ocr-result").classList.remove("hidden");
  showNotice("ID scanned! Click Fill Matching Fields.", "success");
}

// --- Renderers ---
function renderDomList() {
  const list = $("fp-dom-list");
  if (!list) return;
  list.innerHTML = "";
  const filled = state.fields.filter((f) => f.currentValue).length;
  const metaEl = $("fp-dom-meta");
  if (metaEl) metaEl.textContent = `${state.fields.length} fields found · ${filled} filled`;
  if (!state.fields.length) {
    const empty = document.createElement("div");
    empty.className = "fp-list-row fp-muted";
    empty.textContent = "No form fields found on this page.";
    list.appendChild(empty);
    return;
  }
  state.fields.forEach((f) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "fp-list-row";
    btn.addEventListener("click", () => sendToPage({ type: "FP_FOCUS_FIELD", fieldId: f.id }).catch(() => {}));
    const meta = document.createElement("div"); meta.className = "fp-row-meta";
    const lbl = document.createElement("div"); lbl.className = "fp-row-label"; lbl.textContent = f.label;
    const sub = document.createElement("div"); sub.className = "fp-row-sub"; sub.textContent = `${f.selector} · ${f.type}`;
    meta.append(lbl, sub);
    const st = document.createElement("span");
    if (f.sensitiveOtp) { st.className = "fp-status-lock"; st.textContent = "Locked"; }
    else if (f.currentValue) { st.className = "fp-status-ok"; st.textContent = "Filled"; }
    else { st.className = "fp-status-empty"; st.textContent = "Empty"; }
    btn.append(meta, st);
    list.appendChild(btn);
  });
}

function renderDocsPanel() {
  const fileFields = state.fields.filter((f) => f.type === "file");
  const matches = fileFields.filter((f) => f.docSlot && state.savedDocs[f.docSlot]);
  $("fp-docs-match").textContent = `${matches.length}/${fileFields.length} matched`;
  $("fp-btn-attach-all").disabled = matches.length === 0;

  const box = $("fp-page-file-fields");
  box.innerHTML = "";
  if (!fileFields.length) {
    const p = document.createElement("p");
    p.className = "fp-tiny";
    p.textContent = "No file upload fields detected on this page.";
    box.appendChild(p);
  } else {
    fileFields.forEach((f) => {
      const row = document.createElement("div");
      row.className = "fp-dl-row";
      const dt = document.createElement("dt"); dt.textContent = f.label;
      const dd = document.createElement("dd");
      dd.textContent = f.currentValue || (state.savedDocs[f.docSlot] ? `Ready (${f.docSlot})` : "No saved doc");
      row.append(dt, dd);
      box.appendChild(row);
    });
  }

  const slots = $("fp-vault-slots");
  slots.innerHTML = "";
  DOC_SLOTS.forEach((meta) => {
    const saved = state.savedDocs[meta.slot];
    const row = document.createElement("div");
    row.className = "fp-list-row";
    const info = document.createElement("div"); info.className = "fp-row-meta";
    const lbl = document.createElement("div"); lbl.className = "fp-row-label"; lbl.textContent = meta.label;
    const sub = document.createElement("div"); sub.className = "fp-row-sub";
    sub.textContent = saved ? `${saved.fileName} · ${formatBytes(saved.sizeBytes)}` : meta.hint;
    info.append(lbl, sub);

    const actions = document.createElement("div");
    actions.style.display = "flex";
    actions.style.gap = "4px";
    const input = document.createElement("input");
    input.type = "file";
    input.accept = meta.accept;
    input.className = "hidden";
    input.addEventListener("change", async () => {
      const file = input.files?.[0];
      if (!file) return;
      const dataUrl = await new Promise((resolve) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result || ""));
        r.readAsDataURL(file);
      });
      await saveVaultDoc({ slot: meta.slot, fileName: file.name, mimeType: file.type, sizeBytes: file.size, dataUrl });
      renderDocsPanel();
      showNotice(`Saved ${meta.label} locally.`, "success");
    });
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "fp-btn-dark-sm";
    btn.textContent = saved ? "Replace" : "Save";
    btn.addEventListener("click", () => input.click());
    actions.append(input, btn);

    if (saved) {
      const del = document.createElement("button");
      del.type = "button";
      del.className = "fp-btn-dark-sm";
      del.textContent = "×";
      del.title = "Remove";
      del.addEventListener("click", async () => {
        await deleteVaultDoc(meta.slot);
        renderDocsPanel();
      });
      actions.appendChild(del);
    }

    row.append(info, actions);
    slots.appendChild(row);
  });
}

function renderReviewList() {
  const dl = $("fp-review-list");
  dl.innerHTML = "";
  const filled = state.fields.filter((f) => !f.sensitiveOtp && f.currentValue);
  if (!filled.length) {
    const p = document.createElement("p");
    p.className = "fp-tiny";
    p.textContent = "No filled values yet.";
    dl.appendChild(p);
    return;
  }
  filled.forEach((f) => {
    const row = document.createElement("div");
    row.className = "fp-dl-row";
    const dt = document.createElement("dt"); dt.textContent = f.label;
    const dd = document.createElement("dd"); dd.textContent = f.currentValue;
    row.append(dt, dd);
    dl.appendChild(row);
  });
}

function switchTab(tab) {
  state.activeTab = tab;
  document.querySelectorAll(".fp-tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  document.querySelectorAll(".fp-panel").forEach((p) => p.classList.toggle("hidden", p.id !== `tab-${tab}`));
  $("fp-composer").classList.toggle("hidden", tab !== "clerk");
}

// --- Init ---
async function init() {
  const stored = await chrome.storage.local.get(["apiBase", "language"]);
  if (typeof stored.apiBase === "string") {
    if (stored.apiBase && !isStalePrivateUrl(stored.apiBase)) {
      state.apiBase = stored.apiBase;
      $("fp-api-url").value = state.apiBase;
      testBackendUrl(state.apiBase);
    } else if (isStalePrivateUrl(stored.apiBase)) {
      await chrome.storage.local.remove("apiBase");
      state.apiBase = DEFAULT_API_BASE;
      $("fp-api-url").value = state.apiBase;
      testBackendUrl(state.apiBase);
    } else {
      state.apiBase = "";
      $("fp-api-url").value = "";
      testBackendUrl("");
    }
  } else {
    state.apiBase = DEFAULT_API_BASE;
    $("fp-api-url").value = state.apiBase;
    testBackendUrl(state.apiBase);
  }
  if (stored.language) state.language = stored.language;

  await loadVault();
  addMessage("intro", (COPY[state.language] || COPY.EN).intro);
  await scanActivePage(true);

  if (chrome.tabs?.onActivated) {
    chrome.tabs.onActivated.addListener(() => scanActivePage(true));
  }
  if (chrome.tabs?.onUpdated) {
    chrome.tabs.onUpdated.addListener((tabId, info) => {
      if (info.status === "complete") {
        getActiveTab().then((t) => {
          if (t?.id === tabId) scanActivePage(true);
        });
      }
    });
  }

  // Tabs
  document.querySelectorAll(".fp-tab").forEach((b) => {
    b.addEventListener("click", () => switchTab(b.dataset.tab));
  });

  // Language
  document.querySelectorAll(".fp-lang").forEach((b) => {
    b.classList.toggle("active", b.dataset.lang === state.language);
    b.addEventListener("click", () => {
      state.language = b.dataset.lang;
      chrome.storage.local.set({ language: state.language });
      document.querySelectorAll(".fp-lang").forEach((x) => x.classList.toggle("active", x.dataset.lang === state.language));
    });
  });

  // Settings
  $("fp-btn-settings").addEventListener("click", () => $("fp-settings-bar").classList.toggle("hidden"));
  $("fp-btn-test-url").addEventListener("click", () => testBackendUrl($("fp-api-url").value));
  $("fp-btn-save-url").addEventListener("click", async () => {
    const val = normalizeApiBase($("fp-api-url").value);
    state.apiBase = val;
    $("fp-api-url").value = val;
    if (!val) {
      await chrome.storage.local.set({ apiBase: "" });
      state.apiConnected = false;
      $("fp-api-status").textContent = "Running standalone — no FormDeck website needed.";
      $("fp-api-status").style.color = "#a1a1aa";
      showNotice("Switched to standalone mode.", "success");
      return;
    }
    await chrome.storage.local.set({ apiBase: val });
    const ok = await testBackendUrl(val);
    if (ok) {
      $("fp-settings-bar").classList.add("hidden");
      showNotice("Backend URL connected!", "success");
    }
  });

  $("fp-btn-autospeak").addEventListener("click", () => {
    state.autoSpeak = !state.autoSpeak;
    const btn = $("fp-btn-autospeak");
    btn.classList.toggle("active", state.autoSpeak);
    btn.setAttribute("aria-pressed", String(state.autoSpeak));
    btn.querySelector(".fp-icon-muted")?.classList.toggle("hidden", state.autoSpeak);
    btn.querySelector(".fp-icon-unmuted")?.classList.toggle("hidden", !state.autoSpeak);
    if (!state.autoSpeak) stopAudio();
  });

  const btnRescan = $("fp-btn-rescan");
  if (btnRescan) btnRescan.addEventListener("click", () => scanActivePage());
  $("fp-btn-rescan-top").addEventListener("click", () => scanActivePage());
  $("fp-btn-guide").addEventListener("click", () => toggleVoiceGuide());
  $("fp-btn-skip").addEventListener("click", async () => {
    if (state.activeFieldId) state.skippedIds.add(state.activeFieldId);
    stopListening();
    stopAudio();
    const next = getNextEmptyField();
    if (!next) {
      stopVoiceGuide();
      switchTab("review");
      showNotice("All remaining fields skipped. Ready to review.", "info");
      return;
    }
    state.activeFieldId = next.id;
    $("fp-voice-title").textContent = `Asking: ${next.label}`;
    $("fp-voice-sub").textContent = "Speaking question aloud…";
    sendToPage({ type: "FP_FOCUS_FIELD", fieldId: next.id }).catch(() => {});
    const q = (COPY[state.language] || COPY.EN).ask(next.label);
    addMessage("assistant", q);
    await speakText(q, true);
    if (state.voiceGuideActive) startListening();
  });

  $("fp-btn-mic").addEventListener("click", () => startListening());
  $("fp-composer").addEventListener("submit", (e) => {
    e.preventDefault();
    const val = $("fp-text-input").value;
    $("fp-text-input").value = "";
    sendClerkText(val);
  });

  $("fp-btn-open-perms").addEventListener("click", () => openPermissionTab("both"));
  $("fp-btn-grant-perm").addEventListener("click", () => openPermissionTab("both"));

  if (chrome.runtime?.onMessage) {
    chrome.runtime.onMessage.addListener((msg) => {
      if (msg?.type === "FP_PERMISSION_GRANTED") {
        $("fp-perm-banner").classList.add("hidden");
        showNotice("Permission granted! Tap Mic or Open Webcam now.", "success");
      }
    });
  }

  // Webcam & OCR
  $("fp-btn-cam-start").addEventListener("click", async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      $("fp-perm-banner").classList.add("hidden");
      state.camStream = stream;
      const v = $("fp-video");
      v.srcObject = stream;
      v.classList.remove("hidden");
      $("fp-scan-preview").classList.add("hidden");
      $("fp-camera-empty").classList.add("hidden");
      $("fp-btn-cam-start").classList.add("hidden");
      $("fp-btn-cam-capture").classList.remove("hidden");
      $("fp-btn-cam-stop").classList.remove("hidden");
    } catch (err) {
      const name = err?.name || "";
      if (name === "NotFoundError") {
        showNotice("No webcam found. Click Upload Photo instead.", "error");
      } else if (name === "NotReadableError") {
        showNotice("Webcam is used by another app. Close it and retry.", "error");
      } else {
        $("fp-perm-banner").classList.remove("hidden");
        showNotice("Opening permission tab — click Allow Camera, then retry.", "info");
        openPermissionTab("cam");
      }
    }
  });
  $("fp-btn-cam-stop").addEventListener("click", stopCam);
  $("fp-btn-cam-capture").addEventListener("click", () => {
    const v = $("fp-video");
    if (!v.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext("2d").drawImage(v, 0, 0);
    const dataUrl = c.toDataURL("image/jpeg", 0.9);
    stopCam();
    runOcr(dataUrl, "image/jpeg");
  });
  $("fp-btn-scan-upload").addEventListener("click", () => $("fp-scan-file").click());
  $("fp-scan-file").addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => runOcr(String(r.result || ""), f.type || "image/jpeg");
    r.readAsDataURL(f);
  });
  $("fp-btn-ocr-clear").addEventListener("click", () => {
    state.ocrResult = null;
    $("fp-ocr-result").classList.add("hidden");
    $("fp-scan-preview").classList.add("hidden");
    $("fp-camera-empty").classList.remove("hidden");
  });
  $("fp-btn-ocr-inject").addEventListener("click", async () => {
    if (!state.ocrResult) return;
    const parts = [
      state.ocrResult.fullName && `Name: ${state.ocrResult.fullName}`,
      state.ocrResult.dob && `DOB: ${state.ocrResult.dob}`,
      state.ocrResult.address && `Address: ${state.ocrResult.address}`,
      state.ocrResult.pinCode && `PIN: ${state.ocrResult.pinCode}`,
      state.ocrResult.idNumber && `ID: ${state.ocrResult.idNumber}`,
    ].filter(Boolean).join(", ");
    switchTab("clerk");
    await sendClerkText(parts);
  });

  // Auto-attach all matching saved docs
  $("fp-btn-attach-all").addEventListener("click", async () => {
    const fileFields = state.fields.filter((f) => f.type === "file" && f.docSlot && state.savedDocs[f.docSlot]);
    let count = 0;
    for (const f of fileFields) {
      const slotMeta = DOC_SLOTS.find((s) => s.slot === f.docSlot);
      const prepared = await compressIfNeeded(state.savedDocs[f.docSlot], slotMeta?.maxKb || 200);
      const res = await sendToPage({
        type: "FP_ATTACH_FILE",
        fieldId: f.id,
        fileName: prepared.fileName,
        mimeType: prepared.mimeType,
        dataUrl: prepared.dataUrl,
      });
      if (res?.ok) {
        f.currentValue = prepared.fileName;
        count++;
      }
    }
    renderDocsPanel();
    renderDomList();
    showNotice(`Auto-attached ${count} document${count === 1 ? "" : "s"} to the webpage.`, "success");
  });

  // Read-aloud review (Gemini /api/summary when connected, local fallback otherwise)
  $("fp-btn-read-aloud").addEventListener("click", async () => {
    const c = COPY[state.language] || COPY.EN;
    const filledFields = state.fields.filter((f) => !f.sensitiveOtp && f.currentValue);
    let script = "";
    if (state.apiBase && state.apiConnected && filledFields.length) {
      const data = await apiPostOptional("/api/summary", {
        language: state.language,
        portalTitle: state.portalTitle,
        entries: filledFields.map((f) => ({ label: f.label, value: f.currentValue })),
      });
      if (data?.script) script = data.script;
    }
    if (!script) {
      const entries = filledFields.map((f) => `${f.label}: ${f.currentValue}`);
      script = entries.length
        ? `${c.summaryHead(state.portalTitle)}${entries.join(". ")}.${c.summaryEnd}`
        : c.summaryEmpty;
    }
    $("fp-summary-text").textContent = script;
    $("fp-summary-text").classList.remove("hidden");
    await speakText(script, true);
  });
}

init();
