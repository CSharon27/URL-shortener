/**
 * Short.ly - Modern URL Shortener Logic
 * Handles theme toggling, URL shortening simulation, dashboard management, and analytics.
 */

// Theme Management
const themeToggleBtn = document.getElementById('theme-toggle');
const htmlElement = document.documentElement;

// Function to set theme
function setTheme(theme) {
    htmlElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    if (themeToggleBtn) {
        themeToggleBtn.innerHTML = theme === 'dark'
            ? '<i class="fas fa-sun"></i>'
            : '<i class="fas fa-moon"></i>';
    }
}

// Initialize theme
const savedTheme = localStorage.getItem('theme') || 'light';
setTheme(savedTheme);

if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        setTheme(currentTheme === 'light' ? 'dark' : 'light');
    });
}

// Data Management (LocalStorage)
const STORAGE_KEY = 'shortly_links';

function getLinks() {
    const links = localStorage.getItem(STORAGE_KEY);
    return links ? JSON.parse(links) : [];
}

function saveLinks(links) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
}

// URL Shortener Utilities
function generateShortId(length = 6) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}

// Toast Notification
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';

    toast.innerHTML = `
        <i class="fas ${icon}"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    // Remove after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Core Function: Shorten URL
function handleShorten(inputElement) {
    const originalUrl = inputElement.value.trim();

    if (!originalUrl) {
        showToast('Please enter a URL', 'error');
        return;
    }

    if (!isValidUrl(originalUrl)) {
        showToast('Please enter a valid URL (include http:// or https://)', 'error');
        return;
    }

    const links = getLinks();

    // Check for duplicates (optional, but good UX)
    /* 
    const existing = links.find(l => l.originalUrl === originalUrl);
    if (existing) {
        showToast('Link already shortened!', 'success');
        // Ideally show the existing link, but for now just notify
        return;
    } 
    */

    const shortId = generateShortId();
    const newLink = {
        id: shortId,
        originalUrl: originalUrl,
        shortUrl: `https://short.ly/${shortId}`, // Simulated domain
        date: new Date().toISOString(),
        clicks: 0,
        deviceStats: { Desktop: 0, Mobile: 0, Tablet: 0 } // Simulated analytics
    };

    links.unshift(newLink); // Add to beginning
    saveLinks(links);

    inputElement.value = ''; // Clear input
    showToast('Link shortened successfully!');

    // If on dashboard, re-render table
    if (window.location.pathname.includes('dashboard.html')) {
        renderDashboard();
    }
}

// Page Specific Logic
document.addEventListener('DOMContentLoaded', () => {

    // 1. Landing Page Logic
    const heroInput = document.getElementById('hero-url-input');
    const heroBtn = document.getElementById('hero-shorten-btn');

    if (heroInput && heroBtn) {
        heroBtn.addEventListener('click', () => handleShorten(heroInput));
        heroInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleShorten(heroInput);
        });
    }

    // 2. Dashboard Logic
    const dashboardInput = document.getElementById('dashboard-url-input');
    const dashboardBtn = document.getElementById('dashboard-shorten-btn');
    const tableBody = document.getElementById('links-body');
    const searchInput = document.getElementById('search-input');
    const clearAllBtn = document.getElementById('clear-all-btn');

    if (tableBody) {
        renderDashboard();

        // Shorten from dashboard
        if (dashboardBtn) {
            dashboardBtn.addEventListener('click', () => handleShorten(dashboardInput));
            dashboardInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') handleShorten(dashboardInput);
            });
        }

        // Search
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                renderDashboard(e.target.value);
            });
        }

        // Clear All
        if (clearAllBtn) {
            clearAllBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to delete all links?')) {
                    saveLinks([]);
                    renderDashboard();
                    showToast('All links cleared');
                }
            });
        }
    }

    // 3. Analytics Logic
    const clicksChartCanvas = document.getElementById('clicksChart');
    if (clicksChartCanvas) {
        renderAnalytics();
    }
});

// Render Dashboard
function renderDashboard(filter = '') {
    const tableBody = document.getElementById('links-body');
    const emptyState = document.getElementById('empty-state');
    if (!tableBody) return;

    const links = getLinks();
    const filteredLinks = links.filter(link =>
        link.originalUrl.toLowerCase().includes(filter.toLowerCase()) ||
        link.shortUrl.toLowerCase().includes(filter.toLowerCase())
    );

    tableBody.innerHTML = '';

    if (filteredLinks.length === 0) {
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    filteredLinks.forEach(link => {
        const tr = document.createElement('tr');
        const date = new Date(link.date).toLocaleDateString();

        tr.innerHTML = `
            <td>
                <span class="original-link" title="${link.originalUrl}">${link.originalUrl}</span>
            </td>
            <td>
                <span class="short-link" onclick="simulateRedirect('${link.id}')">${link.shortUrl}</span>
            </td>
            <td>${date}</td>
            <td id="clicks-${link.id}">${link.clicks}</td>
            <td>
                <button class="action-btn" onclick="copyToClipboard('${link.shortUrl}')" title="Copy">
                    <i class="fas fa-copy"></i>
                </button>
                <button class="action-btn delete" onclick="deleteLink('${link.id}')" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tableBody.appendChild(tr);
    });
}

// Global Actions (exposed to window for onclick)
window.copyToClipboard = async (text) => {
    try {
        await navigator.clipboard.writeText(text);
        showToast('Copied to clipboard!');
    } catch (err) {
        showToast('Failed to copy', 'error');
    }
};

window.deleteLink = (id) => {
    if (!confirm('Are you sure you want to delete this link?')) return;

    const links = getLinks();
    const updatedLinks = links.filter(l => l.id !== id);
    saveLinks(updatedLinks);
    renderDashboard();
    showToast('Link deleted');
};

// Simulate Redirect (Click Counting)
window.simulateRedirect = (id) => {
    const links = getLinks();
    const linkIndex = links.findIndex(l => l.id === id);

    if (linkIndex !== -1) {
        // Increment clicks
        links[linkIndex].clicks++;

        // Randomly assign simulated device type
        const devices = ['Desktop', 'Mobile', 'Tablet'];
        const randomDevice = devices[Math.floor(Math.random() * devices.length)];
        links[linkIndex].deviceStats[randomDevice] = (links[linkIndex].deviceStats[randomDevice] || 0) + 1;

        saveLinks(links);

        // Update UI immediately if on dashboard
        const clickCell = document.getElementById(`clicks-${id}`);
        if (clickCell) clickCell.textContent = links[linkIndex].clicks;

        // Simulate redirect
        showToast(`Redirecting to ${links[linkIndex].originalUrl}...`, 'success');

        // In a real app: window.open(links[linkIndex].originalUrl, '_blank');
        // For demo: Open the original URL in a new tab
        setTimeout(() => {
            window.open(links[linkIndex].originalUrl, '_blank');
        }, 1000); // Small delay to let toast show
    }
};

// Render Analytics
function renderAnalytics() {
    const links = getLinks();

    // Calculate Totals
    const totalLinks = links.length;
    const totalClicks = links.reduce((sum, link) => sum + link.clicks, 0);
    const topLink = links.reduce((prev, current) => (prev.clicks > current.clicks) ? prev : current, { shortUrl: '-', clicks: 0 }); // Fixed initial value

    document.getElementById('total-links').textContent = totalLinks;
    document.getElementById('total-clicks').textContent = totalClicks;
    document.getElementById('top-performer').textContent = topLink.shortUrl !== '-' ? topLink.shortUrl : 'None';
    document.getElementById('top-performer').title = topLink.originalUrl || '';

    // Prepare Data for Charts

    // 1. Clicks Over Time (Simulated - since we don't store click timestamps)
    // We will just show clicks per link for the top 5 links
    const top5Links = [...links].sort((a, b) => b.clicks - a.clicks).slice(0, 5);
    const labels = top5Links.map(l => l.shortUrl.replace('https://short.ly/', ''));
    const data = top5Links.map(l => l.clicks);

    // 2. Device Stats (Aggregated)
    const deviceStats = { Desktop: 0, Mobile: 0, Tablet: 0 };
    links.forEach(link => {
        if (link.deviceStats) {
            deviceStats.Desktop += link.deviceStats.Desktop || 0;
            deviceStats.Mobile += link.deviceStats.Mobile || 0;
            deviceStats.Tablet += link.deviceStats.Tablet || 0;
        }
    });

    // Chart Configs
    const ctxClicks = document.getElementById('clicksChart').getContext('2d');
    const ctxDevices = document.getElementById('deviceChart').getContext('2d');

    // Clicks Chart (Bar)
    new Chart(ctxClicks, {
        type: 'bar',
        data: {
            labels: labels.length ? labels : ['No Data'],
            datasets: [{
                label: 'Clicks',
                data: data.length ? data : [0],
                backgroundColor: 'rgba(99, 102, 241, 0.5)',
                borderColor: '#6366f1',
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: {
            scales: {
                y: { beginAtZero: true }
            },
            responsive: true
        }
    });

    // Devices Chart (Doughnut)
    new Chart(ctxDevices, {
        type: 'doughnut',
        data: {
            labels: ['Desktop', 'Mobile', 'Tablet'],
            datasets: [{
                data: [deviceStats.Desktop, deviceStats.Mobile, deviceStats.Tablet],
                backgroundColor: [
                    '#6366f1', // Indigo
                    '#ec4899', // Pink
                    '#10b981'  // Emerald
                ],
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
}
