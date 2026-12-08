"use strict";

const eventSwiper = new Swiper(".event-swiper", {
  slidesPerView: 1,
  spaceBetween: 16,
  speed: 450,
  watchOverflow: true,
  navigation: {
    nextEl: ".slider-button--next",
    prevEl: ".slider-button--previous",
  },
  pagination: {
    el: ".event-pagination",
    clickable: true,
  },
  breakpoints: {
    600: {
      slidesPerView: 2,
      spaceBetween: 20,
    },
    1024: {
      slidesPerView: 3,
      spaceBetween: 24,
    },
  },
});

const eventLightbox = GLightbox({
  selector: ".event-poster",
  touchNavigation: true,
  loop: true,
  keyboardNavigation: true,
  closeOnEscape: true,
  closeButton: true,
  closeOnOutsideClick: true,
});
