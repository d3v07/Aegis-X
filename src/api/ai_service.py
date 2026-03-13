from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from presidio_analyzer import AnalyzerEngine
from presidio_anonymizer import AnonymizerEngine
from presidio_anonymizer.entities import OperatorConfig

app = FastAPI(title="Aegis-X AI Security Service")

# Initialize Presidio engines
try:
    analyzer = AnalyzerEngine(default_score_threshold=0.4)
    anonymizer = AnonymizerEngine()
except Exception as e:
    print(f"Error initializing Presidio: {e}")
    analyzer = None
    anonymizer = None

class RedactRequest(BaseModel):
    text: str

class RedactResponse(BaseModel):
    redacted_text: str

@app.post("/redact", response_model=RedactResponse)
async def redact_text(request: RedactRequest):
    if not analyzer or not anonymizer:
        # Fallback if models are not loaded
        return RedactResponse(redacted_text=request.text)
    
    try:
        # 1. Analyze text for PII
        results = analyzer.analyze(text=request.text, language='en', entities=["PERSON", "PHONE_NUMBER", "EMAIL_ADDRESS", "LOCATION"])
        
        # 2. Anonymize (Redact)
        operators = {
            "PERSON": OperatorConfig("replace", {"new_value": "[PERSON]"}),
            "PHONE_NUMBER": OperatorConfig("replace", {"new_value": "[PHONE]"}),
            "EMAIL_ADDRESS": OperatorConfig("replace", {"new_value": "[EMAIL]"}),
            "LOCATION": OperatorConfig("replace", {"new_value": "[LOCATION]"}),
        }
        
        anonymized_result = anonymizer.anonymize(
            text=request.text,
            analyzer_results=results,
            operators=operators
        )
        
        return RedactResponse(redacted_text=anonymized_result.text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
