document.addEventListener('DOMContentLoaded', () => {
    const linksGrid = document.getElementById('links-grid');
    const toggleButtons = document.querySelectorAll('.toggle-button');
    let currentFilter = 'executores';
    let allLinks = [];

    const loadLinks = async () => {
        try {
            const response = await fetch('/api/links');
            allLinks = await response.json();

            if (allLinks.length === 0) {
                linksGrid.innerHTML = '<p class="empty-msg">Em breve novos links.</p>';
                return;
            }

            filterAndRenderLinks();
        } catch (error) {
            console.error('Erro ao carregar links:', error);
            linksGrid.innerHTML = '<p class="empty-msg">Erro ao carregar links. Tente novamente mais tarde.</p>';
        }
    };

    const filterAndRenderLinks = () => {
        // Filter by category based on current selection
        const filteredLinks = allLinks.filter(link => {
            const category = link.categoria.toLowerCase();
            if (currentFilter === 'executores') {
                return category.includes('executor') || category.includes('execut');
            } else if (currentFilter === 'scripts') {
                return category.includes('script') || !category.includes('executor');
            }
            return true;
        });

        if (filteredLinks.length === 0) {
            linksGrid.innerHTML = '<p class="empty-msg">Nenhum link encontrado nesta categoria.</p>';
            return;
        }

        // Ordenar por destaque primeiro
        filteredLinks.sort((a, b) => (b.destaque === a.destaque) ? 0 : b.destaque ? 1 : -1);

        linksGrid.innerHTML = filteredLinks.map(link => `
            <div class="card">
                ${link.destaque ? '<span class="destaque-badge">Destaque</span>' : ''}
                <img src="${link.imagem || 'https://via.placeholder.com/300x180?text=Sky+Lands'}" alt="${link.nome}" class="card-img">
                <div class="card-content">
                    <div class="card-category">${link.categoria}</div>
                    <h3 class="card-title">${link.nome}</h3>
                    <p class="card-desc">${link.descricao}</p>
                    <a href="${link.url}" target="_blank" class="btn-access">Acessar</a>
                </div>
            </div>
        `).join('');
    };

    // Toggle button functionality
    toggleButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons
            toggleButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            button.classList.add('active');
            // Update current filter
            currentFilter = button.dataset.type;
            // Re-render links with new filter
            filterAndRenderLinks();
        });
    });

    loadLinks();
});
