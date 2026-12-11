document.querySelectorAll("[data-photo-folder]").forEach((carousel) => {
  const folder = carousel.dataset.photoFolder.replace(/\/+$/, "");
  const track = carousel.querySelector(".article-photo-track");
  const dotsContainer = carousel.querySelector(".article-carousel-dots");
  const prevButton = carousel.querySelector(".article-carousel-button.prev");
  const nextButton = carousel.querySelector(".article-carousel-button.next");
  let currentSlide = 0;
  let autoTimer;
  let slides = [];
  let dots = [];

  const imageExists = (src) =>
    new Promise((resolve) => {
      const image = new Image();
      image.onload = () => resolve(src);
      image.onerror = () => resolve(null);
      image.src = src;
    });

  const discoverPhotos = async () => {
    const photos = [];
    let missingCount = 0;
    const extensions = ["jpg","JPG","jpeg","JPEG","png","PNG","webp","WEBP"];

    for (let index = 1; index <= 500; index += 1) {
      const matches = await Promise.all(
        extensions.map((extension) => imageExists(`${folder}/photo-${index}.${extension}`))
      );
      const match = matches.find(Boolean);

      if (match) {
        photos.push(match);
        missingCount = 0;
      } else {
        missingCount += 1;
        if (missingCount >= 3) break;
      }
    }
    return photos;
  };

  const showSlide = (index) => {
    if (slides.length === 0) return;
    currentSlide = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle("active", dotIndex === currentSlide);
    });
  };

  const startAutoSlide = () => {
    window.clearInterval(autoTimer);
    if (slides.length > 1) {
      autoTimer = window.setInterval(() => showSlide(currentSlide + 1), 4000);
    }
  };

  const buildCarousel = (photos) => {
    track.innerHTML = "";
    dotsContainer.innerHTML = "";

    if (photos.length === 0) {
      track.innerHTML =
        '<div class="article-photo-slide"><div class="article-photo-placeholder">請在指定照片資料夾加入照片</div></div>';
      slides = Array.from(track.querySelectorAll(".article-photo-slide"));
      dots = [];
      return;
    }

    photos.forEach((src, index) => {
      const slide = document.createElement("div");
      slide.className = "article-photo-slide";

      const image = document.createElement("img");
      image.src = src;
      image.alt = `文章照片 ${index + 1}`;

      const placeholder = document.createElement("div");
      placeholder.className = "article-photo-placeholder";
      placeholder.textContent = src;

      image.addEventListener("load", () => { placeholder.style.display = "none"; });
      image.addEventListener("error", () => {
        image.style.display = "none";
        placeholder.style.display = "block";
      });

      slide.append(image, placeholder);
      track.appendChild(slide);

      const dot = document.createElement("button");
      dot.className = `article-carousel-dot${index === 0 ? " active" : ""}`;
      dot.type = "button";
      dot.setAttribute("aria-label", `第 ${index + 1} 張`);
      dot.addEventListener("click", () => {
        showSlide(index);
        startAutoSlide();
      });
      dotsContainer.appendChild(dot);
    });

    slides = Array.from(track.querySelectorAll(".article-photo-slide"));
    dots = Array.from(dotsContainer.querySelectorAll(".article-carousel-dot"));
    showSlide(0);
    startAutoSlide();
  };

  prevButton.addEventListener("click", () => {
    showSlide(currentSlide - 1);
    startAutoSlide();
  });
  nextButton.addEventListener("click", () => {
    showSlide(currentSlide + 1);
    startAutoSlide();
  });
  carousel.addEventListener("mouseenter", () => window.clearInterval(autoTimer));
  carousel.addEventListener("mouseleave", startAutoSlide);

  discoverPhotos().then(buildCarousel);
});
