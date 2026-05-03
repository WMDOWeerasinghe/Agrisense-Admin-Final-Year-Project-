import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import NewsPage from "./pages/NewsPage";
import CropsPage from "./pages/CropsPage";
import GrowingStepsPage from "./pages/GrowingStepsPage";
import DiseasesPage from "./pages/DiseasesPage";
import ContactsPage from "./pages/ContactsPage";
import UsersPage from "./pages/UsersPage";
import FarmingGuidePage from "./pages/FarmingGuidePage";


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/news"
          element={
            <ProtectedRoute>
              <NewsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/crops"
          element={
            <ProtectedRoute>
              <CropsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/growing-steps"
          element={
            <ProtectedRoute>
              <GrowingStepsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/diseases"
          element={
            <ProtectedRoute>
              <DiseasesPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/contacts"
          element={
            <ProtectedRoute>
              <ContactsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/users"
          element={
            <ProtectedRoute>
              <UsersPage />
            </ProtectedRoute>  
          }
        />
        <Route
          path="/farming-guide"
          element={
            <ProtectedRoute>
              <FarmingGuidePage />
            </ProtectedRoute>
          }
        />

      
      </Routes>
    </BrowserRouter>
  );
}

export default App; 