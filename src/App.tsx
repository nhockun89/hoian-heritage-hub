import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ScrollToTop from './components/ScrollToTop';
import HomePage from './components/HomePage';
import ActivitiesPage from './pages/ActivitiesPage';
import ArtsPage from './pages/ArtsPage';
import FoodPage from './pages/FoodPage';
import HeritagePage from './pages/HeritagePage';
import LocalLifePage from './pages/LocalLifePage';
import NaturePage from './pages/NaturePage';
import StaysPage from './pages/StaysPage';

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/heritage" element={<HeritagePage />} />
          <Route path="/food" element={<FoodPage />} />
          <Route path="/nature" element={<NaturePage />} />
          <Route path="/arts" element={<ArtsPage />} />
          <Route path="/activities" element={<ActivitiesPage />} />
          <Route path="/local-life" element={<LocalLifePage />} />
          <Route path="/stays" element={<StaysPage />} />
          <Route path="*" element={<HomePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;