(function () {
    function ready(fn) {
        if (document.readyState !== "loading") {
            fn();
        } else {
            document.addEventListener("DOMContentLoaded", fn);
        }
    }

    function textValue(card) {
        return [
            card.dataset.title || "",
            card.dataset.genre || "",
            card.dataset.region || "",
            card.dataset.year || ""
        ].join(" ").toLowerCase();
    }

    function initMenu() {
        var toggle = document.querySelector("[data-menu-toggle]");
        var menu = document.querySelector("[data-mobile-menu]");
        var search = document.querySelector(".header-search");
        if (!toggle || !menu) {
            return;
        }
        toggle.addEventListener("click", function () {
            menu.classList.toggle("open");
            if (search) {
                search.classList.toggle("open");
            }
        });
    }

    function initHero() {
        var root = document.querySelector("[data-hero]");
        if (!root) {
            return;
        }
        var slides = Array.prototype.slice.call(root.querySelectorAll("[data-hero-slide]"));
        var dots = Array.prototype.slice.call(root.querySelectorAll("[data-hero-dot]"));
        var current = 0;
        var timer = null;
        function show(index) {
            current = (index + slides.length) % slides.length;
            slides.forEach(function (slide, i) {
                slide.classList.toggle("active", i === current);
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle("active", i === current);
            });
        }
        function play() {
            clearInterval(timer);
            timer = setInterval(function () {
                show(current + 1);
            }, 5200);
        }
        dots.forEach(function (dot) {
            dot.addEventListener("click", function () {
                show(Number(dot.dataset.heroDot));
                play();
            });
        });
        show(0);
        play();
    }

    function initFilterAndSort() {
        var input = document.querySelector("[data-filter-input]");
        var list = document.querySelector("[data-card-list]");
        if (!list) {
            return;
        }
        var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-sort]"));
        function cards() {
            return Array.prototype.slice.call(list.children);
        }
        function applyFilter() {
            var value = input ? input.value.trim().toLowerCase() : "";
            cards().forEach(function (card) {
                card.classList.toggle("hidden-by-filter", value && textValue(card).indexOf(value) === -1);
            });
        }
        function sortBy(key) {
            var sorted = cards().sort(function (a, b) {
                if (key === "title") {
                    return (a.dataset.title || "").localeCompare(b.dataset.title || "", "zh-Hans-CN");
                }
                var av = Number(a.dataset[key] || 0);
                var bv = Number(b.dataset[key] || 0);
                return bv - av;
            });
            sorted.forEach(function (card) {
                list.appendChild(card);
            });
            applyFilter();
        }
        if (input) {
            input.addEventListener("input", applyFilter);
        }
        buttons.forEach(function (button) {
            button.addEventListener("click", function () {
                buttons.forEach(function (item) {
                    item.classList.remove("active");
                });
                button.classList.add("active");
                sortBy(button.dataset.sort);
            });
        });
    }

    function cardTemplate(movie) {
        var tags = (movie.tags || []).slice(0, 2).map(function (tag) {
            return "<span>#" + escapeHtml(tag) + "</span>";
        }).join("");
        return "<article class=\"movie-card\" data-title=\"" + escapeHtml(movie.title) + "\" data-genre=\"" + escapeHtml(movie.genre) + "\" data-region=\"" + escapeHtml(movie.region) + "\" data-year=\"" + escapeHtml(movie.year) + "\" data-views=\"" + movie.views + "\" data-likes=\"" + movie.likes + "\">" +
            "<a href=\"" + movie.url + "\" class=\"card-link\" aria-label=\"" + escapeHtml(movie.title) + "\">" +
            "<figure class=\"poster-wrap\"><img src=\"" + movie.cover + "\" alt=\"" + escapeHtml(movie.title) + "\" loading=\"lazy\">" +
            "<figcaption class=\"card-overlay\"><p>" + escapeHtml(movie.oneLine || "") + "</p></figcaption>" +
            "<span class=\"region-badge\">" + escapeHtml(movie.region) + "</span></figure>" +
            "<div class=\"card-body\"><h3>" + escapeHtml(movie.title) + "</h3>" +
            "<p class=\"card-meta\">" + escapeHtml(movie.year) + " · " + escapeHtml(movie.type) + " · " + escapeHtml(movie.category) + "</p>" +
            "<div class=\"card-tags\">" + tags + "</div>" +
            "<div class=\"card-stats\"><span>" + Math.floor(movie.views / 1000) + "k 观看</span><span>" + Math.floor(movie.likes / 1000) + "k 喜欢</span></div>" +
            "</div></a></article>";
    }

    function escapeHtml(value) {
        return String(value || "").replace(/[&<>'"]/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                "'": "&#39;",
                "\"": "&quot;"
            }[char];
        });
    }

    function initSearchPage() {
        var results = document.querySelector("[data-search-results]");
        if (!results || !window.MOVIES) {
            return;
        }
        var params = new URLSearchParams(window.location.search);
        var q = (params.get("q") || "").trim();
        var form = document.querySelector("[data-search-page-form]");
        var heading = document.querySelector("[data-search-heading]");
        var subtitle = document.querySelector("[data-search-subtitle]");
        if (form && q) {
            form.querySelector("input").value = q;
        }
        var terms = document.querySelectorAll("[data-search-term]");
        terms.forEach(function (button) {
            button.addEventListener("click", function () {
                window.location.href = "search.html?q=" + encodeURIComponent(button.dataset.searchTerm || "");
            });
        });
        var source = window.MOVIES.slice();
        var list = source;
        if (q) {
            var lower = q.toLowerCase();
            list = source.filter(function (movie) {
                return [movie.title, movie.region, movie.type, movie.year, movie.genre, (movie.tags || []).join(" ")].join(" ").toLowerCase().indexOf(lower) !== -1;
            });
            if (heading) {
                heading.textContent = "搜索结果";
            }
            if (subtitle) {
                subtitle.textContent = "关键词：“" + q + "”";
            }
        } else {
            list = source.sort(function (a, b) {
                return b.views - a.views;
            }).slice(0, 24);
        }
        results.innerHTML = list.slice(0, 120).map(cardTemplate).join("");
    }

    function startPlayer(video, overlay, source) {
        var loaded = false;
        var hls = null;
        function load() {
            if (loaded) {
                return;
            }
            loaded = true;
            if (window.Hls && window.Hls.isSupported()) {
                hls = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hls.loadSource(source);
                hls.attachMedia(video);
            } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
                video.src = source;
            } else {
                video.src = source;
            }
        }
        function play() {
            load();
            if (overlay) {
                overlay.classList.add("is-hidden");
            }
            var promise = video.play();
            if (promise && typeof promise.catch === "function") {
                promise.catch(function () {
                    if (overlay) {
                        overlay.classList.remove("is-hidden");
                    }
                });
            }
        }
        if (overlay) {
            overlay.addEventListener("click", play);
        }
        video.addEventListener("click", function () {
            if (video.paused) {
                play();
            }
        });
        video.addEventListener("play", function () {
            if (overlay) {
                overlay.classList.add("is-hidden");
            }
        });
        video.addEventListener("pause", function () {
            if (video.currentTime === 0 && overlay) {
                overlay.classList.remove("is-hidden");
            }
        });
        window.addEventListener("beforeunload", function () {
            if (hls) {
                hls.destroy();
            }
        });
    }

    window.initMoviePlayer = function (source) {
        ready(function () {
            var video = document.querySelector("[data-player-video]");
            var overlay = document.querySelector("[data-player-overlay]");
            if (video && source) {
                startPlayer(video, overlay, source);
            }
        });
    };

    ready(function () {
        initMenu();
        initHero();
        initFilterAndSort();
        initSearchPage();
    });
})();
