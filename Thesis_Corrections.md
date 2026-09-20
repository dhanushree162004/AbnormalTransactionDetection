# Thesis Corrections - Exact Text Replacements

Here are the exact text blocks to locate and replace in your `Chapter 3.docx` (and Chapter 1/2) file. 

---

### 1. Chapter 1: Research Objective O3
**Find this text:**
> O3: Engineer temporal, statistical, and behavioral transaction features that characterize cryptocurrency exchange activity. Example – transaction frequency, inflow, outflow, wallet activity, rolling statistics, lag variables, behavioral indicators.

**Replace with:**
> O3: Engineer temporal, statistical, and behavioral transaction features that characterize cryptocurrency exchange activity. Example – transaction frequency, gas fees, unique counterparties, token transfers, ETH in/out, behavioral indicators.

---

### 2. Chapter 1: Research Objective O4
**Find this text:**
> O4: Develop baseline forecasting models to establish benchmark performance for cryptocurrency transaction prediction. Example – ARIMA, Random Forest, XGBoost, SVR, these provide comparison against deep learning.

**Replace with:**
> O4: Develop baseline forecasting models to establish benchmark performance for cryptocurrency transaction prediction. Example – ARIMA, Historical Average, SVR, these provide comparison against deep learning.

---

### 3. Chapter 1: Research Objective O8
**Find this text:**
> O8: Evaluate the proposed framework using forecasting and anomaly detection performance metrics together with interpretability analysis. Example – RMSE, MAE, MAPE, Precision, Recall, F1-Score.

**Replace with:**
> O8: Evaluate the proposed framework using forecasting and anomaly detection performance metrics together with interpretability analysis. Example – RMSE, MAE, MAPE, R².

---

### 4. Chapter 2: Conceptual Framework (Figure 13 & Table 10)
In **Figure 13** and **Table 10 (Stages 7, 8, 9)**, you need to update the terminology to match the implementation.

**Find this text (Stage 7):**
> Adaptive Anomaly Thresholding (3-Sigma Rule)

**Replace with:**
> Statistical Anomaly Thresholding (3-Sigma Rule)

**Find this text (Stage 8):**
> Hybrid Anomaly Scoring

**Replace with:**
> Complementary Behavioral Analysis

**Find this text (Stage 9):**
> K-Means Clustering and Anomaly Categorization

**Replace with:**
> Clustering (K-Means, DBSCAN, Birch, OPTICS) and Behavioral Profiling

---

### 5. Chapter 2: Gap 5 Table (Table 9)
**Find this text in the "How this Project Addresses it" column:**
> The proposed framework integrates adaptive thresholding, K-Means clustering for anomaly type categorization, and a visual analytics module for explainable anomaly reporting

**Replace with:**
> The proposed framework integrates statistical thresholding, multiple clustering algorithms (K-Means, DBSCAN, Birch, OPTICS) for complementary behavioral profiling, and a visual analytics module for explainable anomaly reporting

---

### 6. Chapter 4: Section 4.12 Differential Evolution Results
**Find this text:**
> The optimization was conducted using a population size of 20 and a maximum of 100 iterations.
>
> Each candidate solution represents a combination of the three forecasting hyperparameters. The objective value is calculated from the forecasting performance across the five exchanges.

**Replace with:**
> The optimization was conducted using a population size of 20 and a maximum of 100 iterations.
>
> **The optimization converged to a configuration of 104 hidden units, a sequence length of 5, and a batch size of 51.**
>
> Each candidate solution represents a combination of the three forecasting hyperparameters. The objective value is calculated from the forecasting performance across the five exchanges.

---

### 🔴 Next Step: The Abstract
The final critical text step is to rewrite the **Abstract** to past tense. Would you like me to do that next, or would you like to handle the text replacements above first?
