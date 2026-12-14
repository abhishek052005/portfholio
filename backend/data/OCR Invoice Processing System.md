---
doc_type: project
project_id: sales-recording-ocr
project_name: Sales Recording Using OCR
aliases: Sales Recording OCR, Sales Recording Using OCR, OCR Invoice Processing System, Sales Recording, Invoice OCR, Receipt OCR
category: Computer Vision / OCR / Generative AI
---

# Sales Recording Using OCR (OCR Invoice Processing System)

Category: Computer Vision / OCR / Generative AI
Status: Featured Live Project

## Overview
Sales Recording Using OCR (also built as the OCR Invoice Processing System) is an automated sales data extraction and recording platform powered by Optical Character Recognition and LLMs. It digitizes uploaded receipts and invoices, extracts line items, totals, dates, and vendor details, and stores structured sales records reliably in SQL databases.

## Workflow
1. **Receipt / Invoice Upload:** The user uploads a receipt or invoice image through the web interface to the FastAPI REST API endpoint.
2. **Image Preprocessing & OCR Extraction:** The backend processes the image and runs Optical Character Recognition (PaddleOCR) to extract raw, unstructured text lines from the document.
3. **LLM Structured Parsing:** A Large Language Model (LLM) interprets the noisy OCR text and converts it into clean, validated structured JSON fields (vendor name, invoice number, date, line items, quantities, taxes, and total sales amount).
4. **Database Recording & Persistence:** The structured sales record is persisted via SQLAlchemy ORM into SQL storage (MySQL / Supabase PostgreSQL) so transactions can be queried, audited, and tracked automatically.

## Key Features
- Receipt and invoice image upload via REST API
- High-accuracy text extraction using OCR / PaddleOCR
- LLM-assisted parsing of raw OCR output into structured sales and invoice JSON data
- Persistent storage in SQL databases (exploring migration from MySQL to Supabase PostgreSQL)
- End-to-end FastAPI backend with SQLAlchemy ORM

## Technologies Used
- Python
- OCR & PaddleOCR
- Large Language Models (LLM)
- FastAPI
- SQLAlchemy
- MySQL, PostgreSQL, Supabase

## Links
- Live Demo: https://sales-recording-using-ocr.vercel.app/
- GitHub Repository: https://github.com/abhishek052005/Sales-Recording-Using-OCR
