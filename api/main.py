from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import boto3
import json
from typing import List
from pydantic import BaseModel
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = FastAPI()

# Add CORS middleware to allow requests from frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite's default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize AWS Bedrock client
bedrock = boto3.client(
    service_name='bedrock-runtime',
    region_name=os.getenv('AWS_REGION', 'us-east-1'),
)

class Quote(BaseModel):
    text: str
    author: str

@app.get("/generate-quote", response_model=List[Quote])
async def generate_quotes():
    try:
        # Prompt for Claude to generate motivational quotes
        prompt = """Generate 5 inspiring and motivational quotes that are warm, calming, and uplifting. 
        Return them in JSON format as an array of objects, where each object has 'text' and 'author' fields.
        The quotes should be original and in the style of well-known motivational speakers or philosophers.
        Make them focused on personal growth, inner peace, and gentle encouragement.
        
        Example format:
        [
            {"text": "Your quote here", "author": "Author Name"},
            ...
        ]"""

        accept = "application/json"
        content_type = "application/json"
        # Call Amazon Bedrock API (using Claude model)
        response = bedrock.invoke_model(
            modelId='amazon.titan-text-express-v1',  
            body=json.dumps({
                "inputText": "hi",
                "textGenerationConfig" : {
                    "maxTokenCount": 1000,
                    "temperature": 0.7,
                    "topP": 0.9,
                    "stopSequences": []
                }
            }),
            accept=accept,
            contentType=content_type
        )

        # Parse the response
        response_body = json.loads(response['body'].read())
        print(response_body)
        generated_text = response_body.get('completion', '')

        # Extract the JSON part from the response
        start_idx = generated_text.find('[')
        end_idx = generated_text.rfind(']') + 1
        quotes_json = generated_text[start_idx:end_idx]
        
        # Parse the JSON string into a Python list of quotes
        quotes = json.loads(quotes_json)
        
        return quotes

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate quotes: {str(e)}"
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3000)