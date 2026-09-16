/**
 * Realistic Canvas Starfield Component with Shooting Stars
 */
(function () {
  const canvas = document.createElement('canvas');
  canvas.id = 'starfield-canvas';
  
  Object.assign(canvas.style, {
    position: 'fixed',
    top: '0',
    left: '0',
    width: '100vw',
    height: '100vh',
    zIndex: '-1',
    pointerEvents: 'none',
    backgroundColor: '#050714'
  });

  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let width, height;
  let stars = [];
  let shootingStars = [];

  const STAR_COLORS = [
    { r: 255, g: 255, b: 255 },
    { r: 200, g: 220, b: 255 },
    { r: 255, g: 240, b: 200 },
    { r: 255, g: 210, b: 190 }
  ];

  // --- Shooting Star Class ---
  class ShootingStar {
    constructor(customX, customY) {
      this.reset(customX, customY);
    }

    reset(customX, customY) {
      // Spawn position: use click coordinates or random off-screen/top area
      this.x = customX !== undefined ? customX : Math.random() * width * 0.8;
      this.y = customY !== undefined ? customY : Math.random() * (height * 0.4);

      // Trajectory and speed (realistic fast diagonal motion)
      this.length = Math.random() * 80 + 120; // Length of tail
      this.speed = Math.random() * 10 + 12;   // Speed across screen
      this.angle = Math.PI / 4 + (Math.random() - 0.5) * 0.2; // ~45 degrees diagonal

      this.dx = Math.cos(this.angle) * this.speed;
      this.dy = Math.sin(this.angle) * this.speed;

      this.life = 0;
      this.maxLife = Math.random() * 40 + 50; // Total frames active
      this.active = true;
    }

    update() {
      this.x += this.dx;
      this.y += this.dy;
      this.life++;

      if (this.life >= this.maxLife || this.x > width || this.y > height) {
        this.active = false;
      }
    }

    draw(context) {
      if (!this.active) return;

      // Calculate tail start position
      const tailX = this.x - Math.cos(this.angle) * this.length;
      const tailY = this.y - Math.sin(this.angle) * this.length;

      // Calculate opacity fade-out as life ends
      const opacity = 1 - this.life / this.maxLife;

      // Create fading tail gradient
      const gradient = context.createLinearGradient(this.x, this.y, tailX, tailY);
      gradient.addColorStop(0, `rgba(255, 255, 255, ${opacity})`);
      gradient.addColorStop(0.1, `rgba(215, 235, 255, ${opacity * 0.8})`);
      gradient.addColorStop(1, `rgba(255, 255, 255, 0)`);

      context.save();
      context.beginPath();
      context.moveTo(this.x, this.y);
      context.lineTo(tailX, tailY);
      context.lineWidth = 2;
      context.strokeStyle = gradient;
      
      // Soft glow for realistic burning effect
      context.shadowBlur = 8;
      context.shadowColor = `rgba(200, 230, 255, ${opacity})`;
      context.stroke();

      // Bright core head
      context.beginPath();
      context.arc(this.x, this.y, 1.5, 0, Math.PI * 2);
      context.fillStyle = `rgba(255, 255, 255, ${opacity})`;
      context.fill();
      context.restore();
    }
  }

  // Expose global trigger function for manual clicks
  window.triggerShootingStar = function (x, y) {
    shootingStars.push(new ShootingStar(x, y));
  };

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    generateStars();
  }

  function generateStars() {
    stars = [];
    const starCount = Math.floor((width * height) / 1000);

    for (let i = 0; i < starCount; i++) {
      const color = STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)];
      const sizeRandom = Math.random();
      let radius;
      if (sizeRandom > 0.98) radius = Math.random() * 0.8 + 1.2;
      else if (sizeRandom > 0.8) radius = Math.random() * 0.4 + 0.8;
      else radius = Math.random() * 0.3 + 0.3;

      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: radius,
        color: color,
        baseAlpha: Math.random() * 0.7 + 0.3,
        twinkleSpeed: Math.random() * 0.02 + 0.005,
        twinklePhase: Math.random() * Math.PI * 2
      });
    }
  }

  // --- Random Spontaneous Shooting Star Spawner ---
  function scheduleRandomShootingStar() {
    // Random delay between 4 and 10 seconds
    const randomDelay = Math.random() * 6000 + 4000;
    setTimeout(() => {
      // Spawn at a random position near the top half
      window.triggerShootingStar();
      scheduleRandomShootingStar();
    }, randomDelay);
  }

  function render(time) {
    ctx.clearRect(0, 0, width, height);

    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, '#03050d');
    gradient.addColorStop(1, '#080c1e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Render static background stars
    for (let i = 0; i < stars.length; i++) {
      const star = stars[i];
      const twinkle = Math.sin(time * 0.001 * (star.twinkleSpeed * 100) + star.twinklePhase);
      const currentAlpha = Math.max(0.1, star.baseAlpha + twinkle * 0.25);

      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${star.color.r}, ${star.color.g}, ${star.color.b}, ${currentAlpha})`;
      
      if (star.radius > 1.2) {
        ctx.shadowBlur = 4;
        ctx.shadowColor = `rgba(${star.color.r}, ${star.color.g}, ${star.color.b}, 0.8)`;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.fill();
    }

    // Render active shooting stars
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const shootingStar = shootingStars[i];
      shootingStar.update();
      shootingStar.draw(ctx);

      // Clean up finished shooting stars
      if (!shootingStar.active) {
        shootingStars.splice(i, 1);
      }
    }

    requestAnimationFrame(render);
  }

  window.addEventListener('resize', resize);

  resize();
  scheduleRandomShootingStar(); // Start random timer
  requestAnimationFrame(render);
})();