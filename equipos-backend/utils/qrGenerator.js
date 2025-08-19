const QRCode = require('qrcode')
require('dotenv').config()

async function generarQR(idEquipo) {
  const url = `${process.env.BASE_URL}/tarjeta/${idEquipo}`
  return await QRCode.toDataURL(url)
}

module.exports = { generarQR }
