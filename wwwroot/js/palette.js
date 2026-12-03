// Quick search / command palette (Ctrl+K) and the "/" shortcut

var palette = $('#cmdk');

if (palette) {
    var paletteInput = $('#cmdkInput');
    var paletteList = $('#cmdkList');
    var paletteItems = [];
    var selectedIndex = 0;

    // links on the page that have a data-cmd label
    var pageLinks = [];
    $all('[data-cmd]').forEach(function (link) {
        var icon = link.getAttribute('data-cmd-icon');
        if (!icon) {
            icon = 'arrow-right';
        }
        pageLinks.push({
            group: 'Go to',
            icon: icon,
            label: link.getAttribute('data-cmd'),
            href: link.getAttribute('href')
        });
    });

    var themeAction = {
        group: 'Actions',
        icon: 'moon',
        label: 'Toggle dark mode',
        run: function () {
            $('[data-theme-toggle]').click();
        }
    };

    function buildList() {
        var typed = paletteInput.value.trim();
        var typedLower = typed.toLowerCase();
        var all = pageLinks.concat([themeAction]);

        paletteItems = all.filter(function (item) {
            return typedLower === '' || item.label.toLowerCase().indexOf(typedLower) !== -1;
        });

        if (typed !== '') {
            paletteItems.unshift({
                group: 'Search',
                icon: 'search',
                label: 'Search skills for "' + typed + '"',
                href: palette.getAttribute('data-search') + '?q=' + encodeURIComponent(typed)
            });
        }

        selectedIndex = 0;
        drawList();
    }

    function drawList() {
        paletteList.innerHTML = '';
        var lastGroup = '';

        paletteItems.forEach(function (item, index) {
            if (item.group !== lastGroup) {
                lastGroup = item.group;
                var heading = document.createElement('div');
                heading.className = 'cmdk-group';
                heading.textContent = lastGroup;
                paletteList.appendChild(heading);
            }

            var row = document.createElement('div');
            row.className = 'cmdk-item';
            if (index === selectedIndex) {
                row.className = 'cmdk-item is-sel';
            }
            row.innerHTML = iconHtml(item.icon) + '<span></span><small>&crarr;</small>';
            row.children[1].textContent = item.label;

            row.addEventListener('click', function () {
                chooseItem(item);
            });
            row.addEventListener('mousemove', function () {
                if (selectedIndex !== index) {
                    selectedIndex = index;
                    drawList();
                }
            });
            paletteList.appendChild(row);
        });

        if (paletteItems.length === 0) {
            paletteList.innerHTML = '<div class="cmdk-group">No results</div>';
        }

        var selectedRow = $('.is-sel', paletteList);
        if (selectedRow) {
            selectedRow.scrollIntoView({ block: 'nearest' });
        }
    }

    function chooseItem(item) {
        palette.close();
        if (item.run) {
            item.run();
        } else if (item.href) {
            location.href = item.href;
        }
    }

    function openPalette() {
        if (palette.open) {
            return;
        }
        paletteInput.value = '';
        buildList();
        palette.showModal();
        paletteInput.focus();
    }

    $all('[data-open-cmdk]').forEach(function (button) {
        button.addEventListener('click', function (event) {
            event.preventDefault();
            openPalette();
        });
    });

    paletteInput.addEventListener('input', buildList);
    paletteInput.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            if (selectedIndex < paletteItems.length - 1) {
                selectedIndex++;
            }
            drawList();
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            if (selectedIndex > 0) {
                selectedIndex--;
            }
            drawList();
        } else if (event.key === 'Enter' && paletteItems[selectedIndex]) {
            event.preventDefault();
            chooseItem(paletteItems[selectedIndex]);
        }
    });

    palette.addEventListener('click', function (event) {
        if (event.target === palette) {
            palette.close();
        }
    });

    document.addEventListener('keydown', function (event) {
        var tag = '';
        if (document.activeElement) {
            tag = document.activeElement.tagName;
        }
        var typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
            event.preventDefault();
            openPalette();
        } else if (event.key === '/' && !typing) {
            event.preventDefault();
            if (window.focusSearchBox) {
                window.focusSearchBox();
            } else {
                openPalette();
            }
        }
    });
}
