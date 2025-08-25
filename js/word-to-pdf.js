const fileInput = document.getElementById("fileInput");
const convertBtn = document.getElementById("convertBtn");
const status = document.getElementById("status");
const downloadBtn = document.getElementById("downloadBtn");

convertBtn.addEventListener("click", async () => {
  const file = fileInput.files[0];
  if (!file) {
    alert("Please select a Word document first.");
    return;
  }

  status.textContent = "Converting...";
  downloadBtn.style.display = "none";

  try {
    // Read the file as ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();

    // Extract text from Word using Mammoth
    const { value: text } = await mammoth.extractRawText({ arrayBuffer });

    // Create new PDF
    const pdfDoc = await PDFLib.PDFDocument.create();
    const page = pdfDoc.addPage();

    const { width, height } = page.getSize();
    const fontSize = 12;
    const lines = text.split("\n");

    let y = height - fontSize * 2;

    for (const line of lines) {
      page.drawText(line, { x: 50, y, size: fontSize });
      y -= fontSize * 1.5;
      if (y < 50) break; // stop if page is full (for now)
    }

    const pdfBytes = await pdfDoc.save();
    const blob = new Blob([pdfBytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);

    downloadBtn.href = url;
    downloadBtn.download = file.name.replace(".docx", ".pdf");
    downloadBtn.style.display = "inline-block";

    status.textContent = "Conversion complete! Click download below.";
  } catch (err) {
    status.textContent = "Error: " + err.message;
    console.error(err);
  }
});
