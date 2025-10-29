class TerraGrowApp {
  constructor() {
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.setupIntersectionObserver();
    this.setupScrollEffects();
    this.setupFormHandling();
    this.optimizeHeroImage();
    this.setupMobileNavigation();
  }

  // Event Listeners Setup
  setupEventListeners() {
    // Smooth scrolling for anchor links
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (link) {
        e.preventDefault();
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      }
    });

    // Window resize debounce
    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        this.handleResize();
      }, 250);
    });

    // Load event for additional initialization
    window.addEventListener('load', () => {
      this.handleLoad();
    });
  }

  // Mobile Navigation
  setupMobileNavigation() {
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (mobileToggle && navLinks) {
      mobileToggle.addEventListener('click', () => {
        mobileToggle.classList.toggle('active');
        navLinks.classList.toggle('active');
        document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
      });

      // Close mobile menu when clicking on links
      navLinks.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
          mobileToggle.classList.remove('active');
          navLinks.classList.remove('active');
          document.body.style.overflow = '';
        });
      });
    }
  }

  // Intersection Observer for animations
  setupIntersectionObserver() {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          
          // Stagger animation for process steps
          if (entry.target.classList.contains('process-step')) {
            const index = Array.from(entry.target.parentElement.children).indexOf(entry.target);
            entry.target.style.transitionDelay = `${index * 0.2}s`;
          }
        }
      });
    }, observerOptions);

    // Observe elements
    const elementsToObserve = [
      '.service-card',
      '.process-step',
      '.floating-card'
    ];

    elementsToObserve.forEach(selector => {
      document.querySelectorAll(selector).forEach(el => {
        observer.observe(el);
      });
    });
  }

  // Scroll Effects
  setupScrollEffects() {
    const header = document.querySelector('.header');
    let lastScrollY = window.scrollY;

    const updateHeader = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > 100) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }

      // Parallax effect
      const parallaxElements = document.querySelectorAll('.hero-background');
      parallaxElements.forEach(el => {
        const speed = 0.5;
        const yPos = -(currentScrollY * speed);
        el.style.transform = `translateY(${yPos}px)`;
      });

      lastScrollY = currentScrollY;
    };

    // Throttled scroll handler
    let ticking = false;
    const scrollHandler = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          updateHeader();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', scrollHandler);
  }

  // Form Handling
  setupFormHandling() {
    const form = document.getElementById('consultationForm');
    
    if (!form) return;

    // Initialize floating labels
    this.initFloatingLabels(form);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      await this.handleFormSubmission(form);
    });

    // Real-time validation
    form.addEventListener('input', (e) => {
      this.validateField(e.target);
    });
  }

  initFloatingLabels(form) {
    const inputs = form.querySelectorAll('.form-input, .form-select, .form-textarea');
    
    inputs.forEach(input => {
      // Check initial values
      if (input.value) {
        input.parentElement.classList.add('has-value');
      }

      input.addEventListener('focus', () => {
        input.parentElement.classList.add('focused');
      });

      input.addEventListener('blur', () => {
        input.parentElement.classList.remove('focused');
        if (input.value) {
          input.parentElement.classList.add('has-value');
        } else {
          input.parentElement.classList.remove('has-value');
        }
      });
    });
  }

  validateField(field) {
    const value = field.value.trim();
    let isValid = true;
    let message = '';

    switch (field.type) {
      case 'email':
        isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        message = isValid ? '' : 'Please enter a valid email address';
        break;
      
      case 'tel':
        isValid = /^[\+]?[1-9][\d]{0,15}$/.test(value.replace(/\s/g, ''));
        message = isValid ? '' : 'Please enter a valid phone number';
        break;
      
      default:
        if (field.required && !value) {
          isValid = false;
          message = 'This field is required';
        }
        break;
    }

    this.setFieldValidity(field, isValid, message);
    return isValid;
  }

  setFieldValidity(field, isValid, message) {
    field.setCustomValidity(isValid ? '' : message);
    
    if (isValid) {
      field.parentElement.classList.remove('invalid');
      field.parentElement.classList.add('valid');
    } else {
      field.parentElement.classList.remove('valid');
      field.parentElement.classList.add('invalid');
    }

    // Update error message
    let errorElement = field.parentElement.querySelector('.error-message');
    if (!errorElement && message) {
      errorElement = document.createElement('div');
      errorElement.className = 'error-message';
      field.parentElement.appendChild(errorElement);
    }
    
    if (errorElement) {
      errorElement.textContent = message;
      errorElement.style.display = message ? 'block' : 'none';
    }
  }

  async handleFormSubmission(form) {
    const formData = new FormData(form);
    const submitButton = form.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;

    // Validate all fields
    const fields = form.querySelectorAll('input, select, textarea');
    let allValid = true;

    fields.forEach(field => {
      if (!this.validateField(field)) {
        allValid = false;
      }
    });

    if (!allValid) {
      this.showNotification('Please fix the errors in the form before submitting.', 'error');
      return;
    }

    // Show loading state
    submitButton.textContent = 'Sending...';
    submitButton.disabled = true;

    try {
      // Simulate API call
      await this.simulateApiCall(formData);
      
      this.showNotification('Thank you! Your message has been sent successfully. We will contact you within 24 hours.', 'success');
      form.reset();
      
      // Reset floating labels
      form.querySelectorAll('.form-group').forEach(group => {
        group.classList.remove('has-value', 'valid', 'invalid');
      });

    } catch (error) {
      this.showNotification('Sorry, there was an error sending your message. Please try again.', 'error');
    } finally {
      submitButton.textContent = originalText;
      submitButton.disabled = false;
    }
  }

  async simulateApiCall(formData) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Simulate random success/failure for demo
        Math.random() > 0.1 ? resolve() : reject(new Error('Server error'));
      }, 2000);
    });
  }

  // Hero Image Optimization
  optimizeHeroImage() {
    const heroImage = document.querySelector('.hero-image');
    if (!heroImage) return;

    heroImage.style.opacity = '0';
    
    heroImage.addEventListener('load', () => {
      heroImage.style.opacity = '1';
      this.animateFloatingCards();
    });

    heroImage.addEventListener('error', () => {
      console.warn('Hero image failed to load, using fallback');
      this.useImageFallback(heroImage);
    });

    // Preload critical image
    if (heroImage.src) {
      const preloadLink = document.createElement('link');
      preloadLink.rel = 'preload';
      preloadLink.as = 'image';
      preloadLink.href = heroImage.src;
      document.head.appendChild(preloadLink);
    }
  }

  animateFloatingCards() {
    const floatingCards = document.querySelectorAll('.floating-card');
    floatingCards.forEach((card, index) => {
      setTimeout(() => {
        card.classList.add('visible');
      }, index * 300 + 500);
    });
  }

  useImageFallback(imageElement) {
    const container = imageElement.closest('.hero-image-container');
    if (container) {
      container.style.background = 'linear-gradient(135deg, var(--secondary-green), var(--primary-green))';
      container.innerHTML = `
        <div class="fallback-content">
          <i class="fas fa-seedling"></i>
          <h4>Soil Analysis & Consultation</h4>
          <p>Transforming Agriculture Through Science</p>
        </div>
      `;
    }
  }

  // Notification System
  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
      <div class="notification-content">
        <i class="fas fa-${this.getNotificationIcon(type)}"></i>
        <span>${message}</span>
      </div>
      <button class="notification-close" aria-label="Close notification">
        &times;
      </button>
    `;

    document.body.appendChild(notification);

    // Animate in
    requestAnimationFrame(() => {
      notification.classList.add('show');
    });

    // Close button
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => this.closeNotification(notification));

    // Auto remove
    setTimeout(() => {
      this.closeNotification(notification);
    }, 5000);
  }

  getNotificationIcon(type) {
    const icons = {
      success: 'check-circle',
      error: 'exclamation-circle',
      info: 'info-circle'
    };
    return icons[type] || 'info-circle';
  }

  closeNotification(notification) {
    notification.classList.remove('show');
    setTimeout(() => {
      if (notification.parentElement) {
        notification.remove();
      }
    }, 300);
  }

  // Window Resize Handler
  handleResize() {
    // Close mobile menu on resize to desktop
    const navLinks = document.querySelector('.nav-links');
    const mobileToggle = document.querySelector('.mobile-toggle');
    
    if (window.innerWidth > 768 && navLinks && navLinks.classList.contains('active')) {
      navLinks.classList.remove('active');
      mobileToggle.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  // Window Load Handler
  handleLoad() {
    // Add loaded class for any post-load animations
    document.body.classList.add('loaded');

    // Initialize any lazy-loaded elements
    this.initializeLazyElements();
  }

  initializeLazyElements() {
    // Initialize any additional elements that need post-load setup
    const lazyElements = document.querySelectorAll('[data-lazy]');
    lazyElements.forEach(el => {
      // Handle lazy loading if needed
    });
  }
}

// Error Boundary Class
class ErrorBoundary {
  constructor(app) {
    this.app = app;
    this.setupErrorHandling();
  }

  setupErrorHandling() {
    window.addEventListener('error', (e) => {
      console.error('Global error caught:', e.error);
      this.handleError(e.error);
    });

    window.addEventListener('unhandledrejection', (e) => {
      console.error('Unhandled promise rejection:', e.reason);
      this.handleError(e.reason);
      e.preventDefault();
    });
  }

  handleError(error) {
    // In a production app, you might want to send this to an error tracking service
    console.error('Application error:', error);
    
    // Show user-friendly error message
    if (this.app && typeof this.app.showNotification === 'function') {
      this.app.showNotification('Something went wrong. Please refresh the page.', 'error');
    }
  }
}

// Performance Monitoring
class PerformanceMonitor {
  constructor() {
    this.metrics = {};
    this.setupPerformanceMonitoring();
  }

  setupPerformanceMonitoring() {
    if ('performance' in window) {
      // Monitor Core Web Vitals (simplified)
      this.monitorLargestContentfulPaint();
      this.monitorCumulativeLayoutShift();
    }
  }

  monitorLargestContentfulPaint() {
    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1];
      this.metrics.lcp = lastEntry.renderTime || lastEntry.loadTime;
    });

    observer.observe({ entryTypes: ['largest-contentful-paint'] });
  }

  monitorCumulativeLayoutShift() {
    let cls = 0;
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) {
          cls += entry.value;
        }
      }
      this.metrics.cls = cls;
    });

    observer.observe({ entryTypes: ['layout-shift'] });
  }

  getMetrics() {
    return this.metrics;
  }
}

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  try {
    const app = new TerraGrowApp();
    const errorBoundary = new ErrorBoundary(app);
    const performanceMonitor = new PerformanceMonitor();

    // Make app globally available for debugging
    window.TerraGrowApp = app;

    console.log('TerraGrow Agronomy application initialized successfully');
  } catch (error) {
    console.error('Failed to initialize application:', error);
  }
});

// Service Worker Registration (for PWA capabilities)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('SW registered: ', registration);
      })
      .catch(registrationError => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}