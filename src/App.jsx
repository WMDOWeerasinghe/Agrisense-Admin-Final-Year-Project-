import { BrowserRouter, Routes, Route } from "react-router-dom";
import DashboardPage from "./pages/DashboardPage";
import NewsPage from "./pages/NewsPage";
import CropsPage from "./pages/CropsPage";
import DiseasesPage from "./pages/DiseasesPage";
import ContactsPage from "./pages/ContactsPage";
import UsersPage from "./pages/UsersPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/crops" element={<CropsPage />} />
        <Route path="/diseases" element={<DiseasesPage />} />
        <Route path="/contacts" element={<ContactsPage />} />
        <Route path="/users" element={<UsersPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;