/**
 * QR Identity Generator
 * Creates a secure, unique QR identity for uploaded items.
 */

export const generateQRIdentity = ({
    item_id,
    case_id,
    report_type,
    item_name,
    category,
    image_hash, // Simulated hash
    uploaded_at,
    location,
    isAdmin = false
}) => {
    // 1. Generate secure qr_token (random, unique)
    // Simulating secure random token (in real backend use crypto)
    const qr_token = Array.from(crypto.getRandomValues(new Uint8Array(16)))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');

    // 2. Calculate Expiry (12 hours from now)
    const expires_at = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();

    // 3. Construct the "DB Payload" (In a real app, this would be saved to DB)
    const status = isAdmin ? "active" : "pending";
    const dbPayload = {
        item_id,
        case_id,
        report_type,
        item_name,
        category,
        image_hash,
        uploaded_at,
        location,
        status,

        // Security Fields
        qr_token,
        expires_at,
        handover_status: "pending"
    };

    // Log the "DB Save" action
    console.log(`[System] Storing QR Identity to DB (${isAdmin ? 'ADMIN' : 'USER'}):`, dbPayload);

    // 4. Return correct JSON Output
    if (isAdmin) {
        return {
            qr_status: "active",
            qr_token: qr_token,
            verify_url: `https://antigravity.app/verify/${qr_token}`
        };
    } else {
        return {
            qr_token: qr_token,
            verify_url: `https://antigravity.app/verify/${qr_token}`,
            status: "pending"
        };
    }
};
