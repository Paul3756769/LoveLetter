/**
 * Realistic Canvas Starfield Component
 * Automatically creates a fixed-background star field.
 */
(function () {
  // 1. Create and style the canvas dynamically
  const canvas = document.createElement('canvas');
  canvas.id = 'starfield-canvas';
  
  // Style to make it a fixed full-viewport background
  Object.assign(canvas.style, {
    position: 'fixed',
    top: '0',
    left: '0',
    width: '100vw',
    height: '100vh',
    zIndex: '-1', // Kept behind all page content
    pointerEvents: 'none', // Lets clicks pass through to content
    backgroundColor: '#050714' // Deep space dark blue/black
  });

  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let width, height;
  let stars = [];

  // Realistic astronomical star colors (RGB values)
  const STAR_COLORS = [
    { r: 255, g: 255, b: 255 }, // Bright White
    { r: 200, g: 220, b: 255 }, // Cool Blueish White
    { r: 255, g: 240, b: 200 }, // Warm Yellowish White
    { r: 255, g: 210, b: 190 }  // Soft Warm Tint
  ];

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    
    // Support high DPI / Retina displays smoothly
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    generateStars();
  }

  function generateStars() {
    stars = [];
    // Star density: scale total stars based on screen area
    const starCount = Math.floor((width * height) / 1000); 

    for (let i = 0; i < starCount; i++) {
      const color = STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)];
      
      // Star sizes follow a realistic distribution: mostly tiny, few big
      const sizeRandom = Math.random();
      let radius;
      if (sizeRandom > 0.98) {
        radius = Math.random() * 0.8 + 1.2; // Rare bright stars
      } else if (sizeRandom > 0.8) {
        radius = Math.random() * 0.4 + 0.8; // Medium stars
      } else {
        radius = Math.random() * 0.3 + 0.3; // Tiny distant stars
      }

      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: radius,
        color: color,
        baseAlpha: Math.random() * 0.7 + 0.3,
        alpha: 0,
        twinkleSpeed: Math.random() * 0.02 + 0.005,
        twinklePhase: Math.random() * Math.PI * 2
      });
    }
  }

  function render(time) {
    ctx.clearRect(0, 0, width, height);

    // Optional subtle dark gradient overlay for deep space depth
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, '#03050d');
    gradient.addColorStop(1, '#080c1e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Draw and animate stars
    for (let i = 0; i < stars.length; i++) {
      const star = stars[i];

      // Twinkle math: smooth sine-wave oscillation
      const twinkle = Math.sin(time * 0.001 * (star.twinkleSpeed * 100) + star.twinklePhase);
      const currentAlpha = Math.max(0.1, star.baseAlpha + twinkle * 0.25);

      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${star.color.r}, ${star.color.g}, ${star.color.b}, ${currentAlpha})`;
      
      // Add subtle glow to larger stars for realism
      if (star.radius > 1.2) {
        ctx.shadowBlur = 4;
        ctx.shadowColor = `rgba(${star.color.r}, ${star.color.g}, ${star.color.b}, 0.8)`;
      } else {
        ctx.shadowBlur = 0;
      }

      ctx.fill();
    }

    requestAnimationFrame(render);
  }

  // Handle window resizing dynamically
  window.addEventListener('resize', resize);

  // Initialize
  resize();
  requestAnimationFrame(render);
})();