 const carousel = document.querySelector(".firing-options-row");

if (carousel) {
    const cards = Array.from(carousel.querySelectorAll(".firing-option"));
    const arrows = document.querySelectorAll(".firing-option-arrows button");

    let isDragging = false;
    let startX = 0;
    let startScroll = 0;
    let startIndex = 0;

    function copyCard(card) {
        const copy = card.cloneNode(true);
        copy.setAttribute("aria-hidden", "true");
        copy.dataset.carouselClone = "true";
        return copy;
    }

    function cardDistance() {
        return cards[1].getBoundingClientRect().left -
               cards[0].getBoundingClientRect().left;
    }

    function cardStart() {
        return cards[0].getBoundingClientRect().left -
               carousel.getBoundingClientRect().left + carousel.scrollLeft;
    }

    function currentIndex() {
        return Math.round((carousel.scrollLeft - cardStart()) / cardDistance());
    }

    function scrollToIndex(index, behavior = "smooth") {
        carousel.scrollTo({
            left: cardStart() + index * cardDistance(),
            behavior: behavior
        });
    }

    function setupCarousel() {
        carousel.style.scrollSnapType = "none";

        carousel.querySelectorAll('[data-carousel-clone="true"]').forEach(copy => copy.remove());

        const copiesNeeded = Math.ceil(carousel.clientWidth / cardDistance());
        const startCopies = cards.slice(-copiesNeeded).map(copyCard);
        const endCopies = cards.slice(0, copiesNeeded).map(copyCard);

        carousel.prepend(...startCopies);
        carousel.append(...endCopies);
        carousel.tabIndex = 0;

        scrollToIndex(0, "instant");

        requestAnimationFrame(() => {
            carousel.style.scrollSnapType = "";
        });
    }

    function moveCarousel(direction) {
        scrollToIndex(currentIndex() + direction);
    }

    arrows.forEach((arrow, index) => {
        arrow.disabled = false;

        arrow.addEventListener("click", () => {
            moveCarousel(index === 0 ? -1 : 1);
        });
    });

    carousel.addEventListener("keydown", event => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            moveCarousel(event.key === "ArrowLeft" ? -1 : 1);
        }
    });

    carousel.addEventListener("pointerdown", event => {
        if (event.pointerType !== "mouse" || event.button !== 0) return;

        isDragging = true;
        startX = event.clientX;
        startScroll = carousel.scrollLeft;
        startIndex = currentIndex();

        carousel.style.scrollSnapType = "none";
        carousel.style.userSelect = "none";
        carousel.setPointerCapture(event.pointerId);
    });

    carousel.addEventListener("pointermove", event => {
        if (!isDragging) return;

        carousel.scrollLeft = startScroll + startX - event.clientX;
    });

    function finishDragging(event) {
        if (!isDragging) return;

        isDragging = false;
        carousel.style.scrollSnapType = "";
        carousel.style.userSelect = "";

        const distance = startX - event.clientX;
        const direction = distance > 35 ? 1 : distance < -35 ? -1 : 0;

        scrollToIndex(startIndex + direction);
    }

    carousel.addEventListener("pointerup", finishDragging);
    carousel.addEventListener("pointercancel", finishDragging);

    function infiniteScroll() {
        if (isDragging) return;

        const index = currentIndex();

        if (index < 0) {
            scrollToIndex(index + cards.length, "instant");
        } else if (index >= cards.length) {
            scrollToIndex(index - cards.length, "instant");
        }
    }

    if ("onscrollend" in carousel) {
        carousel.addEventListener("scrollend", infiniteScroll);
    } else {
        let scrollTimer;

        carousel.addEventListener("scroll", () => {
            clearTimeout(scrollTimer);
            scrollTimer = setTimeout(infiniteScroll, 150);
        });
    }

    window.addEventListener("resize", setupCarousel);

    setupCarousel();
}