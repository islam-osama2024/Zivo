import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

import image1 from "../../assets/image/fresh.avif";
import image2 from "../../assets/image/phone.avif";
import image3 from "../../assets/image/product-single-img-1.jpg";

const slides = [
    {
        img: image1,
        title: "slide1Title",
        subtitle: "slide1Subtitle",
        badge: "slide1Badge",
        cta: "slide1Cta",
        to: "/products?sale=1",
        align: "left",
    },
    {
        img: image2,
        title: "slide2Title",
        subtitle: "slide2Subtitle",
        badge: "slide2Badge",
        cta: "slide2Cta",
        to: "/products?category=smartphones",
        align: "center",
    },
    {
        img: image3,
        title: "slide3Title",
        subtitle: "slide3Subtitle",
        badge: "slide3Badge",
        cta: "slide3Cta",
        to: "/products?sale=1",
        align: "right",
    },
];

function PrevArrow({ onClick }) {
    return (
        <button
            onClick={onClick}
            aria-label="Previous slide" className="absolute left-2 top-1/2 -translate-y-1/2 z-20 min-w-[44px] min-h-[44px] bg-white/20 hover:bg-white/40 backdrop-blur-sm text-white rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110"
        >
            ‹
        </button>
    );
}

function NextArrow({ onClick }) {
    return (
        <button
            onClick={onClick}
            aria-label="Next slide" className="absolute right-2 top-1/2 -translate-y-1/2 z-20 min-w-[44px] min-h-[44px] bg-white/20 hover:bg-white/40 backdrop-blur-sm text-white rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110"
        >
            ›
        </button>
    );
}

export default function SimpleSlider() {
    const { t } = useTranslation();
    const [current, setCurrent] = useState(0);
    const sliderRef = useRef(null);
    const settings = {
        dots: false,
        infinite: true,
        speed: 700,
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        autoplaySpeed: 4000,
        fade: true,
        prevArrow: <PrevArrow />,
        nextArrow: <NextArrow />,
        beforeChange: (_, next) => setCurrent(next),
    };

    const alignClass = {
        left: "items-start text-left pl-10 md:pl-16",
        center: "items-center text-center",
        right: "items-end text-right pr-10 md:pr-16",
    };

    return (
        <div className="relative w-full h-full overflow-hidden" dir="ltr">
            <Slider ref={sliderRef} {...settings}>
                {slides.map((slide, index) => {
                    const Title = index === 0 ? "h1" : "h2";
                    return (
                    <div key={index} className="relative w-full h-60 sm:h-80 lg:h-[36rem] outline-none">
                        {/* صورة الخلفية */}
                        <img
                            src={slide.img}
                            alt={t(slide.title)}
                            width="1280" height="576"
                            loading={index === 0 ? "eager" : "lazy"}
                            decoding="async"
                            className="w-full h-60 sm:h-80 lg:h-[36rem] object-cover"
                        />

                        {/* Overlay متدرج */}
                        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />

                        {/* النص */}
                        <div className={`absolute inset-0 flex flex-col justify-center gap-4 px-6 ${alignClass[slide.align]}`}>
                            {/* Badge */}
                            <span className="inline-block bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full tracking-widest w-fit">
                                {t(slide.badge)}
                            </span>

                            {/* Title */}
                            <Title className="text-3xl sm:text-4xl md:text-6xl font-extrabold text-white leading-tight drop-shadow-lg">
                                {t(slide.title)}
                            </Title>

                            {/* Subtitle */}
                            <p className="text-base md:text-xl text-white/80 max-w-sm drop-shadow">
                                {t(slide.subtitle)}
                            </p>

                            {/* CTA Button */}
                            <Link
                                to={slide.to}
                                className="mt-2 min-h-[44px] inline-flex items-center px-7 py-3 bg-green-500 hover:bg-green-400 text-white font-semibold rounded-full w-fit transition-all duration-200 hover:scale-105 shadow-lg text-sm"
                            >
                                {t(slide.cta)} →
                            </Link>
                        </div>
                    </div>
                    );
                })}
            </Slider>

            {/* Dots مخصصة */}
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2 z-20">
                {slides.map((_, i) => (
                    <button
                        key={i}
                        type="button"
                        aria-label={t("goToSlide", { number: i + 1 })}
                        aria-current={i === current}
                        onClick={() => sliderRef.current?.slickGoTo(i)}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center"
                    >
                        <span aria-hidden="true" className={`transition-all duration-300 rounded-full h-2 ${i === current
                                ? "w-6 bg-green-400"
                                : "w-2 bg-white/50 hover:bg-white/80"
                            }`} />
                    </button>
                ))}
            </div>
        </div>
    );
}
