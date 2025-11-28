const app = {
    state: {
        view: 'home', // 'home' or 'post'
        currentPostId: null,
        searchQuery: ''
    },

    init() {
        this.cacheDOM();
        this.bindEvents();
        this.render();

        // Handle initial hash
        this.handleRoute();

        // Listen for hash changes
        window.addEventListener('hashchange', () => this.handleRoute());

        // Initialize Dashboard Randomizer
        this.startDashboardSimulation();
    },

    cacheDOM() {
        this.dom = {
            app: document.getElementById('app'),
            searchInput: document.getElementById('search-input'),
            header: document.querySelector('.site-header'),
            launchScreen: document.getElementById('launch-screen'),
            loadingScreen: document.getElementById('loading-screen'),
            mainInterface: document.getElementById('main-interface'),
            progressBar: document.getElementById('progress-bar'),
            bootLog: document.getElementById('boot-log'),
            launchBtn: document.getElementById('launch-btn')
        };
    },

    bindEvents() {
        if (this.dom.searchInput) {
            this.dom.searchInput.addEventListener('input', (e) => {
                this.state.searchQuery = e.target.value.toLowerCase();
                if (this.state.view === 'home') {
                    this.renderList();
                } else {
                    if (this.state.searchQuery.length > 0) {
                        window.location.hash = '';
                    }
                }
            });
        }

        // Launch Button Logic
        if (this.dom.launchBtn) {
            this.dom.launchBtn.addEventListener('click', () => {
                this.startBootSequence();
            });
        }
    },

    startBootSequence() {
        // 1. Hide Launch Screen
        this.dom.launchScreen.style.opacity = '0';
        setTimeout(() => {
            this.dom.launchScreen.style.display = 'none';

            // 2. Show Loading Screen
            this.dom.loadingScreen.style.display = 'flex';
            this.runProgressAnimation();
        }, 1000);
    },

    runProgressAnimation() {
        let progress = 0;
        const totalTime = 3500; // 3.5 seconds
        const intervalTime = 50;
        const increment = 100 / (totalTime / intervalTime);

        const logs = [
            "MOUNTING FILE SYSTEM...",
            "CHECKING INTEGRITY...",
            "LOADING KERNEL...",
            "ESTABLISHING NEURAL LINK...",
            "DECRYPTING ARCHIVES...",
            "ACCESS GRANTED."
        ];

        let logIndex = 0;

        const timer = setInterval(() => {
            progress += increment;
            if (progress >= 100) {
                progress = 100;
                clearInterval(timer);
                this.completeBoot();
            }

            this.dom.progressBar.style.width = `${progress}%`;

            // Add logs occasionally
            if (progress > (logIndex + 1) * (100 / logs.length)) {
                if (logs[logIndex]) {
                    const p = document.createElement('div');
                    p.className = 'log-line';
                    p.innerText = `> ${logs[logIndex]}`;
                    this.dom.bootLog.appendChild(p);
                    this.dom.bootLog.scrollTop = this.dom.bootLog.scrollHeight;
                    logIndex++;
                }
            }

        }, intervalTime);
    },

    completeBoot() {
        setTimeout(() => {
            this.dom.loadingScreen.style.display = 'none';
            this.dom.mainInterface.style.display = 'block';

            // Trigger reflow
            void this.dom.mainInterface.offsetWidth;

            this.dom.mainInterface.classList.add('visible');
        }, 500);
    },

    startDashboardSimulation() {
        setInterval(() => {
            const reactor = document.getElementById('stat-reactor');
            const cpu = document.getElementById('stat-cpu');

            if (reactor) {
                const val = 80 + Math.random() * 10;
                reactor.style.width = `${val}%`;
            }

            if (cpu) {
                const val = 10 + Math.random() * 20;
                cpu.style.width = `${val}%`;
            }
        }, 2000);
    },

    handleRoute() {
        const hash = window.location.hash;
        if (hash.startsWith('#post/')) {
            const id = parseInt(hash.split('/')[1]);
            this.state.view = 'post';
            this.state.currentPostId = id;
        } else {
            this.state.view = 'home';
            this.state.currentPostId = null;
        }
        this.render();
    },

    navigate(route) {
        if (route === 'home') {
            window.location.hash = '';
        } else if (route.startsWith('post/')) {
            window.location.hash = route;
        }
    },

    render() {
        if (this.state.view === 'home') {
            this.renderList();
        } else if (this.state.view === 'post') {
            this.renderPost();
        }
    },

    renderList() {
        const posts = window.blogData.filter(post => {
            const query = this.state.searchQuery;
            return post.title.toLowerCase().includes(query) ||
                post.excerpt.toLowerCase().includes(query) ||
                post.tags.some(tag => tag.includes(query));
        });

        if (posts.length === 0) {
            this.dom.app.innerHTML = `
                <div style="text-align: center; padding-top: 4rem; color: var(--text-secondary);">
                    <p>No posts found matching "${this.state.searchQuery}"</p>
                </div>
            `;
            return;
        }

        const html = `
            <div class="blog-grid">
                ${posts.map(post => `
                    <article class="blog-card" onclick="window.location.hash = '#post/${post.id}'">
                        <div class="card-image">
                            <pre class="ascii-art">${post.asciiArt}</pre>
                        </div>
                        <div class="card-content">
                            <h2 class="blog-title">${this.highlightText(post.title, this.state.searchQuery)}</h2>
                            <span class="blog-date">${post.date}</span>
                        </div>
                    </article>
                `).join('')}
            </div>
        `;

        this.dom.app.innerHTML = html;
    },

    renderPost() {
        const post = window.blogData.find(p => p.id === this.state.currentPostId);

        if (!post) {
            this.dom.app.innerHTML = '<p>Post not found.</p>';
            return;
        }

        const html = `
            <article class="post-detail">
                <a href="#" class="back-link" onclick="history.back(); return false;">
                    ← Back to posts
                </a>
                <header>
                    <span class="post-meta">${post.date} • ${post.tags.join(', ')}</span>
                    <h1 class="post-title">${post.title}</h1>
                </header>
                <div class="post-content">
                    ${post.content}
                </div>
            </article>
        `;

        this.dom.app.innerHTML = html;
        window.scrollTo(0, 0);
    },

    highlightText(text, query) {
        if (!query) return text;
        const regex = new RegExp(`(${query})`, 'gi');
        return text.replace(regex, '<mark style="background-color: #e0e0e0; color: inherit;">$1</mark>');
    }
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
