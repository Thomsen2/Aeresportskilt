(function () {
    var nav = document.getElementById('mainNav');
    var toggle = document.getElementById('navToggle');
    var links = document.getElementById('navLinks');

    function closeNav() {
        if (!nav) return;
        nav.classList.remove('is-open');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
        document.querySelectorAll('.nav-dropdown.is-open').forEach(function (d) {
            d.classList.remove('is-open');
        });
    }

    if (toggle && nav) {
        toggle.addEventListener('click', function () {
            var open = nav.classList.toggle('is-open');
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
    }

    var aesportMenus = {
        birkefiner: true,
        egetrae: true,
        version1: true,
        version2: true,
        vaabenskjold: true,
        egetrae_v2: true,
        version1_v2: true,
        version2_v2: true
    };

    function scrollToFaq() {
        var el = document.getElementById('faq');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function activateSection(sectionId) {
        if (!sectionId || document.body.classList.contains('page-aesport-home') || document.body.classList.contains('page-bordkort')) return;

        if (sectionId === 'faq') {
            if (document.getElementById('faq')) {
                var current = document.querySelector('.tab-section.active');
                var currentId = current && current.id;
                if (currentId && !aesportMenus[currentId] && document.getElementById('birkefiner')) {
                    activateSection('birkefiner');
                } else {
                    document.body.classList.remove('hide-aesport-intro');
                    closeNav();
                }
                setTimeout(scrollToFaq, 50);
                return;
            }
        }

        document.querySelectorAll('.nav-link').forEach(function (l) {
            l.classList.remove('active');
        });
        var matching = document.querySelector('.nav-link[data-section="' + sectionId + '"]');
        if (matching) {
            var dropdown = matching.closest('.nav-dropdown');
            if (dropdown) {
                dropdown.querySelector('.nav-link').classList.add('active');
            } else {
                matching.classList.add('active');
            }
        } else {
            document.querySelectorAll('.nav-link').forEach(function (link) {
                var dd = link.closest('.nav-dropdown');
                if (!dd) return;
                var sub = dd.querySelector('.nav-sub-link[data-section="' + sectionId + '"]');
                if (sub) link.classList.add('active');
            });
        }
        document.querySelectorAll('.tab-section').forEach(function (s) {
            s.classList.remove('active');
        });
        var section = document.getElementById(sectionId);
        if (section) {
            section.classList.add('active');
            window.scrollTo({ top: nav ? nav.offsetTop : 0, behavior: 'smooth' });
        }
        document.body.classList.toggle('hide-aesport-intro', !aesportMenus[sectionId]);
        closeNav();
    }

    document.querySelectorAll('.nav-link, .nav-sub-link, .btn-hero, .footer-om-os').forEach(function (link) {
        link.addEventListener('click', function (e) {
            var href = this.getAttribute('href') || '';
            var path = href.split('#')[0];
            var isSeoPath = /^\/[a-z0-9-]+\/?$/.test(path);

            if (this.classList.contains('nav-link') && this.closest('.nav-dropdown')) {
                var dd = this.closest('.nav-dropdown');
                var mobile = window.matchMedia('(max-width: 780px)').matches;
                if ((this.tagName === 'BUTTON' || mobile) && dd.querySelector('.nav-submenu') && !e.target.closest('.nav-sub-link')) {
                    var already = dd.classList.contains('is-open');
                    document.querySelectorAll('.nav-dropdown.is-open').forEach(function (d) {
                        d.classList.remove('is-open');
                        var trigger = d.querySelector('.nav-link');
                        if (trigger) trigger.setAttribute('aria-expanded', 'false');
                    });
                    if (!already) {
                        e.preventDefault();
                        dd.classList.add('is-open');
                        this.setAttribute('aria-expanded', 'true');
                        return;
                    }
                    if (this.tagName === 'BUTTON') {
                        e.preventDefault();
                        return;
                    }
                }
            }

            if (isSeoPath) return;

            var sectionId = this.getAttribute('data-section');
            if (!sectionId) return;

            if (sectionId !== 'faq' && !document.getElementById(sectionId)) {
                window.location.href = '/#' + sectionId;
                return;
            }
            e.preventDefault();

            activateSection(sectionId);
            if (history.replaceState) {
                history.replaceState(null, '', '#' + sectionId);
            } else {
                location.hash = sectionId;
            }
        });
    });

    var hashPages = {
        gavekort: '/gavekort/',
        bordkort: 'https://bordkort.dk/',
        bordkort_navne: 'https://bordkort.dk/navne/',
        bordkort_speciale: 'https://bordkort.dk/speciale/',
        fodselstavle: '/fodselstavle/',
        andre_skilte: '/andre-skilte/',
        velkomst_skilt: '/velkomst-skilt/',
        eget_design: '/eget-design/',
        bestil: '/om-os/',
        vaabenskjold: '/vaabenskjold/',
        birkefiner: '/hjerte/',
        egetrae: '/egetrae/',
        bryllup: '/bryllup/'
    };

    var hashId = (location.hash || '').replace(/^#/, '');
    if (hashId === 'bordkort') hashId = 'bordkort_speciale';
    var aesportHomeHashes = {
        forside: true,
        faq: true,
        'eget-design': true,
        hjerte: true,
        birkefiner: true,
        egetrae: true,
        version1: true,
        version2: true,
        bryllup: true,
        vaabenskjold: true
    };
    var bordkortHomeHashes = {
        forside: true,
        faq: true,
        'eget-design': true
    };
    var onAesportHome = document.body.classList.contains('page-aesport-home');
    var onBordkortHome = document.body.classList.contains('page-bordkort');
    if (hashId && hashPages[hashId] && !(onAesportHome && aesportHomeHashes[hashId]) && !(onBordkortHome && bordkortHomeHashes[hashId])) {
        location.replace(hashPages[hashId]);
        return;
    }
    if (!document.body.classList.contains('page-bordkort') && !onAesportHome && hashId && document.getElementById(hashId)) {
        activateSection(hashId);
    }

    document.addEventListener('click', function (e) {
        if (nav && nav.classList.contains('is-open') && !nav.contains(e.target)) {
            closeNav();
        }
    });

    // Boblende ikoner ved hover på Hjerte / Våbenskjold / Gavekort / Bordkort / Fødselstavle / Bryllup
    function bindBubbling(host, link) {
        if (!link) return;
        host.addEventListener('mouseenter', function () {
            link.classList.add('is-bubbling');
        });
        host.addEventListener('mouseleave', function () {
            link.classList.remove('is-bubbling');
        });
        link.addEventListener('focus', function () {
            link.classList.add('is-bubbling');
        });
        link.addEventListener('blur', function () {
            link.classList.remove('is-bubbling');
        });
    }

    document.querySelectorAll('.nav-dropdown').forEach(function (dropdown) {
        var link = dropdown.querySelector('.nav-link');
        if (link && link.querySelector('.nav-icon--heart, .nav-icon--shield, .nav-icon--card, .nav-icon--rings')) {
            bindBubbling(dropdown, link);
        }
        dropdown.addEventListener('mouseleave', function () {
            var focused = dropdown.querySelector(':focus');
            if (focused) focused.blur();
            dropdown.classList.remove('is-open');
        });
    });

    document.querySelectorAll('.nav-link').forEach(function (link) {
        if (!link.querySelector('.nav-icon--gift, .nav-icon--pram, .nav-icon--card, .nav-icon--rings')) return;
        if (link.closest('.nav-dropdown')) return;
        bindBubbling(link, link);
    });

    document.querySelectorAll('.product-thumbs').forEach(function (menu) {
        menu.addEventListener('click', function (e) {
            var btn = e.target.closest('button');
            if (!btn || !menu.contains(btn)) return;
            e.preventDefault();
            e.stopPropagation();
            menu.querySelectorAll('button').forEach(function (other) {
                other.classList.toggle('is-active', other === btn);
            });
            var src = btn.getAttribute('data-src');
            var overlay = document.getElementById('imgOverlay');
            var overlayImg = document.getElementById('imgOverlayImg');
            if (!src || !overlay || !overlayImg) return;
            overlayImg.src = src;
            overlayImg.alt = btn.getAttribute('data-alt') || '';
            overlay.style.display = 'flex';
        });
    });

    // Klik-zoom på alle produktbilleder: 300% af sektionens hover-størrelse
    // Specielle bordkort: vis miljøbillede (tallerken) i overlay
    document.querySelectorAll('.sign-preview').forEach(function (preview) {
        preview.addEventListener('click', function (e) {
            if (preview.closest('.product-card--teaser')) return;
            e.stopPropagation();

            if (preview.classList.contains('product-card__media')) {
                var altImg = preview.querySelector('.product-card__img--alt');
                var mainImg = preview.querySelector('.product-card__img:not(.product-card__img--alt)');
                var showImg = altImg || mainImg;
                var overlay = document.getElementById('imgOverlay');
                var overlayImg = document.getElementById('imgOverlayImg');
                if (showImg && overlay && overlayImg) {
                    overlayImg.src = showImg.currentSrc || showImg.src;
                    overlayImg.alt = showImg.alt || '';
                    overlay.style.display = 'flex';
                }
                return;
            }

            var open = preview.classList.toggle('is-zoomed');
            if (open) {
                document.querySelectorAll('.sign-preview.is-zoomed').forEach(function (other) {
                    if (other !== preview) other.classList.remove('is-zoomed');
                });
            }
        });
    });
    document.addEventListener('click', function (e) {
        if (e.target.closest('.sign-preview')) return;
        document.querySelectorAll('.sign-preview.is-zoomed').forEach(function (el) {
            el.classList.remove('is-zoomed');
        });
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            document.querySelectorAll('.sign-preview.is-zoomed').forEach(function (el) {
                el.classList.remove('is-zoomed');
            });
            var overlay = document.getElementById('imgOverlay');
            if (overlay) overlay.style.display = 'none';
        }
    });

    var bordkortNavne = document.getElementById('navne');
    var bordkortSpeciale = document.getElementById('speciale');
    if (onBordkortHome && document.getElementById('forside')) {
        var legacyHash = (location.hash || '').replace(/^#/, '');
        if (legacyHash === 'navne') {
            location.replace('/navne/');
            return;
        }
        if (legacyHash === 'speciale') {
            location.replace('/speciale/');
            return;
        }

        var bordkortHomeView = 'forside';

        function getBordkortView() {
            var hash = (location.hash || '').replace(/^#/, '');
            if (hash) {
                bordkortHomeView = hash;
            }
            return bordkortHomeView || 'forside';
        }

        function goToCleanBordkortHome() {
            if (location.hash) {
                history.replaceState(null, '', location.pathname + location.search);
            }
        }

        function syncBordkortHomeCatalog() {
            var hash = getBordkortView();
            if (hash === 'forside' || hash === 'faq') {
                goToCleanBordkortHome();
            }
            var isEgetDesign = hash === 'eget-design';
            var isFaq = hash === 'faq';

            document.body.classList.remove('bordkort-view-catalog');
            document.body.classList.toggle('bordkort-view-eget-design', isEgetDesign);
            document.body.classList.toggle('bordkort-view-faq', isFaq);

            document.querySelectorAll('#navLinks .nav-link, header h1 a').forEach(function (link) {
                var href = link.getAttribute('href') || '';
                var isHome = href === '/' || href === '#forside' || href === '/#forside';
                if (isHome) {
                    link.classList.toggle('active', hash === 'forside');
                    return;
                }
                if (href.charAt(0) === '#') {
                    link.classList.toggle('active', href.slice(1) === hash);
                }
            });

            closeNav();

            requestAnimationFrame(function () {
                var scrollTarget = document.getElementById(hash);
                if (scrollTarget) {
                    scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
                } else {
                    window.scrollTo({ top: nav ? nav.offsetTop : 0, behavior: 'smooth' });
                }
            });
        }

        function navigateBordkortHome(hash) {
            bordkortHomeView = hash;
            if (hash === 'forside' || hash === 'faq') {
                goToCleanBordkortHome();
                syncBordkortHomeCatalog();
                return;
            }
            var target = '#' + hash;
            if (location.hash === target) {
                syncBordkortHomeCatalog();
            } else {
                location.hash = hash;
            }
        }

        document.addEventListener('click', function (e) {
            var link = e.target.closest('a[href^="#"]');
            if (link) {
                var href = link.getAttribute('href') || '';
                if (href === '#') return;
                var hash = href.slice(1);
                if (bordkortHomeHashes[hash] || document.getElementById(hash)) {
                    e.preventDefault();
                    navigateBordkortHome(hash);
                }
                return;
            }
            link = e.target.closest('a[href]');
            if (!link) return;
            try {
                var dest = new URL(link.href, location.href);
                if (dest.origin === location.origin && (dest.pathname === '/' || dest.pathname === '/index.html')) {
                    var destHash = (dest.hash || '').replace(/^#/, '');
                    if (!destHash || destHash === 'forside' || destHash === 'faq') {
                        e.preventDefault();
                        navigateBordkortHome(destHash || 'forside');
                    }
                }
            } catch (err) {}
        }, true);

        window.addEventListener('hashchange', syncBordkortHomeCatalog);
        window.addEventListener('popstate', syncBordkortHomeCatalog);
        window.addEventListener('pageshow', function (e) {
            syncBordkortHomeCatalog();
            if (e.persisted) {
                requestAnimationFrame(syncBordkortHomeCatalog);
            }
        });

        if (!location.hash || location.hash === '#' || location.hash === '#forside' || location.hash === '#faq') {
            if (location.hash === '#faq') {
                bordkortHomeView = 'faq';
            }
            if (location.hash) {
                history.replaceState(null, '', location.pathname + location.search);
            }
        }
        syncBordkortHomeCatalog();
    } else if (bordkortNavne && bordkortSpeciale && bordkortNavne.classList.contains('tab-section')) {
        function syncBordkortCatalog() {
            var hash = (location.hash || '').replace(/^#/, '') || 'forside';
            var isCatalog = hash === 'navne' || hash === 'speciale';
            document.body.classList.toggle('bordkort-view-catalog', isCatalog);
            document.body.classList.remove('hide-aesport-intro');
            bordkortNavne.classList.toggle('active', hash === 'navne');
            bordkortSpeciale.classList.toggle('active', hash === 'speciale');
            document.querySelectorAll('#navLinks .nav-link[href^="#"]').forEach(function (link) {
                var target = (link.getAttribute('href') || '#forside').slice(1);
                link.classList.toggle('active', target === hash);
            });
            if (isCatalog) {
                window.scrollTo({ top: nav ? nav.offsetTop : 0, behavior: 'smooth' });
            } else {
                var scrollTarget = document.getElementById(hash === 'forside' ? 'forside' : hash);
                if (scrollTarget) {
                    setTimeout(function () {
                        scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 50);
                } else if (hash === 'forside') {
                    window.scrollTo({ top: nav ? nav.offsetTop : 0, behavior: 'smooth' });
                }
            }
            closeNav();
        }
        if (location.hash === '#forside' || location.hash === '#') {
            history.replaceState(null, '', location.pathname + location.search);
        }
        window.addEventListener('hashchange', syncBordkortCatalog);
        document.querySelectorAll('#navLinks .nav-link[href^="#"], footer a[href^="#"]').forEach(function (link) {
            link.addEventListener('click', function () {
                setTimeout(syncBordkortCatalog, 0);
            });
        });
        syncBordkortCatalog();
    }

    var aesportCatalogIds = ['hjerte', 'vaabenskjold', 'bryllup'];
    if (onAesportHome) {
        var aesportHomeView = 'forside';
        var legacyHeartHashes = { birkefiner: 'hjerte', egetrae: 'hjerte', version1: 'hjerte', version2: 'hjerte' };

        function getAesportView() {
            var hash = (location.hash || '').replace(/^#/, '');
            hash = hash.split('?')[0].split('&')[0];
            if (legacyHeartHashes[hash]) {
                hash = legacyHeartHashes[hash];
            }
            if (hash) {
                aesportHomeView = hash;
            }
            return aesportHomeView || 'forside';
        }

        function goToCleanAesportHome() {
            if (location.hash) {
                history.replaceState(null, '', location.pathname + location.search);
            }
        }

        function syncAesportHomeCatalog() {
            var raw = (location.hash || '').replace(/^#/, '').split('?')[0].split('&')[0];
            if (legacyHeartHashes[raw] && location.hash !== '#hjerte') {
                history.replaceState(null, '', '#hjerte');
            }
            var hash = getAesportView();
            if (hash === 'forside' || hash === 'faq') {
                goToCleanAesportHome();
            }
            var isCatalog = aesportCatalogIds.indexOf(hash) !== -1;
            var isFaq = hash === 'faq';
            var isEgetDesign = hash === 'eget-design';

            document.body.classList.remove('hide-aesport-intro');
            document.body.classList.toggle('aesport-view-catalog', isCatalog);
            document.body.classList.toggle('aesport-view-faq', isFaq);
            document.body.classList.toggle('aesport-view-eget-design', isEgetDesign);

            document.querySelectorAll('.tab-section').forEach(function (section) {
                section.classList.toggle('active', isCatalog && section.id === hash);
            });

            document.querySelectorAll('#navLinks .nav-link, header h1 a').forEach(function (link) {
                var href = link.getAttribute('href') || '';
                var isHome = href === '/' || href === '#forside' || href === '/#forside';
                if (isHome) {
                    link.classList.toggle('active', hash === 'forside');
                    return;
                }
                if (href.charAt(0) === '#') {
                    link.classList.toggle('active', href.slice(1) === hash);
                }
            });

            closeNav();

            requestAnimationFrame(function () {
                if (isCatalog) {
                    window.scrollTo({ top: nav ? nav.offsetTop : 0, behavior: 'smooth' });
                    return;
                }
                var scrollTarget = document.getElementById(hash);
                if (scrollTarget) {
                    scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
                } else {
                    window.scrollTo({ top: nav ? nav.offsetTop : 0, behavior: 'smooth' });
                }
            });
        }

        function navigateAesportHome(hash) {
            aesportHomeView = hash;
            if (hash === 'forside' || hash === 'faq') {
                goToCleanAesportHome();
                syncAesportHomeCatalog();
                return;
            }
            var target = '#' + hash;
            if (location.hash === target) {
                syncAesportHomeCatalog();
            } else {
                location.hash = hash;
            }
        }

        function resetAesportHomeForLeave() {
            document.body.classList.remove('aesport-view-catalog', 'aesport-view-faq', 'aesport-view-eget-design', 'hide-aesport-intro');
            document.querySelectorAll('.tab-section').forEach(function (section) {
                section.classList.remove('active');
            });
        }

        document.addEventListener('click', function (e) {
            var link = e.target.closest('a[href^="#"]');
            if (link) {
                var href = link.getAttribute('href') || '';
                if (href !== '#') {
                    var hash = href.slice(1);
                    if (aesportHomeHashes[hash] || document.getElementById(hash)) {
                        e.preventDefault();
                        navigateAesportHome(hash);
                    }
                }
                return;
            }
            link = e.target.closest('a[href]');
            if (!link) return;
            var path = link.getAttribute('href') || '';
            if (!path || path.charAt(0) === '#') return;
            if (/^https?:\/\//i.test(path) && path.indexOf(location.origin) !== 0) return;
            try {
                var dest = new URL(link.href, location.href);
                if (dest.origin === location.origin && (dest.pathname === '/' || dest.pathname === '/index.html')) {
                    var destHash = (dest.hash || '').replace(/^#/, '');
                    if (!destHash || destHash === 'forside' || destHash === 'faq') {
                        e.preventDefault();
                        navigateAesportHome(destHash || 'forside');
                        return;
                    }
                }
            } catch (err) {}
            if (path.charAt(0) === '/' || path.indexOf(location.origin) === 0) {
                resetAesportHomeForLeave();
            }
        }, true);

        window.addEventListener('hashchange', syncAesportHomeCatalog);
        window.addEventListener('popstate', syncAesportHomeCatalog);
        window.addEventListener('pageshow', function (e) {
            syncAesportHomeCatalog();
            if (e.persisted) {
                requestAnimationFrame(syncAesportHomeCatalog);
            }
        });

        if (!location.hash || location.hash === '#' || location.hash === '#forside' || location.hash === '#faq') {
            if (location.hash === '#faq') {
                aesportHomeView = 'faq';
            }
            if (location.hash) {
                history.replaceState(null, '', location.pathname + location.search);
            }
        }
        syncAesportHomeCatalog();
    }
})();

document.querySelectorAll('.shipping-toggle').forEach(function (toggle) {
    toggle.addEventListener('change', function () {
        var fields = this.closest('form').querySelector('.shipping-fields');
        if (this.checked) {
            fields.classList.add('visible');
            var pickup = this.closest('form').querySelector('.pickup-toggle');
            if (pickup) pickup.checked = false;
            var pfields = this.closest('form').querySelector('.pickup-fields');
            if (pfields) pfields.classList.remove('visible');
        } else {
            fields.classList.remove('visible');
        }
    });
});

document.querySelectorAll('.pickup-toggle').forEach(function (toggle) {
    toggle.addEventListener('change', function () {
        var fields = this.closest('form').querySelector('.pickup-fields');
        if (this.checked) {
            fields.classList.add('visible');
            var shipping = this.closest('form').querySelector('.shipping-toggle');
            if (shipping) shipping.checked = false;
            var sfields = this.closest('form').querySelector('.shipping-fields');
            if (sfields) sfields.classList.remove('visible');
        } else {
            fields.classList.remove('visible');
        }
    });
});

function showSiteMessage(message) {
    var dialog = document.getElementById('siteDialog');
    if (!dialog) {
        dialog = document.createElement('div');
        dialog.id = 'siteDialog';
        dialog.className = 'site-dialog';
        dialog.innerHTML = '<div class="site-dialog__box" role="dialog" aria-modal="true" aria-labelledby="siteDialogMsg">' +
            '<p id="siteDialogMsg"></p>' +
            '<button type="button" class="btn-submit site-dialog__ok">OK</button>' +
            '</div>';
        document.body.appendChild(dialog);
        function closeDialog() {
            dialog.classList.remove('is-open');
        }
        dialog.querySelector('.site-dialog__ok').addEventListener('click', closeDialog);
        dialog.addEventListener('click', function (ev) {
            if (ev.target === dialog) closeDialog();
        });
        document.addEventListener('keydown', function (ev) {
            if (ev.key === 'Escape' && dialog.classList.contains('is-open')) closeDialog();
        });
    }
    dialog.querySelector('#siteDialogMsg').textContent = message;
    dialog.classList.add('is-open');
    dialog.querySelector('.site-dialog__ok').focus();
}

document.querySelectorAll('.sign-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
        e.preventDefault();

        var textarea = this.querySelector('textarea');
        var besked = textarea ? textarea.value.trim() : '';
        var shippingToggle = this.querySelector('.shipping-toggle');
        var pickupToggle = this.querySelector('.pickup-toggle');
        var shippingChecked = shippingToggle ? shippingToggle.checked : false;
        var pickupChecked = pickupToggle ? pickupToggle.checked : false;
        var mountingEl = this.querySelector('.mounting-toggle');
        var mountingChecked = mountingEl ? mountingEl.checked : false;
        var expressEl = this.querySelector('.express-toggle');
        var expressChecked = expressEl ? expressEl.checked : false;

        var variants = [];
        this.querySelectorAll('.variant-toggle:checked').forEach(function (el) {
            variants.push(el.value);
        });
        if (variants.length) {
            besked = (besked ? besked + '\n\n' : '') + variants.join('\n');
        }

        if (textarea && !besked) {
            showSiteMessage('Udfyld venligst din besked.');
            return;
        }

        var sectionEl = this.closest('section');
        var headingEl = sectionEl ? sectionEl.querySelector('h2') : null;
        var sectionTitle = headingEl ? headingEl.textContent.trim() : '';
        if (!sectionTitle) {
            var pageHeading = document.querySelector('h1');
            sectionTitle = pageHeading ? pageHeading.textContent.trim() : 'Bordkort';
        }
        var card = this.closest('.product-card');
        var grid = this.closest('.builder-grid');
        var beskrivelse = '';
        var imgEl = null;
        var egetBordkort = this.querySelector('[name*="eget_design_bordkort"]');
        if (egetBordkort) {
            sectionTitle = 'Specialdesignede bordkort';
            beskrivelse = 'Forespørgsel på Specialdesignede bordkort';
        } else if (card) {
            beskrivelse = (card.getAttribute('data-beskrivelse') || '').trim();
            if (!beskrivelse) {
                var t = card.querySelector('.product-card__title');
                var p = card.querySelector('.product-card__price');
                var s = card.querySelector('.product-card__size');
                beskrivelse = [t && t.textContent, p && p.textContent, s && s.textContent]
                    .filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
            }
            imgEl = card.querySelector('.product-card__img:not(.product-card__img--alt)') || card.querySelector('.sign-photo');
        } else if (grid) {
            var captionEl = grid.querySelector('.sign-caption');
            beskrivelse = captionEl
                ? captionEl.innerText.replace(/\s+/g, ' ').trim()
                : '';
            imgEl = grid.querySelector('.sign-photo');
        }
        var billedeUrl = '';
        if (imgEl && imgEl.src) {
            try { billedeUrl = new URL(imgEl.getAttribute('src'), window.location.href).href; }
            catch (err) { billedeUrl = imgEl.src; }
        }

        var payload = {
            produkt: sectionTitle,
            beskrivelse: beskrivelse,
            besked: besked,
            shipping: shippingChecked,
            pickup: pickupChecked,
            mounting: mountingChecked
        };

        if (pickupChecked) {
            var pickupEmailEl = this.querySelector('.pickup-email');
            payload.pickupEmail = pickupEmailEl ? pickupEmailEl.value.trim() : '';
        }

        var navnEl = this.querySelector('.shipping-fields input[id*="navn"]') || this.querySelector('input[id*="navn"]');
        var adresseEl = this.querySelector('.shipping-fields input[id*="adresse"]') || this.querySelector('input[id*="adresse"]');
        var postnrEl = this.querySelector('.shipping-fields input[id*="postnr"]') || this.querySelector('input[id*="postnr"]');
        var mailEl = this.querySelector('.shipping-fields input[id*="mail"], .shipping-fields input[type="email"]') || this.querySelector('input[id*="mail"], input[type="email"]:not(.pickup-email)');
        var mobilEl = this.querySelector('.shipping-fields input[id*="mobil"], .shipping-fields input[type="tel"]') || this.querySelector('input[id*="mobil"], input[type="tel"]');

        if (shippingChecked || !(shippingToggle || pickupToggle)) {
            payload.navn = navnEl ? navnEl.value.trim() : '';
            payload.adresse = adresseEl ? adresseEl.value.trim() : '';
            payload.postnr = postnrEl ? postnrEl.value.trim() : '';
            payload.mail = mailEl ? mailEl.value.trim() : '';
            payload.mobil = mobilEl ? mobilEl.value.trim() : '';
        }

        if (shippingToggle || pickupToggle) {
            if (!pickupChecked && !shippingChecked) {
                showSiteMessage('Vælg afhentning i Dragør eller forsendelse, og udfyld alle felter.');
                return;
            }
            if (pickupChecked && !(payload.pickupEmail || '')) {
                showSiteMessage('Udfyld venligst din email til afhentning.');
                return;
            }
            if (shippingChecked && (!(payload.navn || '') || !(payload.adresse || '') || !(payload.postnr || '') || !(payload.mail || '') || !(payload.mobil || ''))) {
                showSiteMessage('Udfyld venligst alle felter til forsendelse (navn, adresse, postnr. og by, mail og mobil).');
                return;
            }
        } else if (!(payload.navn || '') || !(payload.mail || '') || !(payload.mobil || '')) {
            showSiteMessage('Udfyld venligst alle felter (navn, mail og mobil).');
            return;
        }

        var btn = this.querySelector('.btn-submit');
        btn.textContent = 'Sender...';
        btn.disabled = true;

        var subjectLine = egetBordkort
            ? 'FORESPØRGSEL: Specialdesignede bordkort'
            : 'Ny forespørgsel: ' + (beskrivelse || sectionTitle);
        var emailBody = {
            'form-name': 'bestilling',
            'bot-field': '',
            subject: subjectLine,
            Produkt: sectionTitle,
            Beskrivelse: beskrivelse || sectionTitle,
            Besked: egetBordkort
                ? 'FORESPØRGSEL PÅ SPECIALDESIGNDE BORDKORT\n\n' + besked
                : besked,
            'Billede-eksempel': billedeUrl,
            Afhentning: pickupChecked ? 'Ja (Dragør)' : 'Nej',
            Forsendelse: shippingChecked ? 'Ja (55 kr)' : 'Nej',
            Monteringskit: mountingChecked ? 'Ja (+20 kr)' : 'Nej',
            'Afhentnings-email': pickupChecked ? (payload.pickupEmail || '') : '',
            Navn: payload.navn || '',
            Adresse: payload.adresse || '',
            'Postnr-by': payload.postnr || '',
            Mail: payload.mail || '',
            Mobil: payload.mobil || ''
        };
        if (expressEl) {
            emailBody.Ekspres = expressChecked ? 'Ja (+100 kr)' : 'Nej';
        }

        fetch('/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams(emailBody).toString()
        })
        .then(function (resp) {
            if (resp.ok) {
                showSiteMessage('Tak! Din forespørgsel er sendt. Hold øje med din mail, for bekræftelse af design og betaling, inden produktion af dit skilt');
                btn.closest('form').querySelectorAll('textarea, input[type="text"], input[type="email"], input[type="tel"]').forEach(function (el) { el.value = ''; });
                btn.closest('form').querySelectorAll('input[type="checkbox"]').forEach(function (el) { el.checked = false; });
                btn.closest('form').querySelectorAll('.shipping-fields, .pickup-fields').forEach(function (el) { el.classList.remove('visible'); });
            } else {
                showSiteMessage('Fejl: Kunne ikke sende forespørgslen. Prøv igen.');
            }
        })
        .catch(function (err) {
            showSiteMessage('Der opstod en fejl: ' + err.message);
        })
        .finally(function () {
            btn.textContent = 'Send forespørgsel';
            btn.disabled = false;
        });
    });
});
