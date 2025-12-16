
---

# 🚀 **AI Resume Ranking System (Updated 2025 Edition)**

**AI-powered resume analysis & job-description matching built on Amazon Bedrock Nova Premier**
**Fully Serverless • Fast • Scalable • Modern UI • Zero DevOps**

---

# 🌟 Overview

The **AI Resume Ranking System** automatically:

✔ Uploads & parses PDF resumes
✔ Generates structured insights using **Amazon Bedrock – Nova Premier**
✔ Stores results in **DynamoDB**
✔ Displays candidates inside a beautiful, modern dashboard
✔ Allows **Job Description Matching** using AI
✔ Allows advanced filtering, scoring, skill analytics, and ranking

No email ingestion. No Postmark. Fully S3 & UI-driven.

---

# 🧠 Core Features

### **AI Resume Analysis (Bedrock Nova Premier)**

* Extracts skills, experience, strengths, and summary
* Produces AI scores (0–100)
* Categorizes experience level
* Provides structured metadata

### **Job Description Matching (NEW)**

Paste a job description → system computes:

* Job-to-candidate match score
* Matched skills
* Missing skills
* Final fit score
* AI reasoning

### **Smart Dashboard**

* Advanced search & filters
* Score range sliders
* Skill matching
* Sorting: Top scores, experience, skill count
* Resume details modal
* Clear, modern UI with green/blue/purple card gradients

### **Fully Serverless**

* Amazon S3
* Lambda AI Processor
* DynamoDB
* AppSync (GraphQL)
* Cognito Authentication
* Amplify Hosting
* CloudWatch Logs

---

# 🏗️ High-Level System Architecture

Below is your updated architecture diagram (based on your actual flow):

📌 **Uploaded File:**
`/mnt/data/A_high-level_architecture_diagram_in_the_AWS_style.png`

```
[User Upload PDF] 
        ↓
[Amazon S3 Bucket]
        ↓ (S3 Event)
[Lambda: Extraction + Text Processing]
        ↓
[Lambda: AI Resume Analysis (Bedrock Nova Premier)]
        ↓
[DynamoDB Tables: Attachments, ParsedResume, ResumeInformation]
        ↓
[AppSync GraphQL API]
        ↓
[Amplify Hosted UI Dashboard]
        ↓
[Job Description Matching (AppSync → Lambda → Bedrock)]
```

This will be embedded inside README as a system diagram.

---

# 📁 Project Structure (Updated)

```
root/
├── infrastructure/
│   ├── lib/resume-ranking-stack.ts
│   ├── graphql/schema.graphql   (UPDATED)
│   ├── lambda/
│   │   ├── resume-processor/          (AI Resume Analysis)
│   │   ├── s3-processor/              (PDF → Text → S3)
│   │   ├── graphql-resolvers/
│   │   │   ├── match-job-description/  (NEW LAMBDA)
│   │   └── utils/
│   └── cdk.json
│
├── frontend/
│   └── static/
│       ├── index.html                (UPDATED UI)
│       ├── graphql.js                (Updated client)
│       ├── styles.css
│       ├── config.js.template        (template)
│       └── config.js (auto-generated)
│
├── scripts/
│   ├── deploy-frontend.py
│   ├── update-frontend-config.py
│   └── clear-all-resources.py
│
└── samples/
    └── PDF resumes
```

---

# 🔧 Deployment Guide

## 1. Install & Bootstrap

```bash
cd infrastructure
npm install
cdk bootstrap
```

## 2. Deploy Infrastructure (CDK)

```bash
cdk deploy --require-approval never
```

This deploys:

✔ S3 Bucket
✔ Lambda Processors
✔ DynamoDB Tables
✔ AppSync GraphQL API
✔ Cognito User Pool
✔ Lambda (Job Matching)
✔ GraphQL Resolvers

After deployment, export outputs using the script:

```
python3 scripts/update-frontend-config.py
```

## 3. Deploy Dashboard

```bash
python3 scripts/deploy-frontend.py
```

Opens a production-ready Amplify-hosted UI.

---

# 🔥 Updated GraphQL Schema (Key Parts Only)

### **Mutations**

```graphql
extend type Mutation {
  matchJobDescription(jobDescription: String!): [JobMatchResult!]!
}
```

### **JobMatchResult**

```graphql
type JobMatchResult {
  attachmentId: ID!
  filename: String!
  candidate_name: String
  overall_score: Int
  experience_years: Int
  experience_level: String
  fit_assessment: String

  match_score: Int!
  matched_skills: [String!]!
  missing_skills: [String!]!
  reasoning: String!
}
```

### **ResumeInformation (AI Output)**

Updated with clean fields, snake_case, optimized structure.

---

# 🎨 Updated UI – Job Matching Section

### Clean, Modern Layout

* Textarea styled
* Button redesigned
* Results with professional dark theme
* Mobile-friendly

### Minimal JS (simplified logic)

```js
document.addEventListener("DOMContentLoaded", () => {
    const analyzeBtn = document.getElementById("analyzeJobBtn");
    const jdInput = document.getElementById("jobDescriptionInput");
    const container = document.getElementById("jobMatchResults");

    analyzeBtn.addEventListener("click", async () => {
        const text = jdInput.value.trim();
        if (!text) return alert("Please enter a job description");

        analyzeBtn.textContent = "Analyzing...";

        try {
            const results = await apiService.matchJobDescription(text);
            renderJobMatchResults(results);
        } catch (err) {
            alert("Error: " + err.message);
        }

        analyzeBtn.textContent = "🔍 Analyze Candidates for this Role";
    });
});
```

---

# 🧠 Job Description Matching – Lambda Flow (CDK Updated)

Your new Lambda:

```
lambda/match-job-description/
  ├── index.py
  ├── jd_prompt_template.txt
  └── utils.py
```

Called via AppSync → Resolvers → Lambda DataSource.

---

# 🛠️ CDK Changes (Included in README)

We added:

✔ `matchJobDescriptionFunction`
✔ AppSync DataSource
✔ AppSync Resolver
✔ IAM Role & Policy

All documented properly.

---

# 🧪 Testing

### Manual test:

```graphql
mutation {
  matchJobDescription(jobDescription: "We need a React developer...") {
    filename
    match_score
    matched_skills
    missing_skills
  }
}
```

---

# 📝 Conclusion

The updated README now matches:

✔ Real system (post-refactor)
✔ New architecture
✔ Job Matching
✔ Removed Postmark
✔ Cleaned GraphQL schema
✔ Updated CDK
✔ Updated UI
✔ Cleaner workflow

---

