const siteFilters = [
  { label: "all work", value: "all" },
  { label: "illustration", value: "illustration" },
  { label: "print", value: "print" },
  { label: "web", value: "web" },
  { label: "other", value: "other" },
];

const selectedWorks = [
  { id: "stok", title: "Draw a straight line and follow it", href: "stok.html" },
  { id: "zus", title: "Iemands zus", href: "zus.html" },
];

class SiteHeader extends HTMLElement {
  connectedCallback() {
    const isHome = this.getAttribute("page") === "home";
    const currentProject = this.getAttribute("current-project");
    const activeFilters = new Set((this.getAttribute("active-filters") ?? "").split(/\s+/));

    const workLinks = selectedWorks.map((project) => {
      const current = currentProject === project.id ? ' aria-current="page"' : "";
      return `<a class="work-link link-underline" href="${project.href}"${current}><span>${project.title}</span></a>`;
    }).join("");

    const filterLinks = siteFilters.map((filter) => {
      if (isHome) {
        const active = filter.value === "all";
        const activeClass = active ? " is-active" : "";
        return `<button class="filter-button link-underline${activeClass}" type="button" data-filter="${filter.value}" aria-pressed="${active}">${filter.label}</button>`;
      }

      const active = activeFilters.has(filter.value);
      const activeClass = active ? " is-active" : "";
      const current = active ? ' aria-current="true"' : "";
      return `<a class="filter-button link-underline${activeClass}" href="index.html?filter=${filter.value}"${current}>${filter.label}</a>`;
    }).join("");

    this.innerHTML = `
      <div class="intro">
        <span class="intro-copy">
          <a class="intro-name-copy" href="index.html" aria-label="Estelle Demaré, home">Estelle Demaré</a><br>
          15/09/2004<br>
          <a class="intro-email" href="mailto:demareestelle3@gmail.com">demareestelle3@gmail.com</a>
        </span>
      </div>
      <nav class="work-index" aria-label="Selected work">
        <span class="eyebrow">Selected work</span>
        <div class="work-options">${workLinks}</div>
      </nav>
      <nav class="filter-panel" aria-label="Filter projects">
        <span class="eyebrow">Filter</span>
        <div class="filter-options">${filterLinks}</div>
      </nav>
    `;
  }
}

customElements.define("site-header", SiteHeader);

const projects = [...document.querySelectorAll(".project-card")];
const filterButtons = [...document.querySelectorAll(".filter-button")];
const preview = document.querySelector(".preview");
const previewImage = preview && preview.querySelector("img");
const previewVideo = preview && preview.querySelector("video");
const slideshow = document.querySelector(".slideshow");

const projectGrid = document.querySelector(".project-grid");
if (projectGrid) {
  const cards = [...projectGrid.querySelectorAll(".project-card")];

  for (const card of cards) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(card.dataset.date ?? "")) {
      throw new Error(`Project "${card.dataset.project}" must have a data-date in YYYY-MM format.`);
    }
  }

  cards.sort((a, b) => b.dataset.date.localeCompare(a.dataset.date));
  for (const card of cards) {
    projectGrid.append(card);
  }
}

function setFilter(filter) {
  for (const project of projects) {
    const categories = project.dataset.categories.split(" ");
    const visible = filter === "all" || categories.includes(filter);
    project.hidden = !visible;
  }

  for (const button of filterButtons) {
    const active = button.dataset.filter === filter;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  }

  preview.classList.remove("is-visible");
  if (previewVideo) previewVideo.pause();
}

if (projects.length && filterButtons.length && preview && previewImage && previewVideo) {
  for (const button of filterButtons) {
    button.addEventListener("click", () => setFilter(button.dataset.filter));
  }

  for (const project of projects) {
    const showPreview = () => {
      const videoSource = project.dataset.previewVideo;

      if (videoSource) {
        previewImage.hidden = true;
        previewVideo.hidden = false;
        previewVideo.src = videoSource;
        previewVideo.currentTime = 0;
        previewVideo.play().catch((error) => console.error("Could not play project hover preview video.", error));
      } else {
        previewVideo.pause();
        previewVideo.hidden = true;
        previewImage.hidden = false;
        previewImage.src = project.querySelector("img").src;
      }

      preview.classList.add("is-visible");
    };

    const hidePreview = () => {
      preview.classList.remove("is-visible");
      previewVideo.pause();
    };

    project.addEventListener("mouseenter", showPreview);
    project.addEventListener("mouseleave", hidePreview);
    project.addEventListener("focus", showPreview);
    project.addEventListener("blur", hidePreview);
  }

  const requestedFilter = new URLSearchParams(window.location.search).get("filter");
  if (filterButtons.some((button) => button.dataset.filter === requestedFilter)) {
    setFilter(requestedFilter);
  }
}

if (slideshow) {
  const slideImage = slideshow.querySelector(".slide-image");
  const slideCount = slideshow.querySelector(".slide-count");
  const previousButton = slideshow.querySelector(".slide-previous");
  const nextButton = slideshow.querySelector(".slide-next");
  const imageDirectory = slideshow.dataset.imageDirectory;
  const imagePrefix = slideshow.dataset.imagePrefix;
  const slideTotal = Number(slideshow.dataset.slideTotal);
  const slideLabel = slideshow.dataset.slideLabel;
  let currentSlide = 0;

  if (!imageDirectory || !imagePrefix || !Number.isInteger(slideTotal) || slideTotal < 1 || !slideLabel) {
    throw new Error("The slideshow requires image directory, prefix, total, and label settings.");
  }

  function showSlide(index) {
    currentSlide = (index + slideTotal) % slideTotal;
    const slideNumber = String(currentSlide).padStart(2, "0");

    slideImage.classList.add("is-changing");
    slideImage.onload = () => slideImage.classList.remove("is-changing");
    slideImage.src = `${imageDirectory}/${imagePrefix}${slideNumber}.jpg`;
    slideImage.alt = `${slideLabel} ${currentSlide + 1} of ${slideTotal}`;
    slideCount.textContent = `${String(currentSlide + 1).padStart(2, "0")} / ${slideTotal}`;
  }

  showSlide(0);
  previousButton.addEventListener("click", () => showSlide(currentSlide - 1));
  nextButton.addEventListener("click", () => showSlide(currentSlide + 1));
  let touchStart = null;
  let suppressTouchClick = false;
  let suppressTouchClickTimer;

  slideImage.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch") return;
    touchStart = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    suppressTouchClick = false;
    window.clearTimeout(suppressTouchClickTimer);
  });
  slideImage.addEventListener("pointerup", (event) => {
    if (event.pointerType !== "touch" || !touchStart || event.pointerId !== touchStart.pointerId) return;

    const deltaX = event.clientX - touchStart.x;
    const deltaY = event.clientY - touchStart.y;
    touchStart = null;

    if (Math.abs(deltaX) < 40 || Math.abs(deltaX) <= Math.abs(deltaY)) return;

    suppressTouchClick = true;
    suppressTouchClickTimer = window.setTimeout(() => {
      suppressTouchClick = false;
    }, 500);
    showSlide(currentSlide + (deltaX < 0 ? 1 : -1));
  });
  slideImage.addEventListener("pointercancel", () => {
    touchStart = null;
  });
  slideImage.addEventListener("click", (event) => {
    if (suppressTouchClick) {
      suppressTouchClick = false;
      window.clearTimeout(suppressTouchClickTimer);
      return;
    }

    const imageBounds = slideImage.getBoundingClientRect();
    const clickMiddle = imageBounds.left + imageBounds.width / 2;

    if (event.clientX < clickMiddle) {
      showSlide(currentSlide - 1);
    } else {
      showSlide(currentSlide + 1);
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") showSlide(currentSlide - 1);
    if (event.key === "ArrowRight") showSlide(currentSlide + 1);
  });
}
