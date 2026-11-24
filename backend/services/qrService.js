const QRCode = require('qrcode');

/**
 * Generate QR code as Data URL (base64 PNG)
 * @param {Object|String} payload
 * @returns {Promise<string>}
 */
const generateQRCodeDataURL = async (payload) => {
  try {
    const stringData = typeof payload === 'string' ? payload : JSON.stringify(payload);
    const dataUrl = await QRCode.toDataURL(stringData, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      margin: 2,
      width: 320,
      color: {
        dark: '#0f172a', // slate-900
        light: '#ffffff',
      },
    });
    return dataUrl;
  } catch (err) {
    console.error('Error generating QR code data URL:', err);
    throw err;
  }
};

/**
 * Generate QR code as Buffer
 * @param {Object|String} payload
 * @returns {Promise<Buffer>}
 */
const generateQRCodeBuffer = async (payload) => {
  try {
    const stringData = typeof payload === 'string' ? payload : JSON.stringify(payload);
    const buffer = await QRCode.toBuffer(stringData, {
      errorCorrectionLevel: 'H',
      type: 'png',
      margin: 2,
      width: 320,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    });
    return buffer;
  } catch (err) {
    console.error('Error generating QR code buffer:', err);
    throw err;
  }
};

module.exports = {
  generateQRCodeDataURL,
  generateQRCodeBuffer,
};
