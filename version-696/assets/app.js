(function () {
    function ready(callback) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', callback);
        } else {
            callback();
        }
    }

    function normalize(value) {
        return String(value || '').trim().toLowerCase();
    }

    function setupMenu() {
        var button = document.querySelector('[data-menu-toggle]');
        var menu = document.querySelector('[data-mobile-menu]');
        if (!button || !menu) {
            return;
        }
        button.addEventListener('click', function () {
            menu.classList.toggle('is-open');
        });
    }

    function setupSearchForms() {
        var forms = document.querySelectorAll('.js-search-form');
        forms.forEach(function (form) {
            form.addEventListener('submit', function (event) {
                event.preventDefault();
                var input = form.querySelector('input[name="q"]');
                var query = input ? input.value.trim() : '';
                var target = form.getAttribute('action') || './search.html';
                window.location.href = query ? target + '?q=' + encodeURIComponent(query) : target;
            });
        });
    }

    function setupHero() {
        var root = document.querySelector('[data-hero]');
        if (!root) {
            return;
        }
        var slides = Array.prototype.slice.call(root.querySelectorAll('.hero-slide'));
        var dots = Array.prototype.slice.call(root.querySelectorAll('[data-hero-dot]'));
        var prev = root.querySelector('[data-hero-prev]');
        var next = root.querySelector('[data-hero-next]');
        var active = 0;
        var timer = null;

        function show(index) {
            if (!slides.length) {
                return;
            }
            active = (index + slides.length) % slides.length;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle('is-active', slideIndex === active);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle('is-active', dotIndex === active);
            });
        }

        function play() {
            window.clearInterval(timer);
            timer = window.setInterval(function () {
                show(active + 1);
            }, 6200);
        }

        dots.forEach(function (dot) {
            dot.addEventListener('click', function () {
                show(Number(dot.getAttribute('data-hero-dot')) || 0);
                play();
            });
        });

        if (prev) {
            prev.addEventListener('click', function () {
                show(active - 1);
                play();
            });
        }

        if (next) {
            next.addEventListener('click', function () {
                show(active + 1);
                play();
            });
        }

        show(0);
        play();
    }

    function setupFilters() {
        var sections = document.querySelectorAll('[data-filter-section]');
        sections.forEach(function (section) {
            var input = section.querySelector('.js-filter-input');
            var select = section.querySelector('.js-filter-select');
            var cards = Array.prototype.slice.call(section.querySelectorAll('.movie-card'));
            var empty = section.querySelector('[data-empty-state]');

            function apply() {
                var keyword = normalize(input ? input.value : '');
                var year = normalize(select ? select.value : '');
                var visible = 0;
                cards.forEach(function (card) {
                    var searchText = normalize(card.getAttribute('data-search'));
                    var cardYear = normalize(card.getAttribute('data-year'));
                    var matchedKeyword = !keyword || searchText.indexOf(keyword) !== -1;
                    var matchedYear = !year || cardYear === year;
                    var matched = matchedKeyword && matchedYear;
                    card.style.display = matched ? '' : 'none';
                    if (matched) {
                        visible += 1;
                    }
                });
                if (empty) {
                    empty.classList.toggle('is-visible', visible === 0);
                }
            }

            if (input) {
                input.addEventListener('input', apply);
            }
            if (select) {
                select.addEventListener('change', apply);
            }

            var params = new URLSearchParams(window.location.search);
            var query = params.get('q');
            if (query && input && input.hasAttribute('data-main-search')) {
                input.value = query;
            }
            apply();
        });
    }

    window.initMoviePlayer = function (videoUrl) {
        var video = document.getElementById('movieVideo');
        var start = document.getElementById('playerStart');
        if (!video || !videoUrl) {
            return;
        }
        var prepared = false;
        var hls = null;

        function hideStart() {
            if (start) {
                start.classList.add('is-hidden');
            }
        }

        function prepare() {
            if (prepared) {
                return;
            }
            prepared = true;
            if (window.Hls && window.Hls.isSupported()) {
                hls = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hls.loadSource(videoUrl);
                hls.attachMedia(video);
                hls.on(window.Hls.Events.ERROR, function (eventName, data) {
                    if (data && data.fatal) {
                        video.pause();
                    }
                });
            } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = videoUrl;
            } else {
                video.src = videoUrl;
            }
        }

        function play() {
            prepare();
            hideStart();
            var request = video.play();
            if (request && typeof request.catch === 'function') {
                request.catch(function () {
                    if (start) {
                        start.classList.remove('is-hidden');
                    }
                });
            }
        }

        if (start) {
            start.addEventListener('click', play);
        }
        video.addEventListener('click', function () {
            if (video.paused) {
                play();
            }
        });
        video.addEventListener('play', hideStart);
        window.addEventListener('beforeunload', function () {
            if (hls) {
                hls.destroy();
            }
        });
    };

    ready(function () {
        setupMenu();
        setupSearchForms();
        setupHero();
        setupFilters();
    });
}());
