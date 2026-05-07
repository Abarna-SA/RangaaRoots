import type { Category, ProductWithRelations } from '@rangaa/shared';
import type { PageSection, ProcessStep } from '@/components/providers/SiteConfigProvider';
import HeroSection from "@/components/sections/HeroSection";
import FeaturedProducts from "@/components/sections/FeaturedProducts";
import FarmStoryStrip from "@/components/sections/FarmStoryStrip";
import Products from "@/components/sections/Products";
import HeritageBlock from "@/components/sections/HeritageBlock";
import WhyChooseUs from "@/components/sections/WhyChooseUs";
import Testimonials from "@/components/sections/Testimonials";
import JoinCommunity from "@/components/sections/JoinCommunity";
import QualityPromise from "@/components/sections/QualityPromise";
import { getSiteInit, getProducts, getProcessSteps } from "@/lib/api";

/**
 * Convert a PageSection (which uses null for optional strings) to
 * the component-expected shape (which uses undefined).
 */
function normalizeSection<T extends object>(section: PageSection | undefined): T | null {
  if (!section) return null;
  // Replace null values with undefined so component prop types are satisfied
  return Object.fromEntries(
    Object.entries(section).map(([k, v]) => [k, v === null ? undefined : v])
  ) as T;
}

export default async function Home() {
  const [siteData, { products }, qualitySteps] = await Promise.all([
    getSiteInit(),
    getProducts({ limit: 100 }),
    getProcessSteps('quality_promise'),
  ]);

  const {
    featured_products,
    process_steps: storySteps,
    testimonials,
    sections,
    categories,
  } = siteData;

  // Cast categories — CategoryItem is a subset of Category, safe at runtime
  const typedCategories = categories as unknown as Category[];

  // Use featured_products from init; fall back to full products list
  const featuredForDisplay =
    featured_products.length > 0
      ? (featured_products as unknown as ProductWithRelations[])
      : products;

  return (
    <>
      <HeroSection trustBarSectionData={normalizeSection(sections['trust_bar'])} />
      <FarmStoryStrip steps={storySteps as ProcessStep[]} />
      <Products products={products} categories={typedCategories} />
      <FeaturedProducts products={featuredForDisplay} />
      <HeritageBlock sectionData={normalizeSection(sections['heritage_block'])} />
      <WhyChooseUs sectionData={normalizeSection(sections['why_choose_us'])} />
      <QualityPromise steps={qualitySteps} />
      <Testimonials
        reviews={testimonials as never}
        sectionData={normalizeSection(sections['testimonials_section'])}
      />
      <JoinCommunity sectionData={normalizeSection(sections['join_community'])} />
    </>
  );
}
