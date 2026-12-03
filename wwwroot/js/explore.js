// Explore page: search, filters, sorting, saved skills and the request popup

var listingGrid = $('#listingGrid');

if (listingGrid) {
    var PAGE_SIZE = 9;
    var cards = $all('.l-card', listingGrid);

    // read the starting values from the web address (?q=...&type=...&category=...)
    var params = new URLSearchParams(location.search);
    var filters = {
        search: params.get('q') || '',
        type: params.get('type') || '',
        category: params.get('category') || '',
        level: '',
        sort: 'new',
        savedOnly: false,
        view: getSaved('ss-view', 'grid'),
        shown: PAGE_SIZE
    };

    var savedIds = getSaved('ss-favs', []);

    var searchInput = $('#fQ');
    var clearButton = $('#fClear');
    var levelSelect = $('#fLevel');
    var sortSelect = $('#fSort');
    var countText = $('#resultCount');
    var loadMoreButton = $('#loadMore');
    var emptyBox = $('#emptyState');
    var savedChip = $('#savedChip');
    var savedCount = $('#savedN');
    var resetWrap = $('#resetWrap');

    // prepare the text and date of every card once
    cards.forEach(function (card) {
        var descEl = $('.desc', card);
        var description = '';
        if (descEl) {
            description = descEl.textContent;
        }
        var text = card.getAttribute('data-name') + ' ' + (card.getAttribute('data-category') || '') + ' ' + card.getAttribute('data-owner') + ' ' + description;
        card.searchText = text.toLowerCase();
        card.dateValue = new Date(card.getAttribute('data-date')).getTime() || 0;
    });

    function isSaved(id) {
        return savedIds.indexOf(id) !== -1;
    }

    function cardMatches(card) {
        var words = filters.search.trim().toLowerCase().split(/\s+/);
        for (var i = 0; i < words.length; i++) {
            if (words[i] !== '' && card.searchText.indexOf(words[i]) === -1) {
                return false;
            }
        }
        if (filters.type !== '' && card.getAttribute('data-type') !== filters.type) {
            return false;
        }
        if (filters.category !== '') {
            var cardCategory = (card.getAttribute('data-category') || '').toLowerCase();
            if (cardCategory !== filters.category.toLowerCase()) {
                return false;
            }
        }
        if (filters.level !== '' && card.getAttribute('data-level') !== filters.level) {
            return false;
        }
        if (filters.savedOnly && !isSaved(card.getAttribute('data-id'))) {
            return false;
        }
        return true;
    }

    function sortCards(a, b) {
        if (filters.sort === 'old') {
            return a.dateValue - b.dateValue;
        }
        if (filters.sort === 'az') {
            return a.getAttribute('data-name').localeCompare(b.getAttribute('data-name'));
        }
        return b.dateValue - a.dateValue;
    }

    function updateAddressBar() {
        var p = new URLSearchParams();
        if (filters.search) {
            p.set('q', filters.search);
        }
        if (filters.type) {
            p.set('type', filters.type);
        }
        if (filters.category) {
            p.set('category', filters.category);
        }
        var query = p.toString();
        if (query !== '') {
            query = '?' + query;
        }
        history.replaceState(null, '', location.pathname + query);
    }

    function showCards(resetPage) {
        if (resetPage) {
            filters.shown = PAGE_SIZE;
        }

        var matching = cards.filter(cardMatches);
        matching.sort(sortCards);

        cards.forEach(function (card) {
            card.hidden = true;
        });

        for (var i = 0; i < matching.length; i++) {
            listingGrid.appendChild(matching[i]);
            if (i < filters.shown) {
                matching[i].hidden = false;
                matching[i].classList.add('is-visible');
            }
        }

        var total = matching.length;
        var visible = Math.min(total, filters.shown);

        if (total === 0) {
            countText.textContent = 'No matching skills';
        } else if (total === 1) {
            countText.textContent = 'Showing ' + visible + ' of ' + total + ' skill';
        } else {
            countText.textContent = 'Showing ' + visible + ' of ' + total + ' skills';
        }

        loadMoreButton.hidden = visible >= total;
        if (!loadMoreButton.hidden) {
            $('span', loadMoreButton).textContent = total - visible;
        }
        emptyBox.hidden = total > 0;
        clearButton.hidden = filters.search === '';

        // highlight the active buttons
        $all('[data-type-btn]').forEach(function (button) {
            button.classList.toggle('is-active', button.getAttribute('data-type-btn') === filters.type);
        });
        $all('[data-cat]').forEach(function (button) {
            var same = button.getAttribute('data-cat').toLowerCase() === filters.category.toLowerCase();
            button.classList.toggle('is-active', same);
        });
        $all('[data-view]').forEach(function (button) {
            button.classList.toggle('is-active', button.getAttribute('data-view') === filters.view);
        });
        savedChip.classList.toggle('is-active', filters.savedOnly);
        listingGrid.classList.toggle('is-list', filters.view === 'list');

        var anyFilter = filters.search || filters.type || filters.category || filters.level || filters.savedOnly;
        resetWrap.hidden = !anyFilter;

        updateAddressBar();
    }

    function showSavedState() {
        cards.forEach(function (card) {
            var bookmark = $('.bookmark', card);
            if (!bookmark) {
                return;
            }
            var saved = isSaved(card.getAttribute('data-id'));
            bookmark.classList.toggle('is-saved', saved);
            bookmark.setAttribute('aria-pressed', String(saved));
            bookmark.title = saved ? 'Remove from saved' : 'Save for later';
        });
        savedCount.textContent = savedIds.length;
    }

    // search box
    searchInput.value = filters.search;
    searchInput.addEventListener('input', function () {
        filters.search = searchInput.value;
        showCards(true);
    });
    clearButton.addEventListener('click', function () {
        filters.search = '';
        searchInput.value = '';
        searchInput.focus();
        showCards(true);
    });

    // dropdowns
    levelSelect.addEventListener('change', function () {
        filters.level = levelSelect.value;
        showCards(true);
    });
    sortSelect.addEventListener('change', function () {
        filters.sort = sortSelect.value;
        showCards(true);
    });

    // buttons
    $all('[data-type-btn]').forEach(function (button) {
        button.addEventListener('click', function () {
            filters.type = button.getAttribute('data-type-btn');
            showCards(true);
        });
    });
    $all('[data-cat]').forEach(function (button) {
        button.addEventListener('click', function () {
            filters.category = button.getAttribute('data-cat');
            showCards(true);
        });
    });
    savedChip.addEventListener('click', function () {
        filters.savedOnly = !filters.savedOnly;
        showCards(true);
    });
    $all('[data-view]').forEach(function (button) {
        button.addEventListener('click', function () {
            filters.view = button.getAttribute('data-view');
            setSaved('ss-view', filters.view);
            showCards(false);
        });
    });
    $all('[data-reset]').forEach(function (button) {
        button.addEventListener('click', function () {
            filters.search = '';
            filters.type = '';
            filters.category = '';
            filters.level = '';
            filters.sort = 'new';
            filters.savedOnly = false;
            searchInput.value = '';
            levelSelect.value = '';
            sortSelect.value = 'new';
            showCards(true);
        });
    });
    loadMoreButton.addEventListener('click', function () {
        filters.shown = filters.shown + PAGE_SIZE;
        showCards(false);
    });

    // clicks inside the cards (save, share, request)
    listingGrid.addEventListener('click', function (event) {
        var bookmark = event.target.closest('.bookmark');
        if (bookmark) {
            var id = bookmark.closest('.l-card').getAttribute('data-id');
            var position = savedIds.indexOf(id);
            if (position !== -1) {
                savedIds.splice(position, 1);
                showToast('Removed from saved', 'info');
            } else {
                savedIds.push(id);
                showToast('Saved - find it under "Saved"');
            }
            setSaved('ss-favs', savedIds);
            showSavedState();
            bookmark.classList.remove('pop');
            void bookmark.offsetWidth;
            bookmark.classList.add('pop');
            if (filters.savedOnly) {
                showCards(false);
            }
            return;
        }

        var share = event.target.closest('[data-share]');
        if (share) {
            var link = location.origin + location.pathname + '?q=' + encodeURIComponent(share.getAttribute('data-share'));
            if (navigator.clipboard) {
                navigator.clipboard.writeText(link).then(function () {
                    showToast('Link copied to clipboard');
                }, function () {
                    showToast(link, 'info');
                });
            } else {
                showToast(link, 'info');
            }
            return;
        }

        var request = event.target.closest('[data-request]');
        if (request) {
            var dialog = $('#requestDialog');
            if (!dialog) {
                return;
            }
            $('#rqId').value = request.getAttribute('data-request');
            $('#rqTitle').textContent = request.getAttribute('data-request-title');
            $('#rqOwner').textContent = request.getAttribute('data-request-owner');
            $('#rqMsg').value = '';
            dialog.showModal();
            setTimeout(function () {
                $('#rqMsg').focus();
            }, 50);
        }
    });

    // character counter in the request popup
    var requestMessage = $('#rqMsg');
    if (requestMessage) {
        requestMessage.addEventListener('input', function () {
            $('#rqCount').textContent = requestMessage.value.length + ' / 600';
        });
    }

    // the "/" shortcut uses this
    window.focusSearchBox = function () {
        searchInput.focus();
    };

    showSavedState();
    showCards(true);
}
