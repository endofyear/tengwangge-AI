import { HashRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ArtifactPage from './pages/ArtifactPage'
import ArtifactsPage from './pages/ArtifactsPage'
import AskPage from './pages/AskPage'
import Home from './pages/Home'
import QuizPage from './pages/QuizPage'
import TimelinePage from './pages/TimelinePage'
import { SiteDataProvider } from './store'

export default function App() {
  return (
    <HashRouter>
      <SiteDataProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="timeline" element={<TimelinePage />} />
            <Route path="artifacts" element={<ArtifactsPage />} />
            <Route path="artifacts/:id" element={<ArtifactPage />} />
            <Route path="quiz" element={<QuizPage />} />
            <Route path="ask" element={<AskPage />} />
            <Route path="*" element={<ArtifactsPage />} />
          </Route>
        </Routes>
      </SiteDataProvider>
    </HashRouter>
  )
}
