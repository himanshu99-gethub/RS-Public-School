// ===== R.S. Public School - Main JavaScript (Firebase Version) =====

document.addEventListener('DOMContentLoaded', () => {

    // ===== Mobile Navigation =====
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
        });

        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });
    }

    // ===== Sticky Navbar with Glass Effect (optimized with passive + rAF) =====
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        let ticking = false;
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    if (window.scrollY > 50) {
                        navbar.classList.add('scrolled');
                    } else {
                        navbar.classList.remove('scrolled');
                    }
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });
    }

    // ===== Scroll Animations with Stagger =====
    const fadeElements = document.querySelectorAll('.fade-in');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Stagger children animations
                const children = entry.target.querySelectorAll('.feature-card, .facility-item, .gallery-item, .teacher-card, .info-item, .about-features .feature');
                children.forEach((child, i) => {
                    child.style.opacity = '0';
                    child.style.transform = 'translateY(30px)';
                    child.style.transition = `opacity 0.6s ease ${i * 0.1}s, transform 0.6s ease ${i * 0.1}s`;
                    requestAnimationFrame(() => {
                        requestAnimationFrame(() => {
                            child.style.opacity = '1';
                            child.style.transform = 'translateY(0)';
                        });
                    });
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

    fadeElements.forEach(el => observer.observe(el));

    // ===== Animated Counter =====
    const counters = document.querySelectorAll('.counter-number');
    if (counters.length > 0) {
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    const target = parseInt(el.getAttribute('data-count'));
                    const suffix = el.getAttribute('data-suffix') || '';
                    let current = 0;
                    const increment = target / 60;
                    const timer = setInterval(() => {
                        current += increment;
                        if (current >= target) {
                            el.textContent = target + suffix;
                            clearInterval(timer);
                        } else {
                            el.textContent = Math.floor(current) + suffix;
                        }
                    }, 25);
                    counterObserver.unobserve(el);
                }
            });
        }, { threshold: 0.5 });
        counters.forEach(c => counterObserver.observe(c));
    }

    // ===== Tilt effect on feature cards =====
    document.querySelectorAll('.feature-card, .hero-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    // ===== Smooth reveal for section headers =====
    document.querySelectorAll('.section-header').forEach(header => {
        const headerObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const badge = entry.target.querySelector('.badge');
                    const h2 = entry.target.querySelector('h2');
                    const p = entry.target.querySelector('p');
                    if (badge) { badge.style.animation = 'slideInUp 0.6s ease-out both'; }
                    if (h2) { h2.style.animation = 'slideInUp 0.6s ease-out 0.15s both'; }
                    if (p) { p.style.animation = 'slideInUp 0.6s ease-out 0.3s both'; }
                    headerObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });
        headerObserver.observe(header);
    });

    // ===== Image Slider =====
    const slider = document.querySelector('.slider');
    if (slider) {
        const track = slider.querySelector('.slider-track');
        const slides = slider.querySelectorAll('.slider-slide');
        const prevBtn = slider.querySelector('.slider-btn.prev');
        const nextBtn = slider.querySelector('.slider-btn.next');
        const dotsContainer = slider.querySelector('.slider-dots');
        let currentSlide = 0;

        function updateSlider() {
            track.style.transform = `translateX(-${currentSlide * 100}%)`;
            const dots = dotsContainer.querySelectorAll('.dot');
            dots.forEach((d, i) => d.classList.toggle('active', i === currentSlide));
        }

        slides.forEach((_, i) => {
            const dot = document.createElement('button');
            dot.classList.add('dot');
            dot.setAttribute('aria-label', `Slide ${i + 1}`);
            if (i === 0) dot.classList.add('active');
            dot.addEventListener('click', () => { currentSlide = i; updateSlider(); });
            dotsContainer.appendChild(dot);
        });

        prevBtn.addEventListener('click', () => {
            currentSlide = (currentSlide - 1 + slides.length) % slides.length;
            updateSlider();
        });

        nextBtn.addEventListener('click', () => {
            currentSlide = (currentSlide + 1) % slides.length;
            updateSlider();
        });

        setInterval(() => {
            currentSlide = (currentSlide + 1) % slides.length;
            updateSlider();
        }, 5000);
    }

    // ===== Contact Form - Save to Firebase =====
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const name = contactForm.querySelector('[name="name"]').value.trim();
            const email = contactForm.querySelector('[name="email"]').value.trim();
            const phone = contactForm.querySelector('[name="phone"]').value.trim();
            const messageText = contactForm.querySelector('[name="message"]').value.trim();
            const subjectEl = contactForm.querySelector('[name="subject"]');
            const subject = subjectEl ? subjectEl.value : '';

            if (!name || !email || !messageText) {
                alert('Please fill all required fields.');
                return;
            }

            try {
                await db.collection('messages').add({
                    name,
                    email,
                    phone,
                    subject,
                    message: messageText,
                    date: new Date().toLocaleDateString('en-IN'),
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });

                const successMsg = document.querySelector('.message-success');
                if (successMsg) {
                    successMsg.classList.add('show');
                    setTimeout(() => successMsg.classList.remove('show'), 4000);
                }
                contactForm.reset();
            } catch (error) {
                console.error('Error sending message:', error);
                alert('Message sending failed. Please try again.');
            }
        });
    }

    // ===== Load Teachers on Teachers Page & Home Page =====
    if (document.getElementById('teachersGrid') || document.getElementById('homeTeachersGrid')) {
        loadTeachers();
    }

    // ===== Load Gallery on Gallery Page =====
    if (document.getElementById('galleryGrid')) {
        loadGallery();
    }

    // ===== Load Home Gallery =====
    if (document.getElementById('homeGalleryGrid')) {
        loadHomeGallery();
    }

    // ===== Lightbox =====
    const lightbox = document.getElementById('lightbox');
    if (lightbox) {
        // Close on background or close button click
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox || e.target.classList.contains('close-btn')) {
                lightbox.classList.remove('active');
            }
        });

        // Prev/Next buttons
        const prevBtn = lightbox.querySelector('.lightbox-prev');
        const nextBtn = lightbox.querySelector('.lightbox-next');
        if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); navigateLightbox(-1); });
        if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); navigateLightbox(1); });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('active')) return;
            if (e.key === 'Escape') lightbox.classList.remove('active');
            if (e.key === 'ArrowLeft') navigateLightbox(-1);
            if (e.key === 'ArrowRight') navigateLightbox(1);
        });
    }

    // ===== Scroll to Top Button =====
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    if (scrollTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 400) {
                scrollTopBtn.classList.add('visible');
            } else {
                scrollTopBtn.classList.remove('visible');
            }
        });
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ===== Active Nav Link =====
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
        }
    });
});

// ===== Load Teachers from Firebase =====
async function loadTeachers() {
    const container = document.getElementById('teachersGrid');
    const homeContainer = document.getElementById('homeTeachersGrid');

    try {
        const snapshot = await db.collection('teachers').orderBy('name').get();

        if (snapshot.empty) {
            const msg = '<p style="text-align:center;color:#666;grid-column:1/-1;padding:40px;">Teachers will be added soon. Stay tuned!</p>';
            if (container) container.innerHTML = msg;
            if (homeContainer) homeContainer.innerHTML = msg;
            return;
        }

        const teachers = [];
        snapshot.forEach(doc => {
            teachers.push({ id: doc.id, ...doc.data() });
        });

        if (container) renderTeachers(teachers, container);
        if (homeContainer) {
            const seniorTeachers = teachers.filter(t => t.senior);
            if (seniorTeachers.length > 0) {
                renderTeachers(seniorTeachers, homeContainer);
            } else {
                homeContainer.innerHTML = '<p style="text-align:center;color:#666;grid-column:1/-1;padding:40px;">Senior teachers will be added soon.</p>';
            }
        }
    } catch (error) {
        console.error('Error loading teachers:', error);
        const errMsg = '<p style="text-align:center;color:#e74c3c;grid-column:1/-1;padding:40px;">Error loading teachers. Please refresh the page.</p>';
        if (container) container.innerHTML = errMsg;
        if (homeContainer) homeContainer.innerHTML = errMsg;
    }
}

function renderTeachers(teachers, container) {
    container.innerHTML = '';
    teachers.forEach(teacher => {
        const card = document.createElement('div');
        card.classList.add('teacher-card', 'fade-in', 'visible');
        card.innerHTML = `
            <div class="teacher-photo">
                ${teacher.photoURL
                    ? `<img src="${sanitize(teacher.photoURL)}" alt="${sanitize(teacher.name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';">
                       <div class="teacher-placeholder" style="display:none;">👤</div>`
                    : `<div class="teacher-placeholder">👤</div>`
                }
            </div>
            <div class="teacher-info">
                <h3>${sanitize(teacher.name)}</h3>
                <p class="subject">${sanitize(teacher.subject)}</p>
                <p class="qualification">${sanitize(teacher.qualification)}</p>
            </div>
        `;
        container.appendChild(card);
    });
}

// ===== Load Gallery from Firebase =====
let allGalleryItems = [];
let currentFilter = 'all';

async function loadGallery() {
    const container = document.getElementById('galleryGrid');
    if (!container) return;

    try {
        const snapshot = await db.collection('gallery').orderBy('timestamp', 'desc').get();

        allGalleryItems = [];
        snapshot.forEach(doc => allGalleryItems.push({ id: doc.id, ...doc.data() }));

        if (allGalleryItems.length === 0) {
            container.innerHTML = '<p style="text-align:center;color:#666;grid-column:1/-1;padding:40px;">Gallery photos coming soon!</p>';
            return;
        }

        renderGalleryFilterBar();
        renderGalleryItems();
    } catch (error) {
        console.error('Error loading gallery:', error);
        container.innerHTML = '<p style="text-align:center;color:#e74c3c;grid-column:1/-1;padding:40px;">Error loading gallery. Please refresh the page.</p>';
    }
}

function renderGalleryFilterBar() {
    const bar = document.getElementById('galleryFilterBar');
    if (!bar) return;
    const categories = ['all', ...new Set(allGalleryItems.map(i => i.category || 'Other'))];
    bar.innerHTML = categories.map(cat =>
        `<button class="filter-btn ${currentFilter === cat ? 'active' : ''}" onclick="filterGallery('${cat}')">${cat === 'all' ? '📁 All' : cat}</button>`
    ).join('');
}

function filterGallery(cat) {
    currentFilter = cat;
    renderGalleryFilterBar();
    renderGalleryItems();
}

function renderGalleryItems() {
    const container = document.getElementById('galleryGrid');
    if (!container) return;

    const filtered = currentFilter === 'all' ? allGalleryItems : allGalleryItems.filter(i => (i.category || 'Other') === currentFilter);

    galleryImages = [];
    container.innerHTML = '';

    if (filtered.length === 0) {
        container.innerHTML = '<p style="text-align:center;color:#666;grid-column:1/-1;padding:40px;">No photos in this category yet.</p>';
        return;
    }

    filtered.forEach(item => {
        if (!item.imageURL) return;
        galleryImages.push({ src: item.imageURL, title: item.title || '' });
        const div = document.createElement('div');
        div.classList.add('gallery-item', 'fade-in', 'visible');
        div.innerHTML = `
            <img src="${sanitize(item.imageURL)}" alt="${sanitize(item.title || 'Gallery image')}">
            <div class="overlay"><p>${sanitize(item.category || '')}${item.title ? ' - ' + sanitize(item.title) : ''}</p></div>
        `;
        div.style.cursor = 'pointer';
        div.addEventListener('click', () => openLightbox(item.imageURL, item.title || ''));
        container.appendChild(div);
    });
}

// ===== Load Home Gallery (showHome true) =====
async function loadHomeGallery() {
    const container = document.getElementById('homeGalleryGrid');
    if (!container) return;

    try {
        const snapshot = await db.collection('gallery').orderBy('timestamp', 'desc').get();
        const homeItems = [];
        snapshot.forEach(doc => {
            const data = doc.data();
            if (data.showHome) homeItems.push(data);
        });

        container.innerHTML = '';

        if (homeItems.length === 0) {
            container.innerHTML = '<p style="text-align:center;color:#666;grid-column:1/-1;padding:40px;">📸 Gallery photos coming soon! Admin se photos add karein.</p>';
            return;
        }

        homeItems.forEach(item => {
            const div = document.createElement('div');
            div.classList.add('gallery-item', 'fade-in', 'visible');
            div.innerHTML = `
                <img src="${sanitize(item.imageURL)}" alt="${sanitize(item.title || 'Gallery')}">
                <div class="overlay"><p>${sanitize(item.title || '')}</p></div>
            `;
            container.appendChild(div);
        });
    } catch (error) {
        console.error('Error loading home gallery:', error);
    }
}

// ===== Lightbox with Navigation =====
let galleryImages = [];
let currentImageIndex = 0;

function openLightbox(src, title) {
    const lightbox = document.getElementById('lightbox');
    if (lightbox) {
        const img = lightbox.querySelector('img');
        img.src = src;
        const titleEl = document.getElementById('lightboxTitle');
        if (titleEl) titleEl.textContent = title || '';
        currentImageIndex = galleryImages.findIndex(item => item.src === src);
        lightbox.classList.add('active');
    }
}

function navigateLightbox(direction) {
    if (galleryImages.length === 0) return;
    currentImageIndex += direction;
    if (currentImageIndex < 0) currentImageIndex = galleryImages.length - 1;
    if (currentImageIndex >= galleryImages.length) currentImageIndex = 0;

    const lightbox = document.getElementById('lightbox');
    const img = lightbox.querySelector('img');
    img.src = galleryImages[currentImageIndex].src;
    const titleEl = document.getElementById('lightboxTitle');
    if (titleEl) titleEl.textContent = galleryImages[currentImageIndex].title || '';
}

// ===== Sanitize HTML to prevent XSS =====
function sanitize(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
