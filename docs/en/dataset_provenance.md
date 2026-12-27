# Dataset Provenance & Dataset Card

## Verified Upstream Sources
1. **Primary Corpus (`ulb_creditcard_fraud.csv` — 284,807 transactions, 492 frauds):**
   * **Upstream URL:** https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud (Machine Learning Group – ULB & Worldline)
   * **License:** **DbCL v1.0**.
   * **Role:** Training, validation, and held-out test (`283,726` unique transactions after MD5 deduplication).
2. **Secondary Audited Source (`openml_german_credit_risk_31.csv` — 1,000 rows):**
   * **Upstream URL:** https://www.openml.org/d/31 (upstream: https://archive.ics.uci.edu/dataset/144/statlog+german+credit+data)
   * **License:** **CC BY 4.0**. Audited in `reports/auxiliary_sources_audit.json`; excluded from training.
