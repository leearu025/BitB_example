/* ============================================= */
/*  Browser in the Browser – JavaScript Engine    */
/* ============================================= */

// ============ STATE ============
let currentStyle = 'windows'; // 'windows' or 'macos'
let activePopup = null;
let isDragging = false;
let dragOffset = { x: 0, y: 0 };

// ============ DISCLAIMER ============
document.getElementById('disclaimerClose').addEventListener('click', () => {
    document.getElementById('disclaimerBanner').classList.add('hidden');
});

// ============ THEME TOGGLE ============
const themeToggle = document.getElementById('themeToggle');
const themeLabel = document.getElementById('themeLabel');
const themeLabelAlt = document.getElementById('themeLabelAlt');
const toggleTrack = themeToggle.querySelector('.toggle-track');

themeLabel.classList.add('active');

themeToggle.addEventListener('click', () => {
    if (currentStyle === 'windows') {
        currentStyle = 'macos';
        toggleTrack.classList.add('active');
        themeLabel.classList.remove('active');
        themeLabelAlt.classList.add('active');
    } else {
        currentStyle = 'windows';
        toggleTrack.classList.remove('active');
        themeLabel.classList.add('active');
        themeLabelAlt.classList.remove('active');
    }

    // Update all BitB windows
    document.querySelectorAll('.bitb-window').forEach(win => {
        if (currentStyle === 'macos') {
            win.classList.add('macos-style');
        } else {
            win.classList.remove('macos-style');
        }
    });
});

// ============ OPEN POPUP ============
function openBitBPopup(type) {
    const overlay = document.getElementById('bitbOverlay');
    overlay.classList.add('active');

    let popup;
    switch (type) {
        case 'google':
            popup = document.getElementById('bitbGoogle');
            break;
        case 'microsoft':
            popup = document.getElementById('bitbMicrosoft');
            break;
        case 'apple':
            popup = document.getElementById('bitbApple');
            break;
    }

    if (!popup) return;

    // Apply current style
    if (currentStyle === 'macos') {
        popup.classList.add('macos-style');
    } else {
        popup.classList.remove('macos-style');
    }

    popup.style.display = 'block';
    activePopup = popup;

    // Center the popup
    centerPopup(popup);

    // Focus email input
    setTimeout(() => {
        const emailInput = popup.querySelector('input[type="email"]');
        if (emailInput) emailInput.focus();
    }, 300);

    // Add escape key listener
    document.addEventListener('keydown', handleEscape);
}

function centerPopup(popup) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = popup.getBoundingClientRect();
    const width = rect.width || 460;
    const height = rect.height || 600;

    popup.style.left = Math.max(16, (vw - width) / 2) + 'px';
    popup.style.top = Math.max(16, (vh - height) / 2) + 'px';
}

// ============ CLOSE POPUP ============
function closeBitBPopup(type) {
    const overlay = document.getElementById('bitbOverlay');

    let popup;
    switch (type) {
        case 'google':
            popup = document.getElementById('bitbGoogle');
            break;
        case 'microsoft':
            popup = document.getElementById('bitbMicrosoft');
            break;
        case 'apple':
            popup = document.getElementById('bitbApple');
            break;
    }

    if (popup) {
        popup.style.animation = 'windowClose 0.25s ease-in forwards';
        setTimeout(() => {
            popup.style.display = 'none';
            popup.style.animation = 'windowOpen 0.4s var(--ease-spring)';
            // Reset forms
            popup.querySelectorAll('input').forEach(input => input.value = '');
        }, 250);
    }

    overlay.classList.remove('active');
    activePopup = null;
    document.removeEventListener('keydown', handleEscape);

    // Add window close animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes windowClose {
            to { opacity: 0; transform: scale(0.95) translateY(10px); }
        }
    `;
    document.head.appendChild(style);
    setTimeout(() => style.remove(), 300);
}

function handleEscape(e) {
    if (e.key === 'Escape' && activePopup) {
        const type = activePopup.id.replace('bitb', '').toLowerCase();
        closeBitBPopup(type);
    }
}

// ============ DRAG FUNCTIONALITY ============
document.querySelectorAll('.bitb-titlebar').forEach(titlebar => {
    titlebar.addEventListener('mousedown', startDrag);
    titlebar.addEventListener('touchstart', startDragTouch, { passive: false });
});

function startDrag(e) {
    // Don't drag if clicking buttons
    if (e.target.closest('button')) return;

    const popup = e.target.closest('.bitb-window');
    if (!popup) return;

    isDragging = true;
    activePopup = popup;

    const rect = popup.getBoundingClientRect();
    dragOffset.x = e.clientX - rect.left;
    dragOffset.y = e.clientY - rect.top;

    popup.style.transition = 'none';
    popup.style.cursor = 'grabbing';

    document.addEventListener('mousemove', onDrag);
    document.addEventListener('mouseup', stopDrag);
    e.preventDefault();
}

function startDragTouch(e) {
    if (e.target.closest('button')) return;

    const popup = e.target.closest('.bitb-window');
    if (!popup) return;

    isDragging = true;
    activePopup = popup;

    const touch = e.touches[0];
    const rect = popup.getBoundingClientRect();
    dragOffset.x = touch.clientX - rect.left;
    dragOffset.y = touch.clientY - rect.top;

    popup.style.transition = 'none';

    document.addEventListener('touchmove', onDragTouch, { passive: false });
    document.addEventListener('touchend', stopDragTouch);
    e.preventDefault();
}

function onDrag(e) {
    if (!isDragging || !activePopup) return;

    let newX = e.clientX - dragOffset.x;
    let newY = e.clientY - dragOffset.y;

    // Constrain within viewport (BitB characteristic: can't leave the browser)
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = activePopup.getBoundingClientRect();

    newX = Math.max(-rect.width / 2, Math.min(vw - rect.width / 2, newX));
    newY = Math.max(0, Math.min(vh - 36, newY));

    activePopup.style.left = newX + 'px';
    activePopup.style.top = newY + 'px';
}

function onDragTouch(e) {
    if (!isDragging || !activePopup) return;
    e.preventDefault();

    const touch = e.touches[0];
    let newX = touch.clientX - dragOffset.x;
    let newY = touch.clientY - dragOffset.y;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = activePopup.getBoundingClientRect();

    newX = Math.max(-rect.width / 2, Math.min(vw - rect.width / 2, newX));
    newY = Math.max(0, Math.min(vh - 36, newY));

    activePopup.style.left = newX + 'px';
    activePopup.style.top = newY + 'px';
}

function stopDrag() {
    if (activePopup) {
        activePopup.style.transition = '';
        activePopup.style.cursor = '';
    }
    isDragging = false;
    document.removeEventListener('mousemove', onDrag);
    document.removeEventListener('mouseup', stopDrag);
}

function stopDragTouch() {
    if (activePopup) {
        activePopup.style.transition = '';
    }
    isDragging = false;
    document.removeEventListener('touchmove', onDragTouch);
    document.removeEventListener('touchend', stopDragTouch);
}

// ============ OVERLAY CLICK ============
document.getElementById('bitbOverlay').addEventListener('click', () => {
    if (activePopup) {
        // Shake effect
        activePopup.style.animation = 'shake 0.4s ease-in-out';
        setTimeout(() => {
            activePopup.style.animation = '';
        }, 400);
    }
});

// Add shake animation
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        20% { transform: translateX(-8px); }
        40% { transform: translateX(8px); }
        60% { transform: translateX(-4px); }
        80% { transform: translateX(4px); }
    }
`;
document.head.appendChild(shakeStyle);

// ============ FORM HANDLERS ============
function handleGoogleNext() {
    const email = document.getElementById('googleEmail').value;
    if (!email) {
        const input = document.getElementById('googleEmail');
        input.style.borderColor = '#d93025';
        input.focus();
        // Add error shake
        input.style.animation = 'shake 0.3s ease-in-out';
        setTimeout(() => {
            input.style.animation = '';
        }, 300);
        return;
    }

    // Show detection panel
    showDetectionPanel();

    // Show "password" step simulation
    const formBox = document.querySelector('.google-form-box');
    const form = formBox.querySelector('.google-form');
    const header = formBox.querySelector('.google-header');

    // Animate out
    form.style.opacity = '0';
    form.style.transform = 'translateX(-20px)';
    form.style.transition = 'all 0.3s ease';

    setTimeout(() => {
        header.querySelector('h2').textContent = 'Welcome';
        header.querySelector('p').innerHTML = `<div style="display:flex;align-items:center;gap:8px;justify-content:center;margin-top:8px;">
            <div style="width:28px;height:28px;border-radius:50%;background:#e8f0fe;display:flex;align-items:center;justify-content:center;">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="5" r="3" stroke="#1a73e8" stroke-width="1.5" fill="none"/><path d="M2 14c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="#1a73e8" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>
            </div>
            <div style="text-align:left;">
                <div style="font-size:13px;color:#202124;font-weight:500;">${email}</div>
            </div>
        </div>`;

        form.innerHTML = `
            <div class="input-group" style="margin-top:20px;">
                <input type="password" id="googlePassword" placeholder=" " autocomplete="off">
                <label for="googlePassword">Enter your password</label>
            </div>
            <p class="form-helper" style="margin-top:8px;">
                <a href="#">Forgot password?</a>
            </p>
            <div class="form-actions" style="margin-top:40px;">
                <span></span>
                <button class="primary-btn google-next-btn" onclick="handleGooglePassword()">Next</button>
            </div>
        `;

        form.style.opacity = '1';
        form.style.transform = 'translateX(0)';

        setTimeout(() => {
            const pwInput = document.getElementById('googlePassword');
            if (pwInput) pwInput.focus();
        }, 100);
    }, 300);
}

function handleGooglePassword() {
    const pw = document.getElementById('googlePassword');
    if (!pw || !pw.value) {
        if (pw) {
            pw.style.borderColor = '#d93025';
            pw.focus();
            pw.style.animation = 'shake 0.3s ease-in-out';
            setTimeout(() => pw.style.animation = '', 300);
        }
        return;
    }

    // Show success animation then close
    const content = document.querySelector('.google-form-box');
    content.innerHTML = `
        <div style="text-align:center;padding:60px;">
            <div style="width:64px;height:64px;border-radius:50%;background:#e6f4ea;margin:0 auto 20px;display:flex;align-items:center;justify-content:center;">
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                    <path d="M8 16l6 6 10-12" stroke="#137333" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" 
                        style="stroke-dasharray:40;stroke-dashoffset:40;animation:drawCheck 0.6s 0.2s ease-out forwards;"/>
                </svg>
            </div>
            <h3 style="color:#137333;font-size:18px;margin-bottom:8px;">Demo Complete!</h3>
            <p style="color:#5f6368;font-size:13px;line-height:1.6;">
                실제 피싱에서는 이 시점에서<br>자격 증명이 공격자에게 전송됩니다.
            </p>
        </div>
    `;

    // Add check animation
    const checkStyle = document.createElement('style');
    checkStyle.textContent = `@keyframes drawCheck { to { stroke-dashoffset: 0; } }`;
    document.head.appendChild(checkStyle);

    // Auto close after delay
    setTimeout(() => {
        closeBitBPopup('google');
        // Reset the Google popup HTML
        setTimeout(() => resetGoogleForm(), 300);
    }, 3000);
}

function handleMicrosoftNext() {
    const email = document.getElementById('msEmail').value;
    if (!email) {
        const input = document.getElementById('msEmail');
        input.style.borderColor = '#e81123';
        input.focus();
        input.style.animation = 'shake 0.3s ease-in-out';
        setTimeout(() => input.style.animation = '', 300);
        return;
    }

    showDetectionPanel();

    const form = document.querySelector('.ms-form');
    form.style.opacity = '0';
    form.style.transform = 'translateX(-20px)';
    form.style.transition = 'all 0.3s ease';

    setTimeout(() => {
        document.querySelector('.ms-header h2').textContent = 'Enter password';
        document.querySelector('.ms-divider').style.display = 'none';
        document.querySelector('.ms-helper').style.display = 'none';

        form.innerHTML = `
            <p style="font-size:13px;color:#1b1b1b;margin-bottom:16px;display:flex;align-items:center;gap:6px;">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M10.5 3.5L3.5 10.5" stroke="#1b1b1b" stroke-width="1.2" stroke-linecap="round"/></svg>
                ${email}
            </p>
            <div class="ms-input-group">
                <input type="password" id="msPassword" placeholder="Password" autocomplete="off">
            </div>
            <p class="ms-helper" style="margin-top:12px;"><a href="#">Forgot my password</a></p>
            <div class="ms-form-actions" style="margin-top:28px;">
                <button class="primary-btn ms-next-btn" onclick="handleMicrosoftPassword()">Sign in</button>
            </div>
        `;

        form.style.opacity = '1';
        form.style.transform = 'translateX(0)';

        setTimeout(() => {
            const pwInput = document.getElementById('msPassword');
            if (pwInput) pwInput.focus();
        }, 100);
    }, 300);
}

function handleMicrosoftPassword() {
    const pw = document.getElementById('msPassword');
    if (!pw || !pw.value) {
        if (pw) {
            pw.style.borderColor = '#e81123';
            pw.focus();
            pw.style.animation = 'shake 0.3s ease-in-out';
            setTimeout(() => pw.style.animation = '', 300);
        }
        return;
    }

    const container = document.querySelector('.ms-login-box');
    container.innerHTML = `
        <div style="text-align:center;padding:40px;">
            <div style="width:64px;height:64px;border-radius:50%;background:#e6f4ea;margin:0 auto 20px;display:flex;align-items:center;justify-content:center;">
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                    <path d="M8 16l6 6 10-12" stroke="#137333" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"
                        style="stroke-dasharray:40;stroke-dashoffset:40;animation:drawCheck 0.6s 0.2s ease-out forwards;"/>
                </svg>
            </div>
            <h3 style="color:#137333;font-size:18px;margin-bottom:8px;">Demo Complete!</h3>
            <p style="color:#5f6368;font-size:13px;">자격 증명이 캡처되었습니다 (데모)</p>
        </div>
    `;

    setTimeout(() => {
        closeBitBPopup('microsoft');
        setTimeout(() => resetMicrosoftForm(), 300);
    }, 3000);
}

function handleAppleSignin() {
    const email = document.getElementById('appleEmail').value;
    const pw = document.getElementById('applePassword').value;

    if (!email || !pw) {
        if (!email) {
            const e = document.getElementById('appleEmail');
            e.style.boxShadow = 'inset 0 0 0 1px #ff3b30';
            e.focus();
        }
        if (!pw) {
            const p = document.getElementById('applePassword');
            p.style.boxShadow = 'inset 0 0 0 1px #ff3b30';
        }
        return;
    }

    showDetectionPanel();

    const box = document.querySelector('.apple-login-box');
    box.innerHTML = `
        <div style="text-align:center;padding:40px;">
            <div style="width:64px;height:64px;border-radius:50%;background:#e6f4ea;margin:0 auto 20px;display:flex;align-items:center;justify-content:center;">
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                    <path d="M8 16l6 6 10-12" stroke="#137333" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"
                        style="stroke-dasharray:40;stroke-dashoffset:40;animation:drawCheck 0.6s 0.2s ease-out forwards;"/>
                </svg>
            </div>
            <h3 style="color:#137333;font-size:18px;margin-bottom:8px;">Demo Complete!</h3>
            <p style="color:#5f6368;font-size:13px;">Apple ID 자격 증명이 캡처되었습니다 (데모)</p>
        </div>
    `;

    setTimeout(() => {
        closeBitBPopup('apple');
        setTimeout(() => resetAppleForm(), 300);
    }, 3000);
}

// ============ DETECTION PANEL ============
function showDetectionPanel() {
    const panel = document.getElementById('detectionPanel');
    panel.style.display = 'block';
    // Re-trigger animations
    panel.querySelectorAll('.detection-item').forEach(item => {
        item.style.animation = 'none';
        item.offsetHeight; // Force reflow
        item.style.animation = '';
    });
}

function closeDetectionPanel() {
    const panel = document.getElementById('detectionPanel');
    panel.style.animation = 'slideDown 0.3s ease-in forwards';
    setTimeout(() => {
        panel.style.display = 'none';
        panel.style.animation = 'slideUp 0.5s var(--ease-spring)';
    }, 300);
}

// Add slideDown for detection panel
const slideDownStyle = document.createElement('style');
slideDownStyle.textContent = `
    @keyframes slideDown2 {
        to { transform: translateY(20px); opacity: 0; }
    }
`;
document.head.appendChild(slideDownStyle);

// ============ FORM RESET FUNCTIONS ============
function resetGoogleForm() {
    const formBox = document.querySelector('#bitbGoogle .google-form-box');
    formBox.innerHTML = `
        <div class="google-header">
            <svg viewBox="0 0 24 24" width="48" height="48" style="margin-bottom: 8px;">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            <h2>Sign in</h2>
            <p>Use your Google Account</p>
        </div>
        <div class="google-form">
            <div class="input-group">
                <input type="email" id="googleEmail" placeholder=" " autocomplete="off">
                <label for="googleEmail">Email or phone</label>
            </div>
            <p class="form-helper">
                <a href="#">Forgot email?</a>
            </p>
            <p class="form-notice">Not your computer? Use Guest mode to sign in privately. <a href="#">Learn more about using Guest mode</a></p>
            <div class="form-actions">
                <a href="#" class="link-btn">Create account</a>
                <button class="primary-btn google-next-btn" onclick="handleGoogleNext()">Next</button>
            </div>
        </div>
    `;
}

function resetMicrosoftForm() {
    const container = document.querySelector('#bitbMicrosoft .ms-login-container');
    container.innerHTML = `
        <div class="ms-login-box">
            <div class="ms-header">
                <svg viewBox="0 0 24 24" width="24" height="24" style="margin-bottom: 20px;">
                    <rect x="1" y="1" width="10" height="10" fill="#F25022"/>
                    <rect x="13" y="1" width="10" height="10" fill="#7FBA00"/>
                    <rect x="1" y="13" width="10" height="10" fill="#00A4EF"/>
                    <rect x="13" y="13" width="10" height="10" fill="#FFB900"/>
                </svg>
                <h2>Sign in</h2>
            </div>
            <div class="ms-form">
                <div class="ms-input-group">
                    <input type="email" id="msEmail" placeholder="Email, phone, or Skype" autocomplete="off">
                </div>
                <p class="ms-helper">No account? <a href="#">Create one!</a></p>
                <p class="ms-helper"><a href="#">Can't access your account?</a></p>
                <div class="ms-form-actions">
                    <button class="primary-btn ms-next-btn" onclick="handleMicrosoftNext()">Next</button>
                </div>
            </div>
            <div class="ms-divider">
                <span>Sign-in options</span>
            </div>
        </div>
    `;
}

function resetAppleForm() {
    const container = document.querySelector('#bitbApple .apple-login-container');
    container.innerHTML = `
        <div class="apple-login-box">
            <div class="apple-logo">
                <svg viewBox="0 0 24 24" width="44" height="44" fill="#333">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                </svg>
            </div>
            <h2 class="apple-title">Sign in with Apple ID</h2>
            <div class="apple-form">
                <div class="apple-input-group">
                    <label>Apple ID</label>
                    <input type="email" id="appleEmail" placeholder="example@email.com" autocomplete="off">
                </div>
                <div class="apple-input-group">
                    <label>Password</label>
                    <input type="password" id="applePassword" placeholder="Required" autocomplete="off">
                </div>
                <button class="apple-signin-btn" onclick="handleAppleSignin()">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M10 5l3 3-3 3" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </button>
            </div>
            <div class="apple-links">
                <a href="#">Forgot Apple ID or password?</a>
                <p class="apple-privacy">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><rect x="1.5" y="4.5" width="9" height="6" rx="1" stroke="#666" stroke-width="1"/><path d="M3.5 4.5V3.5a2.5 2.5 0 0 1 5 0v1" stroke="#666" stroke-width="1"/></svg>
                    Your Apple ID information is used to enable Apple services when you sign in, including iCloud Keychain.
                </p>
            </div>
        </div>
    `;
}

// ============ CARD HOVER EFFECTS ============
document.querySelectorAll('.demo-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        card.style.setProperty('--mouse-x', x + 'px');
        card.style.setProperty('--mouse-y', y + 'px');
    });
});

// ============ WINDOW RESIZE ============
window.addEventListener('resize', () => {
    if (activePopup && activePopup.style.display !== 'none') {
        centerPopup(activePopup);
    }
});

// ============ PREVENT CONTEXT MENU ON POPUP ============
document.querySelectorAll('.bitb-window').forEach(win => {
    win.addEventListener('contextmenu', (e) => {
        // Allow right-click on inputs
        if (e.target.tagName === 'INPUT') return;
    });
});

// ============ PARTICLES EFFECT ON CARDS ============
function createParticle(card) {
    const particle = document.createElement('div');
    particle.style.cssText = `
        position: absolute;
        width: 4px;
        height: 4px;
        border-radius: 50%;
        background: var(--accent-purple);
        pointer-events: none;
        z-index: 1;
        opacity: 0.6;
    `;

    const rect = card.getBoundingClientRect();
    particle.style.left = Math.random() * rect.width + 'px';
    particle.style.top = rect.height + 'px';

    card.style.position = 'relative';
    card.appendChild(particle);

    const duration = 1000 + Math.random() * 1000;
    particle.animate([
        { transform: 'translateY(0) scale(1)', opacity: 0.6 },
        { transform: `translateY(-${50 + Math.random() * 80}px) scale(0)`, opacity: 0 }
    ], {
        duration,
        easing: 'ease-out'
    }).onfinish = () => particle.remove();
}

// Periodically spawn particles on hovered card
let particleInterval = null;
document.querySelectorAll('.demo-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
        particleInterval = setInterval(() => createParticle(card), 150);
    });
    card.addEventListener('mouseleave', () => {
        clearInterval(particleInterval);
    });
});

console.log('%c⚠️ BitB Demo – Educational Purpose Only', 'color: #fbbf24; font-size: 16px; font-weight: bold;');
console.log('%cThis demonstration shows how Browser-in-the-Browser phishing works. No data is transmitted.', 'color: #999; font-size: 12px;');
