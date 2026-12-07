import { Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider, useApp } from './context'
import Layout from './components/Layout'
import Login from './pages/Login'
import Home from './pages/student/Home'
import KnowledgeMap from './pages/student/KnowledgeMap'
import UnitDetail from './pages/student/UnitDetail'
import ExperimentDetail from './pages/student/ExperimentDetail'
import Editor from './pages/student/Editor'
import Grades from './pages/student/Grades'
import Overview from './pages/teacher/Overview'
import Monitor from './pages/teacher/Monitor'
import Students from './pages/teacher/Students'
import Supervision from './pages/teacher/Supervision'
import Trajectory from './pages/teacher/Trajectory'
import Gradebook from './pages/teacher/Gradebook'
import Settings from './pages/teacher/Settings'
import ContentLibrary from './pages/teacher/ContentLibrary'
import CourseBuilder from './pages/teacher/CourseBuilder'

function Shell() {
  const { role } = useApp()
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Layout />}>
        {/* 学生端 */}
        <Route path="/student" element={<Home />} />
        <Route path="/student/map" element={<KnowledgeMap />} />
        <Route path="/student/unit/:id" element={<UnitDetail />} />
        <Route path="/student/exp/:no" element={<ExperimentDetail />} />
        <Route path="/student/editor" element={<Editor />} />
        <Route path="/student/grades" element={<Grades />} />
        <Route path="/student/jupyter" element={<Navigate to="/student" replace />} />
        {/* 教师端 */}
        <Route path="/teacher" element={<Overview />} />
        <Route path="/teacher/library" element={<ContentLibrary />} />
        <Route path="/teacher/builder" element={<CourseBuilder />} />
        <Route path="/teacher/monitor" element={<Monitor />} />
        <Route path="/teacher/students" element={<Students />} />
        <Route path="/teacher/supervision" element={<Supervision />} />
        <Route path="/teacher/trajectory/:sid" element={<Trajectory />} />
        <Route path="/teacher/gradebook" element={<Gradebook />} />
        <Route path="/teacher/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to={`/${role}`} replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  )
}
