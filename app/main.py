from fastapi import FastAPI

app = FastAPI(
    title="AFIP API",
    description="Agentic Financial Intelligence Platform",
    version="0.1.0"
)


@app.get("/")
def root():
    return {"message": "Welcome to AFIP API"}


@app.get("/health/live")
def health_check():
    return {"status": "healthy"}