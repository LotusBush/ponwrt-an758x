/*
 * luci-theme-ponwrt — PonWrt Optics theme menu module.
 * Contract: footer runs L.require('menu-ponwrt'); the module renders
 * the side navigation into #mainmenu-inner, the tab bar into #tabmenu,
 * and the mode menu into #modemenu, using ui.menu.load() of LuCI core.
 * Licensed to the public under the Apache License 2.0.
 */

'use strict';
'require baseclass';
'require dom';
'require ui';

return baseclass.extend({
	__init__() {
		ui.menu.load().then(L.bind(this.render, this));
	},

	render(tree) {
		let node = tree;
		let url = '';

		this.renderModeMenu(tree);

		if (L.env.dispatchpath.length >= 3) {
			for (var i = 0; i < 3 && node; i++) {
				node = node.children[L.env.dispatchpath[i]];
				url = url + (url ? '/' : '') + L.env.dispatchpath[i];
			}

			if (node)
				this.renderTabMenu(node, url);
		}

		this.bindSidebar();

		/* Interface cards are rendered after the menu, so observe the content
		 * area and decorate device badges as they appear. */
		if (this.observer == null) {
			this.observer = new MutationObserver(() => {
				this.decorateDeviceBadges();
				this.decoratePortCards();
				this.sizeZoneBars();
			});
			this.observer.observe(document.body, { childList: true, subtree: true });
		}

		this.decorateDeviceBadges();
		this.decoratePortCards();
		this.sizeZoneBars();
	},

	/**
	 * Interfaces page: all zone bars share the width of the widest natural
	 * content row (the lan row with 6 device icons), and the column centers
	 * them. CSS cannot reference "max of siblings", so measure here and
	 * publish one CSS var on the section.
	 */
	sizeZoneBars() {
		const section = document.getElementById('cbi-network-interface');
		if (section == null)
			return;
		const boxes = [...section.querySelectorAll('.ifacebox')];
		if (boxes.length == 0)
			return;
		/* natural rendered width = max-content with constraints released:
		 * a max-width of 124px (probe) pins every bar (inline width
		 * 294px was compressed to 124/100); releasing it + max-content
		 * renders the true one-row layout (probe: lan bar 357px, tiles
		 * single row). All bars then share that width via inline width
		 * + min/max; the td centers the group */
		boxes.forEach(b => { b.style.maxWidth = 'none'; b.style.width = 'max-content'; });
		const w = Math.max(...boxes.map(b => b.offsetWidth));
		boxes.forEach(b => { b.style.width = w + 'px'; b.style.minWidth = w + 'px'; b.style.maxWidth = 'none'; });
	},

	/**
	 * Port status cards (overview): LuCI ships one generic chip icon per
	 * link state, so WAN/LAN/PON ports look identical and disconnected
	 * ports are not distinguishable. Map each port device to its zone via
	 * network.js and swap the semantic icon: LAN = green chip, WAN =
	 * orange uplink arrow, PON = fibre symbol; disconnected = grey stroke
	 * with a slash, and the tile outline turns grey too (pw-port-down).
	 */
	decoratePortCards() {
		const boxes = [...document.querySelectorAll('.ifacebox')].filter(b => {
			const head = b.querySelector('.ifacebox-head');
			return head && b.querySelector('img[src*="resources/icons/port_"]');
		});
		if (boxes.length == 0)
			return;

		if (this.netPromise == null)
			this.netPromise = L.require('network');

		this.netPromise.then(net => Promise.resolve(net.getDevices())).then(devs => {
			const zones = {};
			devs.forEach(dev => {
				const dn = typeof dev.getName == 'function' ? dev.getName() : (dev.get ? dev.get('name') : null);
				if (dn == null)
					return;
				/* zone membership per netdev (works after ucode async bridge
				 * resolve); getNetwork() returns {sid} objects, not strings */
				const zn = typeof dev.getNetwork == 'function' ? dev.getNetwork() : null;
				const zid = typeof zn == 'string' ? zn : (zn && typeof zn.sid == 'string' ? zn.sid : null);
				if (/^pon/i.test(dn))
					zones[dn] = 'pon';
				else if (zid && /wan/i.test(zid))
					zones[dn] = 'wan';
				else if (zid)
					zones[dn] = 'lan';
			});

			boxes.forEach(box => {
				const name = box.querySelector('.ifacebox-head').textContent.trim();
				const img = box.querySelector('img[src*="resources/icons/port_"]');
				const src = img.getAttribute('src');
				const down = /_down/.test(src);
				const kind = zones[name] || 'lan';
				const icon = kind == 'pon'
					? 'port_pon' + (down ? '_down' : '')
					: 'port_' + kind + (down ? '_down' : '_up');
				const newsrc = src.replace(/[^/]+\.svg$/, icon + '.svg');
				if (newsrc != src)
					img.setAttribute('src', newsrc);
				box.classList.add('pw-port-' + kind, down ? 'pw-port-down' : 'pw-port-up');
			});
		}).catch(() => {});
	},

	/**
	 * Interfaces page device badges: the reference style shows the device
	 * name under each green outline icon. LuCI keeps the name only inside the
	 * tooltip ("Device: lan1"), so extract it and append a label span.
	 */
	decorateDeviceBadges() {
		const bodies = document.querySelectorAll('#cbi-network-interface .ifacebox-body');
		if (bodies.length == 0)
			return;

		bodies.forEach(body => {
			/* some containers are wrapped in plain spans, so match all depths */
			body.querySelectorAll('.cbi-tooltip-container').forEach(tc => {
				const tip = tc.querySelector('.cbi-tooltip');
				if (tip == null || tc.querySelector('.pw-icname') != null)
					return;
				const m = tip.textContent.match(/Device:\s*([\w.\-]+?)(?=Connected|MAC|RX|TX|$)/);
				if (m == null)
					return;
				tc.appendChild(E('span', { class: 'pw-icname' }, [ m[1] ]));
			});
		});
	},

	/**
	 * Side navigation into #mainmenu-inner, matching the standard reference
	 * layout: groups render as a header row (title + caret) with their
	 * children in a nested list; nested groups (e.g. Administration inside
	 * System, PON inside Network) render recursively. Groups start
	 * collapsed; only the group on the active page path is expanded, and
	 * clicking a header row toggles its subtree.
	 */
	renderMainMenu(tree, url, level, activePath) {
		const children = ui.menu.getChildren(tree);
		if (children.length == 0)
			return E([]);

		const ul = E('ul', { class: level ? 'pw-nav-sub' : 'pw-nav-root' });

		children.forEach(child => {
			const subchildren = ui.menu.getChildren(child);
			const isActive = activePath && activePath[0] == child.name;

			if (level == 0 && subchildren.length > 0) {
				/* Top-level group: header row + children list at level 1. */
				const li = E('li', { class: 'pw-nav-group' + (isActive ? ' open active' : '') });

				li.appendChild(E('a', {
					class: 'pw-nav-link' + (isActive ? ' active' : ''),
					href: '#',
					click: (ev) => {
						ev.preventDefault();
						const open = li.classList.toggle('open');
						const sub = li.querySelector(':scope > .pw-nav-sub');
						if (sub)
							sub.style.display = open ? '' : 'none';
					}
				}, [E('span', {}, _(child.title)), E('i', { class: 'pw-nav-caret' })]));

				const subul = this.renderMainMenu(child, url + '/' + child.name, level + 1,
					isActive ? activePath.slice(1) : null);
				subul.style.display = isActive ? '' : 'none';
				li.appendChild(subul);
				ul.appendChild(li);
			} else {
				/* Leaf, or nested group (Administration/PON): single row linking to
				 * its first page; official bootstrap stops the sidebar at level 1
				 * (level > 1 returns empty) — its children are content-area tabs. */
				const href = subchildren.length > 0
					? L.url(url + '/' + child.name, subchildren[0].name)
					: L.url(url, child.name);
				const li = E('li', { class: isActive ? 'active' : '' });

				li.appendChild(E('a', {
					class: 'pw-nav-link' + (subchildren.length > 0 ? ' pw-nav-group' : '') + (isActive ? ' active' : ''),
					href: href
				}, [E('span', {}, _(child.title))]));

				ul.appendChild(li);
			}
		});

		return ul;
	},

	renderSidebar(tree) {
		const container = document.querySelector('#mainmenu-inner');
		if (container == null)
			return;

		/* Sidebar shows the active mode branch (e.g. admin), starting from
		 * the mode node so entries are Status/System/Network/... */
		const mode = L.env.requestpath.length
			? L.env.requestpath[0]
			: (ui.menu.getChildren(tree)[0] || {}).name;

		const node = tree.children[mode];
		if (node == null)
			return;

		const path = L.env.dispatchpath.slice(1);
		const ul = this.renderMainMenu(node, mode, 0, path);

		dom.content(container, ul);
		container.style.display = '';
	},

	renderTabMenu(tree, url, level) {
		const container = document.querySelector('#tabmenu');
		if (container == null)
			return E([]);

		const ul = E('ul', { class: 'tabs' });
		const children = ui.menu.getChildren(tree);
		let activeNode = null;

		children.forEach(child => {
			const isActive = (L.env.dispatchpath[3 + (level || 0)] == child.name);
			const activeClass = isActive ? ' active' : '';
			const className = 'tabmenu-item-%s %s'.format(child.name, activeClass);

			ul.appendChild(E('li', { class: className }, [
				E('a', { href: L.url(url, child.name) }, [ _(child.title) ])]));

			if (isActive)
				activeNode = child;
		});

		if (ul.children.length == 0)
			return E([]);

		container.appendChild(ul);
		container.style.display = '';

		if (activeNode)
			this.renderTabMenu(activeNode, url + '/' + activeNode.name, (level || 0) + 1);

		return ul;
	},

	renderModeMenu(tree) {
		const ul = document.querySelector('#modemenu');
		if (ul == null)
			return;

		const children = ui.menu.getChildren(tree);

		children.forEach((child, index) => {
			const isActive = L.env.requestpath.length
				? child.name === L.env.requestpath[0]
				: index === 0;

			ul.appendChild(E('li', { class: isActive ? 'active' : '' }, [
				E('a', { href: L.url(child.name) }, [ _(child.title) ])
			]));
		});

		if (ul.children.length > 1)
			ul.style.display = '';

		this.renderSidebar(tree);
	},

	/**
	 * Sidebar toggle for narrow screens: showSide button and scrim.
	 */
	bindSidebar() {
		const sidebar = document.querySelector('.pw-sidebar');
		const showSide = document.querySelector('.showSide');
		const scrim = document.querySelector('#pwScrim');

		if (sidebar == null || showSide == null)
			return;

		const setOpen = (open) => {
			sidebar.classList.toggle('pw-open', open);
			if (scrim)
				scrim.classList.toggle('pw-scrim-active', open);
			showSide.setAttribute('aria-expanded', open ? 'true' : 'false');
		};

		showSide.addEventListener('click', (ev) => {
			ev.preventDefault();
			setOpen(!sidebar.classList.contains('pw-open'));
		});

		if (scrim)
			scrim.addEventListener('click', () => setOpen(false));

		document.addEventListener('keydown', (ev) => {
			if (ev.key === 'Escape' && sidebar.classList.contains('pw-open')) {
				setOpen(false);
				showSide.focus();
			}
		});

		/* Clicking any real link inside the sidebar closes it on mobile. */
		sidebar.addEventListener('click', (ev) => {
			const a = ev.target.closest('a[href]');
			if (a && a.getAttribute('href') != '#' && window.innerWidth < 992)
				setOpen(false);
		});
	}
});
