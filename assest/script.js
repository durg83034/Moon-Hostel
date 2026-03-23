const sliderElements = Array.from(document.querySelectorAll(".slider"));
const enquiryForm = document.querySelector(".enquiry-form");
const formStatus = document.querySelector(".form-status");
const photoPopup = document.querySelector(".photo-popup");
const popupCloseButton = document.querySelector(".photo-popup__close");
const revealTargets = Array.from(
  document.querySelectorAll(
    ".welcome-banner, .hero-copy, .hero .slider, .quick-card, .room-card, .amenity-card, .location-card, .slider--gallery, .cta-copy, .cta-panel, .enquiry-form"
  )
);

function setupSlider(sliderElement) {
  const slides = Array.from(sliderElement.querySelectorAll(".slide"));
  const dots = Array.from(sliderElement.querySelectorAll(".slider-dot"));
  const controls = Array.from(sliderElement.querySelectorAll(".slider-btn"));
  const progressValue = sliderElement.querySelector(".slider-progress__value");

  let currentIndex = slides.findIndex((slide) => slide.classList.contains("is-active"));
  let autoPlayId = null;

  if (currentIndex < 0) {
    currentIndex = 0;
  }

  function updateProgress() {
    if (!progressValue || slides.length === 0) {
      return;
    }

    progressValue.style.width = `${((currentIndex + 1) / slides.length) * 100}%`;
  }

  function showSlide(index) {
    if (slides.length === 0) {
      return;
    }

    currentIndex = (index + slides.length) % slides.length;

    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle("is-active", slideIndex === currentIndex);
    });

    dots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === currentIndex;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-selected", String(isActive));
    });

    updateProgress();
  }

  function stopAutoPlay() {
    if (autoPlayId) {
      clearInterval(autoPlayId);
      autoPlayId = null;
    }
  }

  function startAutoPlay() {
    if (slides.length < 2) {
      return;
    }

    stopAutoPlay();
    autoPlayId = window.setInterval(() => {
      showSlide(currentIndex + 1);
    }, 5000);
  }

  controls.forEach((button) => {
    button.addEventListener("click", () => {
      const direction = button.dataset.direction === "prev" ? -1 : 1;
      showSlide(currentIndex + direction);
      startAutoPlay();
    });
  });

  dots.forEach((dot, dotIndex) => {
    dot.addEventListener("click", () => {
      showSlide(dotIndex);
      startAutoPlay();
    });
  });

  sliderElement.addEventListener("mouseenter", stopAutoPlay);
  sliderElement.addEventListener("mouseleave", startAutoPlay);

  showSlide(currentIndex);
  startAutoPlay();

  return {
    startAutoPlay,
    stopAutoPlay,
  };
}

function closePhotoPopup() {
  if (!photoPopup) {
    return;
  }

  photoPopup.classList.add("is-hidden");
  document.body.classList.remove("popup-open");
}

const sliderInstances = sliderElements.map(setupSlider);

document.addEventListener("visibilitychange", () => {
  sliderInstances.forEach((instance) => {
    if (document.hidden) {
      instance.stopAutoPlay();
      return;
    }

    instance.startAutoPlay();
  });
});

if (enquiryForm) {
  enquiryForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (formStatus) {
      formStatus.textContent = "Thanks. Your enquiry is noted. We will connect on call or WhatsApp soon.";
    }

    enquiryForm.reset();
  });
}

if (photoPopup) {
  document.body.classList.add("popup-open");

  if (popupCloseButton) {
    popupCloseButton.addEventListener("click", closePhotoPopup);
  }

  photoPopup.addEventListener("click", (event) => {
    if (event.target === photoPopup) {
      closePhotoPopup();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closePhotoPopup();
    }
  });
}

if (revealTargets.length > 0) {
  revealTargets.forEach((element, index) => {
    element.classList.add("reveal-up");
    element.style.setProperty("--reveal-delay", `${(index % 6) * 0.08}s`);
  });

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.16,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    revealTargets.forEach((element) => {
      revealObserver.observe(element);
    });
  } else {
    revealTargets.forEach((element) => {
      element.classList.add("is-visible");
    });
  }
}
