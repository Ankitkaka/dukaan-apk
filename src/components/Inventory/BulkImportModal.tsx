import React, { useState, useMemo } from 'react';
import {
  X,
  FileSpreadsheet,
  Upload,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Download,
  Copy,
  Table as TableIcon,
  HelpCircle,
  Layers,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useShop } from '../../context/ShopContext';
import { Product, ProductCategory, UnitType } from '../../types';

interface BulkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ParsedImportRow {
  id: string;
  name: string;
  hindiName?: string;
  category: ProductCategory;
  sku: string;
  barcode?: string;
  costPrice: number;
  sellingPrice: number;
  mrp: number;
  stockQty: number;
  unit: UnitType;
  minStockAlert: number;
  isValid: boolean;
  validationError?: string;
}

export const BulkImportModal: React.FC<BulkImportModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { bulkAddProducts, shopProfile, formatCurrency, language, t } = useShop();

  const [activeTab, setActiveTab] = useState<'paste' | 'grid' | 'presets'>('paste');
  const [pastedText, setPastedText] = useState('');
  const [rows, setRows] = useState<ParsedImportRow[]>([]);
  const [importSuccessCount, setImportSuccessCount] = useState<number | null>(null);

  if (!isOpen) return null;

  // Category mapping helper
  const mapCategory = (rawCat?: string): ProductCategory => {
    if (!rawCat) return 'POSHAK_DRESS';
    const lower = rawCat.toLowerCase().trim();
    if (lower.includes('poshak') || lower.includes('dress') || lower.includes('पोशाक') || lower.includes('वस्त्र')) return 'POSHAK_DRESS';
    if (lower.includes('mukut') || lower.includes('pagdi') || lower.includes('मुकुट') || lower.includes('पगड़ी')) return 'MUKUT_PAGDI';
    if (lower.includes('shringar') || lower.includes('mala') || lower.includes('jewelry') || lower.includes('शृंगार') || lower.includes('माला') || lower.includes('बांसुरी') || lower.includes('कंगन')) return 'SHRINGAR_JEWELRY';
    if (lower.includes('pooja') || lower.includes('samagri') || lower.includes('पूजा') || lower.includes('सामग्री') || lower.includes('रोली') || lower.includes('चंदन') || lower.includes('अगरबत्ती') || lower.includes('धूप')) return 'POOJA_SAMAGRI';
    if (lower.includes('murti') || lower.includes('idol') || lower.includes('मूर्ति') || lower.includes('विग्रह')) return 'MURTI_IDOLS';
    if (lower.includes('jhula') || lower.includes('singhasan') || lower.includes('झूला') || lower.includes('सिंहासन')) return 'JHULA_SINGHASAN';
    if (lower.includes('bartan') || lower.includes('aarti') || lower.includes('बर्तन') || lower.includes('आरती') || lower.includes('दीपक') || lower.includes('घंटी')) return 'BARTAN_AARTI';
    if (lower.includes('chunri') || lower.includes('asan') || lower.includes('चुनरी') || lower.includes('आसन') || lower.includes('पट्टा')) return 'CHUNRI_ASAN';
    if (lower.includes('hawan') || lower.includes('हवन') || lower.includes('समिधा') || lower.includes('जौ')) return 'HAWAN_SAMAGRI';
    return 'OTHER';
  };

  // Unit mapping helper
  const mapUnit = (rawUnit?: string): UnitType => {
    if (!rawUnit) return 'pcs';
    const lower = rawUnit.toLowerCase().trim();
    if (lower.includes('set') || lower.includes('सेट')) return 'set';
    if (lower.includes('kg') || lower.includes('किलो')) return 'kg';
    if (lower.includes('gm') || lower.includes('gram') || lower.includes('ग्राम')) return 'gm';
    if (lower.includes('meter') || lower.includes('मीटर') || lower.includes('mtr')) return 'meter';
    if (lower.includes('packet') || lower.includes('pkt') || lower.includes('पैकेट')) return 'pkt';
    if (lower.includes('box') || lower.includes('डिब्बा')) return 'box';
    if (lower.includes('pair') || lower.includes('जोड़ा')) return 'pair';
    if (lower.includes('dozen') || lower.includes('दर्जन')) return 'dozen';
    return 'pcs';
  };

  // Parser for CSV / TSV text
  const handleParseText = () => {
    if (!pastedText.trim()) return;

    const lines = pastedText.trim().split(/\r?\n/);
    const parsedRows: ParsedImportRow[] = [];

    lines.forEach((line, index) => {
      const trimmedLine = line.trim();
      if (!trimmedLine) return;

      // Skip header row if it contains keywords
      const lower = trimmedLine.toLowerCase();
      if (index === 0 && (lower.includes('name') || lower.includes('नाम') || lower.includes('sku') || lower.includes('price') || lower.includes('rate'))) {
        return;
      }

      // Detect delimiter: Tab (\t) or Comma (,) or Semicolon (;)
      let parts: string[] = [];
      if (trimmedLine.includes('\t')) {
        parts = trimmedLine.split('\t').map((p) => p.trim().replace(/^["']|["']$/g, ''));
      } else if (trimmedLine.includes(';')) {
        parts = trimmedLine.split(';').map((p) => p.trim().replace(/^["']|["']$/g, ''));
      } else {
        // Basic CSV split
        parts = trimmedLine.split(',').map((p) => p.trim().replace(/^["']|["']$/g, ''));
      }

      if (parts.length === 0 || !parts[0]) return;

      const name = parts[0] || '';
      const hindiName = parts[1] || '';
      const categoryRaw = parts[2] || '';
      const skuRaw = parts[3] || '';
      const barcodeRaw = parts[4] || '';
      const costPriceRaw = Number(parts[5]) || 0;
      const sellingPriceRaw = Number(parts[6]) || 0;
      const mrpRaw = Number(parts[7]) || (sellingPriceRaw > 0 ? Math.round(sellingPriceRaw * 1.2) : 0);
      const stockQtyRaw = Number(parts[8]) !== undefined && !isNaN(Number(parts[8])) ? Number(parts[8]) : 10;
      const unitRaw = parts[9] || 'PCS';
      const minStockAlertRaw = Number(parts[10]) || shopProfile.lowStockThresholdDefault || 5;

      const category = mapCategory(categoryRaw || name);
      const unit = mapUnit(unitRaw);
      const sku = skuRaw || `POS-${Math.floor(1000 + Math.random() * 9000)}`;

      const isValid = Boolean(name.trim() && sellingPriceRaw > 0);
      let validationError = '';
      if (!name.trim()) validationError = 'Product name is required';
      else if (sellingPriceRaw <= 0) validationError = 'Selling price must be greater than 0';

      parsedRows.push({
        id: `row-${Date.now()}-${index}`,
        name,
        hindiName: hindiName || undefined,
        category,
        sku,
        barcode: barcodeRaw || undefined,
        costPrice: costPriceRaw || Math.round(sellingPriceRaw * 0.65),
        sellingPrice: sellingPriceRaw,
        mrp: mrpRaw >= sellingPriceRaw ? mrpRaw : sellingPriceRaw,
        stockQty: stockQtyRaw,
        unit,
        minStockAlert: minStockAlertRaw,
        isValid,
        validationError,
      });
    });

    setRows(parsedRows);
    setActiveTab('grid');
  };

  // Add blank row to grid
  const handleAddGridRow = () => {
    const newRow: ParsedImportRow = {
      id: `row-${Date.now()}-${Math.random()}`,
      name: '',
      hindiName: '',
      category: 'POSHAK_DRESS',
      sku: `POS-${Math.floor(1000 + Math.random() * 9000)}`,
      barcode: '',
      costPrice: 0,
      sellingPrice: 0,
      mrp: 0,
      stockQty: 10,
      unit: 'pcs',
      minStockAlert: 5,
      isValid: false,
      validationError: 'Enter product name & price',
    };
    setRows((prev) => [newRow, ...prev]);
  };

  // Update a row in grid
  const handleUpdateRow = (id: string, updates: Partial<ParsedImportRow>) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const updated = { ...r, ...updates };
        const isValid = Boolean(updated.name.trim() && updated.sellingPrice > 0);
        let validationError = '';
        if (!updated.name.trim()) validationError = 'Name required';
        else if (updated.sellingPrice <= 0) validationError = 'Price > 0 required';

        return {
          ...updated,
          isValid,
          validationError,
        };
      })
    );
  };

  // Delete a row
  const handleDeleteRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  // Load Preset Batches
  const handleLoadPreset = (presetType: 'poshak' | 'shringar' | 'puja') => {
    let presetRows: Array<Omit<ParsedImportRow, 'id' | 'isValid'>> = [];

    if (presetType === 'poshak') {
      presetRows = [
        {
          name: 'Laddu Gopal Designer Velvet Zari Poshak No. 3',
          hindiName: 'लड्डू गोपाल वेलवेट जरी पोशाक ३ नंबर',
          category: 'POSHAK_DRESS',
          sku: 'POS-VLT-3',
          barcode: '89012345001',
          costPrice: 180,
          sellingPrice: 320,
          mrp: 380,
          stockQty: 12,
          unit: 'pcs',
          minStockAlert: 4,
        },
        {
          name: 'Laddu Gopal Heavy Stone Work Poshak No. 4',
          hindiName: 'लड्डू गोपाल हैवी स्टोन पोशाक ४ नंबर',
          category: 'POSHAK_DRESS',
          sku: 'POS-STN-4',
          barcode: '89012345002',
          costPrice: 240,
          sellingPrice: 450,
          mrp: 520,
          stockQty: 8,
          unit: 'pcs',
          minStockAlert: 3,
        },
        {
          name: 'Radha Krishna Floral Cotton Poshak Pair 6 Inch',
          hindiName: 'राधा कृष्ण कॉटन पोशाक जोड़ी ६ इंच',
          category: 'POSHAK_DRESS',
          sku: 'POS-RK-6',
          barcode: '89012345003',
          costPrice: 350,
          sellingPrice: 650,
          mrp: 750,
          stockQty: 6,
          unit: 'set',
          minStockAlert: 2,
        },
        {
          name: 'Laddu Gopal Summer Net Poshak with Cap No. 2',
          hindiName: 'लड्डू गोपाल समर नेट पोशाक टोपी सहित २ नंबर',
          category: 'POSHAK_DRESS',
          sku: 'POS-NET-2',
          barcode: '89012345004',
          costPrice: 60,
          sellingPrice: 130,
          mrp: 160,
          stockQty: 25,
          unit: 'pcs',
          minStockAlert: 5,
        },
        {
          name: 'Laddu Gopal Silk Poshak with Patka No. 5',
          hindiName: 'लड्डू गोपाल सिल्क पोशाक पटका सहित ५ नंबर',
          category: 'POSHAK_DRESS',
          sku: 'POS-SLK-5',
          barcode: '89012345005',
          costPrice: 290,
          sellingPrice: 520,
          mrp: 600,
          stockQty: 5,
          unit: 'pcs',
          minStockAlert: 3,
        },
      ];
    } else if (presetType === 'shringar') {
      presetRows = [
        {
          name: 'Kundan & Pearl Mor Pankh Mukut No. 3-4',
          hindiName: 'कुंदन व मोती मोर पंख मुकुट ३-४ नंबर',
          category: 'MUKUT_PAGDI',
          sku: 'MKT-KND-34',
          barcode: '89012345011',
          costPrice: 110,
          sellingPrice: 220,
          mrp: 260,
          stockQty: 15,
          unit: 'pcs',
          minStockAlert: 5,
        },
        {
          name: 'Golden Brass Meenakari Bansuri (Flute)',
          hindiName: 'गोल्डन मीनाकारी बांसुरी',
          category: 'SHRINGAR_JEWELRY',
          sku: 'SHR-BNS-GLD',
          barcode: '89012345012',
          costPrice: 45,
          sellingPrice: 90,
          mrp: 120,
          stockQty: 30,
          unit: 'pcs',
          minStockAlert: 8,
        },
        {
          name: 'Complete Shringar Set (Mukut, Mala, Kundal, Bansuri)',
          hindiName: 'संपूर्ण शृंगार सेट (मुकुट, माला, कुंडल, बांसुरी)',
          category: 'SHRINGAR_JEWELRY',
          sku: 'SHR-SET-ALL',
          barcode: '89012345013',
          costPrice: 160,
          sellingPrice: 340,
          mrp: 400,
          stockQty: 10,
          unit: 'set',
          minStockAlert: 4,
        },
        {
          name: 'Zircon Stone Kamarbandh (Waist Belt) Small',
          hindiName: 'ज़रकन कमरबंद छोटा',
          category: 'SHRINGAR_JEWELRY',
          sku: 'SHR-KMR-SM',
          barcode: '89012345014',
          costPrice: 35,
          sellingPrice: 80,
          mrp: 100,
          stockQty: 20,
          unit: 'pcs',
          minStockAlert: 5,
        },
      ];
    } else {
      presetRows = [
        {
          name: 'Chandan Kesar Tika Ashtagandha 50g',
          hindiName: 'चंदन केसर टीका अष्टगंध ५० ग्राम',
          category: 'POOJA_SAMAGRI',
          sku: 'POJ-ASTH-50',
          barcode: '89012345021',
          costPrice: 35,
          sellingPrice: 65,
          mrp: 75,
          stockQty: 40,
          unit: 'pkt',
          minStockAlert: 10,
        },
        {
          name: 'Natural Loban Guggal Dry Dhoop Cones (30 Pcs)',
          hindiName: 'प्राकृतिक लोबान गुग्गल धूप कोन (३० पीस)',
          category: 'POOJA_SAMAGRI',
          sku: 'POJ-LOB-CON',
          barcode: '89012345022',
          costPrice: 48,
          sellingPrice: 95,
          mrp: 110,
          stockQty: 25,
          unit: 'box',
          minStockAlert: 8,
        },
        {
          name: 'Pure Brass Akhand Diya with Glass Cover (Medium)',
          hindiName: 'पीतल अखंड ज्योति दीया कांच कवर सहित',
          category: 'BARTAN_AARTI',
          sku: 'BRT-AKH-MED',
          barcode: '89012345023',
          costPrice: 220,
          sellingPrice: 390,
          mrp: 450,
          stockQty: 7,
          unit: 'pcs',
          minStockAlert: 3,
        },
        {
          name: 'Navgrah Hawan Samagri Herbal Blend 500g',
          hindiName: 'नवग्रह हवन सामग्री जड़ी बूटी ५०० ग्राम',
          category: 'HAWAN_SAMAGRI',
          sku: 'HWN-NAV-500',
          barcode: '89012345024',
          costPrice: 85,
          sellingPrice: 150,
          mrp: 180,
          stockQty: 18,
          unit: 'pkt',
          minStockAlert: 6,
        },
      ];
    }

    const built: ParsedImportRow[] = presetRows.map((r, i) => ({
      ...r,
      id: `preset-${Date.now()}-${i}`,
      isValid: true,
    }));

    setRows(built);
    setActiveTab('grid');
  };

  // Download Sample CSV
  const handleDownloadSampleCSV = () => {
    const csvContent =
      'Name,Hindi Name,Category,SKU,Barcode,Cost Price,Selling Price,MRP,Stock Qty,Unit,Min Stock Alert\n' +
      'Laddu Gopal Heavy Velvet Poshak No 4,लड्डू गोपाल वेलवेट पोशाक ४ नंबर,POSHAK_DRESS,POS-VLT-4,89098765401,220,380,450,15,PCS,5\n' +
      'Kundan Mukut Pagdi Stone Work,कुंदन मुकुट पगड़ी स्टोन वर्क,MUKUT_PAGDI,MKT-KND-01,89098765402,120,240,290,20,PCS,5\n' +
      'Brass Pooja Aarti Thali Set 8 Inch,पीतल पूजा आरती थाली सेट ८ इंच,BARTAN_AARTI,BRT-THL-08,89098765403,340,580,680,8,SET,3\n' +
      'Pure Chandan Ashtagandha 100g,शुद्ध अष्टगंध चंदन १०० ग्राम,POOJA_SAMAGRI,POJ-AST-100,89098765404,45,85,99,35,PACKET,10\n';

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'sample_poshak_puja_inventory.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Perform Final Bulk Import
  const handleExecuteImport = () => {
    const validRows = rows.filter((r) => r.isValid);
    if (validRows.length === 0) return;

    const productsToCreate: Array<Omit<Product, 'id'>> = validRows.map((r) => ({
      name: r.name.trim(),
      hindiName: r.hindiName?.trim() || undefined,
      category: r.category,
      sku: r.sku.trim() || `POS-${Math.floor(1000 + Math.random() * 9000)}`,
      barcode: r.barcode?.trim() || undefined,
      costPrice: Number(r.costPrice) || 0,
      sellingPrice: Number(r.sellingPrice) || 0,
      mrp: Number(r.mrp) || Number(r.sellingPrice),
      stockQty: Number(r.stockQty) || 0,
      unit: r.unit,
      minStockAlert: Number(r.minStockAlert) || shopProfile.lowStockThresholdDefault || 5,
      isActive: true,
      lastUpdated: new Date().toISOString(),
    }));

    const addedCount = bulkAddProducts(productsToCreate);

    try {
      confetti({
        particleCount: 75,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch (e) {}

    setImportSuccessCount(addedCount);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  const validRowsCount = rows.filter((r) => r.isValid).length;
  const invalidRowsCount = rows.length - validRowsCount;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-5xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 dark:bg-slate-800/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <span>{language === 'hi' ? 'थोक में सामान जोड़ें (Bulk Inventory Import)' : 'Bulk Add Inventory / CSV Importer'}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                  CSV / Excel Ready
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {language === 'hi'
                  ? 'एक्सेल, गूगल शीट्स या टेक्स्ट से एक साथ कई पोशाक, मुकुट व पूजा सामान लोड करें'
                  : 'Paste tabular rows or load bulk product batches into inventory instantly'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center justify-between px-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('paste')}
              className={`py-3 px-4 text-xs font-extrabold border-b-2 flex items-center gap-2 transition-colors ${
                activeTab === 'paste'
                  ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>{language === 'hi' ? '1. टेक्स्ट / CSV पेस्ट करें' : '1. Paste Text / CSV'}</span>
            </button>
            <button
              onClick={() => setActiveTab('grid')}
              className={`py-3 px-4 text-xs font-extrabold border-b-2 flex items-center gap-2 transition-colors ${
                activeTab === 'grid'
                  ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              <TableIcon className="w-4 h-4" />
              <span>
                {language === 'hi' ? `2. टेबल ग्रिड (${rows.length})` : `2. Preview Grid (${rows.length})`}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('presets')}
              className={`py-3 px-4 text-xs font-extrabold border-b-2 flex items-center gap-2 transition-colors ${
                activeTab === 'presets'
                  ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{language === 'hi' ? '3. सैंपल बैच व टेम्पलेट' : '3. Ready Sample Batches'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadSampleCSV}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'CSV टेम्पलेट डाउनलोड करें' : 'Download Sample CSV'}</span>
            </button>
          </div>
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          
          {/* TAB 1: PASTE CSV / TEXT */}
          {activeTab === 'paste' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 flex items-start gap-3">
                <HelpCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <div className="text-xs text-blue-900 dark:text-blue-200 space-y-1">
                  <div className="font-extrabold">
                    {language === 'hi'
                      ? 'एक्सेल या गूगल शीट्स से पंक्तियों (Rows) को कॉपी करके सीधे नीचे पेस्ट करें:'
                      : 'Copy rows directly from Excel or Google Sheets, then paste below:'}
                  </div>
                  <div className="text-blue-800/80 dark:text-blue-300/80 font-mono text-[11px]">
                    Format: Product Name [Tab/Comma] Hindi Name [Tab] Category [Tab] SKU [Tab] Barcode [Tab] Cost Price [Tab] Selling Price [Tab] MRP [Tab] Stock Qty [Tab] Unit
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                  <label htmlFor="csvPasteArea">
                    {language === 'hi' ? 'सामग्री यहाँ पेस्ट करें (Paste Data Here):' : 'Paste Table Data Here:'}
                  </label>
                  <span className="text-slate-400">
                    {pastedText ? `${pastedText.split('\n').length} lines` : 'Empty'}
                  </span>
                </div>

                <textarea
                  id="csvPasteArea"
                  rows={9}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder={`Laddu Gopal Net Poshak No. 3,लड्डू गोपाल नेट पोशाक ३ नंबर,POSHAK_DRESS,POS-NET-3,8901234501,80,160,190,15,PCS\nMor Pankh Kundan Mukut,मोर पंख मुकुट,MUKUT_PAGDI,MKT-KND-01,8901234502,110,220,250,20,PCS\nPure Brass Aarti Diya Medium,पीतल आरती दीया,BARTAN_AARTI,BRT-DIY-02,,120,210,250,8,PCS`}
                  className="w-full p-3.5 font-mono text-xs rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setPastedText(
                      `Laddu Gopal Heavy Zari Velvet Poshak No 4\tलड्डू गोपाल जरी वेलवेट पोशाक\tPOSHAK_DRESS\tPOS-ZRI-4\t89098765411\t220\t390\t450\t12\tPCS\n` +
                      `Kundan Mala Haar 4 Inch\tकुंदन माला हार ४ इंच\tSHRINGAR_JEWELRY\tSHR-HAR-04\t89098765412\t60\t130\t160\t25\tPCS\n` +
                      `Pure Ghee Dhoop Cones 20 Pcs\tशुद्ध घी धूप बत्ती २० पीस\tPOOJA_SAMAGRI\tPOJ-DHP-20\t89098765413\t40\t80\t95\t30\tBOX\n` +
                      `Carved Brass Singhasan No 3\tनक्काशीदार पीतल सिंहासन ३ नंबर\tJHULA_SINGHASAN\tJHL-SNG-03\t89098765414\t350\t650\t750\t5\tPCS`
                    );
                  }}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline cursor-pointer"
                >
                  {language === 'hi' ? 'डेमो डेटा भरें (Fill Demo Rows)' : 'Fill sample text rows'}
                </button>

                <button
                  type="button"
                  onClick={handleParseText}
                  disabled={!pastedText.trim()}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>{language === 'hi' ? 'डेटा पार्स करें व प्रीव्यू देखें' : 'Parse & Preview Rows'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: PREVIEW & EDIT GRID */}
          {activeTab === 'grid' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {rows.length} {language === 'hi' ? 'आइटम तैयार' : 'items parsed'}:
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300">
                    ✓ {validRowsCount} Valid
                  </span>
                  {invalidRowsCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300">
                      ⚠ {invalidRowsCount} Need Attention
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleAddGridRow}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{language === 'hi' ? '+ पंक्ति जोड़ें' : '+ Add Row'}</span>
                  </button>
                  <button
                    onClick={() => setRows([])}
                    className="px-3 py-1.5 text-xs font-bold rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                  >
                    {language === 'hi' ? 'सूची साफ़ करें' : 'Clear All'}
                  </button>
                </div>
              </div>

              {rows.length === 0 ? (
                <div className="py-12 text-center rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 space-y-2">
                  <TableIcon className="w-8 h-8 text-slate-400 mx-auto" />
                  <div className="text-xs font-bold text-slate-600 dark:text-slate-400">
                    {language === 'hi' ? 'कोई पंक्ति नहीं है। टेक्स्ट पेस्ट करें या पंक्ति जोड़ें।' : 'No rows in grid. Paste data or add rows.'}
                  </div>
                  <button
                    onClick={() => setActiveTab('paste')}
                    className="text-xs text-emerald-600 dark:text-emerald-400 font-bold underline"
                  >
                    {language === 'hi' ? 'टेक्स्ट पेस्ट स्क्रीन पर जाएं' : 'Go to Paste Tab'}
                  </button>
                </div>
              ) : (
                <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-x-auto shadow-2xs">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-50 dark:bg-slate-850 dark:bg-slate-800/80 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3 min-w-[180px]">Product Name (English)</th>
                        <th className="py-2.5 px-3 min-w-[140px]">Hindi Name (वैकल्पिक)</th>
                        <th className="py-2.5 px-3 min-w-[130px]">Category</th>
                        <th className="py-2.5 px-3 min-w-[100px]">SKU / Barcode</th>
                        <th className="py-2.5 px-3 w-20">Cost (₹)</th>
                        <th className="py-2.5 px-3 w-20">Selling (₹)</th>
                        <th className="py-2.5 px-3 w-20">MRP (₹)</th>
                        <th className="py-2.5 px-3 w-20">Stock</th>
                        <th className="py-2.5 px-3 w-20">Min Alert</th>
                        <th className="py-2.5 px-2 text-center">Del</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {rows.map((row) => (
                        <tr
                          key={row.id}
                          className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/40 ${
                            !row.isValid ? 'bg-rose-50/40 dark:bg-rose-950/20' : ''
                          }`}
                        >
                          <td className="py-2 px-3 shrink-0">
                            {row.isValid ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            ) : (
                              <div title={row.validationError}>
                                <AlertCircle className="w-4 h-4 text-rose-500" />
                              </div>
                            )}
                          </td>

                          <td className="py-1.5 px-2">
                            <input
                              type="text"
                              value={row.name}
                              onChange={(e) => handleUpdateRow(row.id, { name: e.target.value })}
                              placeholder="Item Name *"
                              className="w-full px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-1 focus:ring-emerald-500 font-medium"
                            />
                          </td>

                          <td className="py-1.5 px-2">
                            <input
                              type="text"
                              value={row.hindiName || ''}
                              onChange={(e) => handleUpdateRow(row.id, { hindiName: e.target.value })}
                              placeholder="हिंदी नाम"
                              className="w-full px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                            />
                          </td>

                          <td className="py-1.5 px-2">
                            <select
                              value={row.category}
                              onChange={(e) => handleUpdateRow(row.id, { category: e.target.value as ProductCategory })}
                              className="w-full px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                            >
                              <option value="POSHAK_DRESS">पोशाक (Poshak)</option>
                              <option value="MUKUT_PAGDI">मुकुट / पगड़ी</option>
                              <option value="SHRINGAR_JEWELRY">शृंगार / ज्वेलरी</option>
                              <option value="POOJA_SAMAGRI">पूजा सामग्री</option>
                              <option value="MURTI_IDOLS">मूर्ति / विग्रह</option>
                              <option value="JHULA_SINGHASAN">झूला / सिंहासन</option>
                              <option value="BARTAN_AARTI">बर्तन / दीया</option>
                              <option value="CHUNRI_ASAN">चुनरी / आसन</option>
                              <option value="HAWAN_SAMAGRI">हवन सामग्री</option>
                              <option value="OTHER">अन्य (Other)</option>
                            </select>
                          </td>

                          <td className="py-1.5 px-2">
                            <input
                              type="text"
                              value={row.sku}
                              onChange={(e) => handleUpdateRow(row.id, { sku: e.target.value })}
                              placeholder="SKU"
                              className="w-full px-2 py-1 text-xs font-mono rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                            />
                          </td>

                          <td className="py-1.5 px-2">
                            <input
                              type="number"
                              value={row.costPrice || ''}
                              onChange={(e) => handleUpdateRow(row.id, { costPrice: Number(e.target.value) })}
                              placeholder="Cost"
                              className="w-full px-2 py-1 text-xs text-right rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                            />
                          </td>

                          <td className="py-1.5 px-2">
                            <input
                              type="number"
                              value={row.sellingPrice || ''}
                              onChange={(e) => handleUpdateRow(row.id, { sellingPrice: Number(e.target.value) })}
                              placeholder="Rate *"
                              className="w-full px-2 py-1 text-xs font-bold text-right rounded border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                            />
                          </td>

                          <td className="py-1.5 px-2">
                            <input
                              type="number"
                              value={row.mrp || ''}
                              onChange={(e) => handleUpdateRow(row.id, { mrp: Number(e.target.value) })}
                              placeholder="MRP"
                              className="w-full px-2 py-1 text-xs text-right rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                            />
                          </td>

                          <td className="py-1.5 px-2">
                            <input
                              type="number"
                              value={row.stockQty}
                              onChange={(e) => handleUpdateRow(row.id, { stockQty: Number(e.target.value) })}
                              placeholder="Qty"
                              className="w-full px-2 py-1 text-xs font-bold text-center rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                            />
                          </td>

                          <td className="py-1.5 px-2">
                            <input
                              type="number"
                              value={row.minStockAlert}
                              onChange={(e) => handleUpdateRow(row.id, { minStockAlert: Number(e.target.value) })}
                              placeholder="Min"
                              className="w-full px-2 py-1 text-xs text-center rounded border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                            />
                          </td>

                          <td className="py-1.5 px-2 text-center">
                            <button
                              onClick={() => handleDeleteRow(row.id)}
                              className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: SAMPLE PRESETS & TEMPLATES */}
          {activeTab === 'presets' && (
            <div className="space-y-4">
              <div className="text-xs text-slate-600 dark:text-slate-300">
                {language === 'hi'
                  ? 'दुकान के लिए तैयार सैंपल कैटलॉग लोड करें। आप इन्हें ग्रिड में देख व बदल सकते हैं:'
                  : 'Load pre-structured inventory batches for testing or quick stock setup:'}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Preset 1 */}
                <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="text-2xl mb-1">👗</div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                      {language === 'hi' ? 'लड्डू गोपाल पोशाक संग्रह' : 'Laddu Gopal Poshak Batch'}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Velvet, Zari, Net & Silk Poshaks for Sizes 2, 3, 4, 5 with matching patkas.
                    </p>
                    <div className="mt-2 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      5 Pre-configured items
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleLoadPreset('poshak')}
                    className="w-full py-2 px-3 text-xs font-bold rounded-xl bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 text-white transition-all shadow-2xs"
                  >
                    {language === 'hi' ? 'यह बैच लोड करें' : 'Load Poshak Batch'}
                  </button>
                </div>

                {/* Preset 2 */}
                <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="text-2xl mb-1">👑</div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                      {language === 'hi' ? 'मुकुट व शृंगार संग्रह' : 'Mukut & Shringar Jewelry'}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Kundan Mor Pankh Mukut, Meenakari Bansuri, Haar sets, Kundal & Kamarbandh.
                    </p>
                    <div className="mt-2 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      4 Pre-configured items
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleLoadPreset('shringar')}
                    className="w-full py-2 px-3 text-xs font-bold rounded-xl bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 text-white transition-all shadow-2xs"
                  >
                    {language === 'hi' ? 'यह बैच लोड करें' : 'Load Shringar Batch'}
                  </button>
                </div>

                {/* Preset 3 */}
                <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="text-2xl mb-1">🪔</div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                      {language === 'hi' ? 'पूजा व हवन सामग्री संग्रह' : 'Pooja & Hawan Essentials'}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Ashtagandha Chandan, Loban Guggal Dhoop, Brass Akhand Diya & Hawan Samagri.
                    </p>
                    <div className="mt-2 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      4 Pre-configured items
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleLoadPreset('puja')}
                    className="w-full py-2 px-3 text-xs font-bold rounded-xl bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 text-white transition-all shadow-2xs"
                  >
                    {language === 'hi' ? 'यह बैच लोड करें' : 'Load Pooja Batch'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 dark:bg-slate-800/60 flex items-center justify-between gap-3 shrink-0">
          <div>
            {importSuccessCount !== null ? (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                {importSuccessCount} {language === 'hi' ? 'सामान सफलतापूर्वक इन्वेंटरी में जोड़े गए!' : 'products added to inventory successfully!'}
              </span>
            ) : (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {validRowsCount} {language === 'hi' ? 'आइटम आयात के लिए तैयार' : 'items ready for import'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {language === 'hi' ? 'रद्द करें' : 'Cancel'}
            </button>

            <button
              type="button"
              disabled={validRowsCount === 0 || importSuccessCount !== null}
              onClick={handleExecuteImport}
              className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {language === 'hi'
                  ? `${validRowsCount} सामान इन्वेंटरी में जोड़ें`
                  : `Import ${validRowsCount} Products`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
