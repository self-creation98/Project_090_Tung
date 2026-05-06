import React from "react";
import { Badge } from "../common";
import { statusColorMap, statusLabel } from "../../utils/role";

export const StatusBadge = ({ status }) => {
    return (
        <Badge color={statusColorMap(status)}>{statusLabel(status)}</Badge>
    );
};
