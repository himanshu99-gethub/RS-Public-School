// ===== R.S. Public School - Admin Panel (Firebase - No Storage) =====

// Compress image to fit within Firestore limit
function compressImage(file, maxWidth = 400, quality = 0.7) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;
                if (width > maxWidth) {
                    height = (maxWidth / width) * height;
                    width = maxWidth;
                }
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', quality));
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname.toLowerCase();

    // Detect current page from URL path (handles both /login.html and /login)
    function isPage(name) {
        return path.endsWith('/' + name + '.html') || path.endsWith('/' + name);
    }

    // Login page - no auth check needed
    if (isPage('login')) {
        initLoginPage();
        return;
    }

    // Check Firebase Auth for all other admin pages
    auth.onAuthStateChanged(user => {
        if (!user) {
            window.location.href = 'login.html';
            return;
        }

        // User is logged in, initialize page
        if (isPage('dashboard')) {
            initDashboard();
        } else if (isPage('teachers')) {
            initTeachersPage();
        } else if (isPage('gallery')) {
            initGalleryPage();
        }
    });
});

// ===== Login =====
function initLoginPage() {
    const form = document.getElementById('loginForm');
    if (!form) return;

    // If already logged in, redirect to dashboard
    auth.onAuthStateChanged(user => {
        if (user) {
            window.location.href = 'dashboard.html';
        }
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const errorEl = document.getElementById('loginError');

        try {
            await auth.signInWithEmailAndPassword(email, password);
            window.location.href = 'dashboard.html';
        } catch (error) {
            console.error('Login error:', error);
            errorEl.style.display = 'block';
            if (error.code === 'auth/unauthorized-domain') {
                errorEl.textContent = 'This domain is not authorized in Firebase. Add it in Firebase Console → Auth → Settings → Authorized domains.';
            } else if (error.code === 'auth/network-request-failed') {
                errorEl.textContent = 'Network error. Check your internet connection.';
            } else if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
                errorEl.textContent = 'Invalid email or password!';
            } else {
                errorEl.textContent = 'Login failed: ' + error.message;
            }
            setTimeout(() => { errorEl.style.display = 'none'; }, 5000);
        }
    });
}

function adminLogout() {
    auth.signOut().then(() => {
        window.location.href = 'login.html';
    });
}

// ===== Dashboard =====
async function initDashboard() {
    try {
        const [teachersSnap, gallerySnap, messagesSnap] = await Promise.all([
            db.collection('teachers').get(),
            db.collection('gallery').get(),
            db.collection('messages').get()
        ]);

        document.getElementById('totalTeachers').textContent = teachersSnap.size;
        document.getElementById('totalGallery').textContent = gallerySnap.size;
        document.getElementById('totalMessages').textContent = messagesSnap.size;

        // Load messages
        const messagesList = document.getElementById('messagesList');
        if (messagesSnap.empty) {
            messagesList.innerHTML = '<div class="no-data"><div class="icon">✉️</div><p>No messages received yet.</p></div>';
        } else {
            messagesList.innerHTML = '';
            const messages = [];
            messagesSnap.forEach(doc => messages.push({ id: doc.id, ...doc.data() }));

            messages.sort((a, b) => {
                const ta = a.timestamp ? a.timestamp.seconds : 0;
                const tb = b.timestamp ? b.timestamp.seconds : 0;
                return tb - ta;
            });

            messages.forEach(msg => {
                const div = document.createElement('div');
                div.classList.add('message-item');
                div.innerHTML = `
                    <div class="msg-header">
                        <strong>${sanitizeHTML(msg.name)}</strong>
                        <span>${sanitizeHTML(msg.date || '')}</span>
                    </div>
                    <p><strong>Email:</strong> ${sanitizeHTML(msg.email)} ${msg.phone ? '| <strong>Phone:</strong> ' + sanitizeHTML(msg.phone) : ''}</p>
                    <p>${sanitizeHTML(msg.message)}</p>
                    <button class="btn-delete" onclick="deleteMessage('${msg.id}')" style="margin-top:8px;font-size:0.8rem;">🗑️ Delete</button>
                `;
                messagesList.appendChild(div);
            });
        }
    } catch (error) {
        console.error('Dashboard error:', error);
        const messagesList = document.getElementById('messagesList');
        if (messagesList) {
            messagesList.innerHTML = '<div class="no-data"><div class="icon">⚠️</div><p>Error loading data: ' + sanitizeHTML(error.message) + '</p></div>';
        }
    }
}

async function deleteMessage(id) {
    if (!confirm('Delete this message?')) return;
    try {
        await db.collection('messages').doc(id).delete();
        initDashboard();
    } catch (error) {
        console.error('Error deleting message:', error);
        alert('Error deleting message.');
    }
}

// ===== Teachers Management =====
function initTeachersPage() {
    loadTeachersTable();

    // Show preview when file is selected
    const photoFileInput = document.getElementById('teacherPhotoFile');
    if (photoFileInput) {
        photoFileInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (file) {
                const base64 = await compressImage(file, 300, 0.7);
                document.getElementById('teacherPhotoURL').value = base64;
                document.getElementById('teacherPhotoPreview').style.display = 'block';
                document.getElementById('teacherPhotoImg').src = base64;
            }
        });
    }

    const form = document.getElementById('teacherForm');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            saveTeacher();
        });
    }
}

async function loadTeachersTable() {
    const tbody = document.getElementById('teachersTableBody');
    const noData = document.getElementById('noTeachers');
    if (!tbody) return;

    try {
        const snapshot = await db.collection('teachers').orderBy('name').get();

        if (snapshot.empty) {
            tbody.innerHTML = '';
            noData.style.display = 'block';
            return;
        }

        noData.style.display = 'none';
        tbody.innerHTML = '';

        snapshot.forEach(doc => {
            const teacher = doc.data();
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    ${teacher.photoURL
                        ? `<img src="${sanitizeHTML(teacher.photoURL)}" alt="${sanitizeHTML(teacher.name)}" style="width:50px;height:50px;border-radius:50%;object-fit:cover;">`
                        : `<div class="teacher-avatar">👤</div>`
                    }
                </td>
                <td><strong>${sanitizeHTML(teacher.name)}</strong>${teacher.senior ? ' <span style="background:#f59e0b;color:#000;padding:2px 6px;border-radius:4px;font-size:11px;">Senior</span>' : ''}</td>
                <td>${sanitizeHTML(teacher.subject)}</td>
                <td>${sanitizeHTML(teacher.qualification)}</td>
                <td>
                    <button class="btn-edit" onclick="editTeacher('${doc.id}')">Edit</button>
                    <button class="btn-delete" onclick="deleteTeacher('${doc.id}')">Delete</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error loading teachers:', error);
        const noData = document.getElementById('noTeachers');
        if (noData) {
            noData.style.display = 'block';
            noData.innerHTML = '<div class="icon">⚠️</div><p>Error loading teachers: ' + sanitizeHTML(error.message) + '</p>';
        }
    }
}

function openAddTeacher() {
    document.getElementById('teacherModalTitle').textContent = 'Add Teacher';
    document.getElementById('teacherForm').reset();
    document.getElementById('teacherId').value = '';
    document.getElementById('teacherPhotoURL').value = '';
    document.getElementById('teacherSenior').checked = false;
    document.getElementById('teacherPhotoPreview').style.display = 'none';
    document.getElementById('teacherModal').classList.add('active');
}

async function editTeacher(id) {
    try {
        const doc = await db.collection('teachers').doc(id).get();
        if (!doc.exists) return;

        const teacher = doc.data();
        document.getElementById('teacherModalTitle').textContent = 'Edit Teacher';
        document.getElementById('teacherId').value = id;
        document.getElementById('teacherName').value = teacher.name;
        document.getElementById('teacherSubject').value = teacher.subject;
        document.getElementById('teacherQualification').value = teacher.qualification;
        document.getElementById('teacherPhotoURL').value = teacher.photoURL || '';
        document.getElementById('teacherSenior').checked = teacher.senior || false;

        if (teacher.photoURL) {
            document.getElementById('teacherPhotoPreview').style.display = 'block';
            document.getElementById('teacherPhotoImg').src = teacher.photoURL;
        } else {
            document.getElementById('teacherPhotoPreview').style.display = 'none';
        }

        document.getElementById('teacherModal').classList.add('active');
    } catch (error) {
        console.error('Error loading teacher:', error);
    }
}

async function saveTeacher() {
    const id = document.getElementById('teacherId').value;
    const name = document.getElementById('teacherName').value.trim();
    const subject = document.getElementById('teacherSubject').value.trim();
    const qualification = document.getElementById('teacherQualification').value.trim();
    const photoURL = document.getElementById('teacherPhotoURL').value.trim();
    const senior = document.getElementById('teacherSenior').checked;

    if (!name || !subject || !qualification) {
        alert('Please fill all required fields.');
        return;
    }

    try {
        if (id) {
            await db.collection('teachers').doc(id).update({ name, subject, qualification, photoURL, senior });
        } else {
            await db.collection('teachers').add({
                name,
                subject,
                qualification,
                photoURL,
                senior,
                timestamp: firebase.firestore.FieldValue.serverTimestamp()
            });
        }

        closeTeacherModal();
        loadTeachersTable();
    } catch (error) {
        console.error('Error saving teacher:', error);
        alert('Error saving teacher. Please try again.');
    }
}

async function deleteTeacher(id) {
    if (!confirm('Are you sure you want to delete this teacher?')) return;

    try {
        await db.collection('teachers').doc(id).delete();
        loadTeachersTable();
    } catch (error) {
        console.error('Error deleting teacher:', error);
        alert('Error deleting teacher.');
    }
}

function closeTeacherModal() {
    document.getElementById('teacherModal').classList.remove('active');
}

// ===== Gallery Management =====
let adminGalleryData = [];
let adminFilterCategory = 'all';

function initGalleryPage() {
    loadAdminGallery();

    // File upload preview
    const galleryFileInput = document.getElementById('galleryImageFile');
    if (galleryFileInput) {
        galleryFileInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (file) {
                const base64 = await compressImage(file, 800, 0.8);
                document.getElementById('galleryImageURL').value = base64;
                document.getElementById('galleryImagePreview').style.display = 'block';
                document.getElementById('galleryPreviewImg').src = base64;
            }
        });
    }

    const form = document.getElementById('galleryForm');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const title = document.getElementById('galleryTitle').value.trim();
            const imageURL = document.getElementById('galleryImageURL').value.trim();
            const category = document.getElementById('galleryCategory').value;
            const showHome = document.getElementById('galleryShowHome').checked;

            if (!imageURL) {
                alert('Please select an image');
                return;
            }
            if (!category) {
                alert('Please select a category');
                return;
            }

            try {
                await db.collection('gallery').add({
                    title: title || 'Gallery Image',
                    imageURL,
                    category,
                    showHome,
                    date: new Date().toLocaleDateString('en-IN'),
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });

                document.getElementById('galleryTitle').value = '';
                document.getElementById('galleryImageURL').value = '';
                document.getElementById('galleryImageFile').value = '';
                document.getElementById('galleryCategory').value = '';
                document.getElementById('galleryShowHome').checked = false;
                document.getElementById('galleryImagePreview').style.display = 'none';
                loadAdminGallery();
            } catch (error) {
                console.error('Error adding image:', error);
                alert('Error adding image.');
            }
        });
    }
}

async function loadAdminGallery() {
    const container = document.getElementById('adminGalleryGrid');
    const noData = document.getElementById('noGallery');
    const count = document.getElementById('galleryCount');
    if (!container) return;

    try {
        const snapshot = await db.collection('gallery').orderBy('timestamp', 'desc').get();
        adminGalleryData = [];
        snapshot.forEach(doc => adminGalleryData.push({ id: doc.id, ...doc.data() }));

        count.textContent = adminGalleryData.length + ' images';
        renderAdminFilterBar();
        renderAdminGallery();
    } catch (error) {
        console.error('Error loading gallery:', error);
    }
}

function renderAdminFilterBar() {
    const bar = document.getElementById('adminFilterBar');
    if (!bar) return;
    const categories = ['all', ...new Set(adminGalleryData.map(i => i.category || 'Uncategorized'))];
    bar.innerHTML = categories.map(cat => `<button class="filter-btn ${adminFilterCategory === cat ? 'active' : ''}" onclick="filterAdminGallery('${cat}')">${cat === 'all' ? '📁 All' : cat}</button>`).join('');
}

function filterAdminGallery(cat) {
    adminFilterCategory = cat;
    renderAdminFilterBar();
    renderAdminGallery();
}

function renderAdminGallery() {
    const container = document.getElementById('adminGalleryGrid');
    const noData = document.getElementById('noGallery');
    if (!container) return;

    const filtered = adminFilterCategory === 'all' ? adminGalleryData : adminGalleryData.filter(i => (i.category || 'Uncategorized') === adminFilterCategory);

    if (filtered.length === 0) {
        container.innerHTML = '';
        noData.style.display = 'block';
        return;
    }

    noData.style.display = 'none';
    container.innerHTML = '';

    filtered.forEach(item => {
        const div = document.createElement('div');
        div.classList.add('admin-gallery-item');
        div.innerHTML = `
            <img src="${sanitizeHTML(item.imageURL)}" alt="${sanitizeHTML(item.title || 'Gallery')}" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22200%22><rect fill=%22%23334155%22 width=%22200%22 height=%22200%22/><text fill=%22%2394a3b8%22 x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 font-size=%2214%22>Invalid URL</text></svg>'">
            <div class="admin-gallery-badges">
                <span class="badge-cat">${sanitizeHTML(item.category || 'Uncategorized')}</span>
                ${item.showHome ? '<span class="badge-home">🏠 Home</span>' : ''}
            </div>
            <div class="delete-overlay">
                <button onclick="toggleHomeGallery('${item.id}', ${!item.showHome})" title="${item.showHome ? 'Remove from Home' : 'Show on Home'}" style="margin-right:4px;">${item.showHome ? '🏠' : '➕'}</button>
                <button onclick="deleteGalleryImage('${item.id}')" title="Delete image">✕</button>
            </div>
        `;
        container.appendChild(div);
    });
}

async function deleteGalleryImage(id) {
    if (!confirm('Delete this image?')) return;

    try {
        await db.collection('gallery').doc(id).delete();
        loadAdminGallery();
    } catch (error) {
        console.error('Error deleting image:', error);
        alert('Error deleting image.');
    }
}

async function toggleHomeGallery(id, show) {
    try {
        await db.collection('gallery').doc(id).update({ showHome: show });
        loadAdminGallery();
    } catch (error) {
        console.error('Error updating gallery:', error);
        alert('Error updating image.');
    }
}

// ===== Utility: Sanitize HTML =====
function sanitizeHTML(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
