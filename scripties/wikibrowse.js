window.initWikiPage = function () {
	const allOCs = [...document.querySelectorAll(".oc-card")];
	const wikiResults = document.querySelector("#wikiresults");
	const search = document.querySelector("#wikisearch");

	function filtering() {
		const query = search.value.trim().toLowerCase();
		const filtered = allOCs.filter((card) =>
			(card.dataset.tag || "").toLowerCase().includes(query),
		);

		wikiResults.innerHTML = "";
		filtered.forEach((card) => wikiResults.appendChild(card));
	}

	search.addEventListener("input", filtering);

	window.destroyWikiPage = function () {
		delete window.destroyWikiPage;
	};
}