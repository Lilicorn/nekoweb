window.initBlogPage = function () {
	const form = document.getElementById("askForm");
	const modal = document.getElementById("askModal");

	if (!form || !modal) {
		throw new Error("Blog section is missing its ask box elements.");
	}

	const shh = document.querySelector("#searchbar");
	let allposts = [];

	function handleMessage(event) {
		if (event.origin !== "https://arpilmyroomim.neocities.org") return;
		if (!event.data || event.data.type !== "POSTS_DATA") return;

		allposts = event.data.posts;

		getposts();
	}

	function handleSearchInput() {
		getposts();
	}

	const parser = new DOMParser();

	function getposts() {
		const query = shh?.value.trim().toLowerCase() || "";

		const filteredPosts = allposts.filter((post) => {
			if (!query) return true;

			const oldTags = Array.isArray(post.tags)
				? post.tags
				: typeof post.tags === "string"
					? post.tags.split(",")
					: [];

			let truedat1 = oldTags.some((tag) =>
				tag.trim().toLowerCase().includes(query),
			);

			const doc = parser.parseFromString(
				post.htmlContent || "",
				"text/html",
			);
			const tagsText = Array.from(
				doc.querySelectorAll(".content .tags, .tags"),
			)
				.map((el) => el.textContent || "")
				.join(" ")
				.toLowerCase();

			let truedat2 = tagsText.includes(query);

			return truedat1 || truedat2;
		});

		displayPosts(filteredPosts);
	}

	function formatTags(tags) {
		if (!tags) return "";
		if (Array.isArray(tags)) return tags.join(", ");
		if (typeof tags === "string") return tags;
		return "";
	}

	function displayPosts(posts) {
		const container = document.getElementById("postcontainer");
		if (!container) return;

		if (!posts || posts.length === 0) {
			container.textContent = "no posts yet :(";
			return;
		}

		container.innerHTML = posts
			.map(
				(post) => `
      <div class="post">
        <h2>${post.title}</h2>
        <div class="content">${post.htmlContent || ""}</div>
        <div class="date">${post.postDate ? new Date(post.postDate).toLocaleString() : ""}</div>
        <div class="tags">${formatTags(post.tags)}</div>
      </div>
    `,
			)
			.join("");
	}

	function handleSubmit(event) {
		event.preventDefault();

		const username = form.username.value.trim() || "anon";
		const message = form.message.value.trim();
		if (!message) return;

		const iframe = document.querySelector(".blog-embed");
		if (!iframe) {
			console.error("No blog embed iframe found");
			return;
		}

		iframe.contentWindow.postMessage(
			{
				type: "ASK_FUNCTION",
				payload: { username, message },
			},
			"https://arpilmyroomim.neocities.org",
		);

		form.message.value = "";
	}

	function closeOnBackdrop(event) {
		if (event.target === modal) {
			modal.style.display = "none";
		}
	}

	window.addEventListener("message", handleMessage);
	form.addEventListener("submit", handleSubmit);
	modal.addEventListener("click", closeOnBackdrop);
	shh?.addEventListener("input", handleSearchInput);

	window.openAskBox = function () {
		modal.style.display = "block";
	};
	window.closeAskBox = function () {
		modal.style.display = "none";
	};
	window.destroyBlogPage = function () {
		window.removeEventListener("message", handleMessage);
		form.removeEventListener("submit", handleSubmit);
		modal.removeEventListener("click", closeOnBackdrop);
		shh?.removeEventListener("input", handleSearchInput);
		delete window.openAskBox;
		delete window.closeAskBox;
		delete window.destroyBlogPage;
	};
};
