const express = require("express");
const multer = require("multer");
const QRCode = require("qrcode");
const path = require("path");

const app = express();

// servir archivos de la carpeta public
app.use(express.static("public"));

// permitir acceder a archivos subidos
app.use("/files", express.static(path.join(__dirname, "uploads")));

// configuración para guardar archivos
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage: storage });

// ruta para subir archivo
app.post("/upload", upload.single("file"), async (req, res) => {

  try {

    if (!req.file) {
      return res.status(400).json({ error: "No se subió ningún archivo" });
    }

    const fileUrl =
      req.protocol + "://" + req.get("host") + "/files/" + req.file.filename;

    const qr = await QRCode.toDataURL(fileUrl);

    res.json({
      url: fileUrl,
      qr: qr
    });

  } catch (error) {

    console.error("Error:", error);

    res.status(500).json({
      error: "Error generando el QR"
    });

  }

});

// puerto del servidor
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("Servidor funcionando en puerto " + PORT);
});