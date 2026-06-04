function navigate(view) {
    document.querySelectorAll('.view-section').forEach(v => {
        v.classList.add('hidden-view');
        v.classList.remove('active-view');
    });

    setTimeout(() => {
        const active = document.getElementById(`view-${view}`);
        if (active) {
            active.classList.remove('hidden-view');
            active.classList.add('active-view');
        }
    }, 100);
}

async function triggerAnalysis() {
    const code = document.getElementById('code-input').value;
    const prompt = document.getElementById('issue-input').value;
    const level = document.getElementById('user-level').value;

    if (!code.trim()) {
        alert("Please enter code");
        return;
    }

    navigate('output');
    document.getElementById('loader').classList.remove('hidden');

    try {
        const res = await fetch('/debug', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code, prompt, level })
        });

        const result = await res.json();

        if (result.success) {
            renderOutput(result.data);
        } else {
            alert(result.error);
        }

    } catch (err) {
        console.error(err);
        alert("Server error");
    }

    document.getElementById('loader').classList.add('hidden');
}

function renderOutput(data) {
    document.getElementById('bug-badge').innerText = data.bug_type || "Bug";
    document.getElementById('comp-tag').innerText = data.complexity || "O(n)";

    document.getElementById('diagnosis-content').innerHTML =
        `<p>${data.explanation || ""}</p>`;

    const codeHTML = `
        <pre class="language-python">
        <code>${escapeHTML(data.fixed_code || "")}</code>
        </pre>
    `;

    document.getElementById('code-mount').innerHTML = codeHTML;
    document.getElementById('fix-container').classList.remove('hidden');

    if (window.Prism) Prism.highlightAll();

    // Scores
    const r = data.quality?.readability || 0;
    const e = data.quality?.efficiency || 0;

    document.getElementById('bar-r').style.width = r + '%';
    document.getElementById('score-r').innerText = r + '%';

    document.getElementById('bar-e').style.width = e + '%';
    document.getElementById('score-e').innerText = e + '%';

const canvas = document.createElement("canvas");
canvas.height = 200;

document.getElementById("rec-list").appendChild(canvas);

const ctx = canvas.getContext("2d");

const q = data.quality || {};

new Chart(ctx, {
    type: 'bar',
    data: {
        labels: ['Readability', 'Efficiency', 'Maintainability'],
        datasets: [{
            label: 'Score',
            data: [
                q.readability || 0,
                q.efficiency || 0,
                q.maintainability || 0
            ]
        }]
    },
    options: {
        responsive: true
    }
});
}
const copyBtn = document.createElement("button");
copyBtn.innerText = "Copy Code";
copyBtn.style = "margin-top:10px;padding:5px;background:#06b6d4;color:black;border-radius:6px;";

copyBtn.onclick = () => {
    const code = data.fixed_code || "";
    navigator.clipboard.writeText(code);
    copyBtn.innerText = "Copied!";
};

document.getElementById("fix-container").appendChild(copyBtn);

const downloadBtn = document.createElement("button");
downloadBtn.innerText = "Download Code";
downloadBtn.style = "margin-left:10px;padding:5px;background:#22c55e;color:black;border-radius:6px;";

downloadBtn.onclick = () => {
    const blob = new Blob([data.fixed_code || ""], {type: "text/plain"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "fixed_code.py";
    a.click();
};

document.getElementById("fix-container").appendChild(downloadBtn);

function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
/* ================================
   AIVA ADD-ONS (NON-INTRUSIVE)
   Paste below your existing JS
================================ */

/* 1. COPY FIXED CODE */
function copyCodeAddon() {
    const codeEl = document.getElementById('code-mount');
    if (!codeEl) return;

    const text = codeEl.innerText;
    navigator.clipboard.writeText(text);
    
    showToast("Code copied!");
}


/* 2. DOWNLOAD CODE */
function downloadCodeAddon() {
    const codeEl = document.getElementById('code-mount');
    if (!codeEl) return;

    const blob = new Blob([codeEl.innerText], { type: "text/plain" });
    const a = document.createElement("a");

    a.href = URL.createObjectURL(blob);
    a.download = "fixed_code.txt";
    a.click();

    showToast("Downloaded!");
}


/* 3. VOICE INPUT */
function startVoiceAddon() {
    try {
        const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
        recognition.lang = "en-US";

        recognition.onresult = function(event) {
            const text = event.results[0][0].transcript;
            const input = document.getElementById('issue-input');
            if (input) input.value = text;
        };

        recognition.start();
    } catch {
        alert("Voice not supported in this browser");
    }
}


/* 4. AUTO LANGUAGE DETECTION (NON-INTRUSIVE DISPLAY FIX) */
function detectLangAddon(code) {
    if (!code) return "python";
    if (code.includes("def ")) return "python";
    if (code.includes("function")) return "javascript";
    if (code.includes("#include")) return "cpp";
    if (code.includes("public class")) return "java";
    return "python";
}


/* 5. IMPROVEMENTS PANEL AUTO RENDER */
function renderImprovementsAddon(data) {
    const recList = document.getElementById('rec-list');
    if (!recList || !data.improvements) return;

    recList.innerHTML = data.improvements.map(item => `
        <div style="
            background: rgba(0,255,255,0.05);
            border: 1px solid rgba(0,255,255,0.1);
            padding: 10px;
            border-radius: 12px;
            font-size: 12px;
            color: #67e8f9;
        ">
            ✔ ${item}
        </div>
    `).join('');
}


/* 6. LOADING PROGRESS FAKE ANIMATION */
function startFakeProgress() {
    let bar = document.getElementById("progress-bar-addon");

    if (!bar) {
        const loader = document.getElementById("loader");
        if (!loader) return;

        const div = document.createElement("div");
        div.innerHTML = `
            <div style="width:200px;height:4px;background:#111;margin-top:15px;border-radius:10px;">
                <div id="progress-bar-addon" style="height:100%;width:0%;background:#06b6d4;"></div>
            </div>
        `;
        loader.appendChild(div);
        bar = document.getElementById("progress-bar-addon");
    }

    let progress = 0;
    const interval = setInterval(() => {
        progress += 10;
        bar.style.width = progress + "%";

        if (progress >= 90) clearInterval(interval);
    }, 300);
}


/* 7. TOAST NOTIFICATION */
function showToast(msg) {
    let toast = document.createElement("div");

    toast.innerText = msg;
    toast.style.position = "fixed";
    toast.style.bottom = "30px";
    toast.style.right = "30px";
    toast.style.background = "#06b6d4";
    toast.style.color = "#000";
    toast.style.padding = "10px 20px";
    toast.style.borderRadius = "20px";
    toast.style.fontSize = "12px";
    toast.style.zIndex = "9999";

    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 2000);
}


/* 8. AUTO HOOK INTO YOUR EXISTING FLOW */
(function enhanceAIVA() {

    // Hook into triggerAnalysis
    const oldTrigger = window.triggerAnalysis;

    if (oldTrigger) {
        window.triggerAnalysis = async function () {
            startFakeProgress();
            return await oldTrigger.apply(this, arguments);
        };
    }

    // Hook into renderOutput
    const oldRender = window.renderOutput;

    if (oldRender) {
        window.renderOutput = function (data) {
            oldRender(data);

            // Add enhancements AFTER your original UI renders
            renderImprovementsAddon(data);

            // Fix syntax highlight language dynamically
            const codeEl = document.querySelector("#code-mount pre");
            if (codeEl && data.fixed_code) {
                const lang = detectLangAddon(data.fixed_code);
                codeEl.className = `language-${lang}`;
                if (window.Prism) Prism.highlightAll();
            }
        };
    }

})
/* ================================
   SLIDE 2 ENHANCEMENTS (NO MODIFY)
================================ */

(function enhanceSlide2() {

    // Run after DOM loads
    window.addEventListener("load", () => {

        /* ----------------------------
           1. REMOVE ROLE DROPDOWN
        ---------------------------- */
        const roleDropdown = document.getElementById("user-level");

        if (roleDropdown) {
            const parent = roleDropdown.parentElement;
            if (parent) parent.remove();  // removes full block
        }


        /* ----------------------------
           2. ADD FILE UPLOAD UI
        ---------------------------- */
        const codeBox = document.getElementById("code-input");

        if (!codeBox) return;

        const container = codeBox.parentElement;

        // Create upload box
        const uploadBox = document.createElement("div");

        uploadBox.innerHTML = `
            <div style="
                margin-bottom: 15px;
                padding: 15px;
                border: 2px dashed rgba(255,255,255,0.1);
                border-radius: 15px;
                text-align: center;
                cursor: pointer;
                font-size: 12px;
                color: #67e8f9;
            ">
                📂 Click or Drag & Drop Code File
                <input type="file" id="file-upload-addon" style="display:none" />
            </div>
        `;

        container.insertBefore(uploadBox, codeBox);

        const fileInput = uploadBox.querySelector("#file-upload-addon");

        // Click to upload
        uploadBox.onclick = () => fileInput.click();

        // Handle file selection
        fileInput.addEventListener("change", (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();

            reader.onload = (event) => {
                codeBox.value = event.target.result;
                showToast("File loaded successfully 🚀");
            };

            reader.readAsText(file);
        });


        /* ----------------------------
           3. DRAG & DROP SUPPORT
        ---------------------------- */
        uploadBox.addEventListener("dragover", (e) => {
            e.preventDefault();
            uploadBox.style.borderColor = "#06b6d4";
        });

        uploadBox.addEventListener("dragleave", () => {
            uploadBox.style.borderColor = "rgba(255,255,255,0.1)";
        });

        uploadBox.addEventListener("drop", (e) => {
            e.preventDefault();

            const file = e.dataTransfer.files[0];
            if (!file) return;

            const reader = new FileReader();

            reader.onload = (event) => {
                codeBox.value = event.target.result;
                showToast("File dropped & loaded 🚀");
            };

            reader.readAsText(file);
        });

    });

})();
/* =========================================
   AIVA FINAL ADD-ON SYSTEM (FULL FEATURES)
   NO MODIFICATIONS TO EXISTING CODE
========================================= */

(function AIVA_PRO() {

    let lastCode = "";
    let lastResponse = {};

    window.addEventListener("load", () => {

        /* =========================
           SLIDE 2 ENHANCEMENTS
        ========================= */

        // Remove old role dropdown
        const oldRole = document.getElementById("user-level");
        if (oldRole && oldRole.parentElement) {
            oldRole.parentElement.remove();
        }

        // Add new user level selector
        const issueInput = document.getElementById("issue-input");
        if (issueInput) {
            const levelSelect = document.createElement("select");
            levelSelect.id = "user-level-new";
            levelSelect.innerHTML = `
                <option value="Beginner">Beginner</option>
                <option value="Intermediate" selected>Intermediate</option>
                <option value="Advanced">Advanced</option>
            `;
            levelSelect.style.marginTop = "10px";
            levelSelect.className = "w-full bg-slate-950/50 border border-white/5 rounded-2xl p-4 text-sm text-white";

            issueInput.parentElement.appendChild(levelSelect);
        }

        // File Upload
        const codeBox = document.getElementById("code-input");
        if (codeBox) {
            const upload = document.createElement("div");
            upload.innerHTML = `
                <div style="margin-bottom:10px;padding:12px;border:2px dashed #333;border-radius:12px;text-align:center;cursor:pointer;font-size:12px;color:#67e8f9;">
                    📂 Upload Code File
                    <input type="file" id="file-upload-pro" hidden />
                </div>
            `;
            codeBox.parentElement.insertBefore(upload, codeBox);

            const fileInput = upload.querySelector("#file-upload-pro");

            upload.onclick = () => fileInput.click();

            fileInput.onchange = (e) => {
                const file = e.target.files[0];
                const reader = new FileReader();
                reader.onload = (ev) => {
                    codeBox.value = ev.target.result;
                };
                reader.readAsText(file);
            };
        }

    });


    /* =========================
       HOOK EXISTING FUNCTIONS
    ========================= */

    const oldTrigger = window.triggerAnalysis;

    window.triggerAnalysis = async function () {

        const levelNew = document.getElementById("user-level-new");
        if (levelNew) {
            const hidden = document.createElement("input");
            hidden.id = "user-level";
            hidden.value = levelNew.value;
            hidden.style.display = "none";
            document.body.appendChild(hidden);
        }

        lastCode = document.getElementById("code-input").value;

        return await oldTrigger.apply(this, arguments);
    };


    const oldRender = window.renderOutput;

    window.renderOutput = function (data) {

        lastResponse = data;

        oldRender(data);

        /* =========================
           STEP BY STEP FIX
        ========================= */
        const container = document.getElementById("diagnosis-content");

        if (container) {
            const steps = document.createElement("div");

            steps.innerHTML = `
                <h2>Step-by-Step Fix</h2>
                <p>${generateSteps(data)}</p>
            `;

            container.appendChild(steps);
        }

        /* =========================
           IMPROVEMENTS
        ========================= */
        const rec = document.getElementById("rec-list");
        if (rec && data.improvements) {
            rec.innerHTML += data.improvements.map(i => `
                <div style="padding:10px;background:#022c22;border-radius:10px;font-size:12px;">
                    ✔ ${i}
                </div>
            `).join('');
        }

        /* =========================
           TEST CASES (AUTO)
        ========================= */
        if (container) {
            const test = document.createElement("div");

            test.innerHTML = `
                <h2>Test Cases</h2>
                <pre style="font-size:12px;background:#000;padding:10px;border-radius:10px;">
Input → Example
Output → Expected Result
                </pre>
            `;

            container.appendChild(test);
        }

        /* =========================
           CODE DIFF HIGHLIGHT
        ========================= */
        highlightChanges(lastCode, data.fixed_code);

    };


    /* =========================
       HELPER FUNCTIONS
    ========================= */

    function generateSteps(data) {
        return "1. Identify bug → 2. Fix logic → 3. Optimize → 4. Validate output";
    }

    function highlightChanges(oldCode, newCode) {
        if (!oldCode || !newCode) return;

        const mount = document.getElementById("code-mount");
        if (!mount) return;

        const oldLines = oldCode.split("\n");
        const newLines = newCode.split("\n");

        let html = "";

        newLines.forEach((line, i) => {
            if (oldLines[i] !== line) {
                html += `<div style="background:rgba(0,255,0,0.1)">${line}</div>`;
            } else {
                html += `<div>${line}</div>`;
            }
        });

        mount.innerHTML = `<pre>${html}</pre>`;
    }


    /* =========================
       CHAT BUDDY (AI CHAT)
    ========================= */

    const chatBtn = document.createElement("div");
    chatBtn.innerHTML = "💬";
    chatBtn.style = `
        position:fixed;bottom:20px;right:20px;
        background:#06b6d4;width:50px;height:50px;
        display:flex;align-items:center;justify-content:center;
        border-radius:50%;cursor:pointer;z-index:9999;
    `;

    document.body.appendChild(chatBtn);

    const chatBox = document.createElement("div");
    chatBox.style = `
        position:fixed;bottom:80px;right:20px;
        width:300px;height:400px;background:#020617;
        border:1px solid #333;border-radius:15px;
        display:none;flex-direction:column;z-index:9999;
    `;

    chatBox.innerHTML = `
        <div style="padding:10px;font-size:12px;background:#111;">AIVA Chat</div>
        <div id="chat-messages" style="flex:1;overflow:auto;padding:10px;font-size:12px;"></div>
        <input id="chat-input" placeholder="Ask about code..." style="border:none;padding:10px;background:#000;color:white;">
    `;

    document.body.appendChild(chatBox);

    chatBtn.onclick = () => {
        chatBox.style.display = chatBox.style.display === "none" ? "flex" : "none";
    };

    document.addEventListener("keydown", async (e) => {
        if (e.key === "Enter" && document.activeElement.id === "chat-input") {

            const input = document.getElementById("chat-input");
            const msg = input.value;
            input.value = "";

            const chat = document.getElementById("chat-messages");

            chat.innerHTML += `<div>🧑 ${msg}</div>`;

            const res = await fetch("/debug", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    code: lastCode,
                    prompt: msg,
                    level: "Advanced"
                })
            });

            const data = await res.json();

            chat.innerHTML += `<div style="color:#67e8f9;">🤖 ${data.data.explanation}</div>`;
        }
    });

})();
/* ================================
   AIVA FINAL ADD-ONS (SAFE MODE)
================================ */

document.addEventListener("DOMContentLoaded", function () {

    console.log("AIVA ADDONS RUNNING ✅");

    /* =========================
       FILE UPLOAD (NON-DESTRUCTIVE)
    ========================= */
    const codeInput = document.getElementById("code-input");

    if (codeInput) {
        const upload = document.createElement("input");
        upload.type = "file";
        upload.style.marginBottom = "10px";

        codeInput.parentElement.insertBefore(upload, codeInput);

        upload.addEventListener("change", function (e) {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (ev) => {
                codeInput.value = ev.target.result;
            };
            reader.readAsText(file);
        });
    }

    /* =========================
       USER LEVEL (NO REMOVE)
    ========================= */
    const levelAddon = document.createElement("select");
    levelAddon.id = "aiva-level";

    levelAddon.innerHTML = `
        <option value="Beginner">Beginner</option>
        <option value="Intermediate" selected>Intermediate</option>
        <option value="Advanced">Advanced</option>
    `;

    const issue = document.getElementById("issue-input");
    if (issue) issue.parentElement.appendChild(levelAddon);

    /* =========================
       SYNC LEVEL TO EXISTING FLOW
    ========================= */
    const oldTrigger = window.triggerAnalysis;

    if (oldTrigger) {
        window.triggerAnalysis = async function () {

            const lvl = document.getElementById("aiva-level");
            if (lvl) {
                let hidden = document.getElementById("user-level");

                if (!hidden) {
                    hidden = document.createElement("input");
                    hidden.id = "user-level";
                    hidden.style.display = "none";
                    document.body.appendChild(hidden);
                }

                hidden.value = lvl.value;
            }

            return await oldTrigger.apply(this, arguments);
        };
    }

    /* =========================
       OUTPUT ENHANCEMENTS
    ========================= */
    const oldRender = window.renderOutput;

    if (oldRender) {
        window.renderOutput = function (data) {

            oldRender(data);

            const container = document.getElementById("diagnosis-content");

            if (container) {
                container.innerHTML += `
                    <h2>Step-by-Step Fix</h2>
                    <p>1. Identify bug → 2. Fix → 3. Optimize → 4. Validate</p>

                    <h2>Test Cases</h2>
                    <pre>Input → Sample\nOutput → Expected</pre>
                `;
            }

            const rec = document.getElementById("rec-list");
            if (rec && data.improvements) {
                rec.innerHTML = data.improvements.map(i =>
                    `<div style="padding:8px;background:#022c22;border-radius:10px;">✔ ${i}</div>`
                ).join('');
            }
        };
    }

    /* =========================
       CHAT SYSTEM
    ========================= */
    const btn = document.getElementById("aiva-chat-btn");
    const box = document.getElementById("aiva-chat-box");

    btn.onclick = () => {
        box.style.display = box.style.display === "none" ? "flex" : "none";
    };

    document.getElementById("aiva-chat-input").addEventListener("keydown", async function (e) {

        if (e.key === "Enter") {

            const msg = this.value;
            this.value = "";

            const chat = document.getElementById("aiva-chat-messages");
            chat.innerHTML += `<div>🧑 ${msg}</div>`;

            const res = await fetch("/chat", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    code: document.getElementById("code-input").value,
                    message: msg,
                    level: document.getElementById("aiva-level").value
                })
            });

            const data = await res.json();

            chat.innerHTML += `<div style="color:#67e8f9;">🤖 ${data.reply}</div>`;
        }
    });

});
// ================= CHAT WORKING FIX =================
document.addEventListener("DOMContentLoaded", function () {

    const input = document.getElementById("aiva-chat-input");

    if (!input) {
        console.log("❌ Input not found");
        return;
    }

    input.onkeydown = async function (e) {

        if (e.key !== "Enter") return;

        console.log("🔥 ENTER PRESSED");

        const msg = input.value.trim();
        if (!msg) return;

        input.value = "";

        const messages = document.getElementById("aiva-chat-messages");
        messages.innerHTML += `<div>🧑 ${msg}</div>`;

        try {
            console.log("📡 Sending request...");

            const res = await fetch("/chat", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    code: document.getElementById("code-input")?.value || "",
                    message: msg,
                    level: "Intermediate"
                })
            });

            console.log("📡 Response received");

            const data = await res.json();
            console.log("DATA:", data);

            if (data.success) {
                messages.innerHTML += `<div style="color:#67e8f9;">🤖 ${data.reply}</div>`;
            } else {
                messages.innerHTML += `<div style="color:red;">❌ ${data.error}</div>`;
            }

        } catch (err) {
            console.log("❌ ERROR:", err);
            messages.innerHTML += `<div style="color:red;">❌ Server error</div>`;
        }
    };
});


                
window.onload = function () {
    console.log("JS LOADED ✅");

    const btn = document.getElementById("aiva-chat-btn");

    if (!btn) {
        console.log("❌ Chat button NOT found");
    } else {
        console.log("✅ Chat button found");

        btn.addEventListener("click", function () {
            console.log("🔥 BUTTON CLICK WORKING");

            const box = document.getElementById("aiva-chat-box");

            if (box.style.display === "none" || box.style.display === "") {
                box.style.display = "flex";
            } else {
                box.style.display = "none";
            }
        });
    }
};