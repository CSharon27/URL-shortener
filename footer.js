// Footer Component
const footerHTML = `
<footer style="background: var(--header-bg); padding: 3rem 0; margin-top: auto; border-top: 1px solid var(--card-border);">
    <div class="container" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 2rem;">
        <div>
            <h3 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 1rem; background: linear-gradient(to right, var(--primary-color), var(--secondary-color)); -webkit-background-clip: text; background-clip: text; color: transparent;">Short.ly</h3>
            <p style="color: var(--text-muted);">Simplifying your links, expanding your reach.</p>
        </div>
        <div>
            <h4 style="font-weight: 600; margin-bottom: 1rem;">Product</h4>
            <ul style="color: var(--text-muted); display: flex; flex-direction: column; gap: 0.5rem;">
                <li><a href="index.html">Home</a></li>
                <li><a href="dashboard.html">Dashboard</a></li>
                <li><a href="analytics.html">Analytics</a></li>
            </ul>
        </div>
        <div>
            <h4 style="font-weight: 600; margin-bottom: 1rem;">Legal</h4>
            <ul style="color: var(--text-muted); display: flex; flex-direction: column; gap: 0.5rem;">
                <li><a href="#">Privacy Policy</a></li>
                <li><a href="#">Terms of Service</a></li>
            </ul>
        </div>
        <div>
            <h4 style="font-weight: 600; margin-bottom: 1rem;">Connect</h4>
            <div style="display: flex; gap: 1rem; font-size: 1.25rem; color: var(--text-muted);">
                <a href="#"><i class="fab fa-twitter"></i></a>
                <a href="#"><i class="fab fa-github"></i></a>
                <a href="#"><i class="fab fa-linkedin"></i></a>
            </div>
        </div>
    </div>
    <div class="container" style="text-align: center; margin-top: 3rem; color: var(--text-muted); font-size: 0.875rem;">
        &copy; ${new Date().getFullYear()} Short.ly. All rights reserved.
    </div>
</footer>
`;

// Inject footer before closing body tag
document.body.insertAdjacentHTML('beforeend', footerHTML);
