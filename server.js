const express = require("express");
const multer = require("multer");
const QRCode = require("qrcode");
const cors = require("cors");
const path = require("path");

const app = express();

// Middleware
app.use(cors());
app.use(express.static("public"));
app.use("/files", express.static(path.join(__dirname, "uploads")));

// Configuración de multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage: storage });

// Endpoint para subir archivo
app.post("/upload", upload.single("file"), async (req, res) => {
  const fileUrl = req.protocol + "://" + req.get("host") + "/files/" + req.file.filename;

  try {
    const qr = await QRCode.toDataURL(fileUrl);
    res.json({ url: fileUrl, qr: qr });
  } catch (error) {
    res.status(500).send("Error generando QR");
  }
});

// Puerto automático o 5000 por defecto
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log("Servidor iniciado en puerto", PORT));