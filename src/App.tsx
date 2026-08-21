import Navigation from './components/Navigation';
import HeroSection from './components/HeroSection';
import BucketTeaserSection from './components/BucketTeaserSection';
import PhotoGallerySection from './components/PhotoGallerySection';
import NewsletterSection from './components/NewsletterSection';
import Footer from './components/Footer';
import {
  exploreTeaserData,
  eatDrinkTeaserData,
  experiencesTeaserData,
  staysTeaserData,
  storiesTeaserData,
} from './data/sections';

function App() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main>
        <HeroSection />
        <BucketTeaserSection data={exploreTeaserData} />
        <BucketTeaserSection data={eatDrinkTeaserData} />
        <BucketTeaserSection data={experiencesTeaserData} />
        <BucketTeaserSection data={staysTeaserData} />
        <BucketTeaserSection data={storiesTeaserData} />
        <PhotoGallerySection />
        <NewsletterSection />
      </main>
      <Footer />
    </div>
  );
}

export default App;
