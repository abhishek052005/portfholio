---
doc_type: project
project_id: travelbrain
project_name: Travelbrain
aliases: Travelbrain, TravelAgent, AI Travel Planner, Travel Planner
category: Agentic AI / Generative AI
---

# Travelbrain (TravelAgent)

Category: Agentic AI / Generative AI
Status: Featured Live Project

## Overview
Travelbrain is an intelligent AI travel planner powered by LangGraph that autonomously researches destinations, accommodations, and local activities to craft tailored, day-by-day travel itineraries customized around a user's budget, duration, and interests.

## Workflow
1. **Preference Capture:** The user submits destination preferences, trip duration, budget constraints, and interests.
2. **Agentic Graph Execution:** A LangGraph workflow coordinates specialized nodes using LangChain and the Gemini API to research attractions, accommodations, and local logistics.
3. **Itinerary Synthesis:** The agent compiles a structured, day-by-day travel schedule aligned with the user's budget and serves it through FastAPI and Streamlit.

## Key Features
- Multi-step agentic workflow orchestrated with LangGraph state graphs
- Automated destination research, accommodation suggestions, and activity planning
- Personalized day-by-day itinerary generation tailored to user budget and travel preferences
- Interactive frontend and REST API integration

## Technologies Used
- Python
- LangGraph
- LangChain
- Gemini API
- FastAPI
- Streamlit

## Links
- Live Demo: https://travelbrain1.vercel.app/
- GitHub Repository: https://github.com/abhishek052005/TravelAgent
