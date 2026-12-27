
import PDFDocument from "pdfkit";

export const generatePdf = async (data) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margins: {
          top: 85,
          bottom: 75,
          left: 55,
          right: 55,
        },
        bufferPages: true,
        info: {
          Author: "NEXORA AI",
          Title: data.title || "AI Generated Report",
          Creator: "NEXORA AI",
          Subject: "AI Generated Professional Document",
        },
      });

      const chunks = [];

      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      // --------------------------------
      // THEME
      // --------------------------------

      const theme = {
        primary: "#312E81",
        secondary: "#6366F1",
        heading: "#111827",
        text: "#374151",
        muted: "#6B7280",
        light: "#E0E7FF",
        line: "#E5E7EB",
        white: "#FFFFFF",
      };

      const pageWidth = doc.page.width;
      const left = 55;
      const right = pageWidth - 55;
      const contentWidth = right - left;

      // --------------------------------
      // HEADER
      // --------------------------------

      const drawHeader = () => {
        doc.save();

        doc.rect(0, 0, pageWidth, 9)
          .fill(theme.primary);

        doc.font("Helvetica-Bold")
          .fontSize(11)
          .fillColor(theme.primary)
          .text("NEXORA", left, 30, {
            continued: true,
          });

        doc.fillColor(theme.secondary)
          .text(" AI");

        doc.font("Helvetica")
          .fontSize(8)
          .fillColor(theme.muted)
          .text("INTELLIGENT DOCUMENT GENERATION", left, 47);

        doc.moveTo(left, 67)
          .lineTo(right, 67)
          .strokeColor(theme.line)
          .lineWidth(1)
          .stroke();

        doc.restore();
      };

      // --------------------------------
      // FOOTER
      // --------------------------------

      
const drawFooter = (pageNumber, totalPages) => {
  const y = doc.page.height - 45;

  doc.save();

  // Temporarily allow footer text below normal content boundary
  const previousBottomMargin = doc.page.margins.bottom;
  doc.page.margins.bottom = 0;

  doc.moveTo(left, y - 12)
    .lineTo(right, y - 12)
    .strokeColor(theme.line)
    .stroke();

  doc.font("Helvetica")
    .fontSize(8)
    .fillColor(theme.muted)
    .text("Generated with NEXORA AI", left, y, {
      lineBreak: false,
    });

  doc.text(
    `Page ${pageNumber} of ${totalPages}`,
    left,
    y,
    {
      width: contentWidth,
      align: "right",
      lineBreak: false,
    }
  );

  // Restore original margin
  doc.page.margins.bottom = previousBottomMargin;

  doc.restore();
};


      // --------------------------------
      // PAGE CONTENT HELPERS
      // --------------------------------

      const checkPageSpace = (height = 50) => {
        if (doc.y + height > doc.page.height - 75) {
          doc.addPage();
          doc.y = 85;
        }
      };

      const drawSectionHeading = (heading) => {
        checkPageSpace(65);

        doc.moveDown(0.8);

        const y = doc.y;

        doc.roundedRect(left, y, 4, 23, 2)
          .fill(theme.secondary);

        doc.font("Helvetica-Bold")
          .fontSize(17)
          .fillColor(theme.heading)
          .text(heading || "Untitled Section", left + 14, y + 1, {
            width: contentWidth - 14,
          });

        doc.moveDown(0.8);
      };

      const drawBullet = (point) => {
        const text = String(point ?? "");

        const textHeight = doc.font("Helvetica")
          .fontSize(11)
          .heightOfString(text, {
            width: contentWidth - 24,
            lineGap: 4,
          });

        checkPageSpace(textHeight + 18);

        const startY = doc.y;

        doc.circle(left + 5, startY + 7, 2.5)
          .fill(theme.secondary);

        doc.font("Helvetica")
          .fontSize(11)
          .fillColor(theme.text)
          .text(text, left + 17, startY, {
            width: contentWidth - 20,
            lineGap: 4,
            align: "left",
          });

        doc.moveDown(0.55);
      };

      // --------------------------------
      // DOCUMENT TITLE
      // --------------------------------

      drawHeader();

      doc.y = 105;

      doc.font("Helvetica-Bold")
        .fontSize(27)
        .fillColor(theme.heading)
        .text(data.title || "Untitled Report", {
          align: "center",
          width: contentWidth,
          lineGap: 5,
        });

      doc.moveDown(0.7);

      if (data.subtitle) {
        doc.font("Helvetica")
          .fontSize(11)
          .fillColor(theme.muted)
          .text(data.subtitle, {
            align: "center",
            width: contentWidth,
            lineGap: 4,
          });
      }

      doc.moveDown(1.5);

      // Title accent line

      const accentWidth = 65;

      doc.moveTo(
        (pageWidth - accentWidth) / 2,
        doc.y
      )
        .lineTo(
          (pageWidth + accentWidth) / 2,
          doc.y
        )
        .strokeColor(theme.secondary)
        .lineWidth(3)
        .stroke();

      doc.moveDown(1.5);

      // --------------------------------
      // SECTIONS
      // --------------------------------

      (data.sections || []).forEach((section) => {

        drawSectionHeading(section.heading);

        (section.points || []).forEach((point) => {
          drawBullet(point);
        });

        doc.moveDown(0.7);
      });

      // --------------------------------
      // PAGE HEADERS & FOOTERS
      // --------------------------------

      const range = doc.bufferedPageRange();

for (let i = 0; i < range.count; i++) {
  doc.switchToPage(range.start + i);

  const previousY = doc.y;

  if (i > 0) {
    drawHeader();
  }

  drawFooter(i + 1, range.count);

  doc.y = previousY;
}

doc.end();

    } catch (error) {
      reject(error);
    }
  });
};



// import PDFDocument from "pdfkit"
// export const generatePdf=async (data)=>{
// return new Promise((resolve,reject)=>{
//     const doc=new PDFDocument({
//         size:"A4",
//         margin:50,
//         info:{
//             Author:"NEXORA AI",
//             Title:data.title,
//             Creator:"NEXORA AI"
//         }
//     })

// const chunks=[]

// doc.on("data",(chunk)=>chunks.push(chunk))
// doc.on("end",()=>resolve(Buffer.concat(chunks)))
// doc.on("error",()=>reject)

// //title
// doc
//   .fontSize(28)
//   .text(data.title,{
//     align:"center"
//   })
//   .fillColor("#111827")

//   if(data.subtitle){
//     doc.moveDown(0.5)
//   }

//   //subtitle

//   doc
//   .fontSize(12)
//   .text(data.subtitle,{
//     align:"center"
//   })
//   .fillColor("#6B7280")


//   doc.moveDown(2)

//   //sections

//   data?.sections?.forEach(s => {

//   doc
//   .fontSize(18)
//   .text(s.heading)
//   .fillColor("#111827")

//   doc.moveDown(0.5)

//   s?.points?.forEach((p)=>{
     
//   doc
//   .fontSize(12)
//   .text("• "+ p,{
//     lineGap:5
//   })
//   .fillColor("#374151")
//   })

//   doc.moveDown()

//   });


//   //footer

// doc.moveDown()

//   doc
//   .fontSize(10)
//   .text("Generated By NEXORA AI",{
//     align:"center"
//   })
//   .fillColor("#9CA3AF")

//   doc.end()

// })
// }
