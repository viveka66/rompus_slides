// Presentation Navigation JavaScript

class PresentationController {
    constructor() {
        this.currentSlide = 0;
        this.totalSlides = 7;
        this.slides = document.querySelectorAll('.slide');
        this.thumbnails = document.querySelectorAll('.thumbnail');
        
        this.initializeElements();
        this.attachEventListeners();
        this.updateNavigation();
    }

    initializeElements() {
        this.prevBtn = document.getElementById('prev-btn');
        this.nextBtn = document.getElementById('next-btn');
        this.currentSlideSpan = document.getElementById('current-slide');
        this.totalSlidesSpan = document.getElementById('total-slides');
        
        // Set total slides count
        this.totalSlidesSpan.textContent = this.totalSlides;
    }

    attachEventListeners() {
        // Navigation button listeners
        this.prevBtn.addEventListener('click', () => this.previousSlide());
        this.nextBtn.addEventListener('click', () => this.nextSlide());

        // Thumbnail click listeners
        this.thumbnails.forEach((thumbnail, index) => {
            thumbnail.addEventListener('click', () => this.goToSlide(index));
        });

        // Keyboard navigation
        document.addEventListener('keydown', (event) => {
            switch(event.key) {
                case 'ArrowLeft':
                case 'ArrowUp':
                    event.preventDefault();
                    this.previousSlide();
                    break;
                case 'ArrowRight':
                case 'ArrowDown':
                case ' ': // Spacebar
                    event.preventDefault();
                    this.nextSlide();
                    break;
                case 'Home':
                    event.preventDefault();
                    this.goToSlide(0);
                    break;
                case 'End':
                    event.preventDefault();
                    this.goToSlide(this.totalSlides - 1);
                    break;
                case 'Escape':
                    event.preventDefault();
                    this.goToSlide(0);
                    break;
            }
        });

        // Click anywhere on slide to go to next slide (except on nav elements)
        this.slides.forEach(slide => {
            slide.addEventListener('click', (event) => {
                // Don't advance if clicking on interactive elements
                if (!event.target.closest('.navigation-bar')) {
                    this.nextSlide();
                }
            });
        });

        // Prevent context menu on right-click
        document.addEventListener('contextmenu', (event) => {
            event.preventDefault();
        });

        // Touch/swipe support for mobile
        this.addTouchSupport();
    }

    addTouchSupport() {
        let startX = 0;
        let startY = 0;
        const threshold = 50; // Minimum distance for swipe

        document.addEventListener('touchstart', (event) => {
            startX = event.touches[0].clientX;
            startY = event.touches[0].clientY;
        }, { passive: true });

        document.addEventListener('touchend', (event) => {
            if (!startX || !startY) return;

            const endX = event.changedTouches[0].clientX;
            const endY = event.changedTouches[0].clientY;
            
            const deltaX = startX - endX;
            const deltaY = startY - endY;

            // Check if horizontal swipe is more significant than vertical
            if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > threshold) {
                if (deltaX > 0) {
                    // Swipe left - next slide
                    this.nextSlide();
                } else {
                    // Swipe right - previous slide
                    this.previousSlide();
                }
            }

            // Reset values
            startX = 0;
            startY = 0;
        }, { passive: true });
    }

    nextSlide() {
        if (this.currentSlide < this.totalSlides - 1) {
            this.goToSlide(this.currentSlide + 1);
        }
    }

    previousSlide() {
        if (this.currentSlide > 0) {
            this.goToSlide(this.currentSlide - 1);
        }
    }

    goToSlide(slideIndex) {
        if (slideIndex < 0 || slideIndex >= this.totalSlides) return;

        // Remove active class from current slide and thumbnail
        this.slides[this.currentSlide].classList.remove('active');
        this.thumbnails[this.currentSlide].classList.remove('active');

        // Add prev class to slides that should slide out to the left
        if (slideIndex < this.currentSlide) {
            this.slides[this.currentSlide].classList.add('prev');
        } else {
            this.slides[this.currentSlide].classList.remove('prev');
        }

        // Update current slide
        this.currentSlide = slideIndex;

        // Add active class to new slide and thumbnail
        this.slides[this.currentSlide].classList.add('active');
        this.thumbnails[this.currentSlide].classList.add('active');

        // Remove prev class from new active slide
        this.slides[this.currentSlide].classList.remove('prev');

        // Update navigation
        this.updateNavigation();

        // Announce slide change for screen readers
        this.announceSlideChange();
    }

    updateNavigation() {
        // Update slide counter
        this.currentSlideSpan.textContent = this.currentSlide + 1;

        // Update button states
        this.prevBtn.disabled = this.currentSlide === 0;
        this.nextBtn.disabled = this.currentSlide === this.totalSlides - 1;

        // Update button text for accessibility
        this.prevBtn.setAttribute('aria-label', 
            this.currentSlide === 0 ? 'Previous slide (disabled)' : 'Previous slide'
        );
        this.nextBtn.setAttribute('aria-label', 
            this.currentSlide === this.totalSlides - 1 ? 'Next slide (disabled)' : 'Next slide'
        );

        // Update thumbnail aria-labels
        this.thumbnails.forEach((thumbnail, index) => {
            const isActive = index === this.currentSlide;
            thumbnail.setAttribute('aria-label', 
                `Go to slide ${index + 1}${isActive ? ' (current)' : ''}`
            );
            thumbnail.setAttribute('aria-pressed', isActive.toString());
        });
    }

    announceSlideChange() {
        // Create or update live region for screen readers
        let liveRegion = document.getElementById('slide-announcer');
        if (!liveRegion) {
            liveRegion = document.createElement('div');
            liveRegion.id = 'slide-announcer';
            liveRegion.className = 'sr-only';
            liveRegion.setAttribute('aria-live', 'polite');
            liveRegion.setAttribute('aria-atomic', 'true');
            document.body.appendChild(liveRegion);
        }

        const slideTitle = this.slides[this.currentSlide].querySelector('h1').textContent;
        liveRegion.textContent = `Slide ${this.currentSlide + 1} of ${this.totalSlides}: ${slideTitle}`;
    }

    // Method to start auto-advance (if needed)
    startAutoAdvance(intervalMs = 30000) { // 30 seconds default
        if (this.autoAdvanceInterval) {
            clearInterval(this.autoAdvanceInterval);
        }

        this.autoAdvanceInterval = setInterval(() => {
            if (this.currentSlide < this.totalSlides - 1) {
                this.nextSlide();
            } else {
                // Stop auto-advance at the end
                this.stopAutoAdvance();
            }
        }, intervalMs);
    }

    stopAutoAdvance() {
        if (this.autoAdvanceInterval) {
            clearInterval(this.autoAdvanceInterval);
            this.autoAdvanceInterval = null;
        }
    }

    // Method to reset presentation
    resetPresentation() {
        this.goToSlide(0);
        this.stopAutoAdvance();
    }
}

// Utility functions for presentation mode
class PresentationUtils {
    static enterFullscreen() {
        const element = document.documentElement;
        if (element.requestFullscreen) {
            element.requestFullscreen();
        } else if (element.mozRequestFullScreen) {
            element.mozRequestFullScreen();
        } else if (element.webkitRequestFullscreen) {
            element.webkitRequestFullscreen();
        } else if (element.msRequestFullscreen) {
            element.msRequestFullscreen();
        }
    }

    static exitFullscreen() {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.mozCancelFullScreen) {
            document.mozCancelFullScreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
    }

    static toggleFullscreen() {
        if (!document.fullscreenElement && !document.mozFullScreenElement && 
            !document.webkitFullscreenElement && !document.msFullscreenElement) {
            this.enterFullscreen();
        } else {
            this.exitFullscreen();
        }
    }
}

// Initialize presentation when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize the presentation controller
    window.presentationController = new PresentationController();

    // Add additional keyboard shortcuts
    document.addEventListener('keydown', (event) => {
        // F11 for fullscreen toggle
        if (event.key === 'F11') {
            event.preventDefault();
            PresentationUtils.toggleFullscreen();
        }
        
        // R to reset presentation
        if (event.key.toLowerCase() === 'r' && event.ctrlKey) {
            event.preventDefault();
            window.presentationController.resetPresentation();
        }

        // P to start/stop auto-advance
        if (event.key.toLowerCase() === 'p' && event.ctrlKey) {
            event.preventDefault();
            if (window.presentationController.autoAdvanceInterval) {
                window.presentationController.stopAutoAdvance();
                console.log('Auto-advance stopped');
            } else {
                window.presentationController.startAutoAdvance();
                console.log('Auto-advance started (30s intervals)');
            }
        }
    });

    // Handle fullscreen changes
    document.addEventListener('fullscreenchange', () => {
        const isFullscreen = !!document.fullscreenElement;
        document.body.classList.toggle('fullscreen-mode', isFullscreen);
    });

    // Handle visibility changes (pause auto-advance when tab is not visible)
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            // Page is now hidden, pause auto-advance
            if (window.presentationController.autoAdvanceInterval) {
                window.presentationController.wasAutoAdvancing = true;
                window.presentationController.stopAutoAdvance();
            }
        } else {
            // Page is now visible, resume auto-advance if it was running
            if (window.presentationController.wasAutoAdvancing) {
                window.presentationController.startAutoAdvance();
                window.presentationController.wasAutoAdvancing = false;
            }
        }
    });

    // Prevent accidental page refresh
    window.addEventListener('beforeunload', (event) => {
        if (window.presentationController.currentSlide > 0) {
            event.preventDefault();
            event.returnValue = 'Are you sure you want to leave the presentation?';
            return event.returnValue;
        }
    });

    console.log('Rompus Business Presentation loaded successfully!');
    console.log('Keyboard shortcuts:');
    console.log('  Arrow keys: Navigate slides');
    console.log('  Space: Next slide');
    console.log('  Home/End: First/Last slide');
    console.log('  Escape: Go to first slide');
    console.log('  F11: Toggle fullscreen');
    console.log('  Ctrl+R: Reset presentation');
    console.log('  Ctrl+P: Toggle auto-advance');
});