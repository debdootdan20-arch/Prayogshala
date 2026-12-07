
import os
import torch

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from transformers import AutoModelForSeq2SeqLM, AutoTokenizer
from IndicTransToolkit import IndicProcessor


# --------------------------------------------------
# APPLICATION CONFIGURATION
# --------------------------------------------------

app = FastAPI(
    title="PrayogShala Translation API",
    description="IndicTrans2-powered translation service",
    version="1.0.0"
)

# Configure allowed frontend domains through environment variables.
FRONTEND_URLS = os.getenv(
    "FRONTEND_URL",
    "http://localhost:5173"
)

ALLOWED_ORIGINS = [
    url.strip()
    for url in FRONTEND_URLS.split(",")
    if url.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


# --------------------------------------------------
# MODEL CONFIGURATION
# --------------------------------------------------

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

MODEL_NAME = os.getenv(
    "MODEL_NAME",
    "ai4bharat/indictrans2-en-indic-dist-200M"
)

print(f"Loading translation model on {DEVICE}...")

tokenizer = AutoTokenizer.from_pretrained(
    MODEL_NAME,
    trust_remote_code=True
)

model = AutoModelForSeq2SeqLM.from_pretrained(
    MODEL_NAME,
    trust_remote_code=True,
    torch_dtype=(
        torch.float16 if DEVICE == "cuda"
        else torch.float32
    )
).to(DEVICE)

model.eval()

ip = IndicProcessor(inference=True)

print("PrayogShala translation model is ready!")


# --------------------------------------------------
# REQUEST VALIDATION
# --------------------------------------------------

class TranslationRequest(BaseModel):
    sentences: list[str] = Field(
        min_length=1,
        max_length=32
    )

    tgt_lang: str = "hin_Deva"


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "application": "PrayogShala Translation API",
        "status": "running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "model": MODEL_NAME,
        "device": DEVICE
    }


# --------------------------------------------------
# TRANSLATION ENDPOINT
# --------------------------------------------------

@app.post("/translate")
def translate(req: TranslationRequest):

    if not req.sentences:
        raise HTTPException(
            status_code=400,
            detail="At least one sentence is required."
        )

    if any(not sentence.strip() for sentence in req.sentences):
        raise HTTPException(
            status_code=400,
            detail="Sentences cannot be empty."
        )

    try:
        batch = ip.preprocess_batch(
            req.sentences,
            src_lang="eng_Latn",
            tgt_lang=req.tgt_lang
        )

        inputs = tokenizer(
            batch,
            truncation=True,
            padding="longest",
            return_tensors="pt",
            return_attention_mask=True
        ).to(DEVICE)

        with torch.inference_mode():
            generated_tokens = model.generate(
                **inputs,
                use_cache=False,
                min_length=0,
                max_new_tokens=256,
                num_beams=1,
                num_return_sequences=1
            )

        decoded = tokenizer.batch_decode(
            generated_tokens,
            skip_special_tokens=True,
            clean_up_tokenization_spaces=True
        )

        translations = ip.postprocess_batch(
            decoded,
            lang=req.tgt_lang
        )

        return {
            "translations": translations
        }

    except Exception as error:
        print(f"Translation error: {error}")

        raise HTTPException(
            status_code=500,
            detail="Translation failed. Please try again."
        )
