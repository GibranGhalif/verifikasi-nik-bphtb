import { useState, useEffect } from "react";
import {
  getFirebaseConfig,
  saveFirebaseConfig,
  clearFirebaseConfig,
  isFirebaseConfigured,
  testFirebaseConnection,
} from "../lib/firebase";

interface SettingsModalProps {
  onClose: () => void;
  isOnline: boolean;
  dbMode: "online" | "offline";
  onSwitchMode: (mode: "online" | "offline") => void;
}

export function SettingsModal({ onClose, isOnline, dbMode, onSwitchMode }: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<"storage" | "firebase">("storage");
  const [config, setConfig] = useState(getFirebaseConfig());
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const isConfigured = isFirebaseConfigured();

  useEffect(() => {
    setConfig(getFirebaseConfig());
  }, []);

  const handleSaveConfig = async () => {
    setIsSaving(true);
    try {
      saveFirebaseConfig(config);
      // Page will reload
    } catch (err) {
      setIsSaving(false);
      alert("Gagal menyimpan konfigurasi");
    }
  };

  const handleClearConfig = () => {
    if (confirm("Apakah Anda yakin ingin menghapus konfigurasi Firebase? Anda akan logout dan perlu mengkonfigurasi ulang.")) {
      clearFirebaseConfig();
    }
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const result = await testFirebaseConnection();
      setTestResult(result);
    } catch (err) {
      setTestResult({ success: false, message: err instanceof Error ? err.message : "Test gagal" });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-2xl border border-white/10 bg-slate-900/95 backdrop-blur-xl shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-violet-500/10 to-purple-500/10 px-6 py-4 shrink-0">
          <div>
            <h3 className="font-bold text-white flex items-center gap-2">
              <svg className="w-5 h-5 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Pengaturan
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Konfigurasi penyimpanan dan Firebase</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/10 shrink-0">
          <button
            onClick={() => setActiveTab("storage")}
            className={`flex-1 py-3 text-sm font-medium transition-all flex items-center justify-center gap-2 ${
              activeTab === "storage"
                ? "bg-white/5 text-white border-b-2 border-violet-500"
                : "text-slate-400 hover:text-white"
            }`}
          >
            💾 Penyimpanan
          </button>
          <button
            onClick={() => setActiveTab("firebase")}
            className={`flex-1 py-3 text-sm font-medium transition-all flex items-center justify-center gap-2 ${
              activeTab === "firebase"
                ? "bg-white/5 text-white border-b-2 border-violet-500"
                : "text-slate-400 hover:text-white"
            }`}
          >
            🔥 Firebase
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {activeTab === "storage" && (
            <div className="space-y-6">
              {/* Storage Mode */}
              <div>
                <h4 className="text-sm font-medium text-white mb-3">Mode Penyimpanan</h4>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => onSwitchMode("offline")}
                    className={`rounded-xl p-4 border-2 transition-all text-left ${
                      dbMode === "offline"
                        ? "border-amber-500 bg-amber-500/10"
                        : "border-white/10 bg-white/5 hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">💾</span>
                      <div>
                        <h5 className="font-semibold text-white">Local Storage</h5>
                        <p className="text-xs text-slate-400">Offline</p>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400">
                      Data disimpan di browser. Tidak perlu internet.
                    </p>
                    {dbMode === "offline" && (
                      <span className="mt-2 inline-block rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                        ✓ Aktif
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => onSwitchMode("online")}
                    disabled={!isConfigured}
                    className={`rounded-xl p-4 border-2 transition-all text-left ${
                      dbMode === "online"
                        ? "border-emerald-500 bg-emerald-500/10"
                        : isConfigured
                          ? "border-white/10 bg-white/5 hover:border-white/20"
                          : "border-white/5 bg-white/[0.02] opacity-50 cursor-not-allowed"
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">☁️</span>
                      <div>
                        <h5 className="font-semibold text-white">Cloud Storage</h5>
                        <p className="text-xs text-slate-400">Firebase Firestore</p>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400">
                      {isConfigured 
                        ? "Sinkronisasi real-time antar perangkat." 
                        : "Konfigurasi Firebase diperlukan."}
                    </p>
                    {dbMode === "online" && isOnline && (
                      <span className="mt-2 inline-block rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                        ✓ Terhubung
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Status */}
              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <h4 className="text-sm font-medium text-white mb-3">Status Koneksi</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Mode</span>
                    <span className={`text-sm font-medium ${isOnline ? "text-emerald-300" : "text-amber-300"}`}>
                      {isOnline ? "Online" : "Offline"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Firebase</span>
                    <span className={`text-sm font-medium ${isConfigured ? "text-emerald-300" : "text-red-300"}`}>
                      {isConfigured ? "Terkonfigurasi" : "Belum dikonfigurasi"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Info */}
              <div className="rounded-xl bg-blue-500/5 border border-blue-500/20 p-4">
                <p className="text-xs text-blue-300">
                  💡 <strong>Tips:</strong> Mode Cloud memerlukan konfigurasi Firebase dan koneksi internet. 
                  Data akan otomatis tersinkronisasi ke semua perangkat yang login dengan akun yang sama.
                </p>
              </div>
            </div>
          )}

          {activeTab === "firebase" && (
            <div className="space-y-4">
              {/* Status */}
              <div className={`rounded-xl p-4 border ${
                isConfigured 
                  ? "bg-emerald-500/5 border-emerald-500/20" 
                  : "bg-amber-500/5 border-amber-500/20"
              }`}>
                <div className="flex items-center gap-2">
                  <span className={`h-3 w-3 rounded-full ${isConfigured ? "bg-emerald-400" : "bg-amber-400"}`} />
                  <span className={`text-sm font-medium ${isConfigured ? "text-emerald-300" : "text-amber-300"}`}>
                    {isConfigured ? "Firebase Terkonfigurasi" : "Firebase Belum Dikonfigurasi"}
                  </span>
                </div>
              </div>

              {/* Config Form */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">API Key</label>
                  <input
                    type="text"
                    value={config.apiKey}
                    onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
                    placeholder="AIzaSy..."
                    className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none ring-violet-500/50 transition-all focus:border-violet-500/50 focus:ring-2 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Project ID</label>
                  <input
                    type="text"
                    value={config.projectId}
                    onChange={(e) => setConfig({ ...config, projectId: e.target.value })}
                    placeholder="your-project-id"
                    className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none ring-violet-500/50 transition-all focus:border-violet-500/50 focus:ring-2 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Auth Domain</label>
                  <input
                    type="text"
                    value={config.authDomain}
                    onChange={(e) => setConfig({ ...config, authDomain: e.target.value })}
                    placeholder="your-project-id.firebaseapp.com"
                    className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none ring-violet-500/50 transition-all focus:border-violet-500/50 focus:ring-2 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Storage Bucket</label>
                  <input
                    type="text"
                    value={config.storageBucket}
                    onChange={(e) => setConfig({ ...config, storageBucket: e.target.value })}
                    placeholder="your-project-id.appspot.com"
                    className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none ring-violet-500/50 transition-all focus:border-violet-500/50 focus:ring-2 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Messaging Sender ID</label>
                  <input
                    type="text"
                    value={config.messagingSenderId}
                    onChange={(e) => setConfig({ ...config, messagingSenderId: e.target.value })}
                    placeholder="123456789"
                    className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none ring-violet-500/50 transition-all focus:border-violet-500/50 focus:ring-2 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">App ID</label>
                  <input
                    type="text"
                    value={config.appId}
                    onChange={(e) => setConfig({ ...config, appId: e.target.value })}
                    placeholder="1:123456789:web:abcdef123456"
                    className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none ring-violet-500/50 transition-all focus:border-violet-500/50 focus:ring-2 font-mono"
                  />
                </div>
              </div>

              {/* Test Result */}
              {testResult && (
                <div className={`rounded-lg px-4 py-3 text-sm flex items-center gap-2 ${
                  testResult.success
                    ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-300"
                    : "bg-red-500/10 border border-red-500/30 text-red-300"
                }`}>
                  {testResult.success ? "✓" : "✗"} {testResult.message}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleTestConnection}
                  disabled={isTesting || !config.apiKey || !config.projectId}
                  className="flex-1 rounded-lg bg-blue-500/20 px-4 py-2.5 text-sm font-medium text-blue-300 hover:bg-blue-500/30 transition-all border border-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isTesting && <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-400/30 border-t-blue-400" />}
                  Test Koneksi
                </button>
                <button
                  onClick={handleSaveConfig}
                  disabled={isSaving || !config.apiKey || !config.projectId}
                  className="flex-1 rounded-lg bg-emerald-500/20 px-4 py-2.5 text-sm font-medium text-emerald-300 hover:bg-emerald-500/30 transition-all border border-emerald-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSaving && <div className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-400/30 border-t-emerald-400" />}
                  Simpan & Reload
                </button>
              </div>

              {isConfigured && (
                <button
                  onClick={handleClearConfig}
                  className="w-full rounded-lg bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-300 hover:bg-red-500/20 transition-all border border-red-500/20"
                >
                  🗑️ Hapus Konfigurasi
                </button>
              )}

              {/* Help */}
              <div className="rounded-xl bg-white/5 border border-white/10 p-4 mt-4">
                <h4 className="text-sm font-medium text-white mb-2">📖 Cara Mendapatkan Konfigurasi</h4>
                <ol className="text-xs text-slate-400 space-y-1 list-decimal list-inside">
                  <li>Buka <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Firebase Console</a></li>
                  <li>Buat project baru atau pilih project yang ada</li>
                  <li>Klik ikon Web {"</>"} untuk menambahkan aplikasi</li>
                  <li>Copy konfigurasi yang muncul ke form di atas</li>
                  <li>Aktifkan Firestore Database dan Authentication</li>
                </ol>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-white/10 px-6 py-4 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="rounded-xl bg-white/10 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/20 transition-all border border-white/10"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
