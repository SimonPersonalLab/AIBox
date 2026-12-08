import { Routes, Route, Navigate, useParams } from 'react-router-dom'
import { AppProvider, useApp } from './context'
import Layout from './components/Layout'
import Login from './pages/Login'
/* 学生端 */
import Home from './pages/student/Home'                       // 学习任务
import KnowledgeMap from './pages/student/KnowledgeMap'       // 知识地图
import UnitDetail from './pages/student/UnitDetail'
import Resources from './pages/student/Resources'             // 课程资源
import Labs from './pages/student/Labs'                       // 课程实验
import ExperimentDetail from './pages/student/ExperimentDetail'
import RagCourseStudio from './features/rag-studio/RagCourseStudio'
import RagLabCanvas from './features/rag-studio/RagLabCanvas'
import { RAG_COURSE_PATHS, RAG_EDITOR_PATH } from './features/rag-studio/ragStudioState'
import Grades from './pages/student/Grades'                   // 成绩与评语
import JupyterSandbox from './pages/student/JupyterSandbox'  // Jupyter 沙箱
/* 教师端 */
import Overview from './pages/teacher/Overview'               // 课堂总览
import TeacherResources from './pages/teacher/Resources'      // 教学资源
import CourseBuilder from './pages/teacher/CourseBuilder'     // 课程编排
import Grading from './pages/teacher/Grading'                 // 实验批改
import Mistakes from './pages/teacher/Mistakes'               // 常错分析
import Gradebook from './pages/teacher/Gradebook'             // 成绩管理
import Profile from './pages/teacher/Profile'                 // 学生画像
import Settings from './pages/teacher/Settings'

/* 旧路由 → 学生画像 */
const ToProfile = () => {
  const { sid } = useParams()
  return <Navigate to={`/teacher/profile${sid ? '/' + sid : ''}`} replace />
}

function Shell() {
  const { role } = useApp()
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Layout />}>
        {/* ===== 学生端 ===== */}
        <Route path="/student" element={<Home />} />
        <Route path="/student/map" element={<KnowledgeMap />} />
        <Route path="/student/unit/:id" element={<UnitDetail />} />
        <Route path="/student/resources" element={<Resources />} />
        <Route path="/student/labs" element={<Labs />} />
        <Route path="/student/exp/:no" element={<ExperimentDetail />} />
        {RAG_COURSE_PATHS.map(path => <Route key={path} path={path} element={<RagCourseStudio />} />)}
        <Route path={RAG_EDITOR_PATH} element={<RagLabCanvas mode="sandbox" />} />
        <Route path="/student/grades" element={<Grades />} />
        <Route path="/student/jupyter" element={<JupyterSandbox />} />
        {/* ===== 教师端 ===== */}
        <Route path="/teacher" element={<Overview />} />
        <Route path="/teacher/resources" element={<TeacherResources />} />
        <Route path="/teacher/builder" element={<CourseBuilder />} />
        <Route path="/teacher/grading" element={<Grading />} />
        <Route path="/teacher/mistakes" element={<Mistakes />} />
        <Route path="/teacher/gradebook" element={<Gradebook />} />
        <Route path="/teacher/profile" element={<Profile />} />
        <Route path="/teacher/profile/:sid" element={<Profile />} />
        <Route path="/teacher/settings" element={<Settings />} />
        {/* ===== 旧地址兼容跳转 ===== */}
        <Route path="/teacher/library" element={<Navigate to="/teacher/resources" replace />} />
        <Route path="/teacher/monitor" element={<Navigate to="/teacher" replace />} />
        <Route path="/teacher/supervision" element={<Navigate to="/teacher" replace />} />
        <Route path="/teacher/students" element={<Navigate to="/teacher/profile" replace />} />
        <Route path="/teacher/trajectory/:sid" element={<ToProfile />} />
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
