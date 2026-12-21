import type { Metadata } from 'next';
import Navbar from '@/components/layout/Navbar';
import Hero from '@/components/home/Hero';
import FeaturedCollections from '@/components/home/FeaturedCollections';
import BestSellers from '@/components/home/BestSellers';
import Footer from '@/components/layout/Footer';
import WhyChoose from '@/components/home/WhyChoose';
import Testimonials from '@/components/home/Testimonials';
import InstagramGallery from '@/components/home/InstagramGallery';
import { SITE_URL } from '@/lib/constants';


export const metadata: Metadata = {
    title: {
        absolute: 'Pearlvera — Luxury Handcrafted Pearl & Beaded Purses',
    },
    description:
        'Shop Pearlvera’s luxury handcrafted pearl and beaded purses. Timeless elegance and artisanal craftsmanship for every occasion.',
    alternates: {
        canonical: SITE_URL,
    },
};

export default function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <FeaturedCollections />
      <BestSellers />
      <WhyChoose />
      <Testimonials />
      <InstagramGallery />
      <Footer />
    </>
  );
}