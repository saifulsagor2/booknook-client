"use client";

import Link from "next/link";
import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Container } from "@/components/ui/container";
import { motion } from "framer-motion";

const slides = [
  {
    title: "Stories make room for wonder.",
    description: "Find a quieter moment and discover a book worth sharing.",
  },
  {
    title: "Meet your next favorite read.",
    description: "Browse shared books from curious readers across the nook.",
  },
  {
    title: "Share stories from your shelf.",
    description: "Add a book, set its copies and lend it to the community.",
  },
];

export function HomeSlider() {
  return (
    <section className="border-b border-line">
      <Container className="py-8 sm:py-12">
        <Swiper
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          modules={[Autoplay, Pagination]}
          pagination={{ clickable: true }}
          spaceBetween={16}
        >
          {slides.map((slide) => (
            <SwiperSlide key={slide.title}>
              <div className="grid min-h-[22rem] items-center rounded-[2rem] border border-line bg-[#edf1e8] px-6 py-12 sm:px-12 lg:grid-cols-[1fr_20rem]">
                <div className="max-w-2xl">
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">
                    A little nook for big imaginations
                  </p>
                  <motion.h1
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className="mt-4 text-4xl font-semibold leading-tight tracking-[-0.05em] text-brand-dark sm:text-6xl"
                  >
                    {slide.title}
                  </motion.h1>
                  <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground dark:text-[#53615a]">
                    {slide.description}
                  </p>
                  <Link
                    className="mt-8 inline-flex min-h-12 items-center rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark"
                    href="/books"
                  >
                    Browse Books
                  </Link>
                </div>
                <div
                  aria-hidden="true"
                  className="hidden h-64 rounded-[1.5rem] border border-white/70 bg-white/45 lg:block"
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </Container>
    </section>
  );
}
