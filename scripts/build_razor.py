# build_razor.py
# Copyright (c) 2026 Khansa Noh
# 
# This source code is licensed under the MIT license found in the
# LICENSE file in the root directory of this source tree.
import csv
import json
import os
import requests
import sys

# TARGET: The 'Brysbaert's Razor' Artifact
OUTPUT_FILE = os.path.join(os.path.dirname(__file__), "..", "src", "data", "brysbaert.json")

# SOURCE: Ghent University / McMaster Concreteness Ratings (40k words)
DATA_URL = "https://raw.githubusercontent.com/bodowinter/good_metaphors/master/data/brysbaert_2014_concreteness.csv"
LOCAL_CSV = os.path.join(os.path.dirname(__file__), "..", "src", "data", "brysbaert_corpus.csv")

def download_data(url, target_path):
    print(f"Downloading data from {url}...")
    try:
        response = requests.get(url)
        response.raise_for_status()
        with open(target_path, 'wb') as f:
            f.write(response.content)
        print(f"Download complete: {target_path}")
        return True
    except Exception as e:
        print(f"Error downloading data: {e}")
        return False

def optimize_dictionary(input_csv):
    razor_map = {}
    
    print(f"Reading raw data from {input_csv}...")
    try:
        with open(input_csv, 'r', encoding='utf-8') as f:
            # Sniff the delimiter (tab or comma)
            sample = f.read(1024)
            f.seek(0)
            sniffer = csv.Sniffer()
            try:
                dialect = sniffer.sniff(sample)
                delimiter = dialect.delimiter
            except csv.Error:
                # Fallback if sniffing fails
                delimiter = '\t' if '\t' in sample else ','
            
            print(f"Detected delimiter: '{delimiter}'")
            reader = csv.DictReader(f, delimiter=delimiter)
            
            count = 0
            for row in reader:
                # Handle potential key variations if file format differs slightly
                word_key = next((k for k in row.keys() if k.lower().strip() == 'word'), None)
                conc_key = next((k for k in row.keys() if 'conc.m' in k.lower()), None)
                
                if not word_key or not conc_key:
                    continue

                word = row[word_key].lower().strip()
                try:
                    score = float(row[conc_key]) # Concreteness Mean
                except ValueError:
                    continue
                
                # OPTIMIZATION:
                # We only care about strongly Abstract (<2.5) or strongly Concrete (>3.5)
                # We strip the "grey area" words to save memory
                if score > 3.5 or score < 2.5:
                    razor_map[word] = round(score, 2)
                    count += 1
            
            print(f"Processed {count} valid entries.")
                    
    except FileNotFoundError:
        print("❌ CSV not found even after download attempt.")
        return None
    except Exception as e:
        print(f"Error processing CSV: {e}")
        return None

    return razor_map

def generate_mock_data():
    print("Generating mock data for scaffolding...")
    return {
        "apple": 5.0, "desk": 4.9, "run": 4.2, "money": 4.8, 
        "freedom": 1.3, "hope": 1.5, "justice": 1.2, "essence": 1.4,
        "democracy": 1.6, "believe": 1.8, "strategy": 2.1,
        "truth": 1.3, "narrative": 1.9, "structure": 3.8, "girder": 4.8,
        "feeling": 2.2, "fact": 3.6, "rock": 4.9, "idea": 1.4
    }

def main():
    if not os.path.exists(LOCAL_CSV):
        print(f"{LOCAL_CSV} not found locally.")
        if not download_data(DATA_URL, LOCAL_CSV):
            print("Using mock data as fallback.")
            razor_map = generate_mock_data()
        else:
            razor_map = optimize_dictionary(LOCAL_CSV)
            if razor_map is None:
                razor_map = generate_mock_data()
    else:
        razor_map = optimize_dictionary(LOCAL_CSV)
        if razor_map is None:
            razor_map = generate_mock_data()

    print(f"Compiling {len(razor_map)} entries into JSON artifact...")
    
    with open(OUTPUT_FILE, 'w') as f:
        json.dump(razor_map, f)
        
    print(f"✅ Success. '{OUTPUT_FILE}' created. Size: {os.path.getsize(OUTPUT_FILE) / 1024:.2f} KB")

if __name__ == "__main__":
    main()
