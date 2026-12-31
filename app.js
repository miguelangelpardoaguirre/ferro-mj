(() => {
  const PAGE_SIZE = 24;
  const grid = document.querySelector("#product-grid");
  const pagination = document.querySelector("#pagination");
  const count = document.querySelector("#result-count");
  const searchInput = document.querySelector("#search-input");
  const sortSelect = document.querySelector("#sort-select");
  const categoryTabs = Array.from(document.querySelectorAll(".category-tab"));
  const catalogAvailable = Array.isArray(window.CATALOGO);
  const products = catalogAvailable ? window.CATALOGO : [];
  const categoryNames = {
    "herramienta-electrica": "Herramienta eléctrica",
    "herramienta-manual": "Herramienta manual",
    varios: "Varios",
  };
  const categoryOrder = [
    "herramienta-electrica",
    "herramienta-manual",
    "varios",
  ];
  const categoryCounts = products.reduce((counts, product) => {
    counts[product.category] = (counts[product.category] || 0) + 1;
    return counts;
  }, {});

  let activeCategory = "todos";
  let currentPage = 1;
  let query = "";

  const formatPrice = new Intl.NumberFormat("es-CO", {
    maximumFractionDigits: 0,
  });

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };
      return entities[character];
    });
  }

  function getImagePath(reference) {
    const safeReference = String(reference).replace(/[^a-zA-Z0-9_-]/g, "-");
    return `images/${safeReference}.jpg`;
  }

  function getVisibleProducts() {
    const searchText = query.trim().toLocaleLowerCase("es");
    const visibleProducts = products.filter((product) => {
      const matchesCategory =
        activeCategory === "todos" || product.category === activeCategory;
      const matchesSearch =
        searchText === "" ||
        `${product.name} ${product.ref}`.toLocaleLowerCase("es").includes(searchText);
      return matchesCategory && matchesSearch;
    });

    visibleProducts.sort((a, b) => {
      const categoryDifference =
        categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category);
      if (categoryDifference !== 0) return categoryDifference;
      if (sortSelect.value === "name") return a.name.localeCompare(b.name, "es");
      if (sortSelect.value === "price-asc") return a.price - b.price;
      if (sortSelect.value === "price-desc") return b.price - a.price;
      return 0;
    });

    return visibleProducts;
  }

  function renderCards(visibleProducts) {
    const start = (currentPage - 1) * PAGE_SIZE;
    const pageProducts = visibleProducts.slice(start, start + PAGE_SIZE);

    if (pageProducts.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <strong>No encontramos productos</strong>
          Prueba con otra palabra o selecciona una categoría diferente.
        </div>`;
      return;
    }

    let previousCategory = "";
    grid.innerHTML = pageProducts
      .map((product) => {
        const sectionHeading =
          product.category === previousCategory
            ? ""
            : `<div class="product-section-heading"><h3>${String(categoryOrder.indexOf(product.category) + 1).padStart(2, "0")} / ${escapeHtml(categoryNames[product.category] || "Varios")}</h3><span>${(categoryCounts[product.category] || 0).toLocaleString("es-CO")} productos</span></div>`;
        previousCategory = product.category;
        const name = escapeHtml(product.name);
        const ref = escapeHtml(product.ref);
        const imagePath = escapeHtml(getImagePath(product.ref));
        const initials = escapeHtml(
          product.name
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((word) => word[0])
            .join("")
            .toUpperCase(),
        );
        const category = escapeHtml(categoryNames[product.category] || "Varios");
        const priceMultiplier = product.price > 270000 ? 1.2 : 1.25;
        const adjustedPrice = Math.round(product.price * priceMultiplier);

        return `${sectionHeading}
          <article class="product-card">
            <div class="product-image">
              <span class="image-placeholder" aria-hidden="true">${initials}</span>
              <span class="product-category">${category}</span>
              <img src="${imagePath}" alt="${name}" loading="lazy" onerror="this.remove()">
            </div>
            <div class="product-info">
              <p class="product-ref">REF. ${ref}</p>
              <h3 class="product-name">${name}</h3>
              <div class="product-bottom">
                <div>
                  <span class="price-label">Precio de referencia</span>
                  <strong class="product-price">$${formatPrice.format(adjustedPrice)}<span class="price-currency">COP</span></strong>
                </div>
              </div>
            </div>
          </article>`;
      })
      .join("");
  }

  function renderPagination(totalPages) {
    if (totalPages <= 1) {
      pagination.innerHTML = "";
      return;
    }

    const pages = new Set([1, totalPages]);
    for (
      let page = Math.max(1, currentPage - 1);
      page <= Math.min(totalPages, currentPage + 1);
      page += 1
    ) {
      pages.add(page);
    }

    const sortedPages = Array.from(pages).sort((a, b) => a - b);
    let previousPage = 0;
    const pageButtons = sortedPages
      .map((page) => {
        const gap = page - previousPage > 1 ? '<span class="page-ellipsis">…</span>' : "";
        previousPage = page;
        return `${gap}<button class="page-button${page === currentPage ? " is-current" : ""}" type="button" data-page="${page}" aria-label="Página ${page}"${page === currentPage ? ' aria-current="page"' : ""}>${page}</button>`;
      })
      .join("");

    pagination.innerHTML = `
      <button class="page-button" type="button" data-page="${currentPage - 1}" aria-label="Página anterior"${currentPage === 1 ? " disabled" : ""}>←</button>
      ${pageButtons}
      <button class="page-button" type="button" data-page="${currentPage + 1}" aria-label="Página siguiente"${currentPage === totalPages ? " disabled" : ""}>→</button>`;
  }

  function render() {
    if (!catalogAvailable) {
      count.textContent = "No se pudo cargar el catálogo";
      grid.innerHTML = `
        <div class="empty-state">
          <strong>El catálogo no está disponible</strong>
          Verifica que el archivo catalogo.js esté junto a index.html.
        </div>`;
      pagination.innerHTML = "";
      return;
    }

    const visibleProducts = getVisibleProducts();
    const totalPages = Math.ceil(visibleProducts.length / PAGE_SIZE);
    currentPage = Math.min(currentPage, Math.max(totalPages, 1));
    const firstResult = visibleProducts.length
      ? (currentPage - 1) * PAGE_SIZE + 1
      : 0;
    const lastResult = Math.min(currentPage * PAGE_SIZE, visibleProducts.length);

    count.textContent = `${firstResult}–${lastResult} de ${visibleProducts.length.toLocaleString("es-CO")} productos`;
    renderCards(visibleProducts);
    renderPagination(totalPages);
  }

  categoryTabs.forEach((tab) => {
    const category = tab.dataset.category;
    if (category !== "todos" && categoryCounts[category]) {
      tab.textContent = `${tab.textContent} · ${categoryCounts[category].toLocaleString("es-CO")}`;
    }

    tab.addEventListener("click", () => {
      activeCategory = category;
      currentPage = 1;
      categoryTabs.forEach((button) => {
        const selected = button === tab;
        button.classList.toggle("is-active", selected);
        button.setAttribute("aria-pressed", String(selected));
      });
      render();
    });
  });

  searchInput.addEventListener("input", () => {
    query = searchInput.value;
    currentPage = 1;
    render();
  });

  sortSelect.addEventListener("change", () => {
    currentPage = 1;
    render();
  });

  pagination.addEventListener("click", (event) => {
    const button = event.target.closest("[data-page]");
    if (!button || button.disabled) return;
    currentPage = Number(button.dataset.page);
    render();
    document.querySelector("#catalogo").scrollIntoView({ behavior: "smooth" });
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "/" &&
      !["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)
    ) {
      event.preventDefault();
      searchInput.focus();
    }
  });

  render();
})();
