export const capitalize = (str) => {
    if (!str) return "";
    const words = str.split('_');
    return words.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
};

export const formatDate = (isoString) => {
    if (!isoString) return "";
    try {
        const d = new Date(isoString);
        if (isNaN(d.getTime())) return isoString;
        const day = d.getDate().toString().padStart(2, '0');
        const month = (d.getMonth() + 1).toString().padStart(2, '0');
        const year = d.getFullYear();
        return `${day}/${month}/${year}`;
    } catch (e) {
        return isoString;
    }
};
