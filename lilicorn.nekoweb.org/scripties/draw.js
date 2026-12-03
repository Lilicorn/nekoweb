window.initDrawingPage = function () {
	const canvas = document.getElementById("drawingCanvas");
	if (!canvas) return;

	const ctx = canvas.getContext("2d");
	const brushBtn = document.getElementById("brushBtn");
	const eraserBtn = document.getElementById("eraserBtn");
	const undoBtn = document.getElementById("undoBtn");
	const clearBtn = document.getElementById("clearBtn");
	const brushSize = document.getElementById("brushSize");
	const colorPicker = document.getElementById("colorPicker");
	const sendBtn = document.getElementById("sendBtn");

	let currentTool = "brush"; // 'brush' or 'eraser'

	function resizeCanvas() {
		const rect = canvas.getBoundingClientRect();
		canvas.width = rect.width * devicePixelRatio;
		canvas.height = rect.height * devicePixelRatio;
		ctx.scale(devicePixelRatio, devicePixelRatio);
		ctx.lineCap = "round";
		ctx.lineJoin = "round";
	}
	resizeCanvas(); // have 2 add this twice bc of a bug
	resizeCanvas();

	let isDrawing = false;
	let lastX = 0;
	let lastY = 0;
	const history = [];

	function saveState() {
		history.push(canvas.toDataURL());
		if (history.length > 30) history.shift();
	}

	function getPos(e) {
		const rect = canvas.getBoundingClientRect();
		const clientX = e.touches ? e.touches[0].clientX : e.clientX;
		const clientY = e.touches ? e.touches[0].clientY : e.clientY;
		return {
			x: clientX - rect.left,
			y: clientY - rect.top,
		};
	}

	function startDrawing(e) {
		e.preventDefault();
		isDrawing = true;
		const pos = getPos(e);
		lastX = pos.x;
		lastY = pos.y;
		saveState();
	}

	function draw(e) {
		if (!isDrawing) return;
		e.preventDefault();

		const pos = getPos(e);

		ctx.lineWidth = brushSize.value;
		ctx.lineCap = "round";
		ctx.lineJoin = "round";

		if (currentTool === "eraser") {
			ctx.globalCompositeOperation = "destination-out";
		} else {
			ctx.globalCompositeOperation = "source-over";
			ctx.strokeStyle = colorPicker.value;
		}

		ctx.beginPath();
		ctx.moveTo(lastX, lastY);
		ctx.lineTo(pos.x, pos.y);
		ctx.stroke();

		lastX = pos.x;
		lastY = pos.y;
	}

	function stopDrawing() {
		isDrawing = false;
		ctx.globalCompositeOperation = "source-over"; // reset
	}

	function selectBrush() {
		currentTool = "brush";
		brushBtn.classList.add("active");
		eraserBtn.classList.remove("active");
	}

	function selectEraser() {
		currentTool = "eraser";
		eraserBtn.classList.add("active");
		brushBtn.classList.remove("active");
	}

	// Mouse events
	canvas.addEventListener("mousedown", startDrawing);
	canvas.addEventListener("mousemove", draw);
	canvas.addEventListener("mouseup", stopDrawing);
	canvas.addEventListener("mouseout", stopDrawing);

	// Touch events
	canvas.addEventListener("touchstart", startDrawing, { passive: false });
	canvas.addEventListener("touchmove", draw, { passive: false });
	canvas.addEventListener("touchend", stopDrawing);

	function undoDrawing() {
		if (history.length === 0) return;
		const lastState = history.pop();
		const img = new Image();
		img.onload = () => {
			ctx.globalCompositeOperation = "source-over";
			ctx.clearRect(0, 0, canvas.width, canvas.height);
			ctx.drawImage(
				img,
				0,
				0,
				canvas.width / devicePixelRatio,
				canvas.height / devicePixelRatio,
			);
		};
		img.src = lastState;
	}

	// Clear
	function clearDrawing() {
		saveState();
		ctx.clearRect(0, 0, canvas.width, canvas.height);
	}

	// Send / Download
	function downloadDrawing() {
		const link = document.createElement("a");
		link.download = "my-drawing.png";
		link.href = canvas.toDataURL("image/png");
		link.click();
		alert("Drawing saved!");
	}

	//more event bs
	brushBtn.addEventListener("click", selectBrush);
	eraserBtn.addEventListener("click", selectEraser);
	undoBtn.addEventListener("click", undoDrawing);
	clearBtn.addEventListener("click", clearDrawing);
	sendBtn.addEventListener("click", downloadDrawing);

	window.destroyDrawingPage = function () {
		window.removeEventListener("resize", resizeCanvas);
		canvas.removeEventListener("mousedown", startDrawing);
		canvas.removeEventListener("mousemove", draw);
		canvas.removeEventListener("mouseup", stopDrawing);
		canvas.removeEventListener("mouseout", stopDrawing);
		canvas.removeEventListener("touchstart", startDrawing);
		canvas.removeEventListener("touchmove", draw);
		canvas.removeEventListener("touchend", stopDrawing);
		brushBtn.removeEventListener("click", selectBrush);
		eraserBtn.removeEventListener("click", selectEraser);
		undoBtn.removeEventListener("click", undoDrawing);
		clearBtn.removeEventListener("click", clearDrawing);
		sendBtn.removeEventListener("click", downloadDrawing);

		isDrawing = false;
		history.length = 0;
		ctx.globalCompositeOperation = "source-over";
		delete window.destroyDrawingPage;
	};
};
