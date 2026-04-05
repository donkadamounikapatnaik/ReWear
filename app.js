// State Management
const STATE = {
    currentUser: null,
    requests: [],
    rewardsMap: {
        welcome: 20,
        donation: 10,
        restitch: 15,
        recycle: 8
    }
};

// Utilities
const generateId = () => Math.random().toString(36).substr(2, 9);
const generateOTP = () => Math.floor(1000 + Math.random() * 9000).toString();

const showToast = (message, type = 'success') => {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    // Icon based on type
    let iconName = 'check-circle';
    if(type === 'error') iconName = 'alert-octagon';
    else if(type === 'info') iconName = 'info';

    toast.innerHTML = `<i data-lucide="${iconName}"></i> <span>${message}</span>`;
    container.appendChild(toast);
    lucide.createIcons();

    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
};

// Core Router
const app = document.getElementById('app');

function navigate(view, params = {}) {
    app.innerHTML = '';
    window.scrollTo(0, 0);

    // If not authenticated, force to auth (unless view is auth)
    if (!STATE.currentUser && view !== 'auth') {
        renderAuth();
        return;
    }

    // Render Navigation if user logged in
    if (STATE.currentUser && view !== 'auth' && view !== 'role-selection') {
        renderNavigation();
    }

    const contentArea = document.createElement('div');
    contentArea.className = 'animate-fade-in';

    switch (view) {
        case 'auth':
            contentArea.appendChild(getAuthView());
            break;
        case 'role-selection':
            contentArea.appendChild(getRoleSelectionView());
            break;
        case 'dashboard':
            contentArea.appendChild(getDashboardView());
            break;
        case 'upload':
            contentArea.appendChild(getUploadView());
            break;
        case 'requests-user':
            contentArea.appendChild(getUserRequestsView());
            break;
        default:
            contentArea.innerHTML = `<h2>404 - Not Found</h2>`;
    }

    app.appendChild(contentArea);
    lucide.createIcons();
}

// ----------------------------------------------------
// COMPONENTS
// ----------------------------------------------------

function renderNavigation() {
    const nav = document.createElement('div');
    nav.className = 'glass-nav animate-slide-up';
    nav.innerHTML = `
        <div class="flex items-center gap-2">
            <i data-lucide="leaf" class="text-primary"></i>
            <h2 class="brand-font font-bold">RE<span class="text-primary">WEAR</span></h2>
        </div>
        <div class="flex items-center gap-4">
            <span class="badge badge-primary"><i data-lucide="award" style="width:14px; height:14px; display:inline; margin-bottom:-2px"></i> ${STATE.currentUser.points} Pts</span>
            <span class="text-sm font-bold">${STATE.currentUser.role} | ${STATE.currentUser.username}</span>
            <button class="btn btn-outline" id="logout-btn" style="padding: 0.4rem 1rem; font-size: 0.8rem">Logout</button>
        </div>
    `;
    nav.querySelector('#logout-btn').addEventListener('click', () => {
        STATE.currentUser = null;
        showToast('Logged out successfully', 'info');
        navigate('auth');
    });
    app.appendChild(nav);
}

// --- Auth View ---
function getAuthView() {
    const div = document.createElement('div');
    div.className = 'auth-container glass-panel animate-slide-up';
    div.innerHTML = `
        <div class="text-center mb-6">
            <i data-lucide="leaf" class="text-primary" style="width:48px; height:48px;"></i>
            <h1 class="brand-font mt-2 text-2xl">RE<span class="text-primary">WEAR</span></h1>
            <p class="text-muted mt-1">Textile Waste Exchange Platform</p>
        </div>
        
        <form id="auth-form">
            <div class="form-group">
                <label>Username</label>
                <input type="text" id="username" class="form-control" required placeholder="Enter username">
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" id="email" class="form-control" required placeholder="name@example.com">
            </div>
            <div class="form-group">
                <label>Password</label>
                <input type="password" id="password" class="form-control" required placeholder="••••••••">
            </div>
            <button type="submit" class="btn btn-primary btn-full mt-4">Login / Sign Up</button>
        </form>
    `;

    div.querySelector('#auth-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const email = document.getElementById('email').value;

        // Simulate mock auth
        STATE.currentUser = {
            id: generateId(),
            username,
            email,
            points: STATE.rewardsMap.welcome,
            role: null // Not selected yet
        };

        showToast(`Welcome! You got +20 Bonus Points! 🎁`);
        navigate('role-selection');
    });

    return div;
}

// --- Role Selection View ---
function getRoleSelectionView() {
    const div = document.createElement('div');
    div.className = 'animate-fade-in text-center';
    div.innerHTML = `
        <h2 class="text-2xl mb-2 mt-6 font-bold">Select Your Role</h2>
        <p class="text-muted mb-6">Choose how you want to participate in the circular textile economy.</p>
        
        <div class="grid-cols-4 max-w-4xl mx-auto">
            <label class="radio-card">
                <input type="radio" name="role" value="User">
                <div class="radio-content">
                    <i data-lucide="user"></i>
                    <h4 class="mt-2">User</h4>
                    <p class="text-sm text-muted">Donate & Upcycle</p>
                </div>
            </label>
            <label class="radio-card">
                <input type="radio" name="role" value="Delivery Agent">
                <div class="radio-content">
                    <i data-lucide="truck"></i>
                    <h4 class="mt-2">Delivery Agent</h4>
                    <p class="text-sm text-muted">Transport Clothes</p>
                </div>
            </label>
            <label class="radio-card">
                <input type="radio" name="role" value="Tailor">
                <div class="radio-content">
                    <i data-lucide="scissors"></i>
                    <h4 class="mt-2">Tailor</h4>
                    <p class="text-sm text-muted">Restitch & Restyle</p>
                </div>
            </label>
            <label class="radio-card">
                <input type="radio" name="role" value="Recycler">
                <div class="radio-content">
                    <i data-lucide="factory"></i>
                    <h4 class="mt-2">Recycler</h4>
                    <p class="text-sm text-muted">Process Bulk Waste</p>
                </div>
            </label>
        </div>
        <button id="confirm-role" class="btn btn-primary mt-6" style="min-width: 200px" disabled>Continue <i data-lucide="arrow-right"></i></button>
    `;

    const inputs = div.querySelectorAll('input[name="role"]');
    const btn = div.querySelector('#confirm-role');
    
    inputs.forEach(input => {
        input.addEventListener('change', () => {
            btn.disabled = false;
        });
    });

    btn.addEventListener('click', () => {
        const selected = div.querySelector('input[name="role"]:checked').value;
        STATE.currentUser.role = selected;
        showToast(`Logged in as ${selected}`);
        navigate('dashboard');
    });

    return div;
}

// --- Dashboard Router ---
function getDashboardView() {
    const role = STATE.currentUser.role;
    if (role === 'User') return getUserDashboard();
    if (role === 'Delivery Agent') return getDeliveryDashboard();
    if (role === 'Tailor') return getTailorDashboard();
    if (role === 'Recycler') return getRecyclerDashboard();
    return document.createElement('div');
} // We will implement role dashboards below

// --- User Views ---
function getUserDashboard() {
    const div = document.createElement('div');
    const userReqs = STATE.requests.filter(r => r.userId === STATE.currentUser.id);
    
    div.innerHTML = `
        <div class="grid-cols-2 mb-6">
            <div class="glass-card flex flex-col items-center justify-center text-center">
                <h3 class="mb-2">Your Impact</h3>
                <div class="stats-number">${STATE.currentUser.points}</div>
                <p class="text-sm text-muted">Total Emerald Points</p>
            </div>
            <div class="glass-card flex flex-col justify-center">
                <h3 class="mb-4">Quick Actions</h3>
                <div class="grid-cols-2" style="gap: 1rem;">
                    <button class="btn btn-primary btn-full flex-col" style="padding: 1.5rem" onclick="navigate('upload')">
                        <i data-lucide="upload-cloud"></i>
                        <span>Upload Clothes</span>
                    </button>
                    <button class="btn btn-outline btn-full flex-col" style="padding: 1.5rem" onclick="navigate('requests-user')">
                        <i data-lucide="list"></i>
                        <span>My Requests (${userReqs.length})</span>
                    </button>
                </div>
            </div>
        </div>
        <div class="glass-card p-6">
            <h3 class="mb-2">Rewards 🎁</h3>
            <p class="text-sm text-muted mb-4">Use points to reduce delivery or tailoring costs!</p>
            <div class="flex gap-4">
                <div class="badge badge-info p-2">+10 Donating Good Clothes</div>
                <div class="badge badge-primary p-2">+15 Restitching Platform</div>
                <div class="badge badge-warning p-2">+8 Handover to Recycling</div>
            </div>
        </div>
    `;
    return div;
}

function getUploadView() {
    const div = document.createElement('div');
    div.className = 'glass-panel max-w-3xl mx-auto';
    div.innerHTML = `
        <div class="flex items-center gap-4 mb-6">
            <button class="btn btn-outline" style="padding: 0.5rem" onclick="navigate('dashboard')">
                <i data-lucide="arrow-left"></i>
            </button>
            <h2 class="text-xl font-bold">Upload Clothes</h2>
        </div>

        <form id="upload-form">
            <div class="grid-cols-2">
                <div class="form-group">
                    <label>Cloth Count 🔢</label>
                    <input type="number" id="cloth-count" class="form-control" min="1" required>
                </div>
                <div class="form-group">
                    <label>Material 🧵</label>
                    <select id="cloth-material" class="form-control" required>
                        <option value="Cotton">Cotton</option>
                        <option value="Polyester">Polyester</option>
                        <option value="Wool">Wool</option>
                        <option value="Silk">Silk</option>
                        <option value="Mixed">Mixed / Denim</option>
                    </select>
                </div>
            </div>

            <div class="form-group">
                <label>Condition 📊 (Determines lifecycle path)</label>
                <div class="radio-group">
                    <label class="radio-card" style="padding: 1rem">
                        <input type="radio" name="condition" value="Good" required>
                        <div class="radio-content text-sm">Good (Donation)</div>
                    </label>
                    <label class="radio-card" style="padding: 1rem">
                        <input type="radio" name="condition" value="Medium">
                        <div class="radio-content text-sm">Medium (Upcycle)</div>
                    </label>
                    <label class="radio-card" style="padding: 1rem">
                        <input type="radio" name="condition" value="Poor">
                        <div class="radio-content text-sm">Poor (Recycle)</div>
                    </label>
                </div>
            </div>

            <!-- Optional Image Upload (If count <= 10) -->
            <div id="image-upload-section" class="form-group hidden mt-4">
                <label>Upload Images 📸 (Count ≤ 10, images allowed)</label>
                <div class="file-upload-wrapper">
                    <input type="file" multiple accept="image/*">
                    <i data-lucide="image" class="text-muted"></i>
                    <span>Click or Drag to Upload</span>
                </div>
            </div>

            <!-- Medium Condition Extra Flow -->
            <div id="medium-options" class="glass-card hidden mt-4 mb-4" style="background: rgba(16, 185, 129, 0.05); border-color: var(--primary);">
                <h4 class="mb-2 text-primary"><i data-lucide="scissors" style="display:inline; width:16px;"></i> Medium Condition Options</h4>
                 <div class="radio-group mb-4" style="grid-template-columns: 1fr 1fr">
                    <label class="radio-card" style="padding: 0.8rem">
                        <input type="radio" name="medium_choice" value="Restitch">
                        <div class="radio-content text-sm font-bold">Restitch 🧵 (Fix tears)</div>
                    </label>
                    <label class="radio-card" style="padding: 0.8rem">
                        <input type="radio" name="medium_choice" value="Restyle">
                        <div class="radio-content text-sm font-bold">Restyle ✨ (Transform)</div>
                    </label>
                </div>
                
                <div id="restyle-options" class="hidden">
                    <label class="text-sm font-bold mb-2 block">Convert Into:</label>
                    <select id="restyle-type" class="form-control mb-4">
                        <option value="Tailor Decides">Let Tailor Decide Mode</option>
                        <option value="Bag">Tote Bag</option>
                        <option value="Blanket">Patchwork Blanket</option>
                        <option value="Pouch">Accessories Pouch</option>
                    </select>
                </div>
            </div>

            <hr class="my-6 mb-4" style="border-color: rgba(255,255,255,0.1)">

            <div class="grid-cols-2">
                <div class="form-group">
                    <label>Phone Number 📱</label>
                    <input type="tel" id="user-phone" class="form-control" required placeholder="+1 234 567 8900">
                </div>
                <div class="form-group">
                    <label>Pickup Address 📍</label>
                    <textarea id="user-address" class="form-control" rows="2" required placeholder="Full Address"></textarea>
                </div>
            </div>
            
            <button type="submit" class="btn btn-primary btn-full mt-4">Place Request</button>
        </form>
    `;

    // Interactivity
    const countInput = div.querySelector('#cloth-count');
    const imageUploadSection = div.querySelector('#image-upload-section');
    const conditions = div.querySelectorAll('input[name="condition"]');
    const mediumOptions = div.querySelector('#medium-options');
    const restyleToggle = div.querySelectorAll('input[name="medium_choice"]');
    const restyleOptions = div.querySelector('#restyle-options');

    countInput.addEventListener('input', (e) => {
        if (parseInt(e.target.value) <= 10 && e.target.value > 0) {
            imageUploadSection.classList.remove('hidden');
        } else {
            imageUploadSection.classList.add('hidden');
        }
    });

    conditions.forEach(c => {
        c.addEventListener('change', (e) => {
            if (e.target.value === 'Medium') {
                mediumOptions.classList.remove('hidden');
            } else {
                mediumOptions.classList.add('hidden');
            }
        });
    });

    restyleToggle.forEach(r => {
        r.addEventListener('change', (e) => {
            if (e.target.value === 'Restyle') {
                restyleOptions.classList.remove('hidden');
            } else {
                restyleOptions.classList.add('hidden');
            }
        });
    });

    div.querySelector('#upload-form').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const count = document.getElementById('cloth-count').value;
        const condition = document.querySelector('input[name="condition"]:checked').value;
        const _otp = generateOTP();

        let extraData = {};
        if (condition === 'Medium') {
            const mediumChoice = document.querySelector('input[name="medium_choice"]:checked')?.value || 'Restitch';
            const restyleType = document.getElementById('restyle-type').value;
            extraData = {
                action: mediumChoice,
                restyleTarget: mediumChoice === 'Restyle' ? restyleType : null
            };
        }

        const newRequest = {
            id: generateId(),
            userId: STATE.currentUser.id,
            username: STATE.currentUser.username,
            phone: document.getElementById('user-phone').value,
            address: document.getElementById('user-address').value,
            count: parseInt(count),
            material: document.getElementById('cloth-material').value,
            condition,
            status: 'Requested', // Requested -> Pickup Assigned -> On The Way -> Picked Up -> ...
            otp: _otp,
            stage: 'To Agent', // To Agent -> To Destination -> Tailor/Recycler Processing -> Return Delivery -> Completed
            ...extraData
        };

        STATE.requests.push(newRequest);
        showToast(`Request placed successfully! OTP for pickup is ${_otp}`, 'success');
        navigate('requests-user');
    });

    return div;
}

function getUserRequestsView() {
    const div = document.createElement('div');
    const userReqs = STATE.requests.filter(r => r.userId === STATE.currentUser.id);
    
    let html = `
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-xl font-bold">Your Requests</h2>
            <button class="btn btn-outline" onclick="navigate('dashboard')">Back</button>
        </div>
    `;

    if (userReqs.length === 0) {
        html += `<div class="glass-card text-center text-muted p-6">No requests found. Upload some clothes!</div>`;
    } else {
        html += `<div class="grid-cols-2">`;
        userReqs.forEach(r => {
            let timelineHtml = `
                <div class="timeline">
                    <div class="timeline-step ${['Requested','Pickup Assigned','On The Way','Picked Up','Processing','Delivered','Completed','Donated'].includes(r.status) ? 'completed' : ''}">Requested</div>
                    <div class="timeline-step ${['Picked Up','Processing','Delivered','Completed','Donated'].includes(r.status) ? 'completed' : (r.status.includes('Assigned') || r.status.includes('Way') ? 'active' : '')}">Pickup</div>
                    <div class="timeline-step ${['Delivered','Completed','Donated'].includes(r.status) ? 'completed' : (r.status === 'Processing' ? 'active' : '')}">Processing</div>
                    <div class="timeline-step ${['Delivered','Completed','Donated'].includes(r.status) ? 'completed active text-primary' : ''}">Done</div>
                </div>
            `;

            let actionDetails = '';
            if(r.condition === 'Medium') {
                actionDetails = `<p class="text-sm mt-2 text-warning"><i data-lucide="scissors" style="width:14px; display:inline"></i> ${r.action} ${r.restyleTarget ? '→ ' + r.restyleTarget : ''}</p>`;
            }

            html += `
                <div class="request-item">
                    <div class="request-header">
                        <span class="font-bold">Req #${r.id.toUpperCase()}</span>
                        <span class="badge ${r.status === 'Completed' || r.status === 'Delivered' || r.status === 'Donated' ? 'badge-primary' : 'badge-warning'}">${r.status}</span>
                    </div>
                    <div class="flex justify-between">
                         <div>
                            <p class="text-sm text-muted">Items: ${r.count}x ${r.material}</p>
                            <p class="text-sm text-muted">Condition: <span class="text-main font-bold">${r.condition}</span></p>
                            ${actionDetails}
                         </div>
                         <div class="text-right">
                             ${['Requested', 'Pickup Assigned', 'On The Way'].includes(r.status) ? `<div class="badge badge-info mt-2">OTP: ${r.otp}</div>` : ''}
                         </div>
                    </div>
                    ${timelineHtml}
                </div>
            `;
        });
        html += `</div>`;
    }

    div.innerHTML = html;
    return div;
}

// --- Delivery Agent Views ---
function getDeliveryDashboard() {
    const div = document.createElement('div');
    
    // Agent sees logic:
    // 1. Stage "To Agent" & Status "Requested" (New pickups)
    // 2. Stage "To Agent" & Status "Pickup Assigned" (My assigned pickups)
    // 3. Status "On The Way"
    // 4. Stage "Return Delivery" (Pickup from Tailor)
    
    // For simplicity, agent sees all actionable requests globally.
    const openReqs = STATE.requests.filter(r => 
        (r.status === 'Requested') || 
        (r.status === 'Pickup Assigned' && r.agentId === STATE.currentUser.id) ||
        (r.status === 'On The Way' && r.agentId === STATE.currentUser.id) ||
        (r.status === 'Picked Up' && r.agentId === STATE.currentUser.id && r.stage !== 'Completed') ||
        (r.stage === 'Return Delivery') // Pickup from Tailor to User
    );

    div.innerHTML = `
        <h2 class="text-xl font-bold mb-4">Delivery Dashboard 🚚</h2>
        <div class="grid-cols-2" id="agent-request-list"></div>
    `;

    const list = div.querySelector('#agent-request-list');
    
    if (openReqs.length === 0) {
        list.innerHTML = `<p class="text-muted">No active pickup or delivery requests.</p>`;
    }

    openReqs.forEach(r => {
        const reqEl = document.createElement('div');
        reqEl.className = 'request-item';
        
        let actionBtnHtml = '';
        if (r.status === 'Requested') {
            actionBtnHtml = `<button class="btn btn-outline btn-full flex items-center justify-center gap-2 mt-4" onclick="handleAgentAction('${r.id}', 'Accept')">Accept Pickup</button>`;
        } else if (r.status === 'Pickup Assigned') {
            actionBtnHtml = `<button class="btn btn-primary btn-full flex items-center justify-center gap-2 mt-4" onclick="handleAgentAction('${r.id}', 'Start Journey')"><i data-lucide="map-pin"></i> Start Journey</button>`;
        } else if (r.status === 'On The Way') {
            actionBtnHtml = `<button class="btn btn-warning btn-full flex items-center justify-center gap-2 mt-4" style="background:#f59e0b; color:#fff" onclick="handleAgentAction('${r.id}', 'Arrived')"><i data-lucide="bell"></i> Reached Location</button>`;
        } else if (r.status === 'Arrived') {
            actionBtnHtml = `
                <div class="mt-4 flex gap-2">
                    <input type="text" id="otp-input-${r.id}" class="form-control" placeholder="Enter User OTP" style="width:120px">
                    <button class="btn btn-primary flex-1" onclick="handleAgentAction('${r.id}', 'Verify OTP')">Verify & Pickup</button>
                </div>
            `;
        } else if (r.status === 'Picked Up' && r.stage === 'To Agent') {
            // Depending on condition
            let destination = r.condition === 'Good' ? 'NGO / Charity' : (r.condition === 'Poor' ? 'Recycling Center' : 'Tailor Partner');
            let btnText = r.condition === 'Good' ? 'Deliver & Donate' : (r.condition === 'Poor' ? 'Drop at Recycler' : 'Drop at Tailor');
            actionBtnHtml = `<button class="btn btn-info btn-full mt-4" style="background:#3b82f6; color:#fff" onclick="handleAgentAction('${r.id}', 'Dropoff Destination')"><i data-lucide="arrow-up-right"></i> ${btnText} (${destination})</button>`;
        }

        reqEl.innerHTML = `
            <div class="request-header border-b border-gray-700 pb-2">
                <span class="font-bold">Req #${r.id.toUpperCase()}</span>
                <span class="badge badge-info">${r.status}</span>
            </div>
            <div class="mt-2 text-sm text-gray-300">
                <p>📍 <strong>From:</strong> ${r.address}</p>
                <p>📞 <strong>Phone:</strong> ${r.phone}</p>
                <p class="mt-2">📦 <strong>Package:</strong> ${r.count}x ${r.condition} ${r.material}</p>
                 ${r.status === 'Picked Up' ? '<p class="text-primary mt-2 flex items-center"><i data-lucide="package-check" class="mr-1 h-4 w-4"></i> Package secured. Proceed to dropoff.</p>' : ''}
            </div>
            ${actionBtnHtml}
        `;
        list.appendChild(reqEl);
    });

    return div;
}

window.handleAgentAction = (requestId, action) => {
    const req = STATE.requests.find(r => r.id === requestId);
    if (!req) return;

    if (action === 'Accept') {
        req.status = 'Pickup Assigned';
        req.agentId = STATE.currentUser.id;
        showToast('You accepted the pickup!', 'success');
    } else if (action === 'Start Journey') {
        req.status = 'On The Way';
        showToast('Notification sent to user!', 'info');
    } else if (action === 'Arrived') {
        req.status = 'Arrived';
        showToast('User notified of your arrival!', 'info');
    } else if (action === 'Verify OTP') {
        const input = document.getElementById(`otp-input-${requestId}`).value;
        if (input === req.otp.toString()) {
            req.status = 'Picked Up';
            showToast('OTP Verified! Package picked up.', 'success');
        } else {
            showToast('Invalid OTP! Try again.', 'error');
            return;
        }
    } else if (action === 'Dropoff Destination') {
        if (req.condition === 'Good') {
            req.status = 'Donated';
            req.stage = 'Completed';
            // Reward User
            grantReward(req.userId, STATE.rewardsMap.donation, "Donation successful!");
            showToast('Donated to NGO successfully!');
        } else if (req.condition === 'Poor') {
            req.status = 'Processing';
            req.stage = 'At Recycler';
            showToast('Dropped off at Recycler!');
        } else if (req.condition === 'Medium') {
            req.status = 'Processing';
            req.stage = 'At Tailor';
            showToast('Dropped off at Tailor!');
        }
    }

    navigate('dashboard');
};

// --- Tailor Views ---
function getTailorDashboard() {
    const div = document.createElement('div');
    const tailorReqs = STATE.requests.filter(r => r.stage === 'At Tailor');
    
    div.innerHTML = `
        <h2 class="text-xl font-bold mb-4">Tailor Workstation 🧵</h2>
        <div class="grid-cols-2" id="tailor-list"></div>
    `;

    const list = div.querySelector('#tailor-list');
    if (tailorReqs.length === 0) {
        list.innerHTML = `<p class="text-muted">No pending upcycling tasks.</p>`;
    }

    tailorReqs.forEach(r => {
        const reqEl = document.createElement('div');
        reqEl.className = 'request-item border-l-4 border-l-primary';
        
        reqEl.innerHTML = `
            <div class="request-header pb-2 border-b border-gray-700">
                <span class="font-bold">Task #${r.id.toUpperCase()}</span>
            </div>
            <div class="mt-2 text-sm text-gray-300">
                <p>🛠 <strong>Required Action:</strong> <span class="text-warning">${r.action} ${r.restyleTarget ? r.restyleTarget : ''}</span></p>
                <p>📦 <strong>Material:</strong> ${r.count}x ${r.material}</p>
                
                <div class="mt-4 p-3 bg-gray-800 rounded-md border border-gray-700">
                    <p class="text-xs text-muted mb-2">Simulate completing work and uploading output photo:</p>
                    <button class="btn btn-primary btn-full flex items-center justify-center gap-2" onclick="handleTailorFinish('${r.id}')">
                        <i data-lucide="camera"></i> Finish & Request Delivery
                    </button>
                </div>
            </div>
        `;
        list.appendChild(reqEl);
    });

    return div;
}

window.handleTailorFinish = (reqId) => {
    const req = STATE.requests.find(r => r.id === reqId);
    if (!req) return;
    
    req.stage = 'Return Delivery';
    req.status = 'Requested'; // Agent will pick it up
    req.otp = generateOTP(); // New OTP for Tailor -> Agent -> User
    
    grantReward(req.userId, STATE.rewardsMap.restitch, "Upcycling complete!");
    showToast('Work completed! Delivery agent notified.', 'success');
    navigate('dashboard');
};

// --- Recycler Views ---
function getRecyclerDashboard() {
    const div = document.createElement('div');
    const recycleReqs = STATE.requests.filter(r => r.stage === 'At Recycler');
    
    div.innerHTML = `
        <h2 class="text-xl font-bold mb-4">Recycling Center 🏭</h2>
        <div class="grid-cols-2" id="recycler-list"></div>
    `;

    const list = div.querySelector('#recycler-list');
    if (recycleReqs.length === 0) {
        list.innerHTML = `<p class="text-muted">No pending bulk loads to process.</p>`;
    }

    recycleReqs.forEach(r => {
        const reqEl = document.createElement('div');
        reqEl.className = 'request-item border-l-4 border-l-danger';
        
        reqEl.innerHTML = `
            <div class="request-header pb-2 border-b border-gray-700">
                <span class="font-bold">Bulk ID: #${r.id.toUpperCase()}</span>
                <span class="badge badge-danger">Requires Process</span>
            </div>
            <div class="mt-2 text-sm text-gray-300">
                <p>📦 <strong>Load:</strong> ${r.count}x Poor Condition ${r.material}</p>
                
                <button class="btn btn-outline btn-full mt-4 flex items-center justify-center gap-2 text-danger hover:bg-red-500 hover:text-white" onclick="handleRecycleBatch('${r.id}')">
                    <i data-lucide="check-circle-2"></i> Shred & Process Batch
                </button>
            </div>
        `;
        list.appendChild(reqEl);
    });

    return div;
}

window.handleRecycleBatch = (reqId) => {
    const req = STATE.requests.find(r => r.id === reqId);
    if (!req) return;
    
    req.stage = 'Completed';
    req.status = 'Completed';
    grantReward(req.userId, STATE.rewardsMap.recycle, "Recycling points awarded!");
    showToast('Batch successfully processed and recycled!', 'success');
    navigate('dashboard');
};

// Reward logic
function grantReward(userId, points, msg) {
    if(STATE.currentUser && STATE.currentUser.id === userId) {
        STATE.currentUser.points += points;
        showToast(`+${points} Pts! ${msg}`, 'info');
    } else {
        // Technically this modifies global state across users for real backend
        // So User will see points updated on next login if it was server-side.
        // For local state where we only have one user logged in at a time, we just mock it.
    }
}

// Bootstrap
document.addEventListener('DOMContentLoaded', () => {
    navigate('auth');
});
