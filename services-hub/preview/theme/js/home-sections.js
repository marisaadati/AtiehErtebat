/**
 * Home sections: scroll reveal (IntersectionObserver, off for reduced motion) and the consult form.
 * Vanilla JS, no dependencies.
 */
(function () {
	'use strict';

	/* ---------- Scroll reveal ---------- */
	var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var items = document.querySelectorAll('[data-reveal]');

	if (!reduce && items.length && 'IntersectionObserver' in window) {
		var io = new IntersectionObserver(
			function (entries) {
				entries.forEach(function (entry) {
					if (entry.isIntersecting) {
						entry.target.classList.add('is-in');
						io.unobserve(entry.target);
					}
				});
			},
			{ rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
		);
		var vh = window.innerHeight || 0;
		items.forEach(function (el) {
			// Elements already in view at load are shown without animation delay.
			if (el.getBoundingClientRect().top < vh * 0.9) {
				el.classList.add('is-in');
			} else {
				io.observe(el);
			}
		});
		document.documentElement.classList.add('at-reveal-on');
		// Once an element has revealed, drop the reveal hooks so its own hover transitions/transforms
		// (e.g. the services card lift) are not overridden by the reveal rule or its stagger delay.
		items.forEach(function (el) {
			if (el.classList.contains('is-in')) {
				el.removeAttribute('data-reveal'); // already visible at load: nothing to animate
				return;
			}
			el.addEventListener('transitionend', function done(e) {
				if (e.target === el && e.propertyName === 'opacity' && el.classList.contains('is-in')) {
					el.removeAttribute('data-reveal');
					el.removeEventListener('transitionend', done);
				}
			});
		});
	}

	/* ---------- Consult form ---------- */
	// Client-side checks only; the Atieh Core plugin validates again on the server (admin-post.php, PRG).
	var form = document.querySelector('[data-at-consult]');
	if (!form) {
		return;
	}
	var status = form.querySelector('[data-at-consult-status]');
	var notice = form.querySelector('[data-at-consult-notice]');
	var sending = false;

	if (notice) {
		notice.focus({ preventScroll: true });
	}

	function toLatin(v) {
		return v.replace(/[\u06F0-\u06F9]/g, function (d) {
			return String(d.charCodeAt(0) - 0x06F0);
		}).replace(/[\u0660-\u0669]/g, function (d) {
			return String(d.charCodeAt(0) - 0x0660);
		});
	}

	function check(input, valid) {
		var err = document.getElementById(input.getAttribute('aria-describedby'));
		input.setAttribute('aria-invalid', valid ? 'false' : 'true');
		if (err) {
			err.hidden = valid;
		}
		return valid;
	}

	function validate() {
		var name = form.querySelector('[name="consult_name"]');
		var phone = form.querySelector('[name="consult_phone"]');
		var mobile = toLatin(phone.value).replace(/[\s\-().]/g, '');
		var nameLen = name.value.trim().length;
		var okName = check(name, nameLen >= 2 && nameLen <= 120);
		var okPhone = check(phone, /^(?:\+98|0098|0)9\d{9}$/.test(mobile));
		// Contact page only: the subject select exists there and is required.
		var subject = form.querySelector('[name="consult_subject"]');
		var okSubject = subject ? check(subject, subject.value !== '') : true;
		if (!okName) {
			name.focus();
		} else if (!okPhone) {
			phone.focus();
		} else if (!okSubject) {
			subject.focus();
		}
		return okName && okPhone && okSubject;
	}

	form.addEventListener('submit', function (e) {
		if (sending || !validate()) {
			e.preventDefault();
			return;
		}
		sending = true;
		var btn = form.querySelector('[type="submit"]');
		if (btn) {
			btn.setAttribute('aria-disabled', 'true');
		}
		status.textContent = 'در حال ارسال…';
	});

	function clear(e) {
		if (e.target.getAttribute('aria-invalid') === 'true') {
			check(e.target, true);
		}
	}
	form.addEventListener('change', clear); // <select> (older engines fire no input event for it).

	form.addEventListener('input', function (e) {
		if (e.target.getAttribute('aria-invalid') === 'true') {
			check(e.target, true);
		}
	});
})();
