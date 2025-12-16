import os
import json
import uuid
import boto3
from datetime import datetime

s3 = boto3.client("s3")
S3_BUCKET = os.environ["S3_BUCKET"]  # you already have this env in other lambdas

def handler(event, context):
    """
    AppSync resolver for createResumeUploadUrl
    """
    print("Event:", json.dumps(event))

    # AppSync sends args under 'arguments'
    args = event.get("arguments") or {}
    filename = args.get("filename")
    content_type = args.get("contentType") or "application/pdf"

    if not filename:
        raise Exception("filename is required")

    # Normalize: only allow pdfs in this project
    if not filename.lower().endswith(".pdf"):
        raise Exception("Only PDF resumes are supported")

    # Key pattern: uploads/<uuid>-<originalname>
    unique_id = str(uuid.uuid4())
    safe_name = filename.replace(" ", "_")
    s3_key = f"uploads/{unique_id}-{safe_name}"

    # Generate presigned PUT URL
    url = s3.generate_presigned_url(
        ClientMethod="put_object",
        Params={
            "Bucket": S3_BUCKET,
            "Key": s3_key,
            "ContentType": content_type,
        },
        ExpiresIn=300  # 5 minutes
    )

    return {
        "uploadUrl": url,
        "s3Key": s3_key,
    }
