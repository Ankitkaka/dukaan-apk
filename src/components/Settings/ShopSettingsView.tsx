import React, { useState } from 'react';
import {
  Settings,
  Store,
  Phone,
  MapPin,
  QrCode,
  FileText,
  RotateCcw,
  Check,
  Sparkles,
  ShieldAlert,
  Sliders,
  Languages,
  Sun,
  Moon
} from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { ShopProfile } from '../../types';

export const ShopSettingsView: React.FC = () => {
  const { shopProfile, updateShopProfile, loadDemoPreset, t, language, setLanguage, theme, setTheme } = useShop();

  const [formData, setFormData] = useState<ShopProfile>({ ...shopProfile });
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateShopProfile(formData);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 space-y-6">
      {/* Top Header */}
      <div>
        <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-slate-700 dark:text-slate-300" />
          <span>{t.settings}</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">{t.settingsSubtitle}</p>
      </div>

      {/* Theme & Language Preferences Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Language Selector Card */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <Languages className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{t.languagePreferences}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.languageSubtitle}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-start justify-between ${
                language === 'en'
                  ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 shadow-xs ring-1 ring-emerald-500'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900/50'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl">🇬🇧</span>
                  <span className="font-extrabold text-slate-900 dark:text-white text-sm">English</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Default English UI
                </p>
              </div>
              {language === 'en' && (
                <span className="p-1 rounded-full bg-emerald-600 text-white">
                  <Check className="w-3.5 h-3.5" />
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setLanguage('hi')}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-start justify-between ${
                language === 'hi'
                  ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/30 shadow-xs ring-1 ring-amber-500'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900/50'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl">🇮🇳</span>
                  <span className="font-black text-slate-900 dark:text-white text-sm">हिन्दी</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  सम्पूर्ण हिन्दी मोड
                </p>
              </div>
              {language === 'hi' && (
                <span className="p-1 rounded-full bg-amber-600 text-white">
                  <Check className="w-3.5 h-3.5" />
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Display Theme Selector Card */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            {theme === 'dark' ? (
              <Moon className="w-5 h-5 text-indigo-400" />
            ) : (
              <Sun className="w-5 h-5 text-amber-500" />
            )}
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{t.themePreferences}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.themeSubtitle}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-start justify-between ${
                theme === 'light'
                  ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/30 shadow-xs ring-1 ring-amber-500'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900/50'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <Sun className="w-5 h-5 text-amber-500" />
                  <span className="font-extrabold text-slate-900 dark:text-white text-sm">{t.lightMode}</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  {language === 'hi' ? 'उज्ज्वल व स्पष्ट थीम' : 'Clean & bright UI'}
                </p>
              </div>
              {theme === 'light' && (
                <span className="p-1 rounded-full bg-amber-600 text-white">
                  <Check className="w-3.5 h-3.5" />
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-start justify-between ${
                theme === 'dark'
                  ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/40 shadow-xs ring-1 ring-indigo-500'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900/50'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <Moon className="w-5 h-5 text-indigo-400" />
                  <span className="font-black text-slate-900 dark:text-white text-sm">{t.darkMode}</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  {language === 'hi' ? 'आंखों के लिए आरामदायक' : 'Comfortable for eyes'}
                </p>
              </div>
              {theme === 'dark' && (
                <span className="p-1 rounded-full bg-indigo-600 text-white">
                  <Check className="w-3.5 h-3.5" />
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Shop Info Card */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <Store className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{t.shopDetails}</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.shopName} *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Tagline / Slogan
              </label>
              <input
                type="text"
                value={formData.tagline}
                onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.ownerName}
              </label>
              <input
                type="text"
                value={formData.ownerName}
                onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.shopPhone} *
              </label>
              <input
                type="text"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.shopAddress}
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* GST, UPI & Receipt Settings */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <QrCode className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">UPI, GST & Bill Preferences</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.upiId} (For QR Code On Invoices) *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. yourname@upi"
                value={formData.upiId}
                onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.gstNumber}
              </label>
              <input
                type="text"
                placeholder="07AAAAA0000A1Z5"
                value={formData.gstNumber || ''}
                onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white uppercase"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.receiptFooterMessage}
              </label>
              <input
                type="text"
                value={formData.receiptFooter}
                onChange={(e) => setFormData({ ...formData, receiptFooter: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-750">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {t.enableGstBills}
                    </span>
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                        formData.enableGst
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                          : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {formData.enableGst
                        ? language === 'hi' ? '✓ GST बिल चालू' : '✓ GST Active'
                        : language === 'hi' ? '✗ बिना GST बिल (Non-GST)' : '✗ Non-GST Bills'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {formData.enableGst
                      ? language === 'hi'
                        ? 'बिल में GST टैक्स (5%, 12%, 18%) जुड़ेगा और रसीद पर GSTIN प्रिंट होगा।'
                        : 'GST tax will be calculated on items and GSTIN printed on tax invoices.'
                      : language === 'hi'
                        ? 'GST बंद है: सभी बिल सीधे नकद मेमो (Non-GST / Cash Memo) बनेंगे और कोई अतिरिक्त टैक्स नहीं जुड़ेगा।'
                        : 'GST is disabled: All bills are generated as clean Non-GST Cash Memos without extra tax.'}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const newStatus = !formData.enableGst;
                      const updated = { ...formData, enableGst: newStatus };
                      setFormData(updated);
                      updateShopProfile(updated);
                      setSaveSuccess(true);
                      setTimeout(() => setSaveSuccess(false), 2500);
                    }}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 ${
                      formData.enableGst ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        formData.enableGst ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {formData.enableGst ? (language === 'hi' ? 'चालू' : 'ON') : (language === 'hi' ? 'बंद' : 'OFF')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex items-center justify-between">
          <div>
            {saveSuccess && (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <Check className="w-4 h-4" />
                {language === 'hi' ? 'सेटिंग्स सफलतापूर्वक सुरक्षित कर ली गई हैं!' : 'Settings saved successfully!'}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 text-white font-bold text-sm shadow-sm transition-all"
          >
            {t.saveSettings}
          </button>
        </div>

        {/* Demo Preset & Data Reset Card */}
        <div className="bg-slate-50 dark:bg-slate-900/60 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h4 className="font-bold text-sm">{t.dangerZone}</h4>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'hi'
              ? 'श्री जी पोशाक भंडार का सैंपल डेटा (पोशाक, मुकुट, शृंगार, ग्राहक खाता व बिल) दोबारा लोड करें।'
              : 'Load sample store inventory, customer credit khata, invoices, and expenses for Shri Ji Poshak Bhandar.'}
          </p>
          <button
            type="button"
            onClick={() => {
              if (confirm(language === 'hi' ? 'क्या आप सैंपल डेटा रीसेट करना चाहते हैं?' : 'Load sample store data for Shri Ji Poshak Bhandar?')) {
                loadDemoPreset();
                alert(language === 'hi' ? 'सैंपल डेटा सफलतापूर्वक लोड हो गया!' : 'Sample store data loaded successfully!');
              }
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-xs font-bold transition-colors shadow-2xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.resetToDemo}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

