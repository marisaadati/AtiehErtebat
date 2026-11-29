/**
 * Header navigation: dropdown toggles (desktop + drawer) and the mobile off-canvas drawer.
 * Vanilla JS, no dependencies.
 */
(function () {
	'use strict';

	var header = document.querySelector('[data-at-header]');
	if (!header) {
		return;
	}

	/* ---------- Submenu toggles ---------- */
	function closeSubs(except) {
		header.querySelectorAll('.at-nav__sub-toggle[aria-expanded="true"]').forEach(function (btn) {
			if (btn !== except) {
				btn.setAttribute('aria-expanded', 'false');
				btn.parentNode.classList.remove('is-open');
			}
		});
	}

	header.addEventListener('click', function (e) {
		var btn = e.target.closest('.at-nav__sub-toggle');
		if (!btn) {
			return;
		}
		var open = btn.getAttribute('aria-expanded') !== 'true';
		closeSubs(btn);
		btn.setAttribute('aria-expanded', open ? 'true' : 'false');
		btn.parentNode.classList.toggle('is-open', open);
	});

	document.addEventListener('click', function (e) {
		if (!e.target.closest('.at-nav--desktop')) {
			header.querySelectorAll('.at-nav--desktop .at-nav__sub-toggle[aria-expanded="true"]').forEach(function (btn) {
				btn.setAttribute('aria-expanded', 'false');
				btn.parentNode.classList.remove('is-open');
			});
		}
	});

	/* ---------- Drawer ---------- */
	var drawer = header.querySelector('[data-at-drawer]');
	var opener = header.querySelector('[data-at-drawer-open]');
	if (!drawer || !opener) {
		return;
	}
	var panel = drawer.querySelector('.at-drawer__panel');
	var lastFocus = null;
	var closeTimer = null;

	function focusables() {
		return Array.prototype.slice.call(panel.querySelectorAll('a[href], button:not([disabled])')).filter(function (el) {
			return el.offsetParent !== null;
		});
	}

	function openDrawer() {
		window.clearTimeout(closeTimer);
		lastFocus = document.activeElement;
		drawer.hidden = false;
		document.body.classList.add('at-drawer-lock');
		opener.setAttribute('aria-expanded', 'true');
		// Next frame so the transform transition runs.
		window.requestAnimationFrame(function () {
			window.requestAnimationFrame(function () {
				drawer.classList.add('is-open');
			});
		});
		var items = focusables();
		if (items.length) {
			items[0].focus({ preventScroll: true });
		}
	}

	function closeDrawer() {
		if (drawer.hidden) {
			return;
		}
		drawer.classList.remove('is-open');
		opener.setAttribute('aria-expanded', 'false');
		document.body.classList.remove('at-drawer-lock');
		closeTimer = window.setTimeout(function () {
			drawer.hidden = true;
		}, 360);
		if (lastFocus && lastFocus.focus) {
			lastFocus.focus({ preventScroll: true });
		}
	}

	opener.addEventListener('click', openDrawer);
	drawer.addEventListener('click', function (e) {
		if (e.target.closest('[data-at-drawer-close]')) {
			closeDrawer();
		} else if (e.target.closest('a[href]')) {
			closeDrawer();
		}
	});

	document.addEventListener('keydown', function (e) {
		if (drawer.hidden) {
			if (e.key === 'Escape') {
				closeSubs(null);
			}
			return;
		}
		if (e.key === 'Escape') {
			e.preventDefault();
			closeDrawer();
			return;
		}
		if (e.key === 'Tab') {
			var items = focusables();
			if (!items.length) {
				return;
			}
			var first = items[0];
			var last = items[items.length - 1];
			if (e.shiftKey && document.activeElement === first) {
				e.preventDefault();
				last.focus();
			} else if (!e.shiftKey && document.activeElement === last) {
				e.preventDefault();
				first.focus();
			}
		}
	});

	// Close the drawer if the viewport grows to the desktop layout.
	var desktop = window.matchMedia('(min-width: 992px)');
	var onChange = function (mq) {
		if (mq.matches) {
			closeDrawer();
		}
	};
	if (desktop.addEventListener) {
		desktop.addEventListener('change', onChange);
	}
})();
