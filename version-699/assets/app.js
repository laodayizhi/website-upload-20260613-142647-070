(function () {
    function ready(fn) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", fn);
        } else {
            fn();
        }
    }

    function setupMenu() {
        var button = document.querySelector(".menu-button");
        var panel = document.querySelector(".mobile-panel");
        if (!button || !panel) {
            return;
        }
        button.addEventListener("click", function () {
            var open = panel.classList.toggle("open");
            button.setAttribute("aria-expanded", open ? "true" : "false");
            button.textContent = open ? "×" : "☰";
        });
    }

    function setupSearchForms() {
        var forms = document.querySelectorAll(".search-form");
        forms.forEach(function (form) {
            form.addEventListener("submit", function (event) {
                var input = form.querySelector('input[name="q"]');
                if (!input) {
                    return;
                }
                var value = input.value.trim();
                if (!value) {
                    event.preventDefault();
                    window.location.href = "./search.html";
                }
            });
        });
    }

    function setupHero() {
        var slides = Array.prototype.slice.call(document.querySelectorAll(".hero-slide"));
        var dots = Array.prototype.slice.call(document.querySelectorAll(".hero-dot"));
        var next = document.querySelector(".hero-next");
        var prev = document.querySelector(".hero-prev");
        if (!slides.length) {
            return;
        }
        var index = 0;
        var timer = null;

        function show(nextIndex) {
            index = (nextIndex + slides.length) % slides.length;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle("active", slideIndex === index);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle("active", dotIndex === index);
            });
        }

        function start() {
            stop();
            timer = window.setInterval(function () {
                show(index + 1);
            }, 5600);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        if (next) {
            next.addEventListener("click", function () {
                show(index + 1);
                start();
            });
        }
        if (prev) {
            prev.addEventListener("click", function () {
                show(index - 1);
                start();
            });
        }
        dots.forEach(function (dot, dotIndex) {
            dot.addEventListener("click", function () {
                show(dotIndex);
                start();
            });
        });
        var carousel = document.querySelector(".hero-carousel");
        if (carousel) {
            carousel.addEventListener("mouseenter", stop);
            carousel.addEventListener("mouseleave", start);
        }
        show(0);
        start();
    }

    function setupSort() {
        var groups = document.querySelectorAll(".sort-buttons");
        groups.forEach(function (group) {
            var targetId = group.getAttribute("data-sort-target");
            var grid = document.getElementById(targetId);
            if (!grid) {
                return;
            }
            group.querySelectorAll("button[data-sort]").forEach(function (button) {
                button.addEventListener("click", function () {
                    group.querySelectorAll("button").forEach(function (item) {
                        item.classList.remove("active");
                    });
                    button.classList.add("active");
                    var key = button.getAttribute("data-sort");
                    var cards = Array.prototype.slice.call(grid.children);
                    cards.sort(function (a, b) {
                        var av = Number(a.getAttribute("data-" + key) || 0);
                        var bv = Number(b.getAttribute("data-" + key) || 0);
                        return bv - av;
                    });
                    cards.forEach(function (card) {
                        grid.appendChild(card);
                    });
                });
            });
        });
    }

    function setupSearchPage() {
        var input = document.getElementById("site-search-input");
        var results = document.getElementById("search-results");
        if (!input || !results) {
            return;
        }
        var params = new URLSearchParams(window.location.search);
        var initial = params.get("q") || "";
        input.value = initial;
        var cards = Array.prototype.slice.call(results.querySelectorAll(".movie-card"));

        function apply(value) {
            var keyword = value.trim().toLowerCase();
            cards.forEach(function (card) {
                var haystack = [
                    card.getAttribute("data-title"),
                    card.getAttribute("data-region"),
                    card.getAttribute("data-genre"),
                    card.getAttribute("data-tags"),
                    card.getAttribute("data-year")
                ].join(" ").toLowerCase();
                card.classList.toggle("hidden", keyword && haystack.indexOf(keyword) === -1);
            });
        }

        input.addEventListener("input", function () {
            apply(input.value);
        });
        document.querySelectorAll("[data-search-term]").forEach(function (button) {
            button.addEventListener("click", function () {
                input.value = button.getAttribute("data-search-term") || "";
                apply(input.value);
                input.focus();
            });
        });
        apply(initial);
    }

    window.initMoviePlayer = function (url, videoId, coverId) {
        var video = document.getElementById(videoId);
        var cover = document.getElementById(coverId);
        if (!video || !url) {
            return;
        }
        var loaded = false;
        var hls = null;

        function load() {
            if (loaded) {
                return;
            }
            loaded = true;
            if (window.Hls && window.Hls.isSupported()) {
                hls = new window.Hls({ enableWorker: true, lowLatencyMode: true });
                hls.loadSource(url);
                hls.attachMedia(video);
            } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
                video.src = url;
            } else {
                video.src = url;
            }
        }

        function play() {
            load();
            if (cover) {
                cover.classList.add("is-hidden");
            }
            var promise = video.play();
            if (promise && typeof promise.catch === "function") {
                promise.catch(function () {});
            }
        }

        if (cover) {
            cover.addEventListener("click", play);
        }
        video.addEventListener("play", function () {
            if (cover) {
                cover.classList.add("is-hidden");
            }
        });
        video.addEventListener("click", function () {
            if (video.paused) {
                play();
            }
        });
        window.addEventListener("beforeunload", function () {
            if (hls) {
                hls.destroy();
            }
        });
    };

    ready(function () {
        setupMenu();
        setupSearchForms();
        setupHero();
        setupSort();
        setupSearchPage();
    });
})();
