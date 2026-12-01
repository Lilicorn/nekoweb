function initCursorTrail() {
  const imageUrl = "https://lilicorn.nekoweb.org/assets/sparkle.gif";
  const trailList = Array.from({ length: 5 }, () => {
    const img = document.createElement("img");
    img.src = imageUrl;
    img.alt = "";
    img.style.cssText =
      "position:fixed;left:0;top:0;display:block;pointer-events:none;z-index:9999";
    document.body.append(img);
    return img;
  });

  const positions = trailList.map(() => ({ x: 0, y: 0 }));
  const minSpacing = 20;
  const idleDelay = 60;
  let pointerPosition = null;
  let lastMoveTime = 0;
  let animationFrameId = null;

  function trail() {
    trailList.forEach((img, i) => {
      img.style.transform =
        `translate3d(${positions[i].x}px, ${positions[i].y}px, 0)`;
      img.style.opacity = String(1 - i / (trailList.length - 1));
    });
  }

  function onPointerMove(event) {
    const nextPosition = { x: event.clientX - 10, y: event.clientY - 10 };
    const distance = pointerPosition
      ? Math.hypot(
          nextPosition.x - pointerPosition.x,
          nextPosition.y - pointerPosition.y
        )
      : Infinity;

    if (distance < minSpacing) return;

    for (let i = positions.length - 1; i > 0; i--) {
      positions[i] = { ...positions[i - 1] };
    }
    positions[0] = nextPosition;
    pointerPosition = nextPosition;
    lastMoveTime = performance.now();
    trail();
  }

  function idle() {
    if (pointerPosition && performance.now() - lastMoveTime >= idleDelay) {
      for (let i = positions.length - 1; i > 0; i--) {
        positions[i] = { ...positions[i - 1] };
      }
      positions[0] = { ...pointerPosition };
      trail();
    }

    animationFrameId = requestAnimationFrame(idle);
  }

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  idle();

  return function stopCursorTrail() {
    window.removeEventListener("pointermove", onPointerMove);
    if (animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId);
    }
    trailList.forEach((img) => img.remove());
  };
}

function setupCursorTrail() {
  const largeScreen = window.matchMedia("(min-width: 769px)");
  let stopCursorTrail = null;

  function updateCursorTrail() {
    if (largeScreen.matches && stopCursorTrail === null) {
      stopCursorTrail = initCursorTrail();
    } else if (!largeScreen.matches && stopCursorTrail !== null) {
      stopCursorTrail();
      stopCursorTrail = null;
    }
  }

    largeScreen.addEventListener("change", updateCursorTrail);
  
  updateCursorTrail();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupCursorTrail, { once: true });
} else {
  setupCursorTrail();
}
