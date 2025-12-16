# """
# GraphQL resolver for getting resume analysis data
# """
# import json
# import boto3
# import logging
# import os
# from decimal import Decimal

# # Configure logging
# logger = logging.getLogger()
# logger.setLevel(logging.INFO)

# # Initialize clients
# dynamodb = boto3.resource('dynamodb')

# # Get environment variables
# RESUME_INFORMATION_TABLE = os.environ['RESUME_INFORMATION_TABLE']

# def decimal_default(obj):
#     """JSON serializer for Decimal objects"""
#     if isinstance(obj, Decimal):
#         return float(obj)
#     raise TypeError

# def handler(event, context):
#     """
#     GraphQL resolver for getResumeAnalysis query
#     Returns AI analysis data for a specific resume
#     """
#     try:
#         logger.info(f"Received event: {json.dumps(event)}")
        
#         # Get the resume ID from arguments
#         #resume_id = event.get('arguments', {}).get('resumeId')
#         attachment_id = event.get('arguments', {}).get('attachmentId')

#         if not attachmentId:
#             raise Exception("attachmentId is required")
        
#         # Get resume analysis from DynamoDB
#         resume_info_table = dynamodb.Table(RESUME_INFORMATION_TABLE)
        
#         # Query by parsed_resume_id (which links to attachment ID)
#         response = resume_info_table.scan(
#             FilterExpression='parsed_resume_id = :pid',
#             ExpressionAttributeValues={':pid': attachmentId}
#         )
        
#         items = response.get('Items', [])
        
#         if not items:
#             logger.warning(f"No analysis found for resume ID: {attachmentId}")
#             return None
        
#         # Return the first matching analysis
#         analysis = items[0]
        
#         # Convert Decimal types to float for JSON serialization
#         analysis_json = json.loads(json.dumps(analysis, default=decimal_default))
        
#         logger.info(f"Retrieved analysis for resume: {attachmentId}")
        
#         return analysis_json
        
#     except Exception as e:
#         logger.error(f"Error in getResumeAnalysis resolver: {str(e)}")
#         raise Exception(f"Error loading resume analysis: {str(e)}")





import json
import boto3
import logging
import os
from boto3.dynamodb.conditions import Key
from decimal import Decimal

logger = logging.getLogger()
logger.setLevel(logging.INFO)

dynamodb = boto3.resource("dynamodb")

RESUME_INFORMATION_TABLE = os.environ["RESUME_INFORMATION_TABLE"]
PARSED_RESUMES_TABLE = os.environ["PARSED_RESUMES_TABLE"]

def decimal_default(obj):
    if isinstance(obj, Decimal):
        return float(obj)
    raise TypeError

def handler(event, context):
    try:
        logger.info(f"Incoming event: {json.dumps(event)}")

        attachment_id = event["arguments"].get("attachmentId")

        if not attachment_id:
            raise Exception("attachmentId is required")

        # 1️⃣ FIRST: Find parsed_resume FROM attachment_id
        parsed_table = dynamodb.Table(PARSED_RESUMES_TABLE)

        parsed_query = parsed_table.query(
            IndexName="attachment_id-index",
            KeyConditionExpression=Key("attachment_id").eq(attachment_id)
        )

        if not parsed_query["Items"]:
            logger.warning(f"No parsed resume for attachment id: {attachment_id}")
            return None

        parsed_resume = parsed_query["Items"][0]
        parsed_resume_id = parsed_resume["id"]

        # 2️⃣ SECOND: Query resume_information by parsed_resume_id
        info_table = dynamodb.Table(RESUME_INFORMATION_TABLE)

        info_query = info_table.query(
            IndexName="parsed_resume_id-index",
            KeyConditionExpression=Key("parsed_resume_id").eq(parsed_resume_id)
        )

        if not info_query["Items"]:
            logger.warning(f"No resume info found for parsed_resume_id: {parsed_resume_id}")
            return None

        info = info_query["Items"][0]

        # 3️⃣ Return ONLY fields the frontend expects
        result = {
            "id": info.get("id"),
            "candidate_name": info.get("candidate_name"),
            "experience_years": info.get("experience_years"),
            "experience_level": info.get("experience_level"),
            "overall_score": info.get("overall_score"),
            "skill_diversity": info.get("skill_diversity"),
            "fit_assessment": info.get("fit_assessment"),
            "key_skills": info.get("key_skills", []),
            "top_strengths": info.get("strengths", info.get("top_strengths", [])),
            "top_recommendations": info.get("recommendations", info.get("top_recommendations", [])),
            "summary": info.get("detailed_summary", info.get("summary")),
            "created_at": info.get("created_at")
        }

        logger.info(f"Returning analysis for attachment {attachment_id}")

        return json.loads(json.dumps(result, default=decimal_default))

    except Exception as e:
        logger.error(f"getResumeAnalysis failed: {str(e)}")
        raise e
