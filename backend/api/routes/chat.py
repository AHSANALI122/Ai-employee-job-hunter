from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, HTTPException
from sqlmodel import Session, select
from typing import List, Dict, Any, Optional
import json
import logging
import httpx
from pydantic import BaseModel

from core.database import get_session
from core.config import settings
from models.cv import CV

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/chat", tags=["Conversational AI"])


class ChatMessageRequest(BaseModel):
    """Request model for chat message endpoint."""
    message: str
    cv_id: Optional[int] = None

# Store conversation history per connection
conversation_history: Dict[int, List[Dict]] = {}


async def get_gemini_response(message: str, cv_data: Dict = None) -> str:
    """Get response from Google Gemini API directly"""
    # Try different Gemini API endpoints
    gemini_urls = [
        f"https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key={settings.GEMINI_API_KEY}",
        f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key={settings.GEMINI_API_KEY}",
    ]
    
    # Build context-aware prompt
    context = ""
    if cv_data:
        skills = cv_data.get("skills", [])
        experience = cv_data.get("experience_years", 0)
        education = cv_data.get("education", "")
        context = f"""User's CV Info:
- Skills: {', '.join(skills[:10]) if skills else 'Not provided'}
- Experience: {experience} years
- Education: {education}

"""
    
    prompt = f"""{context}You are an AI job search assistant. Help the user with their job search.
    
User message: {message}

Provide helpful, concise responses about:
- Job search strategies
- Career advice
- CV/Resume tips
- Interview preparation
- Cover letter guidance

Response:"""
    
    # Try each URL
    for gemini_url in gemini_urls:
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    gemini_url,
                    json={
                        "contents": [{
                            "parts": [{"text": prompt}]
                        }]
                    }
                )
                
                if response.status_code == 200:
                    result = response.json()
                    
                    if "candidates" in result and len(result["candidates"]) > 0:
                        return result["candidates"][0]["content"]["parts"][0]["text"]
        except Exception as e:
            print(f"Chat URL {gemini_url} failed: {e}")
            continue
    
    # If all URLs fail, return a helpful default response
    return f"""I'm here to help you with your job search! 

I received your message: "{message}"

Here are some things I can help you with:
- **Find Jobs**: Use the Jobs page to search for opportunities
- **CV Tips**: Upload your CV to get personalized job matches
- **Cover Letters**: Generate tailored cover letters
- **Career Advice**: Ask me anything about job hunting

Try searching for jobs or uploading your CV to get started!"""


@router.websocket("/ws")
async def chat_websocket(websocket: WebSocket):
    """
    WebSocket endpoint for real-time conversational job search.
    """
    await websocket.accept()
    client_id = id(websocket)
    conversation_history[client_id] = []

    try:
        while True:
            # Receive message
            data = await websocket.receive_text()
            message_data = json.loads(data)
            message = message_data.get("message", "")
            cv_id = message_data.get("cv_id")

            logger.info(f"Received message: {message}")

            # Add user message to history
            conversation_history[client_id].append({
                "role": "user",
                "content": message
            })

            # Send typing indicator
            await websocket.send_json({
                "type": "typing",
                "status": True
            })

            try:
                # Get CV data if cv_id provided
                cv_data = None
                if cv_id:
                    # We'll fetch CV data in the actual implementation
                    pass

                # Get AI response from Gemini
                response = await get_gemini_response(message, cv_data)

                # Add AI response to history
                conversation_history[client_id].append({
                    "role": "assistant",
                    "content": response
                })

                # Send response
                await websocket.send_json({
                    "type": "message",
                    "response": response,
                    "status": "success"
                })

            except Exception as e:
                logger.error(f"Chat error: {e}")
                await websocket.send_json({
                    "type": "error",
                    "message": f"Failed to get response: {str(e)}"
                })

            # Limit conversation history to last 10 messages
            if len(conversation_history[client_id]) > 20:
                conversation_history[client_id] = conversation_history[client_id][-20:]

    except WebSocketDisconnect:
        logger.info("Client disconnected")
        if client_id in conversation_history:
            del conversation_history[client_id]


@router.post("/message", summary="Send a chat message (REST alternative)")
async def chat_message(
    request: ChatMessageRequest,
    session: Session = Depends(get_session)
):
    """
    REST endpoint for chat (alternative to WebSocket).
    Returns AI response for job search queries.
    """
    try:
        # Get CV data if cv_id provided
        cv_data = None
        if request.cv_id:
            cv = session.get(CV, request.cv_id)
            if cv:
                cv_data = cv.parsed_data

        # Get AI response from Gemini
        response = await get_gemini_response(request.message, cv_data)

        return {
            "response": response,
            "cv_id": request.cv_id
        }

    except Exception as e:
        logger.error(f"Chat error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get response: {str(e)}")
