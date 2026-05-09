import { C } from "../../theme";
import React, { useState, useEffect } from "react";
import { groupAndSortTasks, getOwnerLabel, formatDateInfo } from "./taskHelpers";

// --- SUB COMPONENTS ---

const GroupPill = ({ label }) => (
    <div style={{
        display: "inline-block",
        fontSize: "11px",
        padding: "4px 10px",
        background: "var(--color-bg-subtle, #F3F4F6)",
        color: "var(--color-text-secondary, #6B7280)",
        fontWeight: 500,
        borderRadius: "8px",
        marginBottom: "8px",
        marginTop: "16px"
    }}>
        {label}
    </div>
);

const TaskRow = ({ task, isLastInGroup, currentUserRole, onToggle }) => {
    const isDone = task.status === "hoan_thanh";
    const dateInfo = formatDateInfo(task.deadline_date, task.status);
    const ownerLabel = getOwnerLabel(task.owner, task.owner_name);
    const assigneeText = `${ownerLabel} — ${dateInfo.text}`;

    // Permissions: new_hire can only click if owner === 'new_hire'
    // HR/Admin/IT can see/click all (in real app we might restrict by specific role, but for demo let's allow hr_admin all)
    const isNewHire = currentUserRole === "nhan_vien_moi";
    const canClick = !isNewHire || task.owner === "new_hire";

    return (
        <div className="task-row group" style={{
            display: "flex",
            alignItems: "center",
            padding: "12px 12px",
            borderBottom: isLastInGroup ? "none" : "0.5px solid var(--color-border-default, #E5E7EB)",
            transition: "background 0.2s",
            borderRadius: "6px",
            cursor: canClick ? "pointer" : "default"
        }}
        onClick={(e) => {
            // Prevent double firing if clicking checkbox directly
            if (e.target.tagName !== 'INPUT' && canClick) {
                onToggle(task.id);
            }
        }}
        onMouseEnter={e => e.currentTarget.style.background = "var(--color-bg-subtle, #F7F9FC)"}
        onMouseLeave={e => e.currentTarget.style.background = "transparent"}
        title={!canClick ? `${ownerLabel} sẽ đánh dấu hoàn thành khi xong` : ""}
        >
            <input 
                type="checkbox" 
                checked={isDone}
                disabled={!canClick}
                onChange={() => onToggle(task.id)}
                style={{ 
                    width: "16px", height: "16px", 
                    accentColor: "#1D9E75", 
                    marginRight: "12px",
                    cursor: canClick ? "pointer" : "not-allowed"
                }} 
                onClick={e => e.stopPropagation()}
            />
            
            <span style={{
                fontSize: "14px",
                flex: 1,
                color: isDone ? "var(--color-text-tertiary, #9CA3AF)" : "var(--color-text-primary, #111827)",
                textDecoration: isDone ? "line-through" : "none",
                fontWeight: 400
            }}>
                {task.title}
            </span>

            <span style={{
                fontSize: "13px",
                color: isDone ? "var(--color-text-tertiary, #9CA3AF)" : (dateInfo.colorClass === 'text-orange' ? '#D85A30' : 'var(--color-text-secondary, #6B7280)'),
                fontWeight: dateInfo.isBold && !isDone ? 500 : 400,
                textDecoration: isDone ? "line-through" : "none",
                textAlign: "right"
            }}>
                {assigneeText}
            </span>
        </div>
    );
};

// --- MAIN COMPONENT ---

export const OnboardingTaskList = ({ items, currentUserRole, onToggleComplete }) => {
    const [localTasks, setLocalTasks] = useState(items);
    const [isSaving, setIsSaving] = useState(false);

    // Sync with props
    useEffect(() => {
        setLocalTasks(items);
    }, [items]);

    const handleToggle = async (taskId) => {
        // Optimistic update
        const previousTasks = [...localTasks];
        const updatedTasks = localTasks.map(t => {
            if (t.id === taskId) {
                return { ...t, status: t.status === "hoan_thanh" ? "chua_bat_dau" : "hoan_thanh" };
            }
            return t;
        });
        setLocalTasks(updatedTasks);
        
        try {
            await onToggleComplete(taskId); // Parent component handles the actual API call
        } catch (err) {
            // Revert on fail
            setLocalTasks(previousTasks);
        }
    };

    const groupedTasks = groupAndSortTasks(localTasks);
    const isNewHire = currentUserRole === "nhan_vien_moi";

    if (localTasks.length === 0) {
        return (
            <div style={{ maxWidth: 640, background: C.bgCard, borderRadius: 16, border: "0.5px solid var(--color-border-default, #E5E7EB)", padding: "40px 28px", textAlign: "center" }}>
                <p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: "var(--color-text-secondary, #6B7280)" }}>Chưa có việc nào trong onboarding plan của bạn.</p>
            </div>
        );
    }

    return (
        <div style={{ 
            maxWidth: 640, 
            background: C.bgCard, 
            borderRadius: 16, 
            border: "0.5px solid var(--color-border-default, #E5E7EB)", 
            padding: "24px 28px" 
        }}>
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h2 style={{ fontSize: "20px", color: "#0F6E56", fontWeight: 500, margin: 0 }}>
                    Việc cần làm
                </h2>
                <div style={{ display: "flex", gap: 10 }}>
                    {!isNewHire && (
                        <button style={{
                            padding: "6px 14px",
                            borderRadius: "999px",
                            border: "1px solid #1D9E75",
                            background: C.bgCard,
                            color: "#0F6E56",
                            fontSize: "13px",
                            fontWeight: 500,
                            cursor: "pointer"
                        }}>
                            + Thêm việc
                        </button>
                    )}
                    <button style={{
                        padding: "6px 14px",
                        borderRadius: "999px",
                        border: "1px solid var(--color-border-default, #E5E7EB)",
                        background: C.bgCard,
                        color: "var(--color-text-secondary, #6B7280)",
                        fontSize: "13px",
                        fontWeight: 500,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center"
                    }}>
                        ⚙ <span style={{ fontSize: 'calc(10px * var(--text-scale, 1))', marginLeft: 4 }}>▼</span>
                    </button>
                </div>
            </div>

            {/* List */}
            <div>
                {groupedTasks.map((group, groupIndex) => (
                    <div key={group.categoryId}>
                        <GroupPill label={group.label} />
                        <div>
                            {group.items.map((task, idx) => (
                                <TaskRow 
                                    key={task.id} 
                                    task={task} 
                                    isLastInGroup={idx === group.items.length - 1} 
                                    currentUserRole={currentUserRole}
                                    onToggle={handleToggle}
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
