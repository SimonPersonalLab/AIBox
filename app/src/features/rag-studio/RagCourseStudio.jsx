import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { createRagLifecycle } from "./lifecycle";
import { getRagCourseStage, readRagHandoff, writeRagHandoff } from "./ragStudioState";
import { courseMarkup } from "./courseMarkup";
import { mountRagCourse } from "./courseController";
import RagLabCanvas from "./RagLabCanvas";
import "./ragCourse.css";

export default function RagCourseStudio() {
  const location = useLocation();
  return <RagCourseTabs key={location.pathname + location.search + location.key} location={location} />;
}

function RagCourseTabs({ location: { pathname, search, state } }) {
  const studioRef = useRef(null);
  const focusTab = useRef(false);
  const [activeTab, setActiveTab] = useState(() => new URLSearchParams(search).get("tab") === "lab" || state?.tab === "lab" ? "lab" : "course");
  const [handoff, setHandoff] = useState(() => {
    if (activeTab !== "lab" && state?.resumeRagCourse !== true) return null;
    const saved = readRagHandoff();
    return saved?.fromPath === pathname.replace(/\/+$/, "").toLowerCase() ? saved : null;
  });
  const showCourse = useCallback(() => {
    focusTab.current = true;
    setActiveTab("course");
  }, []);

  useEffect(() => {
    if (activeTab !== "course") return;
    const root = studioRef.current;
    const lifecycle = createRagLifecycle(root);

    root.innerHTML = courseMarkup;
    const unmount = mountRagCourse(root, lifecycle, {
      initialStage: handoff?.stage ?? getRagCourseStage(pathname),
      restored: handoff,
      onExperiment(payload) {
        setHandoff(writeRagHandoff({ ...payload, fromPath: pathname }));
        focusTab.current = true;
        setActiveTab("lab");
      },
    });
    if (focusTab.current) root.querySelector("#mode-course").focus({ preventScroll: true });
    return () => {
      unmount();
      lifecycle.dispose();
      root.replaceChildren();
    };
  }, [activeTab, handoff, pathname]);

  if (activeTab === "lab") {
    return <RagLabCanvas mode="course-lab" handoff={handoff} onCourse={showCourse} focusTab={focusTab.current} />;
  }
  return (
    <div className="h-[calc(100vh-6.5rem)] min-h-[620px] w-full">
      <div ref={studioRef} className="rag-course-root" />
    </div>
  );
}
