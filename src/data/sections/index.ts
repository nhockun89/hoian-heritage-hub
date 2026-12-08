/**
 * Section data barrel.
 *
 * Each export corresponds to one section of the home page. The
 * underlying values are produced by the per-section files in
 * this directory; this barrel exists so the rest of the codebase
 * can keep using the same import path (`./sections/...`) as the
 * page migrates component-by-component to props.
 *
 * The `*TeaserData` consts (Explore, Eat & Drink, Experiences,
 * Places to Stay, Stories) conform to `BucketTeaserData` — see
 * `src/domain/types.ts`. They are retained for the future per-bucket
 * landing pages and are no longer rendered on the homepage, which now
 * uses `discoverBucketData` (4-card "Discover Your Path") and the
 * `experiencesData` directory.
 *
 * `src/data/mockData.ts` is the legacy shim: components that
 * still `import { heroData } from "../data/mockData"` keep
 * working until each one is migrated to take its data as a prop.
 */

export { heroData } from "./hero";
export { heritageData } from "./heritage";
export { howToExploreData } from "./howToExplore";
export { thisMonthData } from "./thisMonth";
export { discoverData } from "./discover";
export { discoverBucketData } from "./discoverBucket";
export { experiencesData, experiencesTeaserData } from "./experiences";
export { itineraryData } from "./itinerary";
export { localSecretsData } from "./localSecrets";
export { photoGalleryData } from "./photoGallery";
export { featuredData } from "./featured";
export { foodData } from "./food";
export { foodPageData } from "./foodPage";
export { newsletterData } from "./newsletter";
export { footerData } from "./footer";
export { exploreTeaserData } from "./explore";
export { eatDrinkTeaserData } from "./eatDrink";
export { staysTeaserData } from "./stays";
export { storiesTeaserData } from "./stories";
