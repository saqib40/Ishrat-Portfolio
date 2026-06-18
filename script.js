document.addEventListener('DOMContentLoaded', function() {
    // --- Mobile Menu Toggle ---
    const menuToggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.editorial-nav');

    if (menuToggle && nav) {
        menuToggle.addEventListener('click', function() {
            nav.classList.toggle('nav-open');
            menuToggle.textContent = nav.classList.contains('nav-open') ? 'Close' : 'Menu';
            
            // Toggle body scrolling when menu is open
            if (nav.classList.contains('nav-open')) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
        });

        // Close menu when clicking navigation links
        const navUlLinks = nav.querySelectorAll('ul li a');
        navUlLinks.forEach(link => {
            link.addEventListener('click', function() {
                nav.classList.remove('nav-open');
                menuToggle.textContent = 'Menu';
                document.body.style.overflow = '';
            });
        });
    }

    // --- Smooth Scrolling for navigation links ---
    const navLinks = document.querySelectorAll('nav ul li a');

    for (const link of navLinks) {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);

            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 70, // Adjust for fixed nav height
                    behavior: 'smooth'
                });
            }
        });
    }

    // Smooth scrolling for the Hero CTA button
    const ctaButtons = document.querySelectorAll('.hero-cta .btn, .intro-text .btn');
    ctaButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId && targetId.startsWith('#')) {
                e.preventDefault();
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    window.scrollTo({
                        top: targetElement.offsetTop - 70,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });

    // --- High-Performance Scroll Reveal (Intersection Observer) ---
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Unobserve after showing to prevent layout thrashing on fast scrolls
                observer.unobserve(entry.target);
            }
        });
    }, {
        root: null, // viewport
        threshold: 0.1, // trigger when 10% visible
        rootMargin: '0px 0px -50px 0px' // offset triggers slightly before entering
    });

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // --- Video Card Hover Preview & Cinematic Lightbox ---
    const cards = document.querySelectorAll('.work-card');
    const lightbox = document.getElementById('video-lightbox');
    const lightboxVideo = document.getElementById('lightbox-video');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxDescription = document.getElementById('lightbox-description');
    
    // Lightbox Spec Table Elements
    const lightboxRole = document.getElementById('lightbox-role');
    const lightboxDuration = document.getElementById('lightbox-duration');
    const lightboxTools = document.getElementById('lightbox-tools');
    const lightboxSpec = document.getElementById('lightbox-spec');
    
    const lightboxClose = document.querySelector('.lightbox-close');
    const lightboxOverlay = document.querySelector('.lightbox-overlay');

    cards.forEach(card => {
        const video = card.querySelector('video');

        // Hover to play preview (muted, starting from 0)
        card.addEventListener('mouseenter', function() {
            if (video) {
                video.currentTime = 0;
                video.play().catch(error => {
                    console.log("Preview autoplay blocked or interrupted:", error);
                });
            }
        });

        // Mouse leave to pause and reset preview to cover frame (0.1s)
        card.addEventListener('mouseleave', function() {
            if (video) {
                video.pause();
                video.currentTime = 0.1;
            }
        });

        // Click to open Cinematic Lightbox Modal with Full Specs
        card.addEventListener('click', function() {
            const videoSrc = card.getAttribute('data-video');
            const title = card.getAttribute('data-title');
            const desc = card.getAttribute('data-desc');
            const role = card.getAttribute('data-role') || 'Lead Editor';
            const duration = card.getAttribute('data-duration') || '1:00';
            const tools = card.getAttribute('data-tools') || 'Adobe Premiere Pro';
            const spec = card.getAttribute('data-spec') || '1080p | 16:9';

            // Pause hover preview on click
            if (video) {
                video.pause();
            }

            // Populate text content & specs
            lightboxTitle.textContent = title;
            lightboxDescription.textContent = desc;
            lightboxRole.textContent = role;
            lightboxDuration.textContent = duration;
            lightboxTools.textContent = tools;
            lightboxSpec.textContent = spec;

            // Load new video URL cleanly & unmute
            lightboxVideo.src = videoSrc;
            lightboxVideo.muted = false;

            // Display Lightbox and apply active class for transitions
            lightbox.style.display = 'flex';
            lightbox.offsetHeight; // force reflow
            lightbox.classList.add('active');

            // Play the active showcase video
            lightboxVideo.play().catch(error => {
                console.log("Lightbox autoplay failed:", error);
            });
        });
    });

    // Close Lightbox function
    function closeLightbox() {
        lightbox.classList.remove('active');
        lightboxVideo.pause();
        
        // Wait for CSS fade out animation, then clear src and hide
        setTimeout(() => {
            lightboxVideo.src = '';
            lightbox.style.display = 'none';
        }, 400); // matches CSS animation duration
    }

    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
    }
    if (lightboxOverlay) {
        lightboxOverlay.addEventListener('click', closeLightbox);
    }

    // Support escape key to close lightbox
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && lightbox.classList.contains('active')) {
            closeLightbox();
        }
    });
});


