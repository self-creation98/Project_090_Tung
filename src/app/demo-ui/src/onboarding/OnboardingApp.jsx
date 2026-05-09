import { useCallback, useEffect, useState } from "react";
import { apiClient } from "./apiClient";
import { useIsMobile } from "./hooks/useMediaQuery";
import { GS, C } from "./theme";
import { ChatBubble } from "./components/ChatBubble";
import { Toast } from "./components/common";
import { Sidebar } from "./components/Sidebar";
import { useAuth } from "./hooks/useAuth";
import { roleIs } from "./utils/role";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { EmployeesPage } from "./pages/EmployeesPage";
import { ChecklistPage } from "./pages/ChecklistPage";
import { PreboardingPage } from "./pages/PreboardingPage";
import { ChatPage } from "./pages/ChatPage";
import { KnowledgeBasePage } from "./pages/KnowledgeBasePage";
import { RemindersPage } from "./pages/RemindersPage";
import { NewHireDashboardPage } from "./pages/NewHireDashboardPage";
import { MockPanelPage } from "./pages/MockPanelPage";
import { BottleneckPage } from "./pages/BottleneckPage";
import { ContentGapsPage } from "./pages/ContentGapsPage";
import { EmployeeDetailPage } from "./pages/EmployeeDetailPage";
import { TopBar } from "./components/TopBar";
import { SearchModal } from "./components/SearchModal";

export default function OnboardingApp() {
    const auth = useAuth();
    const [page, setPage] = useState("dashboard");
    const [routeParams, setRouteParams] = useState({});
    const [toasts, setToasts] = useState([]);
    const [checklistProgress, setChecklistProgress] = useState({ done: 0, total: 1, pct: 0 });
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [visited, setVisited] = useState({});
    const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
    const [uiZoom, setUiZoom] = useState(1);
    const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");

    const isMobile = useIsMobile();
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("theme", theme);
    }, [theme]);

    const defaultPage = vai_tro => (vai_tro === "nhan_vien_moi" ? "welcome" : "dashboard");

    useEffect(() => {
        if (auth.user) {
            const path = window.location.pathname;
            if (path.startsWith("/employees/")) {
                const parts = path.split("/");
                setRouteParams({ id: parts[2], tab: parts[3] || "overview" });
                setPage("employee_detail");
            } else {
                setPage(defaultPage(auth.user.vai_tro));
            }
            if (auth.user.vai_tro === "nhan_vien_moi") {
                (async () => {
                    const empRes = await apiClient.listEmployees();
                    if (empRes.success) {
                        const me = (empRes.data || []).find(e => e.email === auth.user.email);
                        if (me) {
                            const clRes = await apiClient.getEmployeeChecklist(me.id);
                            if (clRes.success) {
                                const myItems = (clRes.data?.items || []).filter(i => i.owner === "new_hire");
                                const done = myItems.filter(i => i.status === "hoan_thanh").length;
                                const total = myItems.length || 1;
                                setChecklistProgress({ done, total, pct: Math.round((done / total) * 100) });
                            }
                        }
                    }
                })();
            }
        }
    }, [auth.user?.id]);

    const toast = useCallback((message, type = "success") => {
        const id = Date.now();
        setToasts(p => [...p, { id, message, type }]);
    }, []);

    const removeToast = useCallback(id => setToasts(p => p.filter(t => t.id !== id)), []);

    const isNewHire = auth.user ? roleIs(auth.user, "nhan_vien_moi") : false;
    const safePage = p => {
        if (isNewHire && (p === "dashboard" || p === "employees" || p === "reminders" || p === "knowledge" || p === "mock_panel" || p === "bottleneck" || p === "content_gaps")) return "welcome";
        return p;
    };
    const navigate = (p, url = null, state = {}) => {
        const targetPage = safePage(p);
        setPage(targetPage);
        if (url) {
            window.history.pushState(state, "", url);
            if (targetPage === "employee_detail") setRouteParams(state);
        } else {
            window.history.pushState({}, "", "/");
        }
    };
    const currentPage = safePage(page);

    // Close mobile sidebar on navigation
    useEffect(() => {
        setMobileSidebarOpen(false);
    }, [currentPage]);

    // Track visited pages to keep them mounted but hidden
    useEffect(() => {
        if (auth.user) {
            setVisited(prev => ({ ...prev, [currentPage]: true }));
        }
    }, [currentPage, auth.user]);

    // Handle back button
    useEffect(() => {
        const handlePopState = () => {
            const path = window.location.pathname;
            if (path.startsWith("/employees/")) {
                const parts = path.split("/");
                setRouteParams({ id: parts[2], tab: parts[3] || "overview" });
                setPage("employee_detail");
            } else {
                setPage(auth.user ? defaultPage(auth.user.vai_tro) : "dashboard");
            }
        };
        window.addEventListener("popstate", handlePopState);
        return () => window.removeEventListener("popstate", handlePopState);
    }, [auth.user]);

    // Global Cmd+K / Ctrl+K
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "k") {
                e.preventDefault();
                setIsSearchModalOpen(true);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    if (!auth.user) {
        return <><style>{GS}</style><LoginPage onLogin={auth.login} loading={auth.loading} error={auth.error} /></>;
    }

    const PAGES = {
        welcome: <NewHireDashboardPage user={auth.user} onNav={navigate} />,
        dashboard: <DashboardPage user={auth.user} toast={toast} onNav={navigate} />,
        employees: <EmployeesPage user={auth.user} toast={toast} onNav={navigate} />,
        checklist: <ChecklistPage user={auth.user} toast={toast} />,
        preboarding: <PreboardingPage user={auth.user} toast={toast} />,
        chat: <ChatPage user={auth.user} toast={toast} />,
        knowledge: <KnowledgeBasePage toast={toast} />,
        reminders: <RemindersPage toast={toast} />,
        mock_panel: <MockPanelPage toast={toast} />,
        bottleneck: <BottleneckPage />,
        content_gaps: <ContentGapsPage />,
        employee_detail: <EmployeeDetailPage employeeId={routeParams.id} initialTab={routeParams.tab} onNav={navigate} />,
    };

    const PAGE_LABELS = {
        welcome: "Chào mừng",
        dashboard: "Bảng điều khiển",
        employees: "Nhân viên",
        checklist: "Danh sách việc cần làm",
        preboarding: "Hồ sơ",
        chat: "Trợ lý HR",
        knowledge: "Sổ tay HR",
        reminders: "Nhắc nhở",
        mock_panel: "Bảng kiểm thử",
        bottleneck: "Điểm nghẽn",
        content_gaps: "Khoảng trống nội dung",
        employee_detail: "Chi tiết nhân viên"
    };

    return (
        <>
            <style>{GS}</style>
            <div style={{ display: "flex", minHeight: "100vh", background: C.bg }}>
                <Sidebar
                    active={currentPage}
                    onNav={navigate}
                    user={auth.user}
                    onLogout={auth.logout}
                    checklistProgress={checklistProgress}
                    collapsed={sidebarCollapsed}
                    onToggleCollapse={() => setSidebarCollapsed(c => !c)}
                    isMobile={isMobile}
                    mobileOpen={mobileSidebarOpen}
                    onCloseMobile={() => setMobileSidebarOpen(false)}
                />

                {/* Mobile Sidebar Overlay */}
                {isMobile && mobileSidebarOpen && (
                    <div
                        onClick={() => setMobileSidebarOpen(false)}
                        style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 90, animation: "fadeIn .2s" }}
                    />
                )}

                <main style={{ flex: 1, display: "flex", flexDirection: "column", maxHeight: "100vh", overflow: "hidden", minWidth: 0 }}>
                    <TopBar
                        pageName={PAGE_LABELS[currentPage] || "Bảng điều khiển"}
                        onOpenSearch={() => setIsSearchModalOpen(true)}
                        uiZoom={uiZoom}
                        setUiZoom={setUiZoom}
                        theme={theme}
                        setTheme={setTheme}
                        isMobile={isMobile}
                        onToggleMobileSidebar={() => setMobileSidebarOpen(true)}
                    />
                    <div className="p-mobile" style={{ flex: 1, padding: "26px", overflowY: "auto", position: "relative" }}>
                        <div style={{ "--text-scale": uiZoom }}>
                            {Object.entries(PAGES).map(([key, Component]) => (
                                visited[key] && (
                                    <div key={key} style={{ display: currentPage === key ? "block" : "none" }}>
                                        {Component}
                                    </div>
                                )
                            ))}
                        </div>
                    </div>
                </main>
            </div>
            <SearchModal isOpen={isSearchModalOpen} onClose={() => setIsSearchModalOpen(false)} />

            <ChatBubble user={auth.user} onNavigateToChat={() => navigate("chat")} isMobile={isMobile} currentPage={currentPage} />

            {toasts.map(t => <Toast key={t.id} message={t.message} type={t.type} onClose={() => removeToast(t.id)} />)}
        </>
    );
}