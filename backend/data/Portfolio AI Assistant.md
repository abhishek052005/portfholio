---
doc_type: project
project_id: portfolio-ai-assistant
project_name: Portfolio AI Assistant (RAG System)
aliases: Portfolio AI Assistant, Portfolio RAG, RAG System
category: Generative AI / Full-Stack AI
---

# Portfolio AI Assistant (RAG System)

Category: Generative AI / Full-Stack AI

## Overview
Abhishek built this personal portfolio website featuring a Midnight Black and Electric Cyan interactive UI, a Next.js + TypeScript frontend, and a custom FastAPI Retrieval-Augmented Generation (RAG) assistant that answers recruiter and visitor questions about his skills, projects, education, and contact details.

## Workflow
1. **Knowledge Indexing:** Portfolio markdown files are parsed with YAML metadata (`doc_type`, `project_id`, `aliases`) and indexed per project and category.
2. **Metadata-Filtered Retrieval:** Visitor questions are matched against project metadata and BM25 + character n-gram scores to isolate only the relevant project or section.
3. **Grounded Response Generation:** Retrieved context and recent chat history are sent to the LLM via OpenRouter (with a local BM25 fallback in Next.js if offline) to generate accurate answers.

## Technologies Used
- Next.js, React, TypeScript, Tailwind CSS, Framer Motion (Frontend)
- FastAPI, Python, Hybrid BM25 + Metadata Filtering, OpenRouter LLM API (Backend RAG)
