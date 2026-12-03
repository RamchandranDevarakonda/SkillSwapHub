// SkillSwap Hub - common scripts used on every page

// ---------- small helper functions ----------
function $(selector, parent) {
    if (!parent) {
        parent = document;
    }
    return parent.querySelector(selector);
}

function $all(selector, parent) {
    if (!parent) {
        parent = document;
    }
    return Array.prototype.slice.call(parent.querySelectorAll(selector));
}

function getSaved(key, defaultValue) {
    try {
        var value = localStorage.getItem(key);
        if (value === null) {
            return defaultValue;
        }
        return JSON.parse(value);
    } catch (e) {
        return defaultValue;
    }
}

function setSaved(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
        // storage not available, ignore
    }
}

function iconHtml(name) {
    return '<svg class="ic"><use href="#i-' + name + '"/></svg>';
}

var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- toast messages ----------
function showToast(message, type) {
    if (!type) {
        type = 'success';
    }

    var box = $('.toasts');
    if (!box) {
        box = document.createElement('div');
        box.className = 'toasts';
        box.setAttribute('role', 'status');
        document.body.appendChild(box);
    }

    var iconName = 'check';
    if (type === 'error') {
        iconName = 'x';
    } else if (type === 'info') {
        iconName = 'sparkles';
    }

    var toast = document.createElement('div');
    toast.className = 'toast ' + type;
    toast.innerHTML = '<span class="t-icon">' + iconHtml(iconName) + '</span><span></span>';
    toast.lastChild.textContent = message;
    box.appendChild(toast);

    setTimeout(function () {
        toast.classList.add('out');
        setTimeout(function () {
            toast.remove();
        }, 300);
    }, 3800);
}

// ---------- dark / light theme ----------
var themeButtons = $all('[data-theme-toggle]');
themeButtons.forEach(function (button) {
    button.addEventListener('click', function () {
        var root = document.documentElement;
        var newTheme = 'dark';
        if (root.getAttribute('data-theme') === 'dark') {
            newTheme = 'light';
        }
        root.setAttribute('data-theme', newTheme);
        setSaved('ss-theme', newTheme);
    });
});

// ---------- header shadow, progress bar, back to top ----------
var header = $('.site-header');
var progressBar = $('.scroll-progress i');
var topButton = $('.to-top');

function onPageScroll() {
    var scrolled = window.scrollY;
    var total = document.documentElement.scrollHeight - window.innerHeight;

    if (header) {
        if (scrolled > 8) {
            header.classList.add('is-stuck');
        } else {
            header.classList.remove('is-stuck');
        }
    }

    if (progressBar) {
        var percent = 0;
        if (total > 0) {
            percent = (scrolled / total) * 100;
        }
        progressBar.style.width = percent + '%';
    }

    if (topButton) {
        if (scrolled > 700) {
            topButton.classList.add('is-shown');
        } else {
            topButton.classList.remove('is-shown');
        }
    }
}
window.addEventListener('scroll', onPageScroll);
onPageScroll();

if (topButton) {
    topButton.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ---------- highlight the current page in the menu ----------
var currentPath = location.pathname.toLowerCase();
if (currentPath.length > 1 && currentPath.charAt(currentPath.length - 1) === '/') {
    currentPath = currentPath.substring(0, currentPath.length - 1);
}
$all('.main-nav a, .mobile-nav a').forEach(function (link) {
    var url = new URL(link.href);
    if (url.hash) {
        return;
    }
    var linkPath = url.pathname.toLowerCase();
    if (linkPath.length > 1 && linkPath.charAt(linkPath.length - 1) === '/') {
        linkPath = linkPath.substring(0, linkPath.length - 1);
    }
    if (linkPath === currentPath) {
        link.classList.add('active');
    } else if (linkPath !== '/' && currentPath.indexOf(linkPath) === 0) {
        link.classList.add('active');
    }
});

// ---------- mobile menu ----------
var mobileNav = $('.mobile-nav');
var menuButton = $('.menu-toggle');

function setMobileNav(open) {
    if (!mobileNav) {
        return;
    }
    if (open) {
        mobileNav.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        menuButton.innerHTML = iconHtml('x');
    } else {
        mobileNav.classList.remove('is-open');
        document.body.style.overflow = '';
        menuButton.innerHTML = iconHtml('menu');
    }
    menuButton.setAttribute('aria-expanded', String(open));
}

if (menuButton) {
    menuButton.addEventListener('click', function () {
        setMobileNav(!mobileNav.classList.contains('is-open'));
    });
}
$all('.mobile-nav a').forEach(function (link) {
    link.addEventListener('click', function () {
        setMobileNav(false);
    });
});

// ---------- user dropdown ----------
var userMenu = $('.user-menu');
if (userMenu) {
    var userButton = $('.user-trigger', userMenu);
    userButton.addEventListener('click', function (event) {
        event.stopPropagation();
        userMenu.classList.toggle('is-open');
    });
    document.addEventListener('click', function (event) {
        if (!userMenu.contains(event.target)) {
            userMenu.classList.remove('is-open');
        }
    });
}

document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
        setMobileNav(false);
        if (userMenu) {
            userMenu.classList.remove('is-open');
        }
    }
});

// ---------- avatar colours (based on the name) ----------
var avatarColors = ['#6b4ef0', '#12b3a0', '#ff7a59', '#3f8cff', '#e9559a', '#f5a524', '#7a5af8', '#1fa971'];

function colorForName(name) {
    var total = 0;
    for (var i = 0; i < name.length; i++) {
        total = (total * 31 + name.charCodeAt(i)) >>> 0;
    }
    return avatarColors[total % avatarColors.length];
}

$all('[data-avatar]').forEach(function (avatar) {
    var name = avatar.getAttribute('data-avatar');
    if (!name) {
        name = '?';
    }
    avatar.style.background = colorForName(name);
    if (avatar.textContent.trim() === '') {
        avatar.textContent = name.trim().charAt(0);
    }
});

// ---------- "2 h ago" style dates ----------
function timeAgo(date) {
    var seconds = (Date.now() - date.getTime()) / 1000;
    if (seconds < 45) {
        return 'just now';
    }
    if (seconds < 3600) {
        return Math.round(seconds / 60) + ' min ago';
    }
    if (seconds < 86400) {
        return Math.round(seconds / 3600) + ' h ago';
    }
    if (seconds < 86400 * 7) {
        return Math.round(seconds / 86400) + ' d ago';
    }
    return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

$all('[data-time]').forEach(function (element) {
    var date = new Date(element.getAttribute('data-time'));
    if (!isNaN(date.getTime())) {
        element.textContent = timeAgo(date);
        element.title = date.toLocaleString();
    }
});

// ---------- number counters ----------
function countUp(element) {
    var target = Number(element.getAttribute('data-count'));
    if (reduceMotion || target === 0) {
        element.textContent = target;
        return;
    }
    var start = performance.now();
    var duration = 1100;

    function step(now) {
        var progress = (now - start) / duration;
        if (progress > 1) {
            progress = 1;
        }
        var eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = Math.round(target * eased);
        if (progress < 1) {
            requestAnimationFrame(step);
        }
    }
    requestAnimationFrame(step);
}

// ---------- fade in while scrolling ----------
var revealItems = $all('[data-reveal]');
revealItems.forEach(function (item, index) {
    item.style.setProperty('--d', (index % 6) * 70 + 'ms');
});

function showItem(item) {
    item.classList.add('is-visible');
    $all('[data-count]', item).forEach(countUp);
    if (item.hasAttribute('data-count')) {
        countUp(item);
    }
}

if ('IntersectionObserver' in window && !reduceMotion) {
    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                showItem(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach(function (item) {
        observer.observe(item);
    });
    $all('[data-count]').forEach(function (counter) {
        if (!counter.closest('[data-reveal]')) {
            observer.observe(counter);
        }
    });
} else {
    revealItems.forEach(function (item) {
        item.classList.add('is-visible');
    });
    $all('[data-count]').forEach(countUp);
}

// ---------- home page: changing word in the title ----------
var rotator = $('[data-rotator]');
if (rotator && !reduceMotion) {
    var words = rotator.getAttribute('data-rotator').split('|');
    var wordIndex = 0;
    var wordSpan = rotator.firstElementChild;

    setInterval(function () {
        wordSpan.classList.add('is-out');
        setTimeout(function () {
            wordIndex = wordIndex + 1;
            if (wordIndex >= words.length) {
                wordIndex = 0;
            }
            wordSpan.textContent = words[wordIndex];
            wordSpan.classList.remove('is-out');
        }, 350);
    }, 2400);
}

// ---------- home page: cards move slightly with the mouse ----------
var heroVisual = $('.hero-visual');
var hero = $('.hero');
if (heroVisual && hero && !reduceMotion && window.matchMedia('(hover: hover)').matches) {
    var layers = $all('[data-depth]', heroVisual);
    hero.addEventListener('mousemove', function (event) {
        var box = heroVisual.getBoundingClientRect();
        var x = (event.clientX - (box.left + box.width / 2)) / box.width;
        var y = (event.clientY - (box.top + box.height / 2)) / box.height;
        layers.forEach(function (layer) {
            var depth = Number(layer.getAttribute('data-depth'));
            layer.style.translate = (x * depth * 26) + 'px ' + (y * depth * 26) + 'px';
        });
    });
}

// ---------- home page: example swaps slider ----------
var slider = $('.swap-carousel');
if (slider) {
    var slides = $all('.swap-slide', slider);
    var dotsBox = $('.dots', slider);
    var currentSlide = 0;
    var sliderTimer = null;

    function showSlide(number) {
        currentSlide = number;
        var dots = $all('button', dotsBox);
        for (var i = 0; i < slides.length; i++) {
            if (i === number) {
                slides[i].classList.add('is-active');
                dots[i].classList.add('is-active');
            } else {
                slides[i].classList.remove('is-active');
                dots[i].classList.remove('is-active');
            }
        }
    }

    function startSlider() {
        clearInterval(sliderTimer);
        if (!reduceMotion) {
            sliderTimer = setInterval(function () {
                showSlide((currentSlide + 1) % slides.length);
            }, 6000);
        }
    }

    slides.forEach(function (slide, index) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', 'Show example ' + (index + 1));
        dot.addEventListener('click', function () {
            showSlide(index);
            startSlider();
        });
        dotsBox.appendChild(dot);
    });

    showSlide(0);
    startSlider();
    slider.addEventListener('mouseenter', function () {
        clearInterval(sliderTimer);
    });
    slider.addEventListener('mouseleave', startSlider);
}

// ---------- success / error messages from the server ----------
$all('.alert[data-toast]').forEach(function (alertBox) {
    showToast(alertBox.textContent.trim(), alertBox.getAttribute('data-toast'));
    alertBox.remove();
});

// ---------- "are you sure?" popup for delete buttons ----------
var confirmDialog = $('#confirmDialog');
$all('form[data-confirm]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
        if (form.getAttribute('data-ok') === '1' || !confirmDialog || !confirmDialog.showModal) {
            return;
        }
        event.preventDefault();
        $('#confirmText').textContent = form.getAttribute('data-confirm');
        confirmDialog.showModal();
        $('#confirmYes').onclick = function () {
            form.setAttribute('data-ok', '1');
            confirmDialog.close();
            form.requestSubmit();
        };
    });
});

$all('[data-close-dialog]').forEach(function (button) {
    button.addEventListener('click', function () {
        button.closest('dialog').close();
    });
});

$all('dialog').forEach(function (dialog) {
    dialog.addEventListener('click', function (event) {
        if (event.target === dialog) {
            dialog.close();
        }
    });
});

// ---------- show a spinner on the button after clicking submit ----------
$all('form').forEach(function (form) {
    form.addEventListener('submit', function (event) {
        if (event.defaultPrevented) {
            return;
        }
        var button = event.submitter;
        if (button && !button.closest('[data-no-loading]')) {
            setTimeout(function () {
                button.classList.add('is-loading');
            }, 0);
        }
    });
});

window.addEventListener('pageshow', function () {
    $all('.btn.is-loading').forEach(function (button) {
        button.classList.remove('is-loading');
    });
});
