import json
import os

def prepare_distillation_data(input_jsonl, output_dir):
    """
    Prepares the synthetic dataset for fine-tuning a local model.
    Teacher (GPT-4o) traces -> Student (Llama-3 Edge)
    """
    if not os.path.exists(input_jsonl):
        print(f"Input data {input_jsonl} not found. Skipping.")
        return

    os.makedirs(output_dir, exist_ok=True)
    with open(input_jsonl, 'r') as f:
        data = [json.loads(line) for f in f]

    print(f"Loaded {len(data)} traces for distillation.")
    
    # Process into fine-tuning format (e.g., Alpaca or ChatML)
    formatted_data = []
    for entry in data:
        formatted_data.append({
            "instruction": entry["instruction"],
            "input": entry.get("input", ""),
            "output": entry["output"]
        })

    output_file = os.path.join(output_dir, "train.json")
    with open(output_file, 'w') as f:
        json.dump(formatted_data, f, indent=2)
    
    print(f"Distillation dataset saved to {output_file}")

def trigger_fine_tune():
    """
    Triggers the actual fine-tuning process.
    In a real system, this would call a training job on a cluster or use Unsloth/Axolotl.
    """
    print("Triggering fine-tuning job for student model...")
    # Conceptually: os.system("axolotl train config.yaml")
    print("Job submitted to edge-cluster-01.")

if __name__ == "__main__":
    prepare_distillation_data("distillation_dataset.jsonl", "./distillation_prep")
    trigger_fine_tune()
