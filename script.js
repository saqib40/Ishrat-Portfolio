document.addEventListener('DOMContentLoaded', function() {
    // --- Mobile Menu Toggle ---
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', function() {
            navLinks.classList.toggle('open');
            menuToggle.classList.toggle('open');
            if (navLinks.classList.contains('open')) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', function() {
                navLinks.classList.remove('open');
                menuToggle.classList.remove('open');
                document.body.style.overflow = '';
            });
        });
    }

    // --- Smooth Scrolling for In-Page Links ---
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                const offset = 80;
                const bodyRect = document.body.getBoundingClientRect().top;
                const elementRect = target.getBoundingClientRect().top;
                const elementPosition = elementRect - bodyRect;
                const offsetPosition = elementPosition - offset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // --- Category Filter ---
    const filterBtns = document.querySelectorAll('.filter-btn');
    const workItems = document.querySelectorAll('.work-item');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            const filter = this.getAttribute('data-filter');

            workItems.forEach(item => {
                const category = item.getAttribute('data-category') || '';
                if (filter === 'all' || category.includes(filter)) {
                    item.style.display = 'flex';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });

    // --- Video Hover Playback ---
    workItems.forEach(item => {
        const video = item.querySelector('video');
        if (!video) return;

        item.addEventListener('mouseenter', function() {
            video.currentTime = 0;
            video.play().catch(() => {});
        });

        item.addEventListener('mouseleave', function() {
            video.pause();
            video.currentTime = 0.1;
        });
    });

    // --- Video Modal ---
    const modal = document.getElementById('videoModal');
    const modalVideo = document.getElementById('modalVideo');
    const modalTitle = document.getElementById('modalTitle');
    const modalDesc = document.getElementById('modalDesc');
    const modalRole = document.getElementById('modalRole');
    const modalDuration = document.getElementById('modalDuration');
    const modalTools = document.getElementById('modalTools');
    const modalSpec = document.getElementById('modalSpec');
    const modalClose = document.getElementById('modalClose');
    const modalBackdrop = modal ? modal.querySelector('.modal-backdrop') : null;

    function openModal(item) {
        if (!modal) return;
        const videoSrc = item.getAttribute('data-video');
        const title = item.getAttribute('data-title');
        const desc = item.getAttribute('data-desc');
        const role = item.getAttribute('data-role') || 'Lead Video Editor';
        const duration = item.getAttribute('data-duration') || '1:00';
        const tools = item.getAttribute('data-tools') || 'Adobe Premiere Pro';
        const spec = item.getAttribute('data-spec') || '1080p | 16:9';

        if (modalTitle) modalTitle.textContent = title;
        if (modalDesc) modalDesc.textContent = desc;
        if (modalRole) modalRole.textContent = role;
        if (modalDuration) modalDuration.textContent = duration;
        if (modalTools) modalTools.textContent = tools;
        if (modalSpec) modalSpec.textContent = spec;

        if (modalVideo) {
            modalVideo.src = videoSrc;
            modalVideo.muted = false;
            modalVideo.play().catch(() => {});
        }

        modal.style.display = 'flex';
        modal.offsetHeight; // reflow
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        if (!modal) return;
        modal.classList.remove('active');
        if (modalVideo) {
            modalVideo.pause();
        }
        setTimeout(() => {
            if (modalVideo) modalVideo.src = '';
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }, 250);
    }

    workItems.forEach(item => {
        item.addEventListener('click', function() {
            openModal(item);
        });
    });

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
            closeModal();
        }
    });

    // --- Copy Email Button ---
    const copyBtn = document.getElementById('copyEmailBtn');
    const copyBtnText = document.getElementById('copyBtnText');
    const toast = document.getElementById('toast');
    const emailAddress = 'fatimaishrat39@gmail.com';

    function showToast(msg) {
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 2800);
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', function() {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(emailAddress).then(() => {
                    if (copyBtnText) copyBtnText.textContent = 'Copied!';
                    showToast('Copied email to clipboard');
                    setTimeout(() => {
                        if (copyBtnText) copyBtnText.textContent = 'Copy';
                    }, 2000);
                }).catch(() => {
                    fallbackCopy(emailAddress);
                });
            } else {
                fallbackCopy(emailAddress);
            }
        });
    }

    function fallbackCopy(text) {
        const temp = document.createElement('input');
        temp.value = text;
        document.body.appendChild(temp);
        temp.select();
        try {
            document.execCommand('copy');
            showToast('Copied email to clipboard');
        } catch (e) {
            window.location.href = `mailto:${text}`;
        }
        document.body.removeChild(temp);
    }
});
