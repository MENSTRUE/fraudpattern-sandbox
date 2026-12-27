# Dataset Provenance & Dataset Card

## Sumber Hulu Asli (100% Terverifikasi)
1. **Korpus Utama (`ulb_creditcard_fraud.csv` — 284.807 transaksi, 492 fraud):**
   * **URL Hulu:** https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud (Machine Learning Group – ULB & Worldline)
   * **Lisensi:** **DbCL v1.0** (Database Contents License).
   * **Peran:** Training, validation, dan held-out test (`283.726` transaksi unik pasca-deduplikasi MD5).
2. **Korpus Sekunder (`openml_german_credit_risk_31.csv` — 1.000 baris):**
   * **URL Hulu:** https://www.openml.org/d/31 (hulu: https://archive.ics.uci.edu/dataset/144/statlog+german+credit+data)
   * **Lisensi:** **CC BY 4.0**. Diaudit pada `reports/auxiliary_sources_audit.json`, tidak dicampur ke training.

## Cara Memperoleh Kembali Dataset
Unduh `creditcard.csv` dari tautan ULB Credit Card Fraud di atas, ubah namanya menjadi `ulb_creditcard_fraud.csv`, lalu letakkan di folder input notebook (`day75_fraudpattern_sandbox/`).
