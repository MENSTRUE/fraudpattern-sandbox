# Limitasi & Batasan Klaim

1. **Human-in-the-Loop:** Dirancang untuk prioritisasi tinjauan manusia, bukan pemblokiran otomatis.
2. **Fitur PCA Anonim (`V1..V28`):** Tidak menyediakan atribut bisnis mentah (*merchant*, lokasi, *device*); sistem produksi nyata memerlukan *feature engineering* khusus.
3. **IsolationForest PR-AUC Rendah (`0.0300`):** Hanya dipakai sebagai indikator anomali sekunder, bukan penentu keputusan utama.
4. **Versi Scikit-Learn:** `feature_scaler.joblib` & `isolation_forest.joblib` mensyaratkan `scikit-learn==1.6.1`.
