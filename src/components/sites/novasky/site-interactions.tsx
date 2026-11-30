"use client";

import { useEffect, useRef } from "react";

import "./interactions.css";

const sliderSelector = ".swiper, .swiper-container";
const interactiveSelector = ".tab-title[data-id], .item-dot[data-id], .swiper-arrow, .load-more-projects, .search-tab-title[data-id]";
function getId(hash: string) {
  return hash.startsWith("#") ? document.getElementById(hash.slice(1)) : null;
}

function sliderOptions(slider: HTMLElement, width: number) {
  if (slider.matches(".home-projects")) return { count: 1, delay: 5000, loop: true, fade: true };
  if (slider.matches(".home-members")) return { count: width < 768 ? 3 : 4, delay: 5000 };
  if (slider.matches(".featured-projects")) return { count: 1, fade: true };
  if (slider.matches(".values-images")) return { count: 1, delay: 4000, loop: true, fade: true };
  if (slider.matches(".vision-mission")) return { count: 1, delay: 4000, loop: true };
  if (slider.matches(".library-swiper")) return { count: width < 768 ? 1.4 : 2 };
  if (slider.matches(".about-leaders")) return { count: width < 768 ? 2 : width < 1200 ? 3 : 4, delay: 3000, loop: true };
  if (slider.matches(".slider_gallery_td")) return { count: width < 767 ? 2 : width < 991 ? 3 : 4, delay: 4000, loop: true };
  if (slider.matches(".posts-list, .related-posts-swiper")) return { count: width < 768 ? 2 : 3, loop: true };
  if (slider.matches(".related-projects, .project-posts-slide")) return { count: width < 992 ? 2 : 3, loop: false };
  return { count: 1, loop: slider.matches('[class*="project-utilities-"]') };
}

function sliderControls(slider: HTMLElement) {
  return slider.closest<HTMLElement>(
    ".tab-content, .projects-banner, .term-posts, .related-posts, .about-sec-7, .project-details-9, .project-details-11, .project-details-12, .slider_gallery_td",
  ) ?? slider;
}

function setupSliders(root: HTMLElement, english: boolean, signal: AbortSignal) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sliders = new Map<HTMLElement, (index: number) => void>();
  const cleanups: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>(sliderSelector).forEach((slider) => {
    const track = slider.querySelector<HTMLElement>(":scope > .swiper-wrapper");
    const slides = Array.from(track?.querySelectorAll<HTMLElement>(":scope > .swiper-slide") ?? []);
    if (!track || !slides.length) return;
    const controls = sliderControls(slider);
    const arrows = Array.from(controls.querySelectorAll<HTMLElement>(".swiper-arrow"));
    const dots = controls.querySelector<HTMLElement>(".swiper-pagination");
    const progress = controls.querySelector<HTMLElement>(".swiper-progress");
    const progressFill = progress?.appendChild(document.createElement("span"));
    progressFill?.classList.add("swiper-pagination-progressbar-fill");
    const options = () => sliderOptions(slider, window.innerWidth);
    let active = 0;
    let last = 0;
    let settleTimer = 0;

    slider.dataset.novaskyCarousel = options().fade ? "fade" : "track";

    function update() {
      slides.forEach((slide, index) => {
        slide.classList.toggle("swiper-slide-active", active === index);
        slide.classList.toggle("swiper-slide-next", active + 1 === index);
        if (options().fade) slide.inert = active !== index;
      });
      arrows.forEach((arrow) => {
        const disabled = !last || (!options().loop && active === (arrow.classList.contains("prev") ? 0 : last));
        arrow.classList.toggle("swiper-button-disabled", disabled);
        arrow.setAttribute("aria-disabled", String(disabled));
      });
      if (dots) {
        Array.from(dots.children).forEach((dot, index) => {
          dot.classList.toggle("swiper-pagination-bullet-active", active === index);
          dot.setAttribute("aria-current", active === index ? "true" : "false");
        });
      }
      if (progressFill) progressFill.style.transform = `scaleX(${(active + 1) / (last + 1)})`;
      if (slider.matches(".values-images")) {
        slider.closest(".about-values")?.querySelectorAll<HTMLElement>(".item-dot, .item-content").forEach((item) => {
          item.classList.toggle("active", item.dataset.id === String(active));
        });
      }
      if (slider.matches(".vision-mission")) {
        const section = slider.closest(".about-sec-5");
        const paired = section?.querySelector<HTMLElement>(".vision-mission-content");
        if (paired) sliders.get(paired)?.(active);
        section?.querySelectorAll<HTMLElement>(".tab-title[data-id]").forEach((item) => {
          item.classList.toggle("active", item.dataset.id === String(active));
        });
      }
    }

    function go(index: number, smooth = true) {
      active = options().loop && last > 0 ? (index + last + 1) % (last + 1) : Math.max(0, Math.min(last, index));
      if (!options().fade && track) {
        const slideLeft = slides[active].offsetLeft - slides[0].offsetLeft;
        track.scrollTo({ left: slideLeft, behavior: smooth && !reduceMotion.matches ? "smooth" : "instant" });
      }
      update();
    }

    const resize = () => {
      const { count } = options();
      slider.style.setProperty("--novasky-slide-width", `${100 / count}%`);
      const newLast = Math.max(0, Math.ceil(slides.length - count));
      if (dots && dots.children.length !== newLast + 1) {
        dots.replaceChildren();
        dots.classList.add("swiper-pagination-bullets");
        if (newLast > 0) {
          for (let index = 0; index <= newLast; index += 1) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "swiper-pagination-bullet";
            button.setAttribute("aria-label", `${english ? "Slide" : "Trang trình chiếu"} ${index + 1}`);
            button.addEventListener("click", () => go(index), { signal });
            dots.appendChild(button);
          }
        }
      }
      last = newLast;
      go(active, false);
    };

    sliders.set(slider, go);
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(slider);
    track.addEventListener("scroll", () => {
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        const step = slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : 0;
        if (!step) return;
        active = Math.min(last, Math.abs(track.scrollWidth - track.clientWidth - track.scrollLeft) < 2
          ? last
          : Math.round(track.scrollLeft / step));
        update();
      }, 100);
    }, { passive: true, signal });
    arrows.forEach((arrow) => {
      arrow.setAttribute("aria-label", arrow.classList.contains("prev")
        ? (english ? "Previous slide" : "Trang trước")
        : (english ? "Next slide" : "Trang sau"));
      arrow.addEventListener("click", () => go(active + (arrow.classList.contains("prev") ? -1 : 1)), { signal });
    });

    let pointerStart = 0;
    if (options().fade) {
      track.addEventListener("pointerdown", (event) => { pointerStart = event.clientX; }, { signal });
      track.addEventListener("pointerup", (event) => {
        const delta = event.clientX - pointerStart;
        if (Math.abs(delta) > 45) go(active + (delta < 0 ? 1 : -1));
      }, { signal });
    }
    const delay = options().delay;
    const timer = delay ? window.setInterval(() => {
      if (document.hidden || reduceMotion.matches || slider.matches(":hover, :focus-within")) return;
      const rect = slider.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) go(active < last ? active + 1 : 0);
    }, delay) : 0;
    cleanups.push(() => {
      observer.disconnect();
      window.clearTimeout(settleTimer);
      window.clearInterval(timer);
      progressFill?.remove();
      dots?.replaceChildren();
    });
  });

  return { sliders, cleanup: () => cleanups.forEach((cleanup) => cleanup()) };
}

function setTab(tab: HTMLElement, sliders: ReturnType<typeof setupSliders>["sliders"]) {
  const id = tab.dataset.id;
  const group = tab.closest(".tabs-title, .search-tabs");
  if (!group || id === undefined) return;
  group.querySelectorAll<HTMLElement>(".tab-title[data-id], .search-tab-title[data-id]").forEach((item) => {
    item.classList.toggle("active", item === tab);
    item.setAttribute("aria-pressed", String(item === tab));
  });
  const vision = tab.closest(".about-sec-5")?.querySelector<HTMLElement>(".vision-mission");
  if (vision) sliders.get(vision)?.(Number(id));
  tab.closest(".tabs-container, .search-tabs")?.querySelectorAll<HTMLElement>(".tab-content, .search-tab-content").forEach((content) => {
    content.classList.toggle("active", content.classList.contains(`tab-${id}`) || content.classList.contains(id));
  });
}

function setupScrollEffects(root: HTMLElement, signal: AbortSignal) {
  const navigation = root.querySelector<HTMLElement>(".project-details-nav.fixed-on-scroll");
  const header = root.querySelector<HTMLElement>("#header .header-inner");
  const headerWrapper = header?.closest(".header-wrapper");
  const navLinks = Array.from(navigation?.querySelectorAll<HTMLAnchorElement>('a[href^="#"]') ?? []);
  const video = root.querySelector<HTMLElement>(".js-scale-video");
  const historySection = root.querySelector<HTMLElement>(".about-sec-4");
  const historyWrap = historySection?.querySelector<HTMLElement>(".history-wrap");
  const history = historySection?.querySelector<HTMLElement>(".history-inner");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let historyTrack: HTMLDivElement | undefined;
  let travel = 0;
  if (historySection && historyWrap && history) {
    historyTrack = document.createElement("div");
    historyTrack.className = "novasky-history-track";
    historySection.before(historyTrack);
    historyTrack.appendChild(historySection);
  }
  const resizeHistory = () => {
    if (!historyTrack || !historySection || !historyWrap || !history) return;
    const enabled = !motion.matches && window.innerWidth > 1024;
    travel = enabled ? Math.max(0, history.scrollWidth - historyWrap.clientWidth) : 0;
    historyTrack.classList.toggle("is-pinned", travel > 0);
    historyTrack.style.paddingBottom = `${travel}px`;
    history.style.removeProperty("transform");
  };
  function paint() {
    headerWrapper?.classList.toggle("stuck", window.scrollY >= 150);
    const top = header?.offsetHeight ?? 0;
    if (navigation) {
      const offset = top + navigation.offsetHeight;
      const fixed = navigation.getBoundingClientRect().top <= top;
      navigation.style.minHeight = fixed ? `${navigation.offsetHeight}px` : "";
      navigation.classList.toggle("is-fixed", fixed);
      navigation.style.setProperty("--novasky-header-height", `${top}px`);
      navLinks.forEach((link) => {
        const rect = getId(link.hash)?.getBoundingClientRect();
        link.classList.toggle("active", Boolean(rect && rect.top <= offset + 1 && rect.bottom > offset + 1));
      });
    }
    if (video && !motion.matches) {
      const rect = video.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / (video.offsetHeight * .8 || 1)));
      video.style.transform = `scale(${.7 + .3 * progress})`;
    }
    if (historyTrack && history && travel) {
      const scrolled = Math.min(travel, Math.max(0, -historyTrack.getBoundingClientRect().top));
      history.style.transform = `translateX(-${scrolled}px)`;
    }
  }
  navLinks.forEach((link) => link.addEventListener("click", (event) => {
    const target = getId(link.hash);
    if (!target) return;
    event.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - (header?.offsetHeight ?? 0) - (navigation?.offsetHeight ?? 0);
    window.scrollTo({ top, behavior: motion.matches ? "instant" : "smooth" });
    window.history.replaceState(null, "", link.hash);
  }, { signal }));
  let frame = 0;
  const requestPaint = () => {
    window.cancelAnimationFrame(frame);
    frame = window.requestAnimationFrame(paint);
  };
  const resize = () => {
    resizeHistory();
    requestPaint();
  };
  resize();
  window.addEventListener("scroll", requestPaint, { passive: true, signal });
  window.addEventListener("resize", resize, { signal });
  return () => {
    window.cancelAnimationFrame(frame);
    headerWrapper?.classList.remove("stuck");
    if (historyTrack && historySection) {
      historyTrack.before(historySection);
      historyTrack.remove();
    }
  };
}

const normalized = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replaceAll("đ", "d").trim();

function setupProjectFilter(root: HTMLElement, english: boolean, signal: AbortSignal) {
  const form = root.querySelector<HTMLFormElement>(".projects-filter");
  const grid = root.querySelector<HTMLElement>(".projects-grid");
  if (!form || !grid) return;
  const more = root.querySelector<HTMLElement>(".load-more-projects");
  const limit = Number(more?.dataset.limit) || 12;
  const original = Array.from(grid.querySelectorAll<HTMLElement>(":scope > .project-item"));
  let cards = original;
  let visible = limit;
  const status = document.createElement("p");
  status.className = "novasky-project-status";
  status.setAttribute("role", "status");
  status.hidden = true;
  grid.before(status);
  const path = location.pathname.replace(/\/?$/, "/");
  const region = path.match(/du-an-mien-(bac|trung|nam)/)?.[1];
  let ready: Promise<void> | undefined;
  function expand() {
    ready ??= import("@/data/novasky/projects.json").then(({ default: projects }) => {
      if (signal.aborted) return;
      const locale = english ? projects.en : projects.vi;
      const index = new Map(original.map((card) => [
        card.querySelector<HTMLAnchorElement>("a[href]")?.getAttribute("href"),
        card,
      ]));
      Object.entries(locale).forEach(([href, project]) => {
        const existing = index.get(href);
        if (existing) {
          existing.dataset.province = project.province;
          return;
        }
        if (region && !project.regions.includes(region)) return;
        const template = document.createElement("template");
        template.innerHTML = project.html;
        const card = template.content.firstElementChild;
        if (card instanceof HTMLElement) {
          card.dataset.province = project.province;
          index.set(href, card);
        }
      });
      cards = Array.from(index.values());
    });
    return ready;
  }

  function option(name: string) {
    const field = form?.elements.namedItem(name);
    return field instanceof HTMLSelectElement && field.value ? field.selectedOptions[0]?.textContent ?? "" : "";
  }
  async function render(load: boolean) {
    if (!form || !grid) return;
    if (load) {
      form.setAttribute("aria-busy", "true");
      try {
        await expand();
      } catch {
        ready = undefined;
        status.hidden = false;
        status.textContent = english ? "Could not load more projects. Try again." : "Chưa tải được dự án. Vui lòng thử lại.";
        return;
      } finally {
        form.removeAttribute("aria-busy");
      }
      if (signal.aborted) return;
    }
    const keywordField = form.elements.namedItem("keyword");
    const keyword = normalized(keywordField instanceof HTMLInputElement ? keywordField.value : "");
    const investor = normalized(option("investor"));
    const province = normalized(option("province"));
    const phase = normalized(option("status"));
    const matches = cards.filter((card) => {
      const title = normalized(card.querySelector(".project-name")?.textContent ?? "");
      const info = normalized(card.querySelector(".project-infor")?.textContent ?? "");
      const location = normalized(card.dataset.province || info);
      return (!keyword || title.includes(keyword) || info.includes(keyword))
        && (!investor || info.includes(investor))
        && (!province || location.includes(province) || info.includes(province))
        && (!phase || info.includes(phase));
    });
    const fragment = document.createDocumentFragment();
    matches.slice(0, visible).forEach((card) => fragment.appendChild(card));
    grid.replaceChildren(fragment);
    if (more) more.hidden = matches.length <= visible;
    status.hidden = Boolean(matches.length);
    status.textContent = english ? "No matching projects." : "Không tìm thấy dự án phù hợp.";
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    visible = limit;
    void render(true);
  }, { signal });
  more?.addEventListener("click", () => {
    if (form.getAttribute("aria-busy") === "true") return;
    visible += limit;
    void render(true);
  }, { signal });
  return () => status.remove();
}

function draftEmail(form: HTMLFormElement, email: string, english: boolean) {
  if (!form.reportValidity()) return;
  const fields = [
    ["job-position", english ? "Position" : "Vị trí ứng tuyển"],
    ["full-name", english ? "Name" : "Họ và tên"],
    ["email-address", "Email"],
    ["phone-number", english ? "Phone" : "Số điện thoại"],
    ["message", english ? "Message" : "Lời nhắn"],
  ];
  const data = new FormData(form);
  const body = fields.flatMap(([key, label]) => {
    const value = data.get(key);
    return typeof value === "string" && value.trim() ? [`${label}: ${value.trim()}`] : [];
  });
  const application = Boolean(form.closest("#career-form"));
  const subject = application
    ? (english ? "Novasky application" : "Hồ sơ ứng tuyển Novasky")
    : (english ? "Novasky enquiry" : "Yêu cầu liên hệ Novasky");
  const file = data.get("attached-file");
  let notice = english ? "Open the email draft to send your message." : "Mở bản nháp email để gửi lời nhắn.";
  if (file instanceof File && file.name) {
    notice = english ? `Attach “${file.name}” to the email draft before sending.` : `Đính kèm “${file.name}” vào bản nháp email trước khi gửi.`;
  }
  const response = form.querySelector<HTMLElement>(".wpcf7-response-output");
  if (response) {
    response.textContent = notice;
    response.style.display = "block";
    response.setAttribute("aria-hidden", "false");
    response.setAttribute("role", "status");
  }
  location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.join("\n"))}`;
}

export function SiteInteractions({ email }: { email: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".trevi-page");
    const dialog = dialogRef.current;
    const dialogContent = contentRef.current;
    if (!root || !dialog || !dialogContent) return;
    const scope = new AbortController();
    const { signal } = scope;
    const english = document.documentElement.lang.startsWith("en");
    const { sliders, cleanup: cleanupSliders } = setupSliders(root, english, signal);
    const cleanupScroll = setupScrollEffects(root, signal);
    const cleanupProjects = setupProjectFilter(root, english, signal);
    const menu = root.querySelector<HTMLElement>("#main-menu");
    const menuToggle = root.querySelector<HTMLElement>(".click-toggle-menu-mobile");
    const submenuToggles: HTMLButtonElement[] = [];
    let returnFocus: HTMLElement | null = null;
    let movedContent: HTMLElement | null = null;
    let placeholder: Comment | null = null;
    let gallery: HTMLAnchorElement[] = [];
    let imageIndex = 0;

    function toggleMenu(open: boolean) {
      if (!menu || !menuToggle) return;
      const header = root?.querySelector<HTMLElement>("#header .header-wrapper");
      menu.style.setProperty("--novasky-menu-top", `${header?.getBoundingClientRect().height ?? 0}px`);
      menu.classList.toggle("active", open);
      menuToggle.classList.toggle("active", open);
      menuToggle.setAttribute("aria-expanded", String(open));
      menu.inert = !open;
      document.body.classList.toggle("novasky-menu-open", open);
      if (open) menu.querySelector<HTMLElement>("a[href]")?.focus();
    }

    toggleMenu(false);
    menuToggle?.setAttribute("role", "button");
    menuToggle?.setAttribute("tabindex", "0");

    menu?.querySelectorAll<HTMLElement>(".menu-item-has-children").forEach((item, index) => {
      const link = item.querySelector<HTMLAnchorElement>(":scope > a");
      const submenu = item.querySelector<HTMLElement>(":scope > ul");
      if (!link || !submenu) return;
      submenu.id ||= `novasky-submenu-${index}`;
      submenu.hidden = true;
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "novasky-submenu-toggle";
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-controls", submenu.id);
      toggle.setAttribute("aria-label", `${english ? "Submenu" : "Menu con"} ${link.textContent?.trim() ?? ""}`);
      toggle.addEventListener("click", () => {
        submenu.hidden = !submenu.hidden;
        toggle.setAttribute("aria-expanded", String(!submenu.hidden));
      }, { signal });
      link.after(toggle);
      submenuToggles.push(toggle);
    });

    root.querySelectorAll<HTMLElement>(interactiveSelector).forEach((element) => {
      if (element instanceof HTMLButtonElement || element instanceof HTMLAnchorElement) return;
      element.setAttribute("role", "button");
      element.tabIndex = 0;
      if (element.matches(".tab-title, .search-tab-title")) {
        element.setAttribute("aria-pressed", String(element.classList.contains("active")));
      }
    });
    root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('.wpcf7-form [aria-required="true"]').forEach((field) => {
      field.required = true;
    });

    function show(trigger: HTMLElement, mode: "search" | "form" | "gallery") {
      if (!dialog) return;
      toggleMenu(false);
      returnFocus = trigger;
      dialog.dataset.novaskyDialog = mode;
      dialog.setAttribute("aria-label", mode === "search"
        ? (english ? "Search" : "Tìm kiếm")
        : mode === "form"
          ? (english ? "Application" : "Ứng tuyển")
          : (english ? "Gallery" : "Thư viện"));
      if (!dialog.open) dialog.showModal();
      document.body.classList.add("novasky-dialog-open");
      trigger.setAttribute("aria-expanded", "true");
    }

    function showContent(trigger: HTMLElement, content: HTMLElement, mode: "search" | "form") {
      if (!dialogContent) return;
      placeholder = document.createComment("novasky dialog content");
      content.before(placeholder);
      movedContent = content;
      dialogContent.replaceChildren(content);
      show(trigger, mode);
      content.querySelector<HTMLElement>(mode === "search" ? 'input[name="s"]' : "input:not([type=hidden]):not([type=file])")?.focus();
    }

    function close() {
      if (movedContent && placeholder) placeholder.replaceWith(movedContent);
      movedContent = null;
      placeholder = null;
      gallery = [];
      dialogContent?.replaceChildren();
      document.body.classList.remove("novasky-dialog-open");
      returnFocus?.setAttribute("aria-expanded", "false");
      returnFocus?.focus();
      returnFocus = null;
    }

    function galleryButton(label: string, className: string, handleClick: () => void) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = className;
      button.setAttribute("aria-label", label);
      button.textContent = className.endsWith("prev") ? "‹" : "›";
      button.onclick = handleClick;
      return button;
    }

    function paintGallery() {
      if (!dialogContent || !gallery.length) return;
      const anchor = gallery[imageIndex];
      const url = new URL(anchor.href);
      const youtube = url.hostname === "youtu.be"
        ? url.pathname.slice(1)
        : /(^|\.)youtube\.com$/.test(url.hostname) ? url.searchParams.get("v") : "";
      if (youtube && /^[a-zA-Z0-9_-]{11}$/.test(youtube)) {
        const video = document.createElement("iframe");
        video.src = `https://www.youtube-nocookie.com/embed/${youtube}?autoplay=1`;
        video.title = english ? "Project video" : "Video dự án";
        video.allow = "autoplay; encrypted-media; picture-in-picture";
        video.allowFullscreen = true;
        dialogContent.replaceChildren(video);
      } else {
        const image = document.createElement("img");
        image.src = anchor.href;
        image.alt = anchor.querySelector("img")?.alt || anchor.getAttribute("aria-label") || (english ? "Gallery image" : "Ảnh thư viện");
        dialogContent.replaceChildren(image);
      }
      if (gallery.length > 1) {
        const count = document.createElement("p");
        count.className = "novasky-gallery-count";
        count.textContent = `${imageIndex + 1} / ${gallery.length}`;
        dialogContent.append(
          galleryButton(english ? "Previous image" : "Ảnh trước", "novasky-gallery-prev", () => moveGallery(-1)),
          galleryButton(english ? "Next image" : "Ảnh sau", "novasky-gallery-next", () => moveGallery(1)),
          count,
        );
      }
    }

    function moveGallery(by: number) {
      if (!gallery.length) return;
      const focusClass = document.activeElement?.className;
      imageIndex = (imageIndex + by + gallery.length) % gallery.length;
      paintGallery();
      if (focusClass === "novasky-gallery-next" || focusClass === "novasky-gallery-prev") {
        dialogContent?.querySelector<HTMLElement>(`.${focusClass}`)?.focus();
      }
    }

    dialog.addEventListener("close", close, { signal });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    }, { signal });

    document.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const target = event.target;
      const toggle = target.closest(".click-toggle-menu-mobile");
      if (toggle) {
        event.preventDefault();
        toggleMenu(!menu?.classList.contains("active"));
        return;
      }
      if (!target.closest("#main-menu .sidebar-menu")) toggleMenu(false);
      const search = target.closest<HTMLElement>('a[data-open="#search-lightbox"], a[href="#search-lightbox"]');
      if (search) {
        const content = search.closest(".header-search")?.querySelector<HTMLElement>("#search-lightbox")
          ?? root.querySelector<HTMLElement>("#search-lightbox");
        if (!content) return;
        event.preventDefault();
        showContent(search, content, "search");
        return;
      }
      const tab = target.closest<HTMLElement>(".tab-title[data-id], .search-tab-title[data-id]");
      if (tab) {
        event.preventDefault();
        setTab(tab, sliders);
        return;
      }
      const value = target.closest<HTMLElement>(".item-dot[data-id]");
      if (value) {
        const values = value.closest(".about-values")?.querySelector<HTMLElement>(".values-images");
        if (values) sliders.get(values)?.(Number(value.dataset.id));
        return;
      }
      const anchor = target.closest<HTMLAnchorElement>("a[data-fancybox]");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;
      const inline = getId(href);
      if (inline) {
        event.preventDefault();
        showContent(anchor, inline, "form");
        return;
      }
      if (href.startsWith("#")) return;
      event.preventDefault();
      const group = anchor.dataset.fancybox;
      gallery = group ? Array.from(root.querySelectorAll<HTMLAnchorElement>("a[data-fancybox][href]"))
        .filter((item) => item.dataset.fancybox === group && !item.hash) : [anchor];
      if (!gallery.includes(anchor)) gallery = [anchor];
      imageIndex = gallery.indexOf(anchor);
      paintGallery();
      show(anchor, "gallery");
    }, { signal });

    root.addEventListener("pointerover", (event) => {
      if (!(event.target instanceof Element) || event.pointerType !== "mouse") return;
      const dot = event.target.closest<HTMLElement>(".item-dot[data-id]");
      const slider = dot?.closest(".about-values")?.querySelector<HTMLElement>(".values-images");
      if (dot && slider) sliders.get(slider)?.(Number(dot.dataset.id));
    }, { signal });

    root.addEventListener("change", (event) => {
      const select = event.target;
      if (!(select instanceof HTMLSelectElement) || !select.closest(".tabs-title-select")) return;
      const tabs = select.closest(".tabs-container")?.querySelectorAll<HTMLElement>(".tab-title[data-id]");
      const title = Array.from(tabs ?? []).find((item) => item.dataset.id === select.value);
      if (title) setTab(title, sliders);
    }, { signal });

    document.addEventListener("submit", (event) => {
      if (!(event.target instanceof HTMLFormElement) || !event.target.matches(".wpcf7-form")) return;
      event.preventDefault();
      draftEmail(event.target, email, english);
    }, { signal });

    document.addEventListener("keydown", (event) => {
      const target = event.target;
      if (event.key === "Escape" && menu?.classList.contains("active")) {
        toggleMenu(false);
        menuToggle?.focus();
      }
      if (dialog.open && event.key === "ArrowLeft") moveGallery(-1);
      if (dialog.open && event.key === "ArrowRight") moveGallery(1);
      if (!(target instanceof HTMLElement) || !target.matches(`${interactiveSelector}, .click-toggle-menu-mobile`)) return;
      if (target instanceof HTMLButtonElement || (target instanceof HTMLAnchorElement && event.key === "Enter" && target.href)) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        target.click();
      }
    }, { signal });

    return () => {
      if (dialog.open) dialog.close();
      close();
      toggleMenu(false);
      scope.abort();
      cleanupSliders();
      cleanupScroll();
      cleanupProjects?.();
      submenuToggles.forEach((toggle) => toggle.remove());
    };
  }, [email]);

  return (
    <dialog className="novasky-dialog" ref={dialogRef}>
      <button
        aria-label="Đóng / Close"
        className="novasky-dialog-close"
        type="button"
        onClick={() => dialogRef.current?.close()}
      >
        ×
      </button>
      <div className="novasky-dialog-content" ref={contentRef} />
    </dialog>
  );
}
