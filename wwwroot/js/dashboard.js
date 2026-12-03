// Dashboard, requests page and admin page scripts

// ---------- donut chart ----------
$all('[data-donut]').forEach(function (donut) {
    var parts = donut.getAttribute('data-donut').split(',');
    var values = [];
    var total = 0;

    parts.forEach(function (part) {
        var pieces = part.split(':');
        values.push({ color: pieces[0], count: Number(pieces[1]) });
        total = total + Number(pieces[1]);
    });

    if (total === 0) {
        return;
    }

    var circumference = 2 * Math.PI * 58;
    var offset = 0;
    var svg = $('svg', donut);

    values.forEach(function (item) {
        var length = (item.count / total) * circumference;
        if (length === 0) {
            return;
        }

        var circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', 75);
        circle.setAttribute('cy', 75);
        circle.setAttribute('r', 58);
        circle.style.stroke = item.color;
        circle.style.strokeDasharray = '0 ' + circumference;
        circle.style.strokeDashoffset = -offset;
        svg.appendChild(circle);

        // wait a moment so the animation can run
        setTimeout(function () {
            circle.style.strokeDasharray = Math.max(length - 4, 1) + ' ' + circumference;
        }, 50);

        offset = offset + length;
    });
});

// ---------- progress bars (width comes from data-w) ----------
var bars = $all('[data-w]');
if ('IntersectionObserver' in window) {
    var barObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.style.width = entry.target.getAttribute('data-w') + '%';
                barObserver.unobserve(entry.target);
            }
        });
    });
    bars.forEach(function (bar) {
        barObserver.observe(bar);
    });
} else {
    bars.forEach(function (bar) {
        bar.style.width = bar.getAttribute('data-w') + '%';
    });
}

// ---------- requests page: Incoming / Sent tabs ----------
$all('[data-tabs]').forEach(function (tabs) {
    var tabButtons = $all('[data-tab]', tabs);
    var panes = $all('[data-pane]');

    function openTab(name) {
        tabButtons.forEach(function (button) {
            button.classList.toggle('is-active', button.getAttribute('data-tab') === name);
        });
        panes.forEach(function (pane) {
            pane.hidden = pane.getAttribute('data-pane') !== name;
        });
        history.replaceState(null, '', '#' + name);
    }

    tabButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            openTab(button.getAttribute('data-tab'));
        });
    });

    var fromAddress = location.hash.substring(1);
    var startTab = tabButtons[0].getAttribute('data-tab');
    tabButtons.forEach(function (button) {
        if (button.getAttribute('data-tab') === fromAddress) {
            startTab = fromAddress;
        }
    });
    openTab(startTab);
});

// ---------- requests page: filter by status ----------
$all('[data-status-filter]').forEach(function (filterBar) {
    var pane = filterBar.closest('[data-pane]');
    var statusButtons = $all('[data-status]', filterBar);

    statusButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            var wanted = button.getAttribute('data-status');

            statusButtons.forEach(function (other) {
                other.classList.toggle('is-active', other === button);
            });

            var shownCount = 0;
            $all('.req', pane).forEach(function (row) {
                var show = wanted === 'all' || row.getAttribute('data-status') === wanted;
                row.hidden = !show;
                if (show) {
                    shownCount++;
                }
            });

            var emptyMessage = $('.filter-empty', pane);
            if (emptyMessage) {
                emptyMessage.hidden = shownCount > 0;
            }
        });
    });
});

// ---------- admin page: filter the members table ----------
var tableFilter = $('[data-table-filter]');
if (tableFilter) {
    tableFilter.addEventListener('input', function () {
        var text = tableFilter.value.toLowerCase();
        $all('table.data tbody tr').forEach(function (row) {
            row.hidden = row.textContent.toLowerCase().indexOf(text) === -1;
        });
    });
}
