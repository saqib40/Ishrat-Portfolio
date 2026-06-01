document.addEventListener('DOMContentLoaded', function() {
    // Smooth scrolling for navigation links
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

    // Smooth scrolling for the "View My Work" button
    const viewWorkBtn = document.querySelector('.btn');
    if (viewWorkBtn) {
        viewWorkBtn.addEventListener('click', function(e) {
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

    // --- Video Card Hover Preview & Cinematic Lightbox ---
    const workCards = document.querySelectorAll('.work-card');
    const lightbox = document.getElementById('video-lightbox');
    const lightboxVideo = document.getElementById('lightbox-video');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxDescription = document.getElementById('lightbox-description');
    const lightboxClose = document.querySelector('.lightbox-close');
    const lightboxOverlay = document.querySelector('.lightbox-overlay');

    workCards.forEach(card => {
        const video = card.querySelector('video');

        // Hover to play preview (muted, starts from beginning)
        card.addEventListener('mouseenter', function() {
            if (video) {
                video.currentTime = 0;
                video.play().catch(error => {
                    // Autoplay restrictions might log here, safe to ignore for muted video
                    console.log("Preview autoplay blocked or interrupted:", error);
                });
            }
        });

        // Mouse leave to pause and reset preview to cover frame
        card.addEventListener('mouseleave', function() {
            if (video) {
                video.pause();
                video.currentTime = 0.1;
            }
        });

        // Click to open Cinematic Lightbox Modal
        card.addEventListener('click', function() {
            const videoSrc = card.getAttribute('data-video');
            const title = card.getAttribute('data-title');
            const desc = card.getAttribute('data-desc');

            // Pause hover preview if playing
            if (video) {
                video.pause();
            }

            // Setup Lightbox content
            lightboxVideo.src = videoSrc;
            lightboxVideo.muted = false; // Enable audio for active viewing
            lightboxTitle.textContent = title;
            lightboxDescription.textContent = desc;

            // Smoothly display the lightbox using animation classes
            lightbox.style.display = 'flex';
            // Trigger reflow to ensure the transition runs
            lightbox.offsetHeight; 
            lightbox.classList.add('active');

            // Play the main video
            lightboxVideo.play().catch(error => {
                console.log("Lightbox autoplay failed:", error);
            });
        });
    });

    // Close Lightbox function
    function closeLightbox() {
        lightbox.classList.remove('active');
        lightboxVideo.pause();
        
        // Remove src to stop video download/stream in background
        setTimeout(() => {
            lightboxVideo.src = '';
            lightbox.style.display = 'none';
        }, 400); // Match CSS transition duration
    }

    // Event listeners to close the lightbox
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

