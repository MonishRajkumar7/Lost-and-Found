/**
 * Access Control Engine
 * Controls visibility of QR codes based on strict security rules.
 */

export const checkQRAccess = ({
    report_type,
    match_score,
    owner_id,
    current_user_id,
    qr_status
}) => {
    // Rule: "Show the QR only if: report_type = 'lost' AND match_score = 100 AND owner_id = current_user_id AND qr_status = 'active'"

    // Normalize inputs
    const isLost = report_type && report_type.toLowerCase() === 'lost';
    const isPerfectMatch = match_score === 100 || match_score === "100%";
    const isOwner = owner_id === current_user_id;
    const isActive = qr_status === "active";

    if (isLost && isPerfectMatch && isOwner && isActive) {
        return {
            qr_visibility: "SHOW",
            reason: "Perfect match and verified owner"
        };
    } else {
        return {
            qr_visibility: "HIDE",
            reason: "Access not authorized or match not confirmed"
        };
    }
};
