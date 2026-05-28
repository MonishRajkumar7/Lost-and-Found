import QRCode from 'qrcode';

/**
 * QR Generation Engine (Admin Module)
 * Generates valid scannable QR code images.
 */
export const generateRealQR = async ({
    item_id,
    case_id,
    qr_token,
    qr_status,
    public_base_url
}) => {
    // Rule: "Only generate a QR if qr_status = 'active'"
    if (qr_status !== 'active') {
        throw new Error("QR Generation Failed: Status is not active.");
    }

    // Rule: "Always use the provided public_base_url" & "Do NOT use localhost"
    const verifyUrl = `${public_base_url}/verify/${qr_token}`;

    try {
        // Rule: "Use a QR generation library to create a base64 image."
        const qrImageBase64 = await QRCode.toDataURL(verifyUrl, {
            errorCorrectionLevel: 'H',
            margin: 2,
            width: 300,
            color: {
                dark: '#000000',
                light: '#ffffff'
            }
        });

        // Rule: Output JSON only
        return {
            qr_status: "active",
            qr_image: qrImageBase64,
            verify_url: verifyUrl
        };
    } catch (err) {
        console.error("QR Generation Error:", err);
        return null; // Fail gracefully or rethrow
    }
};
