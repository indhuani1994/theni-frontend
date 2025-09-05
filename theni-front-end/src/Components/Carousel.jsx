import React, { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./head.css";

const api = "http://localhost:4000";

export default function Carousel({ item }) {
  const carouselRef = useRef(null);
  const timeoutRef = useRef(null);

  const [cardsPerView, setCardsPerView] = useState(2);
  const [cardWidth, setCardWidth] = useState(0);

  // Auto-play
  const autoPlay = () => {
    if (!carouselRef.current || cardWidth === 0) return;
    timeoutRef.current = setInterval(() => {
      carouselRef.current.scrollBy({ left: cardWidth, behavior: "smooth" });
    }, 4000);
  };

  const resetAutoPlay = () => {
    clearInterval(timeoutRef.current);
    autoPlay();
  };

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel || !item || item.length === 0) return;

    const updateLayout = () => {
      const width = carousel.offsetWidth;
      const newCardsPerView = width <= 480 ? 1 : 2;
      setCardsPerView(newCardsPerView);

      const firstCard = carousel.querySelector(".card");
      if (!firstCard) return;

      const newCardWidth = firstCard.offsetWidth + 16;
      setCardWidth(newCardWidth);

      // Reset scroll
      carousel.scrollLeft = newCardsPerView * newCardWidth;
    };

    updateLayout();
    window.addEventListener("resize", updateLayout);

    return () => {
      window.removeEventListener("resize", updateLayout);
      clearInterval(timeoutRef.current);
    };
  }, [item]);

  useEffect(() => {
    if (cardWidth > 0) {
      autoPlay();
    }
    return () => clearInterval(timeoutRef.current);
  }, [cardWidth]);

  const handleScroll = () => {
    const carousel = carouselRef.current;
    if (!carousel || cardWidth === 0) return;

    const maxScroll = carousel.scrollWidth - carousel.clientWidth;
    if (carousel.scrollLeft <= 0) {
      carousel.classList.add("no-transition");
      carousel.scrollLeft = maxScroll - cardsPerView * cardWidth;
      setTimeout(() => carousel.classList.remove("no-transition"), 20);
    } else if (carousel.scrollLeft >= maxScroll - 1) {
      carousel.classList.add("no-transition");
      carousel.scrollLeft = cardsPerView * cardWidth;
      setTimeout(() => carousel.classList.remove("no-transition"), 20);
    }
  };

  const scrollLeftFunc = () => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ left: -cardWidth, behavior: "smooth" });
      resetAutoPlay();
    }
  };

  const scrollRightFunc = () => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ left: cardWidth, behavior: "smooth" });
      resetAutoPlay();
    }
  };

  function toRgba(color, alpha = 0.4) {
    let div = document.createElement("div");
    div.style.color = color;
    document.body.appendChild(div);

    let rgb = getComputedStyle(div).color;
    document.body.removeChild(div);

    let values = rgb.match(/\d+/g).map(Number);
    return `rgba(${values[0]}, ${values[1]}, ${values[2]}, ${alpha})`;
  }

  return (
    <div
      className="carousel-wrapper"
      onMouseEnter={() => clearInterval(timeoutRef.current)}
      onMouseLeave={autoPlay}
    >
      <button className="arrow-btn arrow-left" onClick={scrollLeftFunc}>
        &#8249;
      </button>
      <div className="carousel" ref={carouselRef} onScroll={handleScroll}>
        {item &&
          item
            .filter((_, i) => _.category === "slider")
            .reverse()
            .map(({ _id, slider }) => {
         const fixed_path = slider.logoImage?.replace(/\\/g, "/");

              return (
                <div className="card" key={_id}>
                  <div
                    className="card-bg"
                    style={{
                      backgroundImage: `url("${api}/${fixed_path}")`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      backgroundRepeat: "no-repeat",
                    }}
                  >

                    <div className="card-overlay">
                      <div className="card-body">
                        <h3 className="card-title">{slider.title}</h3>
                        <p className="card-desc">{slider.content}</p>
                        <Link
                          to={slider.url}
                          className="card-btn"
                          style={{
                            background: slider.buttonBackgroundColor,
                            color: slider.buttonColor,
                            boxShadow: `0 4px 10px ${toRgba(slider.buttonBackgroundColor)}`,
                          }}
                        >
                          {slider.buttonName}
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>

              );
            })}
      </div>
      <button className="arrow-btn arrow-right" onClick={scrollRightFunc}>
        &#8250;
      </button>
    </div>
  );
}
