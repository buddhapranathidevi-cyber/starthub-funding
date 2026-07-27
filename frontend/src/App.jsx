import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Startups from './pages/Startups.jsx';
import StartupDetail from './pages/StartupDetail.jsx';
import CreateStartup from './pages/CreateStartup.jsx';
import Investors from './pages/Investors.jsx';
import InvestorDetail from './pages/InvestorDetail.jsx';
import CreateInvestor from './pages/CreateInvestor.jsx';
import Jobs from './pages/Jobs.jsx';
import JobDetail from './pages/JobDetail.jsx';
import PostJob from './pages/PostJob.jsx';
import JobApplicants from './pages/JobApplicants.jsx';
import MyApplications from './pages/MyApplications.jsx';
import FundingRequests from './pages/FundingRequests.jsx';
import FundingRequestDetail from './pages/FundingRequestDetail.jsx';
import CreateFundingRequest from './pages/CreateFundingRequest.jsx';
import Matches from './pages/Matches.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';
import ChatWidget from './components/ChatWidget.jsx';

function App() {
  return (
    <div className="min-h-screen flex flex-col font-body">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/startups" element={<Startups />} />
          <Route path="/startups/:id" element={<StartupDetail />} />
          <Route
            path="/startups/new"
            element={
              <ProtectedRoute>
                <CreateStartup />
              </ProtectedRoute>
            }
          />

          <Route path="/investors" element={<Investors />} />
          <Route path="/investors/:id" element={<InvestorDetail />} />
          <Route
            path="/investors/new"
            element={
              <ProtectedRoute>
                <CreateInvestor />
              </ProtectedRoute>
            }
          />

          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetail />} />
          <Route
            path="/jobs/new"
            element={
              <ProtectedRoute>
                <PostJob />
              </ProtectedRoute>
            }
          />
          <Route
            path="/jobs/:id/applicants"
            element={
              <ProtectedRoute>
                <JobApplicants />
              </ProtectedRoute>
            }
          />
          <Route
            path="/applications"
            element={
              <ProtectedRoute>
                <MyApplications />
              </ProtectedRoute>
            }
          />

          <Route path="/funding-requests" element={<FundingRequests />} />
          <Route path="/funding-requests/:id" element={<FundingRequestDetail />} />
          <Route
            path="/funding-requests/new"
            element={
              <ProtectedRoute>
                <CreateFundingRequest />
              </ProtectedRoute>
            }
          />

          <Route
            path="/matches"
            element={
              <ProtectedRoute>
                <Matches />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/users/:id" element={<Profile />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <ChatWidget />
    </div>
  );
}

export default App;
