The **Student Document Verification System** is an automated, AI-powered identity verification platform designed to validate student credentials using government-issued identification documents (specifically Aadhaar and PAN cards).

---

## 1. Project Motive & Problem Statement

Educational institutions face significant bottlenecks during student admissions, exam registrations, and onboarding due to manual document verification. Manual checking is slow, prone to human error, vulnerable to forged or tampered documents, and struggles to handle minor formatting discrepancies (such as slight spelling variations or middle-name omissions).

The core motive of this project is to eliminate manual administrative overhead and fraud by combining **OCR-free Document Understanding AI** with **two-tier cross-verification** against institutional records.

## 2. Key Objectives

* **Automated Data Extraction:** Eliminate manual data entry by using a vision-language deep learning model (Donut) to directly parse unstructured document images into structured JSON data.


* **Two-Step Cross-Validation:** Ensure high accuracy and prevent impersonation by verifying uploaded documents against both user-submitted form inputs and official institutional database records.


* **Tolerance for Minor Discrepancies:** Implement fuzzy matching algorithms to handle real-world variations (e.g., "Ramesh K." vs. "Ramesh Kumar") using confidence scoring rather than rigid exact-string matching.


* **Data Privacy & Auditability:** Maintain strict data security by purging temporary document images immediately after processing while logging verification outcomes for institutional auditing.



---

## 3. System Architecture & Tech Stack

The system is divided into seven core architectural components:

| Component | Technology / Role |
| --- | --- |
| **User** | The student submitting personal details and identity documents.

 |
| **Web Browser** | Client environment hosting the web application.

 |
| **React Frontend** | Interactive UI handling form inputs, file uploads, and status displays.

 |
| **FastAPI Backend** | High-performance Python REST API orchestrating file handling, AI inference, verification logic, and database queries.

 |
| **Donut Extractor** | **Do**cument **U**nderstanding **T**ransformer—an end-to-end vision-encoder/text-decoder model that extracts fields directly from images without traditional OCR.

 |
| **Verification Module** | Python logic engine performing fuzzy string matching and calculating confidence percentages.

 |
| **SQLite Database** | Lightweight relational database storing official pre-registered student records and audit logs.

 |

---

## 4. Complete End-to-End Project Workflow

### Phase 1: Client Interaction & Submission

1. **Application Initialization:** The user opens the web browser, which requests and loads the React Frontend interface.


2. **Form Rendering:** The React app displays the Student Verification Form.


3. **Data Input:** The student enters their personal details (**Name**, **Date of Birth**, and **Aadhaar/PAN number**) and uploads an image of their physical ID card.


4. **API Request:** The frontend bundles the text fields and image file into a multipart `POST /verify` request and sends it to the FastAPI backend.



### Phase 2: AI-Driven Document Extraction

5. **Temporary Storage:** Upon receiving the payload, the FastAPI backend temporarily saves the uploaded image to disk for processing.


6. **Model Routing:** Depending on the selected document type, the backend invokes either `extract_aadhaar(image)` or `extract_pan(image)` on the Donut Extractor.


7. **Inference:** The Donut model loads its weights, processes the visual features of the ID card directly, and returns a clean JSON object containing the extracted `name`, `dob`, and `id` number.



### Phase 3: Two-Tier Verification Logic

8. **Step 1 — Form vs. Document Check:** The backend passes both the user-submitted `form_data` and the AI-generated `extracted_data` to the Verification Module (`verify_student`).


9. **Confidence Scoring:** The Verification Module runs fuzzy matching algorithms across the fields and returns a Step 1 verification status alongside a numerical **confidence score**.


10. **Conditional Gate (`Confidence > 90%`):**
* **If Confidence ≤ 90%:** The system skips database cross-checking (flagging a mismatch between what the user typed and what is on the ID card) and proceeds directly to logging.


* **If Confidence > 90% (ALT Block):** The backend queries the SQLite database using the extracted Aadhaar/PAN number to fetch the official institutional `db_data` record. It then triggers a second `verify_student(db_data, extracted_data)` check to confirm that the ID card matches the university's official student registry.





### Phase 4: Auditing, Cleanup & Response

11. **Audit Logging:** The backend writes the final verification status, confidence metrics, and timestamps into the SQLite database and receives a save confirmation.


12. **Privacy Cleanup:** To prevent sensitive PII (Personally Identifiable Information) leaks, the backend immediately deletes the temporary ID image from the server.


13. **Final Output:** FastAPI returns a structured JSON response (`status`, `confidence`, `details`) to the React frontend, which renders a clear verification result screen for the user.



---

