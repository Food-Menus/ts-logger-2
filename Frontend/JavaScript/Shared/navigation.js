export function initializeNavigation() {
    const currentPage = location.pathname.split("/").pop();

    document.querySelectorAll("[data-page]").forEach(link => {
        const page = link.dataset.page;

        link.classList.toggle("active", page === currentPage);
    });
}

export function navigateTo(page) {
    location.href = page;
}
