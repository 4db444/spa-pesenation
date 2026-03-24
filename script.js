/**
 * SPA Presentation - Navigation & Interactions
 */
(function () {
    'use strict';

    const slides = document.querySelectorAll('.slide');
    const totalSlides = slides.length;
    let currentIndex = 0;
    let isAnimating = false;

    // DOM references
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const currentSlideEl = document.getElementById('currentSlide');
    const totalSlidesEl = document.getElementById('totalSlides');
    const progressFill = document.getElementById('progressFill');
    const keyboardHint = document.getElementById('keyboardHint');

    // Set total slides
    totalSlidesEl.textContent = totalSlides;

    // ========================
    // SLIDE NAVIGATION
    // ========================
    function goToSlide(index, direction) {
        if (isAnimating || index === currentIndex || index < 0 || index >= totalSlides) return;
        isAnimating = true;

        const currentSlide = slides[currentIndex];
        const nextSlide = slides[index];

        // Determine direction
        const goingForward = direction === 'next' || (direction === undefined && index > currentIndex);

        // 1. Disable transition on the next slide so we can position it instantly
        nextSlide.style.transition = 'none';
        nextSlide.style.visibility = 'visible';
        nextSlide.style.opacity = '0';
        nextSlide.style.transform = goingForward ? 'translateX(60px)' : 'translateX(-60px)';
        nextSlide.classList.remove('exit-left');

        // 2. Force reflow so the instant positioning takes effect
        void nextSlide.offsetWidth;

        // 3. Re-enable transition and animate the next slide in
        nextSlide.style.transition = '';
        nextSlide.classList.add('active');
        nextSlide.style.transform = 'translateX(0)';
        nextSlide.style.opacity = '1';

        // 4. Animate the current slide out
        currentSlide.classList.remove('active');
        currentSlide.style.transform = goingForward ? 'translateX(-60px)' : 'translateX(60px)';
        currentSlide.style.opacity = '0';

        currentIndex = index;
        updateUI();

        // 5. Clean up after transition completes
        setTimeout(() => {
            // Hide the old slide completely
            currentSlide.style.visibility = 'hidden';
            currentSlide.style.transform = '';
            currentSlide.style.opacity = '';
            currentSlide.classList.remove('exit-left');

            // Clear inline styles on the now-active slide so the CSS class drives it
            nextSlide.style.transform = '';
            nextSlide.style.opacity = '';
            nextSlide.style.visibility = '';

            isAnimating = false;
        }, 650);
    }

    function nextSlide() {
        if (currentIndex < totalSlides - 1) {
            goToSlide(currentIndex + 1, 'next');
        }
    }

    function prevSlide() {
        if (currentIndex > 0) {
            goToSlide(currentIndex - 1, 'prev');
        }
    }

    function updateUI() {
        currentSlideEl.textContent = currentIndex + 1;
        const progress = ((currentIndex + 1) / totalSlides) * 100;
        progressFill.style.width = progress + '%';

        // Disable/enable navigation buttons
        prevBtn.style.opacity = currentIndex === 0 ? '0.3' : '1';
        prevBtn.style.pointerEvents = currentIndex === 0 ? 'none' : 'auto';
        nextBtn.style.opacity = currentIndex === totalSlides - 1 ? '0.3' : '1';
        nextBtn.style.pointerEvents = currentIndex === totalSlides - 1 ? 'none' : 'auto';
    }

    // ========================
    // EVENT LISTENERS
    // ========================

    // Button clicks
    nextBtn.addEventListener('click', nextSlide);
    prevBtn.addEventListener('click', prevSlide);

    // Keyboard navigation
    document.addEventListener('keydown', function (e) {
        // Hide keyboard hint on first keypress
        if (keyboardHint && !keyboardHint.classList.contains('hidden')) {
            keyboardHint.classList.add('hidden');
        }

        switch (e.key) {
            case 'ArrowRight':
            case 'ArrowDown':
            case ' ':
                e.preventDefault();
                nextSlide();
                break;
            case 'ArrowLeft':
            case 'ArrowUp':
                e.preventDefault();
                prevSlide();
                break;
            case 'Home':
                e.preventDefault();
                goToSlide(0, 'prev');
                break;
            case 'End':
                e.preventDefault();
                goToSlide(totalSlides - 1, 'next');
                break;
        }
    });

    // Touch / swipe support
    let touchStartX = 0;
    let touchEndX = 0;

    document.addEventListener('touchstart', function (e) {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    document.addEventListener('touchend', function (e) {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 50) {
            if (diff > 0) {
                nextSlide();
            } else {
                prevSlide();
            }
        }
    }, { passive: true });

    // Table of contents click navigation
    document.querySelectorAll('.toc-item[data-goto]').forEach(function (item) {
        item.addEventListener('click', function () {
            const target = parseInt(this.getAttribute('data-goto'), 10);
            if (!isNaN(target)) {
                goToSlide(target, target > currentIndex ? 'next' : 'prev');
            }
        });
    });

    // ========================
    // AUTO-HIDE KEYBOARD HINT
    // ========================
    setTimeout(function () {
        if (keyboardHint) {
            keyboardHint.classList.add('hidden');
        }
    }, 6000);

    // ========================
    // INITIAL STATE
    // ========================
    updateUI();

})();
