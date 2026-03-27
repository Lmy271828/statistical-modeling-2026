import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import SpatioTemporalPage from './pages/SpatioTemporalPage'
import SpatialEconPage from './pages/SpatialEconPage'
import DrivingMechPage from './pages/DrivingMechPage'
import PredictionPage from './pages/PredictionPage'
import SourceCodePage from './pages/SourceCodePage'
import ReportPage from './pages/ReportPage'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/spatiotemporal" element={<SpatioTemporalPage />} />
        <Route path="/spatial" element={<SpatialEconPage />} />
        <Route path="/mechanism" element={<DrivingMechPage />} />
        <Route path="/prediction" element={<PredictionPage />} />
        <Route path="/code" element={<SourceCodePage />} />
        <Route path="/report" element={<ReportPage />} />
      </Routes>
    </Layout>
  )
}
