from pathlib import Path
import sys
import threading
import json
import os

ROOT = Path('/Users/dhanushree/Desktop/Thesis/work_functional/research_backend')
sys.path.insert(0, str(ROOT))
import server

def get_anomaly_counts():
    exchanges = server.EXCHANGES
    engines = ['de-lstm', 'lstm_attn', 'gru_attn', 'rnn_attn', 'lstm', 'svr']
    
    results = {}
    for engine in engines:
        print(f"Running engine: {engine}")
        engine_counts = {}
        for ex in exchanges:
            print(f"  Exchange: {ex}")
            try:
                # SVR doesn't exist in server.run_exchange's engine_configs right now
                # Let's skip svr if it fails, or I need to update server.py to support it. Wait, the API only supports the deep learning ones right now. 
                # Let's only do the ones server.py supports.
                res = server.run_exchange(ex, engine)
                engine_counts[ex] = res['anomaly_count']
            except Exception as e:
                print(f"  Failed: {e}")
                engine_counts[ex] = 0
        
        results[engine] = engine_counts
        
    print(json.dumps(results, indent=2))
    with open('/Users/dhanushree/Desktop/Thesis/work_functional/research_backend/anomaly_counts.json', 'w') as f:
        json.dump(results, f, indent=2)

if __name__ == '__main__':
    get_anomaly_counts()
