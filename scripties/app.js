// popup stuff
//localStorage.clear();

let noshow = localStorage.getItem("noshow") === "true";
console.log(noshow);

window.addEventListener("noshow-changed", (e) => {
	noshow = e.detail.checked;
	localStorage.setItem("noshow", String(noshow));
});

if (!noshow) {
	const layer = document.querySelector(".darkness");
	const mobile = window.matchMedia("(max-width: 768px)");
	window.addEventListener("popup-removed", manageDarkness);
	const popupContainer = document.getElementById("popup-container");

	setTimeout(function () {
		popupContainer.hidden = false;
		layer.style.zIndex = 9000;
		manageDarkness();
	}, 2000);

	function manageDarkness() {
		const popups = document.querySelectorAll(".popup");
		if (popups.length == 0) layer.style.height = "0";
		else layer.style.height = "100%";
	}

	window.addEventListener("DOMContextLoaded", manageDarkness);
}

//popup handlers
document.addEventListener("click", (e) => {
	if (e.target.closest(".removex")) {
		e.target.closest(".popup").remove();
		window.dispatchEvent(
			new CustomEvent("popup-removed", {
				bubbles: true,
				composed: true,
			}),
		);
	}
});
document.addEventListener("click", (e) => {
	if (e.target.closest(".collapse_")) {
		e.target.closest(".popup").classList.toggle("closed");
	}
});

// navbar shit
// >>>

const section = document.getElementById("page-content");
const pageFiles = {
	home: "./pages/home.html",
	blog: "./pages/blog.html",
	projects: "./pages/projects.html",
	shrines: "./pages/shrines.html",
	drawing: "https://lilicorn.straw.page/draw",
	wikilanding: "./pages/wikilanding.html",
};
let blogScriptPromise;
let drawingScriptPromise;
let wikiScriptPromise;
let currentRequest = 0;

async function loadPage(page) {
	const file = pageFiles[page];

	if (typeof file !== "string") {
		window.location.assign("./not_found.html");
		return;
	}

	const requestId = ++currentRequest;

	if (typeof window.destroyBlogPage === "function") {
		window.destroyBlogPage();
	}
	if (typeof window.destroyDrawingPage === "function") {
		window.destroyWikiPage();
	}

	try {
		const response = await fetch(file);
		if (response.status === 404) {
			window.location.assign("./not_found.html");
			return;
		}

		if (!response.ok) {
			throw new Error(
				`Page request failed (${response.status}): ${file}`,
			);
		}
		// popup stuff
		//localStorage.clear();

		let noshow = localStorage.getItem("noshow") === "true";
		console.log(noshow);

		window.addEventListener("noshow-changed", (e) => {
			noshow = e.detail.checked;
			localStorage.setItem("noshow", String(noshow));
		});

		if (!noshow) {
			const layer = document.querySelector(".darkness");
			const mobile = window.matchMedia("(max-width: 768px)");
			window.addEventListener("popup-removed", manageDarkness);
			const popupContainer = document.getElementById("popup-container");

			setTimeout(function () {
				popupContainer.hidden = false;
				layer.style.zIndex = 9000;
				manageDarkness();
			}, 2000);

			function manageDarkness() {
				const popups = document.querySelectorAll(".popup");
				if (popups.length == 0) layer.style.height = "0";
				else layer.style.height = "100%";
			}

			window.addEventListener("DOMContextLoaded", manageDarkness);
		}

		//popup handlers
		document.addEventListener("click", (e) => {
			if (e.target.closest(".removex")) {
				e.target.closest(".popup").remove();
				window.dispatchEvent(
					new CustomEvent("popup-removed", {
						bubbles: true,
						composed: true,
					}),
				);
			}
		});
		document.addEventListener("click", (e) => {
			if (e.target.closest(".collapse_")) {
				e.target.closest(".popup").classList.toggle("closed");
			}
		});

		// navbar shit
		// >>>

		const section = document.getElementById("page-content");
		const pageFiles = {
			home: "./pages/home.html",
			blog: "./pages/blog.html",
			projects: "./pages/projects.html",
			shrines: "./pages/shrines.html",
			drawing: "https://lilicorn.straw.page/draw",
			wikilanding: "./pages/wikilanding.html",
		};
		let blogScriptPromise;
		let drawingScriptPromise;
		let wikiScriptPromise;
		let currentRequest = 0;

		async function loadPage(page) {
			const file = pageFiles[page];

			if (typeof file !== "string") {
				window.location.assign("./not_found.html");
				return;
			}

			if (
				new URL(file, window.location.href).origin !==
				window.location.origin
			) {
				window.location.assign(file);
				return;
			}

			const requestId = ++currentRequest;

			if (typeof window.destroyBlogPage === "function") {
				window.destroyBlogPage();
			}
			if (typeof window.destroyDrawingPage === "function") {
				window.destroyWikiPage();
			}

			try {
				const response = await fetch(file);
				if (response.status === 404) {
					window.location.assign("./not_found.html");
					return;
				}

				if (!response.ok) {
					throw new Error(
						`Page request failed (${response.status}): ${file}`,
					);
				}

				const content = await response.text();
				if (requestId !== currentRequest) return;

				section.innerHTML = content;

				if (page === "blog") {
					await loadBlogScript();
					if (requestId !== currentRequest) return;
					window.initBlogPage();
				} else if (page === "wikilanding") {
					await loadWikiScript();
					if (requestId !== currentRequest) return;
					window.initWikiPage();
				}
			} catch (error) {
				if (requestId !== currentRequest) return;
				section.textContent = "page load error... yikes";
			}
		}

		document.querySelector("nav").addEventListener("click", (event) => {
			const link = event.target.closest("a[data-page]");
			if (!link) return;

			const file = pageFiles[link.dataset.page];
			if (
				typeof file === "string" &&
				new URL(file, window.location.href).origin !==
					window.location.origin
			) {
				event.preventDefault();
				window.location.assign(file);
				return;
			}

			event.preventDefault();
			window.history.pushState(null, "", link.href);
			loadPage(link.dataset.page);
		});

		function loadBlogScript() {
			if (typeof window.initBlogPage === "function") {
				return Promise.resolve();
			}

			if (!blogScriptPromise) {
				blogScriptPromise = new Promise((resolve, reject) => {
					const script = document.createElement("script");
					script.src = "./scripties/blog.js";
					script.onload = resolve;
					script.onerror = () => {
						blogScriptPromise = null;
						reject(
							new Error(
								`Could not load blog script: ${script.src}`,
							),
						);
					};
					document.body.appendChild(script);
				});
			}

			return blogScriptPromise;
		}

		function loadWikiScript() {
			if (typeof window.initWikiPage === "function") {
				return Promise.resolve();
			}

			if (!wikiScriptPromise) {
				wikiScriptPromise = new Promise((resolve, reject) => {
					const script = document.createElement("script");
					script.src = "./scripties/wikibrowse.js";
					script.onload = resolve;
					script.onerror = () => {
						wikiScriptPromise = null;
						reject(
							new Error(
								`Could not load wiki script: ${script.src}`,
							),
						);
					};
					document.body.appendChild(script);
				});
			}

			return wikiScriptPromise;
		}

		window.addEventListener("popstate", () =>
			loadPage(
				new URLSearchParams(window.location.search).get("page") ||
					"home",
			),
		);

		loadPage(
			new URLSearchParams(window.location.search).get("page") || "home",
		);

		const content = await response.text();
		if (requestId !== currentRequest) return;

		section.innerHTML = content;

		if (page === "blog") {
			await loadBlogScript();
			if (requestId !== currentRequest) return;
			window.initBlogPage();
		} else if (page === "wikilanding") {
			await loadWikiScript();
			if (requestId !== currentRequest) return;
			window.initWikiPage();
		}
	} catch (error) {
		if (requestId !== currentRequest) return;
		section.textContent = "page load error... yikes";
	}
}

document.querySelector("nav").addEventListener("click", (event) => {
	const link = event.target.closest("a[data-page]");

	event.preventDefault();
	window.history.pushState(null, "", link.href);
	loadPage(link.dataset.page);
});

function loadBlogScript() {
	if (typeof window.initBlogPage === "function") {
		return Promise.resolve();
	}

	if (!blogScriptPromise) {
		blogScriptPromise = new Promise((resolve, reject) => {
			const script = document.createElement("script");
			script.src = "./scripties/blog.js";
			script.onload = resolve;
			script.onerror = () => {
				blogScriptPromise = null;
				reject(new Error(`Could not load blog script: ${script.src}`));
			};
			document.body.appendChild(script);
		});
	}

	return blogScriptPromise;
}

function loadWikiScript() {
	if (typeof window.initWikiPage === "function") {
		return Promise.resolve();
	}

	if (!wikiScriptPromise) {
		wikiScriptPromise = new Promise((resolve, reject) => {
			const script = document.createElement("script");
			script.src = "./scripties/wikibrowse.js";
			script.onload = resolve;
			script.onerror = () => {
				wikiScriptPromise = null;
				reject(new Error(`Could not load wiki script: ${script.src}`));
			};
			document.body.appendChild(script);
		});
	}

	return wikiScriptPromise;
}

window.addEventListener("popstate", () =>
	loadPage(new URLSearchParams(window.location.search).get("page") || "home"),
);

loadPage(new URLSearchParams(window.location.search).get("page") || "home");
