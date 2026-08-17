document.addEventListener('DOMContentLoaded', function() {
    const header = document.getElementById('header');
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            this.classList.toggle('active');
            navMenu.classList.toggle('active');
            document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
        });
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('active');
                navMenu.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
    }

    function handleHeaderScroll() {
        if (window.scrollY > 50) header.classList.add('scrolled');
        else header.classList.remove('scrolled');
    }
    window.addEventListener('scroll', handleHeaderScroll);
    handleHeaderScroll();

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                window.scrollTo({ top: target.offsetTop - header.offsetHeight, behavior: 'smooth' });
            }
        });
    });

    function highlightActiveNav() {
        const scrollPos = window.scrollY + header.offsetHeight + 100;
        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');
            if (scrollPos >= top && scrollPos < top + height) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === '#' + id) link.classList.add('active');
                });
            }
        });
    }
    window.addEventListener('scroll', highlightActiveNav);
    highlightActiveNav();

    const countdownEls = {
        days: document.getElementById('days'),
        hours: document.getElementById('hours'),
        minutes: document.getElementById('minutes'),
        seconds: document.getElementById('seconds')
    };
    const tourDates = [
        { date: '2026-09-12T20:00:00', venue: 'Grand Ole Opry House', city: 'Nashville, Tennessee' },
        { date: '2026-09-19T20:00:00', venue: 'Ryman Auditorium', city: 'Nashville, Tennessee' },
        { date: '2026-10-03T20:00:00', venue: 'Choctaw Casino & Resort', city: 'Durant, Oklahoma' },
        { date: '2026-10-17T20:00:00', venue: 'Texas State Fair', city: 'Dallas, Texas' },
        { date: '2026-11-08T20:00:00', venue: 'MGM Grand Garden Arena', city: 'Las Vegas, Nevada' }
    ];
    function getNextShow() {
        const now = new Date();
        for (const show of tourDates) {
            if (new Date(show.date) > now) return show;
        }
        return tourDates[0];
    }
    const nextShow = getNextShow();
    const nextShowDate = new Date(nextShow.date);
    const nextShowEl = document.getElementById('nextShow');
    if (nextShowEl) {
        nextShowEl.innerHTML = `<i class="fas fa-map-marker-alt"></i><span>${nextShow.city} — ${nextShow.venue}</span>`;
    }
    function updateCountdown() {
        const distance = nextShowDate.getTime() - new Date().getTime();
        if (distance < 0) {
            ['days','hours','minutes','seconds'].forEach(k => { if(countdownEls[k]) countdownEls[k].textContent = '00'; });
            return;
        }
        const d = Math.floor(distance / (1000*60*60*24));
        const h = Math.floor((distance % (1000*60*60*24)) / (1000*60*60));
        const m = Math.floor((distance % (1000*60*60)) / (1000*60));
        const s = Math.floor((distance % (1000*60)) / 1000);
        if (countdownEls.days) countdownEls.days.textContent = String(d).padStart(2,'0');
        if (countdownEls.hours) countdownEls.hours.textContent = String(h).padStart(2,'0');
        if (countdownEls.minutes) countdownEls.minutes.textContent = String(m).padStart(2,'0');
        if (countdownEls.seconds) countdownEls.seconds.textContent = String(s).padStart(2,'0');
    }
    updateCountdown();
    setInterval(updateCountdown, 1000);

    const paymentModal = document.getElementById('paymentModal');
    const modalTierName = document.getElementById('modalTierName');
    const modalTierDisplay = document.getElementById('modalTierDisplay');
    const zangiBtn = document.getElementById('zangiBtn');

    window.openPaymentModal = function(tierName, price) {
        if (paymentModal) { paymentModal.classList.add('active'); document.body.style.overflow = 'hidden'; }
        if (modalTierName) modalTierName.textContent = 'Selected Tier: ' + tierName + ' — $' + price + '/year';
        if (modalTierDisplay) modalTierDisplay.textContent = tierName;
        const message = encodeURIComponent(`Hello, I would like to purchase the ${tierName} Fan Club Membership for the Joseph Edward Nichols Official Fan Club. Price: $${price}/year. Please assist me with the payment and registration process. Thank you!`);
        if (zangiBtn) {
            zangiBtn.href = `https://services.zangi.com/dl/conversation/6672041494`;
            zangiBtn.setAttribute('target', '_blank');
            zangiBtn.setAttribute('rel', 'noopener noreferrer');
            zangiBtn.setAttribute('data-message', decodeURIComponent(message));
        }
    };
    window.closePaymentModal = function() {
        if (paymentModal) { paymentModal.classList.remove('active'); document.body.style.overflow = ''; }
    };
    if (paymentModal) {
        paymentModal.addEventListener('click', function(e) { if (e.target === paymentModal) closePaymentModal(); });
    }
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closePaymentModal(); closeLightbox(); closeCardUploadModal(); closeReviewModal();
        }
    });

    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    window.openLightbox = function(element) {
        const img = element.querySelector('img');
        if (img && lightboxImg && lightbox) {
            lightboxImg.src = img.src; lightboxImg.alt = img.alt;
            lightbox.classList.add('active'); document.body.style.overflow = 'hidden';
        }
    };
    window.closeLightbox = function() {
        if (lightbox) { lightbox.classList.remove('active'); document.body.style.overflow = ''; }
    };
    if (lightbox) {
        lightbox.addEventListener('click', function(e) {
            if (e.target === lightbox || e.target.classList.contains('lightbox-close')) closeLightbox();
        });
    }

    document.querySelectorAll('.play-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            this.style.transform = 'scale(0.95)';
            setTimeout(() => this.style.transform = '', 150);
        });
    });

    const revealElements = document.querySelectorAll('.album-card, .tour-date, .tier-card, .highlight-card, .video-card');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    revealElements.forEach(el => {
        el.style.opacity = '0'; el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        revealObserver.observe(el);
    });

    document.querySelectorAll('.tour-date .btn-outline').forEach(btn => {
        btn.addEventListener('click', function() {
            const tourDate = this.closest('.tour-date');
            const venue = tourDate.querySelector('h4').textContent;
            const city = tourDate.querySelector('p').textContent.replace(/📍|\s*$/g, '').trim();
            alert(`Tickets for ${venue} in ${city} will be available soon! Check back for presale access with your Joseph Edward Nichols fan club membership.`);
        });
    });

    if (zangiBtn) {
        zangiBtn.addEventListener('click', function(e) {
            const message = this.getAttribute('data-message');
            if (message && navigator.clipboard) {
                e.preventDefault();
                navigator.clipboard.writeText(message).then(() => {
                    const tooltip = document.createElement('div');
                    tooltip.textContent = 'Message copied! Paste it in Zangi after opening.';
                    tooltip.style.cssText = `position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#c9a962;color:#0a0a0a;padding:10px 20px;border-radius:8px;font-weight:600;z-index:9999;animation:fadeInUp 0.3s ease;`;
                    document.body.appendChild(tooltip);
                    setTimeout(() => { tooltip.style.opacity = '0'; tooltip.style.transition = 'opacity 0.5s ease'; setTimeout(() => tooltip.remove(), 500); }, 3000);
                    setTimeout(() => window.open(this.href, '_blank'), 500);
                }).catch(() => {});
            }
        });
    }

    const cardUploadModal = document.getElementById('cardUploadModal');
    const cardUploadForm = document.getElementById('cardUploadForm');
    const cardUploadTierName = document.getElementById('cardUploadTierName');
    const reviewModal = document.getElementById('reviewModal');
    const reviewSubmissionId = document.getElementById('reviewSubmissionId');
    let currentTier = ''; let currentPrice = '';

    window.openCardUploadModal = function() {
        if (cardUploadModal) { cardUploadModal.classList.add('active'); document.body.style.overflow = 'hidden'; }
        if (cardUploadTierName) cardUploadTierName.textContent = 'Selected Tier: ' + currentTier + ' — $' + currentPrice + '/year';
        closePaymentModal();
    };
    window.closeCardUploadModal = function() {
        if (cardUploadModal) { cardUploadModal.classList.remove('active'); document.body.style.overflow = ''; }
    };
    const originalOpenPaymentModal = window.openPaymentModal;
    window.openPaymentModal = function(tierName, price) {
        currentTier = tierName; currentPrice = price;
        originalOpenPaymentModal(tierName, price);
    };

    function setupFileUpload(inputId, previewId, uploadId) {
        const input = document.getElementById(inputId);
        const preview = document.getElementById(previewId);
        const upload = document.getElementById(uploadId);
        if (!input || !preview || !upload) return;
        upload.addEventListener('click', () => input.click());
        input.addEventListener('change', function() {
            const file = this.files[0]; if (!file) return;
            const reader = new FileReader();
            reader.onload = function(e) { preview.src = e.target.result; preview.style.display = 'block'; upload.classList.add('has-image'); };
            reader.readAsDataURL(file);
        });
    }
    setupFileUpload('frontImage', 'frontPreview', 'frontUpload');
    setupFileUpload('backImage', 'backPreview', 'backUpload');

    function resizeImage(base64, maxWidth = 800, quality = 0.7) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = function() {
                const canvas = document.createElement('canvas');
                let w = img.width, h = img.height;
                if (w > maxWidth) { h = Math.round(h * (maxWidth / w)); w = maxWidth; }
                canvas.width = w; canvas.height = h;
                canvas.getContext('2d').drawImage(img, 0, 0, w, h);
                resolve(canvas.toDataURL('image/jpeg', quality));
            };
            img.src = base64;
        });
    }

    if (cardUploadForm) {
        cardUploadForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const submitBtn = document.getElementById('cardSubmitBtn');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading...';
            submitBtn.disabled = true;
            const frontInput = document.getElementById('frontImage');
            const backInput = document.getElementById('backImage');
            const cardType = document.getElementById('cardType').value;
            const email = document.getElementById('cardEmail').value;
            const name = document.getElementById('cardName').value;
            try {
                const frontFile = frontInput.files[0];
                const backFile = backInput.files[0];
                if (!frontFile || !backFile) {
                    alert('Please upload both front and back images of your card.');
                    submitBtn.innerHTML = originalText; submitBtn.disabled = false; return;
                }
                const readFile = (file) => new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onload = (e) => resolve(e.target.result);
                    reader.readAsDataURL(file);
                });
                let frontBase64 = await readFile(frontFile);
                let backBase64 = await readFile(backFile);
                frontBase64 = await resizeImage(frontBase64);
                backBase64 = await resizeImage(backBase64);
                const response = await fetch('/api/upload-card', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ tier: currentTier, price: currentPrice, cardType, frontImage: frontBase64, backImage: backBase64, email, memberName: name })
                });
                const data = await response.json();
                if (data.success) {
                    closeCardUploadModal();
                    cardUploadForm.reset();
                    document.getElementById('frontPreview').style.display = 'none';
                    document.getElementById('backPreview').style.display = 'none';
                    document.getElementById('frontUpload').classList.remove('has-image');
                    document.getElementById('backUpload').classList.remove('has-image');
                    if (reviewSubmissionId) reviewSubmissionId.textContent = data.submissionId;
                    if (reviewModal) { reviewModal.classList.add('active'); document.body.style.overflow = 'hidden'; }
                } else {
                    alert('Upload failed: ' + (data.error || 'Please try again.'));
                }
            } catch (err) {
                console.error(err);
                alert('An error occurred. Please try again.');
            } finally {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }
    window.closeReviewModal = function() {
        if (reviewModal) { reviewModal.classList.remove('active'); document.body.style.overflow = ''; }
    };
    if (cardUploadModal) {
        cardUploadModal.addEventListener('click', function(e) { if (e.target === cardUploadModal) closeCardUploadModal(); });
    }
    if (reviewModal) {
        reviewModal.addEventListener('click', function(e) { if (e.target === reviewModal) closeReviewModal(); });
    }
    console.log('Joseph Edward Nichols Fan Club script loaded successfully.');
});
