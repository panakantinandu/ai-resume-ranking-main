import os
import json
import logging
from decimal import Decimal

import boto3

logger = logging.getLogger()
logger.setLevel(logging.INFO)

bedrock = boto3.client("bedrock-runtime")
dynamodb = boto3.resource("dynamodb")

ATTACHMENTS_TABLE = os.environ["ATTACHMENTS_TABLE"]
RESUME_INFORMATION_TABLE = os.environ["RESUME_INFORMATION_TABLE"]

attachments_table = dynamodb.Table(ATTACHMENTS_TABLE)
resume_info_table = dynamodb.Table(RESUME_INFORMATION_TABLE)


def decimal_to_float(obj):
    if isinstance(obj, list):
        return [decimal_to_float(x) for x in obj]
    if isinstance(obj, dict):
        return {k: decimal_to_float(v) for k, v in obj.items()}
    if isinstance(obj, Decimal):
        return float(obj)
    return obj


def get_all_resume_info(limit=None):
    """Scan resume_information and join with attachments for filenames."""
    infos = []
    scan_kwargs = {}
    while True:
        resp = resume_info_table.scan(**scan_kwargs)
        items = resp.get("Items", [])
        infos.extend(items)
        if "LastEvaluatedKey" not in resp or (limit and len(infos) >= limit):
            break
        scan_kwargs["ExclusiveStartKey"] = resp["LastEvaluatedKey"]

    if limit:
        infos = infos[:limit]

    # fetch attachment metadata
    results = []
    for info in infos:
        parsed_resume_id = info["parsed_resume_id"]
        # reverse lookup: you stored attachment_id on parsed_resumes table
        # but you already saved parsed_resume_id → attachment_id when
        # creating ResumeInformation, so add that field if not present
        attachment_id = info.get("attachment_id")
        if not attachment_id:
            # if you didn't store it, this is on you – update s3-processor later
            logger.warning("No attachment_id on resume_info %s", info["id"])
            continue

        att = attachments_table.get_item(Key={"id": attachment_id}).get("Item")
        if not att:
            continue

        results.append((info, att))
    return results


def call_bedrock_for_match(job_description, resume_summary, skills, candidate_name):
    prompt = f"""
You are an expert technical recruiter.

Job Description:
{job_description}

Candidate:
Name: {candidate_name}
Skills: {", ".join(skills)}
Summary: {resume_summary}

Compare this candidate to the job description.
Respond with ONLY valid JSON (no extra text) in this shape:

{{
  "match_score": 0-100 integer,
  "matched_skills": ["skill1", "skill2"],
  "missing_skills": ["skillX", "skillY"],
  "reasoning": "short explanation"
}}
"""

    resp = bedrock.converse(
        modelId="us.amazon.nova-premier-v1:0",
        messages=[{"role": "user", "content": [{"text": prompt}]}],
        inferenceConfig={"temperature": 0.2, "maxTokens": 800},
    )

    text = resp["output"]["message"]["content"][0]["text"]
    # be defensive
    try:
        # crude JSON extraction
        start = text.find("{")
        end = text.rfind("}") + 1
        data = json.loads(text[start:end])
    except Exception as e:
        logger.error("Failed to parse bedrock response: %s", e)
        logger.error("Raw response: %s", text)
        # sane fallback
        data = {
            "match_score": 50,
            "matched_skills": skills[:5],
            "missing_skills": [],
            "reasoning": "Fallback scoring – Bedrock response invalid JSON.",
        }
    return data


def handler(event, context):
    logger.info("Event: %s", json.dumps(event))

    job_description = event["arguments"]["jobDescription"]

    resumes = get_all_resume_info()
    results = []

    for info, att in resumes:
        candidate_name = info.get("candidate_name") or "Unknown"
        skills = info.get("key_skills") or info.get("skills") or []
        summary = info.get("summary") or info.get("detailed_summary", "")

        bedrock_result = call_bedrock_for_match(
            job_description, summary, skills, candidate_name
        )

        results.append(
            {
                "attachmentId": att["id"],
                "filename": att["filename"],
                "candidate_name": candidate_name,
                "overall_score": int(info.get("overall_score", 0)),
                "experience_years": int(info.get("experience_years", 0)),
                "experience_level": info.get("experience_level", "Unknown"),
                "fit_assessment": info.get("fit_assessment", "Unknown"),
                "match_score": int(bedrock_result.get("match_score", 0)),
                "matched_skills": bedrock_result.get("matched_skills", []),
                "missing_skills": bedrock_result.get("missing_skills", []),
                "reasoning": bedrock_result.get("reasoning", ""),
            }
        )

    # sort descending by match_score
    results.sort(key=lambda x: x["match_score"], reverse=True)

    return decimal_to_float(results)
