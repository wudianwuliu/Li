/* 李佳强 · 个人主页 — 交互脚本 */
(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 年份 ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- 打字机：轮换职位 ---------- */
  const typeEl = document.getElementById('typewriter');
  if (typeEl) {
    const roles = ['数据开发工程师', '大数据开发工程师', '数据链路构建者', 'ETL / 数仓工程师'];
    if (prefersReducedMotion) {
      typeEl.textContent = roles[0];
    } else {
      let roleIndex = 0;
      let charIndex = 0;
      let deleting = false;

      const tick = () => {
        const role = roles[roleIndex % roles.length];
        if (!deleting) {
          charIndex += 1;
          if (charIndex >= role.length + 1) {
            typeEl.textContent = role;
            deleting = true;
            window.setTimeout(tick, 1800);
          } else {
            typeEl.textContent = role.slice(0, charIndex);
            window.setTimeout(tick, 80 + Math.random() * 70);
          }
        } else {
          charIndex -= 1;
          if (charIndex <= 0) {
            charIndex = 0;
            typeEl.textContent = '';
            deleting = false;
            roleIndex += 1;
            window.setTimeout(tick, 340);
          } else {
            typeEl.textContent = role.slice(0, charIndex);
            window.setTimeout(tick, 34);
          }
        }
      };

      window.setTimeout(tick, 450);
    }
  }

  /* ---------- 移动端导航 ---------- */
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.getElementById('nav-links');
  if (navToggle && navLinks) {
    const setNavOpen = (open) => {
      navToggle.setAttribute('aria-expanded', String(open));
      navLinks.classList.toggle('open', open);
    };

    navToggle.addEventListener('click', () => {
      setNavOpen(navToggle.getAttribute('aria-expanded') !== 'true');
    });

    navLinks.addEventListener('click', (event) => {
      if (event.target.closest('a')) setNavOpen(false);
    });

    document.addEventListener('click', (event) => {
      if (!event.target.closest('.site-header')) setNavOpen(false);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 860) setNavOpen(false);
    });
  }

  /* ---------- 顶部滚动进度条 ---------- */
  const progressEl = document.getElementById('scroll-progress');
  if (progressEl) {
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      progressEl.style.width = (scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0) + '%';
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
  }

  /* ---------- 回到顶部 ---------- */
  const topBtn = document.getElementById('back-to-top');
  if (topBtn) {
    const updateTopBtn = () => topBtn.classList.toggle('show', window.scrollY > 640);
    updateTopBtn();
    window.addEventListener('scroll', updateTopBtn, { passive: true });
    topBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- 导航高亮（Scroll Spy） ---------- */
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const spyLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  if (sections.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = '#' + entry.target.id;
        spyLinks.forEach((link) => link.classList.toggle('active', link.getAttribute('href') === id));
      });
    }, { rootMargin: '-40% 0px -52% 0px', threshold: 0 });
    sections.forEach((section) => spy.observe(section));
  }

  /* ---------- 入场动画 ---------- */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  document.querySelectorAll('.stagger').forEach((group) => {
    Array.from(group.children).forEach((child, index) => {
      if (child.classList.contains('reveal') && !child.style.getPropertyValue('--d')) {
        child.style.setProperty('--d', (index * 0.07).toFixed(2) + 's');
      }
    });
  });

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in-view'));
  }

  /* ---------- 复制邮箱 ---------- */
  const EMAIL = '2160290733@qq.com';
  const copyBtn = document.getElementById('copy-email');
  const toast = document.getElementById('toast');
  let toastTimer = 0;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2400);
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (err) {
        ok = false;
      }
      textarea.remove();
      return ok;
    }
  };

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const ok = await copyText(EMAIL);
      showToast(ok ? '邮箱已复制：' + EMAIL : '复制失败，请手动复制邮箱');
    });
  }

  /* ---------- 背景粒子网络 ---------- */
  const canvas = document.getElementById('bg-canvas');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let nodes = [];
    let rafId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const LINK_DISTANCE = 140;
    const COLORS = ['rgba(34, 211, 238, ', 'rgba(139, 92, 246, ', 'rgba(52, 211, 153, '];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(90, Math.max(30, Math.round((width * height) / 20000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.26,
        vy: (Math.random() - 0.5) * 0.26,
        r: Math.random() * 1.5 + 0.8,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < LINK_DISTANCE * LINK_DISTANCE) {
            const alpha = (1 - Math.sqrt(distSq) / LINK_DISTANCE) * 0.14;
            ctx.strokeStyle = 'rgba(148, 176, 214, ' + alpha.toFixed(3) + ')';
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      nodes.forEach((node) => {
        node.x += node.vx;
        node.y += node.vy;
        if (node.x < -24 || node.x > width + 24) node.vx *= -1;
        if (node.y < -24 || node.y > height + 24) node.vy *= -1;

        ctx.fillStyle = node.color + '0.5)';
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const loop = () => {
      draw();
      rafId = window.requestAnimationFrame(loop);
    };

    resize();

    if (prefersReducedMotion) {
      draw();
    } else {
      loop();
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        } else if (!rafId) {
          loop();
        }
      });
    }

    window.addEventListener('resize', () => {
      resize();
      if (prefersReducedMotion) draw();
    });
  }
})();
