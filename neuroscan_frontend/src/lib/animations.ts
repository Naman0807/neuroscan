// Additional animation utilities and micro-interactions

// Page transition animations
export const pageVariants = {
  initial: { opacity: 0, y: 20 },
  in: { opacity: 1, y: 0 },
  out: { opacity: 0, y: -20 }
};

export const pageTransition = {
  type: 'tween',
  ease: 'anticipate',
  duration: 0.4
};

// Card hover animations
export const cardHover = {
  scale: 1.02,
  y: -4,
  transition: {
    type: 'spring',
    stiffness: 300,
    damping: 20
  }
};

// Button press animations
export const buttonPress = {
  scale: 0.95,
  transition: {
    type: 'spring',
    stiffness: 400,
    damping: 17
  }
};

// Stagger animation for lists
export const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

export const staggerItem = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

// Floating animation keyframes
export const floatingKeyframes = {
  float: {
    '0%, 100%': { transform: 'translateY(0px)' },
    '50%': { transform: 'translateY(-10px)' }
  },
  pulse: {
    '0%, 100%': { opacity: 1 },
    '50%': { opacity: 0.7 }
  },
  shimmer: {
    '0%': { backgroundPosition: '-200% 0' },
    '100%': { backgroundPosition: '200% 0' }
  },
  glow: {
    '0%, 100%': { boxShadow: '0 0 20px rgba(14, 165, 233, 0.3)' },
    '50%': { boxShadow: '0 0 30px rgba(14, 165, 233, 0.6)' }
  }
};

// Intersection Observer for scroll animations
export const createScrollObserver = (callback: IntersectionObserverCallback, options?: IntersectionObserverInit) => {
  return new IntersectionObserver(callback, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px',
    ...options
  });
};

// Smooth scroll behavior
export const smoothScroll = (elementId: string) => {
  const element = document.getElementById(elementId);
  if (element) {
    element.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }
};

// Parallax effect
export const createParallaxEffect = (element: HTMLElement, speed: number = 0.5) => {
  const handleScroll = () => {
    const scrolled = window.pageYOffset;
    const rate = scrolled * -speed;
    element.style.transform = `translateY(${rate}px)`;
  };

  window.addEventListener('scroll', handleScroll);
  return () => window.removeEventListener('scroll', handleScroll);
};

// Magnetic button effect
export const createMagneticEffect = (element: HTMLElement, strength: number = 20) => {
  const handleMouseMove = (e: MouseEvent) => {
    const rect = element.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    
    element.style.transform = `translate(${x * strength / 100}px, ${y * strength / 100}px)`;
  };

  const handleMouseLeave = () => {
    element.style.transform = 'translate(0, 0)';
  };

  element.addEventListener('mousemove', handleMouseMove);
  element.addEventListener('mouseleave', handleMouseLeave);
  
  return () => {
    element.removeEventListener('mousemove', handleMouseMove);
    element.removeEventListener('mouseleave', handleMouseLeave);
  };
};

// Typewriter effect
export const createTypewriterEffect = (element: HTMLElement, text: string, speed: number = 50) => {
  let index = 0;
  element.textContent = '';
  
  const type = () => {
    if (index < text.length) {
      element.textContent += text.charAt(index);
      index++;
      setTimeout(type, speed);
    }
  };
  
  type();
};

// Count up animation
export const createCountUp = (element: HTMLElement, target: number, duration: number = 2000) => {
  const start = 0;
  const increment = target / (duration / 16);
  let current = start;
  
  const update = () => {
    current += increment;
    if (current < target) {
      element.textContent = Math.floor(current).toString();
      requestAnimationFrame(update);
    } else {
      element.textContent = target.toString();
    }
  };
  
  update();
};

// Particle effect for celebrations
export const createParticles = (x: number, y: number, count: number = 30) => {
  const colors = ['#0ea5e9', '#a855f7', '#10b981', '#f59e0b', '#ef4444'];
  
  for (let i = 0; i < count; i++) {
    const particle = document.createElement('div');
    particle.style.position = 'fixed';
    particle.style.left = x + 'px';
    particle.style.top = y + 'px';
    particle.style.width = '8px';
    particle.style.height = '8px';
    particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    particle.style.borderRadius = '50%';
    particle.style.pointerEvents = 'none';
    particle.style.zIndex = '9999';
    
    const angle = (Math.PI * 2 * i) / count;
    const velocity = 5 + Math.random() * 5;
    const lifetime = 1000 + Math.random() * 1000;
    
    document.body.appendChild(particle);
    
    let opacity = 1;
    let currentX = 0;
    let currentY = 0;
    
    const animate = () => {
      currentX += Math.cos(angle) * velocity;
      currentY += Math.sin(angle) * velocity + 2; // gravity
      opacity -= 1 / (lifetime / 16);
      
      particle.style.transform = `translate(${currentX}px, ${currentY}px)`;
      particle.style.opacity = opacity.toString();
      
      if (opacity > 0) {
        requestAnimationFrame(animate);
      } else {
        document.body.removeChild(particle);
      }
    };
    
    requestAnimationFrame(animate);
  }
};