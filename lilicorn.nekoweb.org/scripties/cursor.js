function initCursorTrail() {
  const imageUrl = "https://lilicorn.nekoweb.org/assets/sparkle.gif";
  const traillist = Array.from({ length: 5 }, () => {
    const img = document.createElement("img");
    img.src = imageUrl;
    img.alt = "";
    img.draggable = false;
    img.style.pointerEvents = "none";
    img.style.mouseEvents = "none";
    img.style.cssText =
      "position:fixed;left:0;top:0;display:block;mouse-events:none;pointer-events:none;z-index:9999";
    document.body.append(img);
    return img;
  });

  const positions = traillist.map(() => ({ x: 0, y: 0 }));
  const minSpacing = 20;
  const idleDelay = 60;
  let mousePosition = null;
  let lastMoveTime = 0;

  function trail() {
    traillist.forEach((img, i) => {
        img.draggable = false;
      img.style.transform =
        `translate3d(${positions[i].x}px, ${positions[i].y}px, 0)`;
      img.style.opacity = String(1 - i / (traillist.length - 1));
    img.style.pointerEvents = "none";
    img.style.mouseEvents = "none";
    });
  }

  window.addEventListener("mousemove", (event) => {
    const nextPosition = { x: event.clientX + 10, y: event.clientY - 10 };
    const distance = mousePosition
      ? Math.hypot(
          nextPosition.x - mousePosition.x,
          nextPosition.y - mousePosition.y
        )
      : Infinity;

    if (distance < minSpacing) return;

    for (let i = positions.length - 1; i > 0; i--) {
      positions[i] = { ...positions[i - 1] };
    }
    positions[0] = nextPosition;
    mousePosition = nextPosition;
    lastMoveTime = performance.now();
    trail();
  }, { passive: true });

  function idle() {
    if (mousePosition && performance.now() - lastMoveTime >= idleDelay) {
      for (let i = positions.length - 1; i > 0; i--) {
        positions[i] = { ...positions[i - 1] };
      }
      positions[0] = { ...mousePosition };
      trail();
    }

    requestAnimationFrame(idle);
  }

  idle();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initCursorTrail, { once: true });
} else {
  initCursorTrail();
}