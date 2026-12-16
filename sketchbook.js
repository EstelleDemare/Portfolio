const gallery = document.querySelector(".sketchbook-gallery");
const sketchbookPreview = document.querySelector(".preview");
const sketchbookPreviewImage = sketchbookPreview && sketchbookPreview.querySelector("img");

if (gallery) {
  const imageDirectory = gallery.dataset.imageDirectory;
  const imagePrefix = gallery.dataset.imagePrefix;
  const imageTotal = Number(gallery.dataset.imageTotal);

  if (!imageDirectory || !imagePrefix || !Number.isInteger(imageTotal) || imageTotal < 0) {
    throw new Error("The sketchbook gallery requires an image directory, prefix, and non-negative total.");
  }

  const images = document.createDocumentFragment();
  for (let index = 0; index < imageTotal; index++) {
    const image = document.createElement("img");
    const imageNumber = String(index).padStart(2, "0");
    image.src = `${imageDirectory}/${imagePrefix}${imageNumber}.jpg`;
    image.alt = `Sketchbook photo ${index + 1} of ${imageTotal}`;
    image.loading = "lazy";
    image.decoding = "async";
    images.append(image);
  }

  gallery.append(images);
}

if (gallery && sketchbookPreview && sketchbookPreviewImage && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  for (const image of gallery.querySelectorAll("img")) {
    image.addEventListener("mouseenter", () => {
      sketchbookPreviewImage.src = image.currentSrc || image.src;
      sketchbookPreview.classList.add("is-visible");
    });

    image.addEventListener("mouseleave", () => {
      sketchbookPreview.classList.remove("is-visible");
    });
  }
}
