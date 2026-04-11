import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function addCommonFooter(doc) {
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i += 1) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `LifeOnLand-SDG15 Web Application | Page ${i} of ${pageCount}`,
      14,
      doc.internal.pageSize.height - 10
    );
  }
}

export function generateProjectsListReport(projects) {
  const doc = new jsPDF();

  doc.setFontSize(22);
  doc.setTextColor(20, 20, 20);
  doc.text("Project Management Report", 14, 22);

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

  const total = projects.length;
  const active = projects.filter((p) => p.status === "active").length;
  const completed = projects.filter((p) => p.status === "completed").length;
  const archived = projects.filter((p) => p.status === "archived").length;
  const totalTrees = projects.reduce((sum, p) => sum + (p.treesPlanted || 0), 0);

  doc.setFontSize(14);
  doc.setTextColor(40, 40, 40);
  doc.text("Executive Summary (Filtered Results)", 14, 45);

  doc.setFontSize(10);
  doc.setTextColor(60, 60, 60);
  doc.text(`Total Listed Projects: ${total}`, 14, 55);
  doc.text(`Active Projects: ${active}`, 14, 62);
  doc.text(`Completed Projects: ${completed}`, 14, 69);
  doc.text(`Archived Projects: ${archived}`, 90, 62);
  doc.text(`Total Trees Planted: ${totalTrees}`, 90, 69);

  doc.setDrawColor(200, 200, 200);
  doc.line(14, 76, 196, 76);

  const tableColumn = ["Project", "Type", "Location", "Status", "Trees", "Funding"];
  const tableRows = projects.map((project) => [
    project.projectName || "N/A",
    project.type || "N/A",
    project.location || "N/A",
    (project.status || "unknown").toUpperCase(),
    `${project.treesPlanted || 0} / ${project.goalTrees || 0}`,
    `${project.currentFunding || 0} / ${project.fundingGoal || 0}`,
  ]);

  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 85,
    theme: "grid",
    headStyles: { fillColor: [34, 197, 94], textColor: [255, 255, 255], fontStyle: "bold" },
    alternateRowStyles: { fillColor: [249, 250, 251] },
    styles: { fontSize: 9, cellPadding: 4, textColor: [40, 40, 40] },
  });

  addCommonFooter(doc);
  doc.save(`Projects_Report_${new Date().getTime()}.pdf`);
}

export function generateSelectedProjectDetailsReportFile(selectedProject) {
  const doc = new jsPDF();

  doc.setFontSize(22);
  doc.setTextColor(20, 20, 20);
  doc.text("Selected Project Details Report", 14, 22);

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

  const formatDate = (dateValue) => {
    if (!dateValue) return "-";
    return new Date(dateValue).toLocaleDateString();
  };

  const detailsRows = [
    ["Project ID", selectedProject.projectId || "-"],
    ["Project Name", selectedProject.projectName || "-"],
    ["Location", selectedProject.location || "-"],
    ["Type", selectedProject.type || "-"],
    ["Participants", selectedProject.participants || 0],
    ["Start Date", formatDate(selectedProject.startDate)],
    ["End Date", formatDate(selectedProject.endDate)],
    ["Description", selectedProject.description || "No description available."],
  ];

  autoTable(doc, {
    head: [["Field", "Value"]],
    body: detailsRows,
    startY: 40,
    theme: "grid",
    headStyles: { fillColor: [6, 78, 59], textColor: [255, 255, 255], fontStyle: "bold" },
    styles: { fontSize: 9, cellPadding: 4, textColor: [40, 40, 40], overflow: "linebreak" },
    columnStyles: {
      0: { cellWidth: 48 },
      1: { cellWidth: 134 },
    },
  });

  addCommonFooter(doc);
  doc.save(`Selected_Project_Details_${new Date().getTime()}.pdf`);
}
