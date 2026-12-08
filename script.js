/* ==========================================================================
   Ruskin Bond Literary Portfolio — Shared Client Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Mobile navigation toggle
  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.querySelector('.site-nav');

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = siteNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // 2. Subtle scroll-reveal animations
  const revealTargets = document.querySelectorAll(
    '.card, .stat-box, .quote-callout, .credit-box, .portrait-figure, .htl-panel'
  );

  if (revealTargets.length > 0) {
    revealTargets.forEach((el, idx) => {
      el.setAttribute('data-reveal', '');
      el.style.transitionDelay = `${Math.min((idx % 3) * 60, 120)}ms`;
    });

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealTargets.forEach((el) => el.classList.add('is-visible'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );

      revealTargets.forEach((el) => revealObserver.observe(el));
    }
  }

  // 3. Clickable Horizontal Timeline (About & Awards pages)
  const htlWrappers = document.querySelectorAll('.htl-wrapper');
  htlWrappers.forEach((wrapper) => {
    const nodes = Array.from(wrapper.querySelectorAll('.htl-node'));
    const panel = wrapper.querySelector('.htl-panel');
    const mediaBox = wrapper.querySelector('.htl-media');
    const imgEl = wrapper.querySelector('.htl-img');
    const metaEl = wrapper.querySelector('.htl-body-meta');
    const titleEl = wrapper.querySelector('.htl-body-title');
    const descEl = wrapper.querySelector('.htl-body-desc');
    const captionEl = wrapper.querySelector('.htl-body-caption');
    const sourceEl = wrapper.querySelector('.htl-source-link');
    const counterEl = wrapper.querySelector('.htl-counter');
    const prevBtn = wrapper.querySelector('.htl-prev');
    const nextBtn = wrapper.querySelector('.htl-next');

    if (nodes.length === 0 || !panel) return;

    let activeIndex = 0;
    let autoplayTimer = null;

    // Add progress bar and Auto-Play button to toolbar
    const toolbar = wrapper.querySelector('.htl-toolbar');
    const navBox = wrapper.querySelector('.htl-nav');
    let progressFill = null;
    if (toolbar) {
      const progressWrap = document.createElement('div');
      progressWrap.className = 'htl-progress-wrap';
      progressFill = document.createElement('div');
      progressFill.className = 'htl-progress-fill';
      progressWrap.appendChild(progressFill);
      toolbar.after(progressWrap);
    }

    const playIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>';
    const pauseIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>';

    let playBtn = null;
    if (navBox) {
      playBtn = document.createElement('button');
      playBtn.className = 'btn btn-outline htl-play';
      playBtn.type = 'button';
      playBtn.setAttribute('aria-label', 'Auto-Play');
      playBtn.title = 'Auto-Play';
      playBtn.innerHTML = playIcon;
      navBox.appendChild(playBtn);
    }

    // Preload all milestone images in the background for instant switching
    const preloadedImages = new Map();
    nodes.forEach((n) => {
      const src = n.dataset.img;
      if (src && !preloadedImages.has(src)) {
        const preload = new Image();
        preload.decoding = 'async';
        preload.src = src;
        preloadedImages.set(src, preload);
      }
    });

    if (imgEl && mediaBox) {
      imgEl.addEventListener('load', () => {
        mediaBox.classList.remove('is-loading');
      });
      imgEl.addEventListener('error', () => {
        mediaBox.classList.remove('is-loading');
      });
    }

    const selectMilestone = (index, animate = true) => {
      const prevIndex = activeIndex;
      activeIndex = Math.max(0, Math.min(nodes.length - 1, index));
      const direction = activeIndex >= prevIndex ? 'next' : 'prev';
      const activeNode = nodes[activeIndex];

      nodes.forEach((n, i) => {
        const isCurrent = i === activeIndex;
        n.classList.toggle('is-active', isCurrent);
        n.setAttribute('aria-selected', String(isCurrent));
      });

      if (prevBtn) prevBtn.disabled = activeIndex === 0;
      if (nextBtn) nextBtn.disabled = activeIndex === nodes.length - 1;
      if (progressFill) {
        const pct = nodes.length > 1 ? ((activeIndex + 1) / nodes.length) * 100 : 100;
        progressFill.style.width = `${pct}%`;
      }

      const { year, tag, title, desc, img, alt, caption, source, fit } = activeNode.dataset;

      if (mediaBox) {
        mediaBox.classList.toggle('is-contain', fit === 'contain');
      }
      if (imgEl && img) {
        const cached = preloadedImages.get(img);
        const alreadyLoaded = cached && cached.complete && cached.naturalWidth > 0;
        if (mediaBox) {
          mediaBox.classList.toggle('is-loading', !alreadyLoaded);
        }
        imgEl.src = img;
        imgEl.alt = alt || title || '';
        if (imgEl.complete && imgEl.naturalWidth > 0 && mediaBox) {
          mediaBox.classList.remove('is-loading');
        }
      }
      if (metaEl) metaEl.textContent = `${year || ''}${tag ? ` · ${tag}` : ''}`;
      if (titleEl) titleEl.textContent = title || '';
      if (descEl) descEl.textContent = desc || '';
      if (captionEl) captionEl.textContent = caption || '';
      if (sourceEl && source) sourceEl.href = source;
      if (counterEl) counterEl.textContent = `${activeIndex + 1} of ${nodes.length} · ${year || ''}`;

      if (animate && !prefersReducedMotion) {
        panel.classList.remove('is-sliding-next', 'is-sliding-prev');
        void panel.offsetWidth;
        panel.classList.add(direction === 'next' ? 'is-sliding-next' : 'is-sliding-prev');
      }

      activeNode.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
    };

    const stopAutoplay = () => {
      if (autoplayTimer) {
        clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
      if (playBtn) {
        playBtn.innerHTML = playIcon;
        playBtn.setAttribute('aria-label', 'Auto-Play');
        playBtn.title = 'Auto-Play';
      }
    };

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (autoplayTimer) {
          stopAutoplay();
        } else {
          playBtn.innerHTML = pauseIcon;
          playBtn.setAttribute('aria-label', 'Pause');
          playBtn.title = 'Pause';
          autoplayTimer = setInterval(() => {
            const next = activeIndex + 1 >= nodes.length ? 0 : activeIndex + 1;
            selectMilestone(next, true);
          }, 3200);
        }
      });
    }

    nodes.forEach((node, i) => {
      node.addEventListener('click', () => {
        stopAutoplay();
        selectMilestone(i, true);
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        stopAutoplay();
        selectMilestone(activeIndex - 1, true);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        stopAutoplay();
        selectMilestone(activeIndex + 1, true);
      });
    }

    // Easy touch, mouse drag, and trackpad horizontal swipe support on detail panel
    let swipeStartX = 0;
    let swipeStartY = 0;
    let wheelCooldown = false;

    const handleSwipe = (diffX, diffY) => {
      if (Math.abs(diffX) > 28 && Math.abs(diffX) > Math.abs(diffY)) {
        stopAutoplay();
        if (diffX < 0 && activeIndex < nodes.length - 1) selectMilestone(activeIndex + 1, true);
        if (diffX > 0 && activeIndex > 0) selectMilestone(activeIndex - 1, true);
      }
    };

    panel.addEventListener('touchstart', (e) => {
      swipeStartX = e.changedTouches[0].screenX;
      swipeStartY = e.changedTouches[0].screenY;
    }, { passive: true });
    panel.addEventListener('touchend', (e) => {
      handleSwipe(
        e.changedTouches[0].screenX - swipeStartX,
        e.changedTouches[0].screenY - swipeStartY
      );
    }, { passive: true });

    panel.addEventListener('mousedown', (e) => {
      if (e.target.closest('a, button')) return;
      swipeStartX = e.clientX;
      swipeStartY = e.clientY;
    });
    panel.addEventListener('mouseup', (e) => {
      if (!swipeStartX) return;
      const diffX = e.clientX - swipeStartX;
      const diffY = e.clientY - swipeStartY;
      swipeStartX = 0;
      handleSwipe(diffX, diffY);
    });

    panel.addEventListener('wheel', (e) => {
      if (wheelCooldown) return;
      if (Math.abs(e.deltaX) > 25 && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        wheelCooldown = true;
        stopAutoplay();
        if (e.deltaX > 0 && activeIndex < nodes.length - 1) selectMilestone(activeIndex + 1, true);
        if (e.deltaX < 0 && activeIndex > 0) selectMilestone(activeIndex - 1, true);
        setTimeout(() => { wheelCooldown = false; }, 450);
      }
    }, { passive: false });

    selectMilestone(0, false);
  });

  // 4. Works page category filter and live search
  const filterButtons = document.querySelectorAll('.filter-pill:not(.bio-tab)');
  const workCards = document.querySelectorAll('.work-card');
  const searchToggle = document.getElementById('works-search-toggle');
  const searchInput = document.getElementById('works-search');
  const emptyState = document.getElementById('works-empty');
  const countLabel = document.getElementById('works-count');

  if (workCards.length > 0 && filterButtons.length > 0) {
    let activeCategory = 'all';
    let searchTerm = '';

    const applyFilters = () => {
      let visibleCount = 0;

      workCards.forEach((card) => {
        const category = card.dataset.category || '';
        const text = card.textContent.toLowerCase();
        const matchesCategory = activeCategory === 'all' || category === activeCategory;
        const matchesSearch = searchTerm === '' || text.includes(searchTerm);
        const shouldShow = matchesCategory && matchesSearch;

        card.hidden = !shouldShow;
        if (shouldShow) visibleCount += 1;
      });

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }
      if (countLabel) {
        countLabel.textContent = `${visibleCount} ${visibleCount === 1 ? 'work' : 'works'} shown`;
      }
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => {
          b.classList.remove('is-active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');
        activeCategory = btn.dataset.filter || 'all';
        applyFilters();
      });
    });

    if (searchToggle && searchInput) {
      searchToggle.addEventListener('click', () => {
        const isOpen = searchToggle.getAttribute('aria-expanded') === 'true';
        searchToggle.setAttribute('aria-expanded', String(!isOpen));
        searchInput.hidden = isOpen;
        if (!isOpen) {
          searchInput.focus();
        } else {
          searchInput.value = '';
          searchTerm = '';
          applyFilters();
        }
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', (event) => {
        searchTerm = event.target.value.trim().toLowerCase();
        applyFilters();
      });
    }

    applyFilters();
  }

  // 5. About page interactive biography tabs
  const bioTabs = document.querySelectorAll('.bio-tab');
  const bioPanels = document.querySelectorAll('.bio-tab-panel');
  if (bioTabs.length > 0 && bioPanels.length > 0) {
    bioTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.bio;
        bioTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        bioPanels.forEach((panel) => {
          panel.hidden = panel.dataset.bioPanel !== target;
        });
      });
    });
  }

  // 6. Universal symbolic explore toggles (Works, Mussoorie, etc.)
  document.querySelectorAll('.work-explore-btn').forEach((exploreBtn) => {
    const card = exploreBtn.closest('.card');
    const desc = card ? card.querySelector('.work-desc') : null;
    if (!desc) return;

    exploreBtn.addEventListener('click', () => {
      const isExpanded = exploreBtn.getAttribute('aria-expanded') === 'true';
      exploreBtn.setAttribute('aria-expanded', String(!isExpanded));
      desc.hidden = isExpanded;
    });
  });

  // 7. Home page quote rotator
  const quoteTextEl = document.getElementById('rotator-quote');
  const quoteSourceEl = document.getElementById('rotator-source');
  const nextQuoteBtn = document.getElementById('next-quote-btn');

  if (quoteTextEl && quoteSourceEl && nextQuoteBtn) {
    const quotes = [
      {
        text: '“It is always the same with mountains. Once you have lived with them for any length of time, you belong to them. There is no escape.”',
        source: '— Ruskin Bond, Rain in the Mountains'
      },
      {
        text: '“Happiness is a mysterious thing, to be found somewhere between too little and too much.”',
        source: '— Ruskin Bond, A Little Book of Happiness'
      },
      {
        text: '“And when all the wars are over, a butterfly will still be beautiful.”',
        source: '— Ruskin Bond'
      },
      {
        text: '“I have never been able to resist a good story, or a quiet hill road after rain.”',
        source: '— Ruskin Bond, Landour Days'
      }
    ];

    let currentIndex = 0;
    nextQuoteBtn.addEventListener('click', () => {
      currentIndex = (currentIndex + 1) % quotes.length;
      quoteTextEl.textContent = quotes[currentIndex].text;
      quoteSourceEl.textContent = quotes[currentIndex].source;
    });
  }

  // 8. All-page linear sliding navigation (first page to last page: half-arrows + bottom dots)
  const pages = [
    { href: 'index.html', label: 'Home' },
    { href: 'about.html', label: 'About' },
    { href: 'works.html', label: 'Works' },
    { href: 'mussoorie.html', label: 'Mussoorie & Themes' },
    { href: 'awards.html', label: 'Awards & Honors' },
    { href: 'sources.html', label: 'Sources' }
  ];

  const currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const currentPageIndex = Math.max(
    0,
    pages.findIndex((p) => p.href.toLowerCase() === currentFile)
  );

  const mainEl = document.querySelector('main');

  if (!prefersReducedMotion && mainEl) {
    const incomingDir = sessionStorage.getItem('slideDir') || 'next';
    sessionStorage.removeItem('slideDir');
    mainEl.classList.add(incomingDir === 'prev' ? 'page-sliding-in-prev' : 'page-sliding-in-next');
  }

  const navigateWithSlide = (targetHref, dir = 'next') => {
    if (prefersReducedMotion || !mainEl) {
      window.location.href = targetHref;
      return;
    }
    sessionStorage.setItem('slideDir', dir);
    mainEl.classList.add(dir === 'prev' ? 'page-sliding-out-prev' : 'page-sliding-out-next');
    setTimeout(() => {
      window.location.href = targetHref;
    }, 200);
  };

  const isFirstPage = currentPageIndex === 0;
  const isLastPage = currentPageIndex === pages.length - 1;
  const prevPage = isFirstPage ? null : pages[currentPageIndex - 1];
  const nextPage = isLastPage ? null : pages[currentPageIndex + 1];

  const prevArrow = document.createElement('button');
  prevArrow.className = 'page-half-arrow prev';
  prevArrow.type = 'button';
  prevArrow.disabled = isFirstPage;
  prevArrow.setAttribute('aria-label', prevPage ? `Previous page: ${prevPage.label}` : 'First page');
  prevArrow.title = prevPage ? prevPage.label : 'First page';
  prevArrow.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>';
  if (prevPage) {
    prevArrow.addEventListener('click', () => navigateWithSlide(prevPage.href, 'prev'));
  }

  const nextArrow = document.createElement('button');
  nextArrow.className = 'page-half-arrow next';
  nextArrow.type = 'button';
  nextArrow.disabled = isLastPage;
  nextArrow.setAttribute('aria-label', nextPage ? `Next page: ${nextPage.label}` : 'Last page');
  nextArrow.title = nextPage ? nextPage.label : 'Last page';
  nextArrow.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>';
  if (nextPage) {
    nextArrow.addEventListener('click', () => navigateWithSlide(nextPage.href, 'next'));
  }

  document.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.key === 'ArrowLeft' && prevPage) navigateWithSlide(prevPage.href, 'prev');
    if (e.key === 'ArrowRight' && nextPage) navigateWithSlide(nextPage.href, 'next');
  });

  // Easy touch swipe between pages (ignoring swipes inside timeline/cards)
  let pageSwipeX = 0;
  let pageSwipeY = 0;
  document.addEventListener('touchstart', (e) => {
    if (e.target.closest('.htl-panel, .htl-track, input, textarea')) {
      pageSwipeX = 0;
      return;
    }
    pageSwipeX = e.changedTouches[0].screenX;
    pageSwipeY = e.changedTouches[0].screenY;
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (!pageSwipeX) return;
    const diffX = e.changedTouches[0].screenX - pageSwipeX;
    const diffY = e.changedTouches[0].screenY - pageSwipeY;
    pageSwipeX = 0;
    if (Math.abs(diffX) > 55 && Math.abs(diffX) > Math.abs(diffY) * 1.4) {
      if (diffX < 0 && nextPage) navigateWithSlide(nextPage.href, 'next');
      if (diffX > 0 && prevPage) navigateWithSlide(prevPage.href, 'prev');
    }
  }, { passive: true });

  const dotsNav = document.createElement('nav');
  dotsNav.className = 'page-dots';
  dotsNav.setAttribute('aria-label', 'Page slider');

  pages.forEach((p, idx) => {
    const dot = document.createElement('button');
    dot.className = `page-dot${idx === currentPageIndex ? ' is-active' : ''}`;
    dot.type = 'button';
    dot.setAttribute('aria-label', `Go to ${p.label}`);
    dot.title = p.label;
    if (idx === currentPageIndex) {
      dot.setAttribute('aria-current', 'page');
    }
    dot.addEventListener('click', () => {
      if (idx !== currentPageIndex) {
        navigateWithSlide(p.href, idx > currentPageIndex ? 'next' : 'prev');
      }
    });
    dotsNav.appendChild(dot);
  });

  document.body.append(prevArrow, nextArrow);

  const footer = document.querySelector('.site-footer');
  if (footer) {
    footer.before(dotsNav);
  } else {
    document.body.append(dotsNav);
  }
});
