# Reports — Experiment Evidence & Audits

Seluruh file di direktori ini diekspor otomatis oleh `notebooks/day75_fraudpattern_sandbox.ipynb`:
* `experiment_config.json`: Seed, hyperparameter, dan URL sumber hulu dataset.
* `auxiliary_sources_audit.json`: Audit ukuran, jumlah baris, dan kolom 2 file CSV input.
* `dataset_audit.json` & `split_summary.csv`: Jumlah transaksi unik dan rasio fraud per split kronologis.
* `leakage_audit.json`: Bukti `cross_split_md5_overlap = 0`, `1.081` duplikat dihapus, dan batas waktu non-overlap.
* `validation_comparison.csv` & `validation_selection.json`: Perbandingan 5 model/baseline dan penguncian champion `rf_classifier` (`thr = 0.375`).
* `test_metrics.json`, `test_per_class_metrics.csv`, `test_errors_top.csv`: Evaluasi held-out test (`n = 42.560`), metrik per kelas, dan 25 kesalahan teratas.
* `onnx_validation.json`: Paritas ONNX (`max_abs_diff = 1.86e-9`, `median_ms_cpu = 0.0167 ms`).
* `artifact_manifest.json`: Daftar checksum SHA-256 untuk 24 artefak.
