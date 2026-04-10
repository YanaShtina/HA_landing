function initFaq() {
	console.log('initFaq: start');

	const accordion = document.querySelector('[data-accordion]');
	console.log('initFaq: accordion', accordion);

	if (!accordion) {
		console.log('initFaq: accordion not found');
		return;
	}

	const items = accordion.querySelectorAll('.faq-item');
	console.log('initFaq: items count', items.length);

	if (!items.length) {
		console.log('initFaq: no faq items');
		return;
	}

	function closeItem(item) {
		const body = item.querySelector('.faq-item__body');

		if (!body) {
			console.log('closeItem: body not found', item);
			return;
		}

		item.classList.remove('is-open');
		body.style.maxHeight = '0px';

		console.log('closeItem:', item);
	}

	function openItem(item) {
		const body = item.querySelector('.faq-item__body');

		if (!body) {
			console.log('openItem: body not found', item);
			return;
		}

		item.classList.add('is-open');
		body.style.maxHeight = body.scrollHeight + 'px';

		console.log('openItem:', item, 'height =', body.scrollHeight);
	}

	items.forEach((item, index) => {
		const button = item.querySelector('.faq-item__head');
		const body = item.querySelector('.faq-item__body');

		console.log(`item ${index}:`, item);
		console.log(`button ${index}:`, button);
		console.log(`body ${index}:`, body);

		if (!button || !body) {
			console.log(`item ${index}: missing button or body`);
			return;
		}

		if (item.classList.contains('is-open')) {
			body.style.maxHeight = body.scrollHeight + 'px';
			console.log(`item ${index}: set initial open height`, body.scrollHeight);
		} else {
			body.style.maxHeight = '0px';
			console.log(`item ${index}: set initial closed`);
		}

		button.addEventListener('click', () => {
			const isOpen = item.classList.contains('is-open');
			console.log(`click item ${index}, isOpen =`, isOpen);

			items.forEach((currentItem, currentIndex) => {
				if (currentItem !== item) {
					closeItem(currentItem);
					console.log(`close other item ${currentIndex}`);
				}
			});

			if (isOpen) {
				closeItem(item);
				console.log(`item ${index} closed`);
			} else {
				openItem(item);
				console.log(`item ${index} opened`);
			}
		});
	});

	window.addEventListener('resize', () => {
		console.log('faq resize');

		items.forEach((item, index) => {
			const body = item.querySelector('.faq-item__body');

			if (item.classList.contains('is-open') && body) {
				body.style.maxHeight = body.scrollHeight + 'px';
				console.log(`resize update item ${index}`, body.scrollHeight);
			}
		});
	});

	console.log('initFaq: complete');
}

document.addEventListener('DOMContentLoaded', initFaq);