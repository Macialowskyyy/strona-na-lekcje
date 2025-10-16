const metroSection = document.getElementById('metroSection');
const trainA = document.getElementById('trainA');
const trainB = document.getElementById('trainB');
const popup = document.getElementById('popup');
const metro = document.getElementById('mapa-metro');

let scrollProgress = 0;
let animationComplete = false;
let isInSection = false;
const SCROLL_STEPS = 15; 

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function cubicEase(t) {
  return t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function updateAnimation() {
    const easedProgress = cubicEase(scrollProgress);

  // M1 - jedzie z LEWEJ do środka
  const m1Start = -40;
  const m1End = 0;
  const m1Position = m1Start + (m1End - m1Start) * easedProgress;

  // Oba pociągi mają identyczny translateY
  trainA.style.left = `${m1Position}%`;
  trainA.style.opacity = easedProgress;
  trainA.style.transform = `translateX(-50%) translateY(-48%) scale(${0.85 + 0.15 * easedProgress})`;

  // M2 - jedzie z PRAWEJ do środka
  const m2Start = 130;
  const m2End = 48;
  const m2Position = m2Start - (m2Start - m2End) * easedProgress;

  trainB.style.left = `${m2Position}%`;
  trainB.style.opacity = easedProgress;
  trainB.style.transform = `translateX(-50%) translateY(-48%) scale(${0.85 + 0.15 * (1 - easedProgress * 0.3)})`;

  if (scrollProgress >= 1 && !animationComplete) {
    popup.classList.add('show');
    metro.classList.add('show');
    animationComplete = true;
    document.body.classList.remove('scroll-locked');
  }
}
function checkIfInSection() {
  const rect = metroSection.getBoundingClientRect();
  const windowHeight = window.innerHeight;
  
  if (rect.top < windowHeight * 0.5 && rect.bottom > windowHeight * 0.5) {
    if (!isInSection && !animationComplete) {
      isInSection = true;
      document.body.classList.add('scroll-locked');
    }
  } else if (rect.bottom < 0) {
    isInSection = false;
  }
}

function onWheel(e) {
  checkIfInSection();
  
  if (isInSection && !animationComplete) {
    e.preventDefault();
    
    // Zwiększamy lub zmniejszamy progress w zależności od kierunku scrolla
    const delta = Math.sign(e.deltaY);
    scrollProgress = clamp(scrollProgress + (delta / SCROLL_STEPS), 0, 1);
    
    updateAnimation();
  }
}

let touchStartY = 0;
function onTouchStart(e) {
  touchStartY = e.touches[0].clientY;
}

function onTouchMove(e) {
  checkIfInSection();
  
  if (isInSection && !animationComplete) {
    e.preventDefault();
    
    const touchY = e.touches[0].clientY;
    const delta = touchStartY - touchY;
    
    scrollProgress = clamp(scrollProgress + (delta / (SCROLL_STEPS * 5)), 0, 1);
    touchStartY = touchY;
    
    updateAnimation();
  }
}

trainA.style.left = '-120%';
trainA.style.opacity = '0';
trainB.style.left = '220%';
trainB.style.opacity = '0';

window.addEventListener('wheel', onWheel, { passive: false });
window.addEventListener('touchstart', onTouchStart, { passive: false });
window.addEventListener('touchmove', onTouchMove, { passive: false });

window.addEventListener('scroll', checkIfInSection, { passive: true });
checkIfInSection();