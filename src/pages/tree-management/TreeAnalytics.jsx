import React, { useState } from 'react';
import { BarChart3, TrendingUp, Award, Leaf, PieChart, Download, FileText } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const TreeAnalytics = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportType, setReportType] = useState('Weekly');

  const stats = [
    { label: 'Total Planted', value: '42', icon: <Leaf className="w-6 h-6" />, color: 'bg-emerald-500' },
    { label: 'Growth Points', value: '1,250', icon: <Award className="w-6 h-6" />, color: 'bg-amber-500' },
    { label: 'CO2 Offset', value: '840kg', icon: <TrendingUp className="w-6 h-6" />, color: 'bg-blue-500' },
    { label: 'Survival Rate', value: '98%', icon: <PieChart className="w-6 h-6" />, color: 'bg-purple-500' },
  ];

  const speciesData = [
    { name: 'Oak', count: 18, percentage: 70 },
    { name: 'Pine', count: 12, percentage: 45 },
    { name: 'Maple', count: 8, percentage: 30 },
    { name: 'Birch', count: 4, percentage: 15 },
  ];

  const generatePDF = (type) => {
    setIsGenerating(true);
    const doc = new jsPDF();
    const date = new Date().toLocaleDateString();

    // Header
    doc.setFontSize(22);
    doc.setTextColor(16, 185, 129); // Emerald-500
    doc.text('EcoPlant Analytics Report', 20, 20);
    
    doc.setFontSize(12);
    doc.setTextColor(100);
    doc.text(`Report Type: ${type} Report`, 20, 30);
    doc.text(`Generated on: ${date}`, 20, 35);
    doc.line(20, 40, 190, 40);

    // Summary Section
    doc.setFontSize(16);
    doc.setTextColor(0);
    doc.text('Performance Summary', 20, 50);

    const summaryData = stats.map(s => [s.label, s.value]);
    doc.autoTable({
      startY: 55,
      head: [['Metric', 'Value']],
      body: summaryData,
      theme: 'striped',
      headStyles: { fillColor: [16, 185, 129] }
    });

    // Species Section
    doc.text('Species Distribution', 20, doc.lastAutoTable.finalY + 15);
    const tableData = speciesData.map(s => [s.name, s.count, `${s.percentage}%`]);
    doc.autoTable({
      startY: doc.lastAutoTable.finalY + 20,
      head: [['Species', 'Count', 'Percentage']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] } // Blue-500
    });

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(10);
        doc.text(`Page ${i} of ${pageCount}`, 190, 285, { align: 'right' });
    }

    doc.save(`EcoPlant_${type}_Report_${date.replace(/\//g, '-')}.pdf`);
    setIsGenerating(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <BarChart3 className="text-emerald-500 w-8 h-8" />
            Tree Analytics & Tracking
          </h1>
          <p className="text-gray-500 mt-2">Monitor your environmental impact and tree health.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <select 
            className="bg-white border border-gray-200 text-sm font-medium rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-emerald-500/20"
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
          >
            <option>Weekly</option>
            <option>Monthly</option>
            <option>Yearly</option>
          </select>
          <Button 
            onClick={() => generatePDF(reportType)} 
            disabled={isGenerating}
            variant="primary"
            className="whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            {isGenerating ? 'Generating...' : `Download ${reportType} PDF`}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, i) => (
          <Card key={i} className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center text-white shadow-lg`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.label}</p>
              <h2 className="text-2xl font-bold text-gray-900">{stat.value}</h2>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900 uppercase tracking-wide">Planting Progress</h3>
            <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-500" />
                <span className="text-sm font-medium text-gray-600">Visual Data View</span>
            </div>
          </div>
          <div className="h-64 bg-gray-50 rounded-xl border border-dashed border-gray-200 flex items-center justify-center">
            <p className="text-gray-400 italic">Chart visualization will be implemented here (e.g. Chart.js / Recharts)</p>
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-bold text-gray-900 mb-6 uppercase tracking-wide">Top Species</h3>
          <div className="space-y-4">
            {speciesData.map((species, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-gray-700">{species.name}</span>
                  <span className="text-gray-500">{species.count} trees</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div 
                    className="bg-emerald-500 h-2 rounded-full transition-all duration-1000" 
                    style={{ width: `${species.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default TreeAnalytics;
