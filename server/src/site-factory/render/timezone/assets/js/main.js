/* TimeZone: the template's own scripts (vanilla JavaScript, no jQuery).
 * The kit modules in assets/js/kit/ (bundled with this file into assets/js/main.min.js by `npm run js`,
 * entry assets/js/index.js) run the mobile menu and sticky header, sliders, the video dialog, the image
 * lightbox, the click-to-load map, forms, entrance animations and AVIF recovery. Bootstrap's own bundle
 * (shop.html only) switches the product tabs.
 *
 * 1.0 function (assets/js/main.js)            -> 3.0
 *   preloader fadeOut                          -> removed (no preloader)
 *   slicknav ul#navigation                     -> kit/mobile-nav.js
 *   slick .slider-active + animate.css         -> one static hero (its two slides were identical);
 *                                                 caption animations via kit/reveal.js (data-reveal)
 *   niceSelect                                 -> native <select class="nice-select"> + css/kit/select.css
 *   sticky header (.sticky-bar at 245 px)      -> kit/mobile-nav.js (data-sticky-offset="245")
 *   scrollUp plugin                            -> initBackToTop() (#scrollUp link)
 *   data-background, WOW, counterUp, MixItUp,
 *   countdown, owl .client_review_slider,
 *   owl .product_list_slider, grid/list view   -> removed (no page had the markup)
 *   ajaxChimp, contact.js, mail-script.js      -> kit/form.js + php/send-email.php, initLocalForms()
 *   magnificPopup images / videos              -> kit/gallery.js (PhotoSwipe) / kit/video-dialog.js
 *   owl .product_img_slide                     -> initSliders() (same options, kit sliders on Swiper 14)
 *   inputNumber()                              -> initQuantity()
 *   search modal (.search-switch)              -> initSearch(); the form searches the shop (?q=)
 *   (new)                                         initCartCount(), initToggles(), initCart(), initShopSearch():
 *                                                 the shop, cart and checkout work without a server
 *   footer document.write(year)                -> initYear()
 */
(function () {
	'use strict';

	var CART_KEY = 'timezone-cart-count';
	var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

	function money(n) {
		return (n < 0 ? '-$' : '$') + Math.abs(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
	}

	// Storage can be missing or throw (private windows, blocked site data): the page still works.
	function readCount() {
		try {
			var n = parseInt(window.localStorage.getItem(CART_KEY), 10);
			return isNaN(n) ? null : n;
		} catch (e) {
			return null;
		}
	}

	function writeCount(n) {
		try {
			window.localStorage.setItem(CART_KEY, String(n));
		} catch (e) { /* not stored: the counter still updates on this page */ }
	}

	// One polite live region for shop messages ("Meridian Steel added to your cart").
	function announce(message) {
		var region = document.getElementById('shop-status');
		if (!region) {
			region = document.createElement('div');
			region.id = 'shop-status';
			region.className = 'visually-hidden';
			region.setAttribute('role', 'status');
			document.body.appendChild(region);
		}
		region.textContent = '';
		window.setTimeout(function () { region.textContent = message; }, 50);
	}

	function params() {
		try {
			return new URLSearchParams(window.location.search);
		} catch (e) {
			return { get: function () { return null; } };
		}
	}

	/* Back-to-top link: shown after 300 px of scrolling, as the 1.0 scrollUp plugin did. */
	function initBackToTop() {
		var link = document.getElementById('scrollUp');
		if (!link) return;
		var update = function () { link.classList.toggle('is-visible', window.scrollY > 300); };
		window.addEventListener('scroll', update, { passive: true });
		update();
		link.addEventListener('click', function (e) {
			e.preventDefault();
			window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
			var target = document.getElementById('top');
			if (target) target.focus({ preventScroll: true });
		});
	}

	/* Header search: the magnifier opens the full-screen search box, the x or Esc closes it. */
	function initSearch() {
		var toggle = document.querySelector('.search-switch');
		var box = document.getElementById('search-box');
		if (!toggle || !box) return;
		var input = box.querySelector('input[name="q"]');
		var close = box.querySelector('.search-close-btn');
		var setOpen = function (open) {
			box.classList.toggle('is-open', open);
			box.hidden = !open;
			toggle.setAttribute('aria-expanded', String(open));
			if (open && input) input.focus();
			if (!open) toggle.focus();
		};
		toggle.addEventListener('click', function () { setOpen(box.hidden); });
		if (close) close.addEventListener('click', function () { setOpen(false); });
		box.addEventListener('keydown', function (e) {
			if (e.key === 'Escape') setOpen(false);
			// Keep Tab inside the box while it covers the page.
			if (e.key === 'Tab') {
				var items = box.querySelectorAll('button, input');
				var first = items[0];
				var last = items[items.length - 1];
				if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
				else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
			}
		});
	}

	/* Product photo slider (product_details.html): the 1.0 Owl Carousel options through the kit's
	   Swiper slider: one photo, autoplay every 5 s, arrows from 991 px. */
	function initSliders() {
		var sliders = window.Kit && window.Kit.sliders;
		if (!sliders) return;
		sliders.fromOwl('.product_img_slide', {
			items: 1,
			loop: true,
			autoplay: true,
			autoplayHoverPause: true,
			autoplayTimeout: 5000,
			nav: true,
			dots: false,
			navText: ['<svg class="lucide" aria-hidden="true"><use href="#i-chevron-left"/></svg>', '<svg class="lucide" aria-hidden="true"><use href="#i-chevron-right"/></svg>'],
			responsive: {
				0: { nav: false },
				768: { nav: false },
				991: { nav: true }
			}
		});
	}

	// Header cart link: its label follows every "Add to cart" and the cart page for this visitor.
	function setCartCount(n) {
		document.querySelectorAll('[data-cart-count]').forEach(function (el) {
			el.textContent = n;
			el.hidden = !n;
		});
		document.querySelectorAll('[data-cart-link]').forEach(function (el) {
			el.setAttribute('aria-label', 'Cart, ' + n + ' item' + (n === 1 ? '' : 's'));
		});
	}

	function initCartCount() {
		var stored = readCount();
		if (stored !== null) setCartCount(stored);
		document.addEventListener('click', function (e) {
			var trigger = e.target.closest('[data-add-to-cart]');
			if (!trigger) return;
			e.preventDefault();
			var qty = 1;
			var source = trigger.getAttribute('data-qty-from');
			if (source && document.getElementById(source)) {
				qty = Math.max(1, parseInt(document.getElementById(source).value, 10) || 1);
			}
			var total = (readCount() || 0) + qty;
			writeCount(total);
			setCartCount(total);
			var product = trigger.closest('[data-name]');
			var name = product ? product.getAttribute('data-name') : 'Item';
			announce(name + ' added to your cart (' + total + ' item' + (total === 1 ? '' : 's') + ').');
			trigger.classList.add('is-added');
			window.setTimeout(function () { trigger.classList.remove('is-added'); }, 1200);
		});
	}

	// Wishlist hearts on the product cards: pressed/unpressed toggles.
	function initToggles() {
		document.addEventListener('click', function (e) {
			var heart = e.target.closest('[data-wishlist]');
			if (!heart) return;
			var on = heart.getAttribute('aria-pressed') !== 'true';
			heart.setAttribute('aria-pressed', on ? 'true' : 'false');
			var product = heart.closest('[data-name]');
			var name = product ? product.getAttribute('data-name') : 'Item';
			announce(name + (on ? ' saved to' : ' removed from') + ' your wishlist.');
		});
	}

	// − / + buttons step their quantity field (product page and cart rows).
	function initQuantity() {
		document.addEventListener('click', function (e) {
			var button = e.target.closest('[data-qty-step]');
			if (!button) return;
			var input = document.getElementById(button.getAttribute('aria-controls'));
			if (!input) return;
			var min = parseInt(input.min, 10) || 1;
			var max = parseInt(input.max, 10) || 10;
			var value = (parseInt(input.value, 10) || min) + parseInt(button.getAttribute('data-qty-step'), 10);
			input.value = Math.min(max, Math.max(min, value));
			input.dispatchEvent(new Event('change', { bubbles: true }));
		});
		// The product page price follows its quantity.
		document.querySelectorAll('[data-unit-price]').forEach(function (out) {
			var input = document.getElementById(out.getAttribute('data-for'));
			if (!input) return;
			var unit = parseFloat(out.getAttribute('data-unit-price')) || 0;
			input.addEventListener('change', function () {
				var qty = Math.min(parseInt(input.max, 10) || 10, Math.max(parseInt(input.min, 10) || 1, parseInt(input.value, 10) || 1));
				input.value = qty;
				out.textContent = money(unit * qty);
			});
		});
	}

	// Coupon boxes on the cart and checkout pages (demo rule: TIMEZONE10 = 10 % off).
	var COUPON = 'TIMEZONE10';
	function initCoupons(onApply) {
		document.querySelectorAll('[data-coupon-form]').forEach(function (form) {
			form.addEventListener('submit', function (e) {
				e.preventDefault();
				var input = form.querySelector('input[name="coupon"]');
				var status = form.querySelector('[data-coupon-status]');
				var code = input.value.trim().toUpperCase();
				var ok = code === COUPON;
				input.classList.toggle('is-invalid', !ok);
				if (ok) input.removeAttribute('aria-invalid'); else input.setAttribute('aria-invalid', 'true');
				if (status) {
					status.className = 'form_note ' + (ok ? 'is-success' : 'is-error');
					status.textContent = ok ? 'Coupon ' + COUPON + ' applied: 10% off your order.'
						: (code ? 'That code is not valid. Try ' + COUPON + ' in this demo.' : 'Enter a coupon code.');
				}
				if (ok && onApply) onApply(0.1);
				if (!ok) input.focus();
			});
		});
	}

	// Cart page: quantities recalculate each line and the totals, "Remove" deletes a line, the
	// shipping options change the total and the header cart label follows the number of items.
	function initCart() {
		var table = document.querySelector('[data-cart]');
		if (!table) {
			initCoupons(null);
			return;
		}
		var couponRate = 0;
		var subtotalEl = table.querySelector('[data-cart-subtotal]');
		var totalEl = table.querySelector('[data-cart-total]');
		var discountEl = table.querySelector('[data-cart-discount]');
		var discountRow = table.querySelector('[data-discount-row]');

		function update() {
			var subtotal = 0;
			var items = 0;
			table.querySelectorAll('[data-cart-row]').forEach(function (row) {
				var price = parseFloat(row.querySelector('[data-price]').getAttribute('data-price')) || 0;
				var input = row.querySelector('input[name="quantity"]');
				var qty = Math.min(10, Math.max(1, parseInt(input.value, 10) || 1));
				subtotal += price * qty;
				items += qty;
				row.querySelector('[data-line-total]').textContent = money(price * qty);
			});
			var free = table.querySelector('#ship-free');
			if (free) {
				free.disabled = subtotal < 500;
				if (free.disabled && free.checked) table.querySelector('#ship-local').checked = true;
			}
			var shipInput = table.querySelector('[data-shipping]:checked');
			var shipping = items && shipInput ? parseFloat(shipInput.value) || 0 : 0;
			var discount = Math.round(subtotal * couponRate * 100) / 100;
			if (subtotalEl) subtotalEl.textContent = money(subtotal);
			if (discountEl) discountEl.textContent = money(-discount);
			if (discountRow) discountRow.hidden = !discount;
			if (totalEl) totalEl.textContent = money(subtotal - discount + shipping);
			writeCount(items);
			setCartCount(items);
			return items;
		}

		initCoupons(function (rate) { couponRate = rate; update(); });

		table.addEventListener('change', function (e) {
			if (e.target.matches('input[name="quantity"]')) {
				e.target.value = Math.min(10, Math.max(1, parseInt(e.target.value, 10) || 1));
			}
			update();
		});
		table.addEventListener('input', function (e) {
			if (e.target.matches('input[name="quantity"]') && e.target.value !== '') update();
		});
		var updateBtn = table.querySelector('[data-cart-update]');
		if (updateBtn) {
			updateBtn.addEventListener('click', function () {
				var items = update();
				announce('Cart updated: ' + items + ' item' + (items === 1 ? '' : 's') + '.');
			});
		}
		table.addEventListener('click', function (e) {
			var remove = e.target.closest('[data-cart-remove]');
			if (!remove) return;
			var row = remove.closest('[data-cart-row]');
			var name = row.querySelector('.media-body a');
			row.remove();
			update();
			announce((name ? name.textContent : 'Item') + ' removed from your cart.');
			if (!table.querySelector('[data-cart-row]')) {
				var empty = document.createElement('tr');
				empty.innerHTML = '<td colspan="4" class="cart_empty">Your cart is empty. <a href="shop.html">Continue shopping</a></td>';
				table.querySelector('tbody').insertBefore(empty, table.querySelector('.bottom_button'));
			}
			var next = table.querySelector('[data-cart-remove]') || table.querySelector('.cart_empty a');
			if (next) next.focus();
		});

		// Shipping estimate (demo rule: anywhere with a postcode, 3–5 working days).
		var estimate = table.querySelector('[data-estimate-form]');
		if (estimate) {
			estimate.addEventListener('submit', function (e) {
				e.preventDefault();
				var zip = estimate.querySelector('input[name="zip"]');
				var status = estimate.querySelector('[data-estimate-status]');
				var empty = !zip.value.trim();
				zip.classList.toggle('is-invalid', empty);
				if (empty) {
					zip.setAttribute('aria-invalid', 'true');
					status.className = 'form_note is-error';
					status.textContent = 'Enter your postcode.';
					zip.focus();
					return;
				}
				zip.removeAttribute('aria-invalid');
				var country = estimate.querySelector('select[name="country"]');
				status.className = 'form_note is-success';
				status.textContent = 'We deliver to ' + zip.value.trim() + (country ? ', ' + country.options[country.selectedIndex].text : '') + ' in 3–5 working days.';
			});
		}
		update();
	}

	// Checkout: the order request email lists the order shown on the page.
	function initOrderSummary() {
		var field = document.querySelector('[data-order-summary]');
		if (!field) return;
		var lines = [];
		document.querySelectorAll('.order_box .order_line').forEach(function (line) {
			lines.push(line.textContent.replace(/\s+/g, ' ').trim());
		});
		field.value = lines.join('\n');
	}

	// Login and returning-customer forms: front-end demos (no shop backend in a template).
	function initDemoForms() {
		document.querySelectorAll('[data-demo-form]').forEach(function (form) {
			form.addEventListener('submit', function (e) {
				e.preventDefault();
				var status = form.querySelector('[data-demo-status]');
				var invalid = null;
				form.querySelectorAll('input[required]').forEach(function (input) {
					var bad = !input.checkValidity();
					input.classList.toggle('is-invalid', bad);
					if (bad) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
					if (bad && !invalid) invalid = input;
				});
				if (invalid) {
					status.className = 'form_note is-error';
					status.textContent = 'Please fill in the highlighted fields.';
					invalid.focus();
					return;
				}
				status.className = 'form_note is-success';
				status.textContent = form.getAttribute('data-demo-message') || 'Thank you!';
			});
		});
	}

	/* Front-end-only forms: the newsletter sign-ups and the blog comment form. A static template has
	   nowhere to store subscribers or comments, so these check the fields (the browser's own
	   validation runs first: required, type="email"), thank the visitor and reset. Connect them to
	   your mailing-list service or blog engine (README, "Forms"). */
	function initLocalForms() {
		document.querySelectorAll('[data-local-form]').forEach(function (form) {
			var status = form.querySelector('[data-local-status]');
			form.addEventListener('submit', function (e) {
				e.preventDefault();
				var invalid = null;
				form.querySelectorAll('input, textarea, select').forEach(function (field) {
					if (!field.willValidate) return;
					var bad = !field.checkValidity();
					field.classList.toggle('is-invalid', bad);
					if (bad) field.setAttribute('aria-invalid', 'true'); else field.removeAttribute('aria-invalid');
					if (bad && !invalid) invalid = field;
				});
				if (invalid) {
					if (status) {
						status.className = 'form_note is-error';
						status.textContent = invalid.type === 'email' && invalid.value ? 'Please enter a valid email address.' : 'Please fill in the highlighted fields.';
					}
					invalid.focus();
					return;
				}
				if (status) {
					status.className = 'form_note is-success';
					status.textContent = form.getAttribute('data-success') || 'Thank you!';
				}
				form.reset();
			});
		});
	}

	// Shop search (?q= from the header search): shows the watches whose name matches, in every tab.
	function initShopSearch() {
		var grid = document.querySelector('[data-shop]');
		if (!grid) return;
		var q = (params().get('q') || '').trim();
		if (!q) return;
		var words = q.toLowerCase().split(/\s+/);
		var note = document.querySelector('[data-search-note]');
		var count = 0;
		grid.querySelectorAll('[data-name]').forEach(function (card) {
			var text = (card.getAttribute('data-name') + ' ' + (card.getAttribute('data-tags') || '')).toLowerCase();
			var hit = words.every(function (w) { return text.indexOf(w) !== -1; });
			var cell = card.closest('[class*="col-"]') || card;
			cell.hidden = !hit;
			if (hit && card.closest('.tab-pane.active')) count++;
		});
		var shown = document.querySelector('[data-shop-count]');
		if (shown) shown.textContent = 'Showing ' + count + ' watch' + (count === 1 ? '' : 'es');
		var input = document.querySelector('#search-box input[name="q"]');
		if (input) input.value = q;
		if (note) {
			note.hidden = false;
			note.querySelector('[data-search-text]').textContent = count
				? count + ' watch' + (count === 1 ? '' : 'es') + ' match “' + q + '”.'
				: 'No watches match “' + q + '”.';
		}
	}

	// Shop sort buttons (Newest / Price / Popular): reorders the one product grid, no duplicate cards.
	function initShopSort() {
		var grid = document.querySelector('[data-shop]');
		var buttons = document.querySelectorAll('[data-sort]');
		if (!grid || !buttons.length) return;
		var row = grid.querySelector('.row');
		if (!row) return;
		var cells = Array.prototype.slice.call(row.children);
		var original = cells.slice();
		function price(cell) {
			var el = cell.querySelector('.popular-caption span');
			return el ? parseFloat(el.textContent.replace(/[^0-9.]/g, '')) || 0 : 0;
		}
		function rank(cell) {
			var card = cell.querySelector('[data-rank]');
			return card ? parseInt(card.getAttribute('data-rank'), 10) : 99;
		}
		buttons.forEach(function (btn) {
			btn.addEventListener('click', function () {
				var mode = btn.getAttribute('data-sort');
				var list = original.slice();
				if (mode === 'price') list.sort(function (a, b) { return price(b) - price(a); });
				if (mode === 'popular') list.sort(function (a, b) { return rank(a) - rank(b); });
				list.forEach(function (cell) { row.appendChild(cell); });
				buttons.forEach(function (b) {
					var on = b === btn;
					b.classList.toggle('active', on);
					b.setAttribute('aria-pressed', on ? 'true' : 'false');
				});
			});
		});
	}

	/* Footer year (was an inline document.write). */
	function initYear() {
		var year = String(new Date().getFullYear());
		document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = year; });
	}

	function init() {
		initBackToTop();
		initSearch();
		initSliders();
		initCartCount();
		initToggles();
		initQuantity();
		initCart();
		initOrderSummary();
		initDemoForms();
		initLocalForms();
		initShopSearch();
		initShopSort();
		initYear();
	}

	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
	else init();
})();
