import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import FarmOwners from "./pages/FarmOwners";
import Statistics from "./pages/Statistics";
import HiveLocations from "./pages/HiveLocations";
import PostsPending from "./pages/PostsPending";
import PostsAll from "./pages/PostsAll";
import PostDetail from "./pages/PostDetail";
import Payments from "./pages/Payments";
import Layout from "./components/Layout";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = localStorage.getItem("admin_authenticated") === "true";
  return isAuthenticated ? <>{children}</> : <Navigate to="/" />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Layout><Dashboard /></Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/farm-owners"
            element={
              <ProtectedRoute>
                <Layout><FarmOwners /></Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/statistics"
            element={
              <ProtectedRoute>
                <Layout><Statistics /></Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/hive-locations/:ownerId"
            element={
              <ProtectedRoute>
                <Layout><HiveLocations /></Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/posts/pending"
            element={
              <ProtectedRoute>
                <Layout><PostsPending /></Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/posts/all"
            element={
              <ProtectedRoute>
                <Layout><PostsAll /></Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/posts/:postId"
            element={
              <ProtectedRoute>
                <Layout><PostDetail /></Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/payments"
            element={
              <ProtectedRoute>
                <Layout><Payments /></Layout>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
