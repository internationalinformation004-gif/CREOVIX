// Elegant, Minimal 3D Geometric Particle Background
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];
const shapes = ['circle', 'triangle', 'square'];

// Neon gradient palette: Soft Green, Blue, Purple
const colorPalette = [
    { r: 0, g: 255, b: 51 },    // Neon Green
    { r: 0, g: 153, b: 255 },   // Neon Blue
    { r: 153, g: 51, b: 255 }   // Neon Purple
];

function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    initParticles();
}
window.addEventListener('resize', resize);

class Particle {
    constructor() {
        this.reset(true);
    }
    
    reset(randomizePosition = false) {
        this.x = randomizePosition ? Math.random() * width : Math.random() * width;
        this.y = randomizePosition ? Math.random() * height : height + 50;
        
        // Simulating depth (Z-index concept)
        this.z = Math.random() * 3 + 0.5; // 0.5 (far) to 3.5 (close)
        
        // Size based on depth
        this.size = this.z * 1.5;
        this.shape = shapes[Math.floor(Math.random() * shapes.length)];
        this.colorObj = colorPalette[Math.floor(Math.random() * colorPalette.length)];
        
        // Speed based on depth (parallax effect)
        this.vx = (Math.random() - 0.5) * 0.2 * this.z;
        this.vy = (Math.random() - 0.5) * 0.2 * this.z - 0.1; // Slight upward bias
        
        this.angle = Math.random() * Math.PI * 2;
        this.spin = (Math.random() - 0.5) * 0.02;
        
        // Glowing pulsation
        this.pulseTime = Math.random() * Math.PI * 2;
        this.pulseSpeed = Math.random() * 0.02 + 0.01;
        
        // Base Opacity based on depth
        this.baseOpacity = (this.z / 3.5) * 0.4 + 0.05;
        this.opacity = this.baseOpacity;
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.angle += this.spin;
        
        this.pulseTime += this.pulseSpeed;
        this.opacity = this.baseOpacity + Math.sin(this.pulseTime) * 0.15;
        if (this.opacity < 0.02) this.opacity = 0.02;
        if (this.opacity > 0.8) this.opacity = 0.8;
        
        // Seamless Wrapping
        if (this.x < -100) this.x = width + 100;
        if (this.x > width + 100) this.x = -100;
        if (this.y < -100) this.y = height + 100;
        if (this.y > height + 100) this.y = -100;
    }
    
    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        
        ctx.fillStyle = `rgba(${this.colorObj.r}, ${this.colorObj.g}, ${this.colorObj.b}, ${this.opacity})`;
        
        // Add soft glow to closer particles
        if (this.z > 2.0) {
            ctx.shadowBlur = 15;
            ctx.shadowColor = `rgba(${this.colorObj.r}, ${this.colorObj.g}, ${this.colorObj.b}, ${this.opacity})`;
        } else {
            ctx.shadowBlur = 0;
        }

        ctx.beginPath();
        if (this.shape === 'circle') {
            ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        } else if (this.shape === 'triangle') {
            ctx.moveTo(0, -this.size * 1.5);
            ctx.lineTo(this.size * 1.5, this.size * 1.5);
            ctx.lineTo(-this.size * 1.5, this.size * 1.5);
        } else if (this.shape === 'square') {
            ctx.rect(-this.size, -this.size, this.size * 2, this.size * 2);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }
}

function initParticles() {
    particles = [];
    // Responsive count
    const num = Math.floor((width * height) / 16000);
    const maxParticles = Math.min(num, 80); 
    
    for (let i = 0; i < maxParticles; i++) {
        particles.push(new Particle());
    }
}

function animateBackground() {
    ctx.clearRect(0, 0, width, height);

    // Modern extremely dark radial gradient
    const gradient = ctx.createRadialGradient(width/2, height/2, 0, width/2, height/2, width);
    gradient.addColorStop(0, '#0a0d14'); // Very dark blue/green tint
    gradient.addColorStop(1, '#020202'); // Pure black
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    particles.forEach(p => {
        p.update();
        p.draw();
    });
    
    // Draw connections only between particles on a similar Z depth
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const zDiff = Math.abs(particles[i].z - particles[j].z);
            
            // Connect close particles that share space in the 3D plane
            if (dist < 130 && zDiff < 1.0) {
                const r = Math.floor((particles[i].colorObj.r + particles[j].colorObj.r) / 2);
                const g = Math.floor((particles[i].colorObj.g + particles[j].colorObj.g) / 2);
                const b = Math.floor((particles[i].colorObj.b + particles[j].colorObj.b) / 2);
                
                const alpha = 0.15 * (1 - dist / 130) * (particles[i].opacity * particles[j].opacity);
                
                ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
                ctx.lineWidth = ((particles[i].z + particles[j].z) / 2) * 0.4;
                
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }

    requestAnimationFrame(animateBackground);
}

resize();
animateBackground();

// Skill bar intersection observer (Existing Logic maintained)
document.addEventListener("DOMContentLoaded", () => {
    const skillBars = document.querySelectorAll('.skill-progress');
    const observerOptions = { threshold: 0.5 };

    const skillObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                el.style.width = el.getAttribute('data-width');
                observer.unobserve(el);
            }
        });
    }, observerOptions);

    skillBars.forEach(bar => {
        skillObserver.observe(bar);
    });
});

// Active Navigation Link Scroll Observer
window.addEventListener('scroll', () => {
    let current = '';
    const sections = document.querySelectorAll('section');
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        if (scrollY >= (sectionTop - 300)) {
            current = section.getAttribute('id');
        }
    });

    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === '#' + current) {
            link.classList.add('active');
        }
    });
});
