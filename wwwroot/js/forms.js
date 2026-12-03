// Forms: password show/hide, password strength and the live listing preview

// show / hide password
$all('[data-pw-toggle]').forEach(function (button) {
    button.addEventListener('click', function () {
        var input = button.parentElement.querySelector('input');
        if (input.type === 'password') {
            input.type = 'text';
            button.style.opacity = 1;
        } else {
            input.type = 'password';
            button.style.opacity = 0.7;
        }
    });
});

// password strength bar (register page)
var strengthBar = $('.strength');
var passwordInput = null;
if (strengthBar) {
    passwordInput = $('#' + strengthBar.getAttribute('data-for'));
}
if (strengthBar && passwordInput) {
    var strengthLabel = $('.strength-label');
    var levelNames = ['', 'Weak', 'Fair', 'Good', 'Strong'];

    passwordInput.addEventListener('input', function () {
        var password = passwordInput.value;
        var score = 0;

        if (password.length >= 8) {
            score++;
        }
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) {
            score++;
        }
        if (/\d/.test(password)) {
            score++;
        }
        if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) {
            score++;
        }
        if (password === '') {
            score = 0;
        }

        strengthBar.setAttribute('data-level', score);

        if (password === '') {
            strengthLabel.textContent = '';
        } else if (score < 3) {
            strengthLabel.textContent = levelNames[score] + ' - use 8+ chars, upper & lower case, a digit';
        } else {
            strengthLabel.textContent = levelNames[score];
        }
    });
}

// live preview on the create / edit listing page
var listingForm = $('[data-listing-form]');
if (listingForm) {
    var preview = $('#listingPreview');
    var descriptionBox = listingForm.querySelector('[name="Description"]');
    var counter = $('#descCount');

    function field(name) {
        return listingForm.querySelector('[name="' + name + '"]');
    }

    function updatePreview() {
        var typeInput = listingForm.querySelector('[name="Type"]:checked');
        var type = 'Can Teach';
        if (typeInput) {
            type = typeInput.value;
        }

        var typeTag = $('[data-pv=type]', preview);
        typeTag.textContent = type;
        if (type === 'Can Teach') {
            typeTag.className = 'tag tag-teach';
        } else {
            typeTag.className = 'tag tag-learn';
        }
        preview.setAttribute('data-type', type);

        var name = field('SkillName').value.trim();
        if (name === '') {
            name = 'Your skill name';
        }
        $('[data-pv=name]', preview).textContent = name;

        var description = descriptionBox.value.trim();
        if (description === '') {
            description = 'Describe what you can teach or want to learn. Friendly, specific descriptions get more replies.';
        }
        $('[data-pv=desc]', preview).textContent = description;

        var category = field('Category').value.trim();
        var categoryTag = $('[data-pv=cat]', preview);
        categoryTag.textContent = category;
        categoryTag.hidden = category === '';

        var level = field('Level').value;
        var levelTag = $('[data-pv=level]', preview);
        levelTag.textContent = level;
        levelTag.hidden = level === '';

        if (counter) {
            counter.textContent = descriptionBox.value.length + ' / 1000';
            if (descriptionBox.value.length > 950) {
                counter.style.color = 'var(--red)';
            } else {
                counter.style.color = '';
            }
        }
    }

    listingForm.addEventListener('input', updatePreview);
    listingForm.addEventListener('change', updatePreview);
    updatePreview();

    // category suggestion buttons
    $all('[data-suggest]').forEach(function (button) {
        button.addEventListener('click', function () {
            field('Category').value = button.getAttribute('data-suggest');
            updatePreview();
        });
    });
}
