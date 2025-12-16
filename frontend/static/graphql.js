// // GraphQL Queries
// window.GRAPHQL_QUERIES = {
//     GET_SYSTEM_HEALTH: `
//         query GetSystemHealth {
//             getSystemHealth {
//                 status
//                 totalResumes
//                 processedResumes
//                 successRate
//                 lastProcessedAt
//             }
//         }
//     `,
    
//     LIST_RESUMES: `
//         query ListResumes {
//             listResumes {
//                 id
//                 filename
//                 contentType
//                 size
//                 processingStatus
//                 createdAt
//             }
//         }
//     `,
    
//     GET_RESUME_ANALYSIS: `
//         query GetResumeAnalysis($attachmentId: String!) {
//             getResumeAnalysis(attachmentId: $attachmentId) {
//                 id
//                 candidate_name
//                 experience_years
//                 experience_level
//                 overall_score
//                 skill_diversity
//                 fit_assessment
//                 key_skills
//                 top_strengths
//                 top_recommendations
//                 summary
//                 created_at
//             }
//         }
//     `,
    
//     // TRIGGER_S3_MONITOR: `
//     //     mutation TriggerS3Monitor {
//     //         triggerS3Monitor {
//     //             message
//     //             filesProcessed
//     //         }
//     //     }
//     // `,
//     TRIGGER_S3_MONITOR: `
//     mutation TriggerS3Monitor {
//         triggerS3Monitor {
//             message
//             newFilesFound
//             processedFiles
//         }
//     }
// `,

    
//     PROCESS_RESUME: `
//         mutation ProcessResume($s3Key: String!) {
//             processResume(s3Key: $s3Key) {
//                 message
//                 status
//             }
//         }
//     `
// };

// // Working GraphQL client for AppSync
// class GraphQLClient {
//     constructor() {
//         this.endpoint = window.AWS_CONFIG.graphqlEndpoint;
//     }

//     async query(query, variables = {}) {
//         const token = authService.getIdToken();
//         if (!token) {
//             throw new Error('Not authenticated');
//         }

//         const response = await fetch(this.endpoint, {
//             method: 'POST',
//             headers: {
//                 'Content-Type': 'application/json',
//                 'Authorization': token
//             },
//             body: JSON.stringify({
//                 query,
//                 variables
//             })
//         });

//         const result = await response.json();
        
//         if (result.errors) {
//             console.error('GraphQL Error:', result.errors);
//             throw new Error(result.errors[0].message);
//         }
        
//         return result.data;
//     }

//     async mutation(mutation, variables = {}) {
//         return this.query(mutation, variables);
//     }
// }

// // Initialize GraphQL client
// const graphqlClient = new GraphQLClient();

// // Working API service functions
// window.apiService = {
//     async getSystemHealth() {
//         try {
//             const data = await graphqlClient.query(window.GRAPHQL_QUERIES.GET_SYSTEM_HEALTH);
//             return data.getSystemHealth;
//         } catch (error) {
//             console.error('Error fetching system health:', error);
//             throw error;
//         }
//     },

//     // async listResumes() {
//     //     try {
//     //         const data = await graphqlClient.query(window.GRAPHQL_QUERIES.LIST_RESUMES);
//     //         return data.listResumes || [];
//     //     } catch (error) {
//     //         console.error('Error fetching resumes:', error);
//     //         throw error;
//     //     }
//     // },
//        async listResumes() {
//             try {
//                 const query = `
//                     query {
//                         listResumes {
//                             id
//                             filename
//                             contentType
//                             size
//                             processingStatus
//                             createdAt
//                         }

//                         listResumeAnalyses {
//                             parsed_resume_id
//                             candidate_name
//                             experience_years
//                             experience_level
//                             overall_score
//                             skill_diversity
//                             fit_assessment
//                             key_skills
//                             top_strengths
//                             top_recommendations
//                             summary
//                             created_at
//                         }
//                     }
//                 `;

//                 const data = await graphqlClient.query(query);

//                 const resumeList = data.listResumes || [];
//                 const analysisList = data.listResumeAnalyses || [];

//                 // Map analysis by parsed_resume_id
//                 const analysisMap = {};
//                 analysisList.forEach(a => {
//                     analysisMap[a.parsed_resume_id] = a;
//                 });

//                 // Merge analysis into resume records
//                 return resumeList.map(r => ({
//                     ...r,
//                     analysis: analysisMap[r.id] || null
//                 }));

//             } catch (error) {
//                 console.error('Error fetching resumes:', error);
//                 throw error;
//             }
//         },

//     async getResumeAnalysis(attachmentId) {
//         try {
//             const data = await graphqlClient.query(
//                 window.GRAPHQL_QUERIES.GET_RESUME_ANALYSIS,
//                 { attachmentId }
//             );
//             return data.getResumeAnalysis;
//         } catch (error) {
//             console.error('Error fetching resume analysis:', error);
//             throw error;
//         }
//     },

//     async triggerS3Monitor() {
//         try {
//             const data = await graphqlClient.mutation(window.GRAPHQL_QUERIES.TRIGGER_S3_MONITOR);
//             return data.triggerS3Monitor;
//         } catch (error) {
//             console.error('Error triggering S3 monitor:', error);
//             throw error;
//         }
//     },

//     async listParsedResumes() {
//         try {
//             const query = `
//                 query ListParsedResumes {
//                     listParsedResumes {
//                         id
//                         attachmentId
//                         attachment_id
//                         parsingStatus
//                         createdAt
//                     }
//                 }
//             `;
            
//             const data = await graphqlClient.query(query);
//             return data.listParsedResumes;
//         } catch (error) {
//             console.error('Error fetching parsed resumes:', error);
//             throw error;
//         }
//     },

//     async listResumeAnalyses() {
//         try {
//             const query = `
//                 query ListResumeAnalyses {
//                     listResumeAnalyses {
//                         id
//                         parsed_resume_id
//                         candidate_name
//                         experience_years
//                         experience_level
//                         overall_score
//                         skill_diversity
//                         fit_assessment
//                         key_skills
//                         strengths
//                         recommendations
//                         detailed_summary
//                         key_achievements
//                         education
//                         certifications
//                         skill_breakdown
//                         total_skills
//                         extraction_confidence
//                         created_at
//                     }
//                 }
//             `;
            
//             const data = await graphqlClient.query(query);
//             return data.listResumeAnalyses;
//         } catch (error) {
//             console.error('Error fetching resume analyses:', error);
//             throw error;
//         }
//     },

//     async processResume(s3Key) {
//         try {
//             const data = await graphqlClient.mutation(
//                 window.GRAPHQL_QUERIES.PROCESS_RESUME,
//                 { s3Key }
//             );
//             return data.processResume;
//         } catch (error) {
//             console.error('Error processing resume:', error);
//             throw error;
//         }
//     }
// };


// // =======================
// // GraphQL Queries
// // =======================
// window.GRAPHQL_QUERIES = {
//     GET_SYSTEM_HEALTH: `
//         query GetSystemHealth {
//             getSystemHealth {
//                 status
//                 totalResumes
//                 processedResumes
//                 successRate
//                 lastProcessedAt
//             }
//         }
//     `,

//     // We keep this simple list for other uses (if any),
//     // but dashboard will use DASHBOARD_DATA below.
//     LIST_RESUMES: `
//         query ListResumes {
//             listResumes {
//                 id
//                 filename
//                 contentType
//                 size
//                 processingStatus
//                 createdAt
//                 downloadUrl
//             }
//         }
//     `,

//     // Main dashboard query: joins resumes + parsed resumes + analyses
//     DASHBOARD_DATA: `
//         query DashboardData {
//             listResumes {
//                 id
//                 filename
//                 contentType
//                 size
//                 processingStatus
//                 createdAt
//                 downloadUrl
//             }

//             listParsedResumes {
//                 id
//                 attachmentId
//             }

//             listResumeAnalyses {
//                 id
//                 parsed_resume_id
//                 candidate_name
//                 experience_years
//                 experience_level
//                 overall_score
//                 skill_diversity
//                 fit_assessment
//                 key_skills
//                 top_strengths
//                 top_recommendations
//                 summary: detailed_summary
//                 created_at
//             }
//         }
//     `,

//     GET_RESUME_ANALYSIS: `
//         query GetResumeAnalysis($attachmentId: ID!) {
//             getResumeAnalysis(attachmentId: $attachmentId) {
//                 id
//                 candidate_name
//                 experience_years
//                 experience_level
//                 overall_score
//                 skill_diversity
//                 fit_assessment
//                 key_skills
//                 top_strengths
//                 top_recommendations
//                 summary
//                 created_at
//             }
//         }
//     `,

//     TRIGGER_S3_MONITOR: `
//         mutation TriggerS3Monitor {
//             triggerS3Monitor {
//                 success
//                 message
//                 newFilesFound
//                 processedFiles
//             }
//         }
//     `,

//     PROCESS_RESUME: `
//         mutation ProcessResume($s3Key: String!) {
//             processResume(s3Key: $s3Key) {
//                 success
//                 message
//                 attachmentId
//                 filesProcessed
//             }
//         }
//     `
// };

// // =======================
// // GraphQL Client
// // =======================

// class GraphQLClient {
//     constructor() {
//         this.endpoint = window.AWS_CONFIG.graphqlEndpoint;
//     }

//     async query(query, variables = {}) {
//         const token = authService.getIdToken();
//         if (!token) {
//             throw new Error('Not authenticated');
//         }

//         const response = await fetch(this.endpoint, {
//             method: 'POST',
//             headers: {
//                 'Content-Type': 'application/json',
//                 'Authorization': token
//             },
//             body: JSON.stringify({
//                 query,
//                 variables
//             })
//         });

//         const result = await response.json();

//         if (result.errors) {
//             console.error('GraphQL Error:', result.errors);
//             throw new Error(result.errors[0].message);
//         }

//         return result.data;
//     }

//     async mutation(mutation, variables = {}) {
//         return this.query(mutation, variables);
//     }
// }

// // Initialize GraphQL client
// const graphqlClient = new GraphQLClient();

// // =======================
// // API Service
// // =======================

// window.apiService = {
//     // ---------- System Health ----------
//     async getSystemHealth() {
//         try {
//             const data = await graphqlClient.query(window.GRAPHQL_QUERIES.GET_SYSTEM_HEALTH);
//             return data.getSystemHealth;
//         } catch (error) {
//             console.error('Error fetching system health:', error);
//             throw error;
//         }
//     },


//     // ---------- Dashboard Resumes + Analysis (MAIN FUNCTION) ----------
//     async listResumes() {
//         try {
//             const data = await graphqlClient.query(window.GRAPHQL_QUERIES.DASHBOARD_DATA);

//             const resumes = data.listResumes || [];
//             const parsedResumes = data.listParsedResumes || [];
//             const analyses = data.listResumeAnalyses || [];

//             // Map parsed resume id by attachmentId
//             const parsedByAttachment = {};
//             parsedResumes.forEach(pr => {
//                 if (pr.attachmentId) {
//                     parsedByAttachment[pr.attachmentId] = pr.id;
//                 }
//             });

//             // Map analysis by parsed_resume_id
//             const analysisByParsedId = {};
//             analyses.forEach(a => {
//                 if (a.parsed_resume_id) {
//                     analysisByParsedId[a.parsed_resume_id] = a;
//                 }
//             });

//             // Attach analysis to each resume based on:
//             // Attachment.id -> ParsedResume.attachmentId -> ResumeInformation.parsed_resume_id
//             const enriched = resumes.map(resume => {
//                 const parsedId = parsedByAttachment[resume.id];
//                 const analysis = parsedId ? (analysisByParsedId[parsedId] || null) : null;

//                 return {
//                     ...resume,
//                     analysis
//                 };
//             });

//             return enriched;
//         } catch (error) {
//             console.error('Error fetching resumes with analysis:', error);
//             throw error;
//         }
//     },

//     // ---------- Single Resume Analysis (details modal) ----------
//     async getResumeAnalysis(attachmentId) {
//         try {
//             const data = await graphqlClient.query(
//                 window.GRAPHQL_QUERIES.GET_RESUME_ANALYSIS,
//                 { attachmentId }
//             );
//             return data.getResumeAnalysis;
//         } catch (error) {
//             console.error('Error fetching resume analysis:', error);
//             throw error;
//         }
//     },

//     // ---------- Trigger S3 Monitor ----------
//     async triggerS3Monitor() {
//         try {
//             const data = await graphqlClient.mutation(window.GRAPHQL_QUERIES.TRIGGER_S3_MONITOR);
//             return data.triggerS3Monitor;
//         } catch (error) {
//             console.error('Error triggering S3 monitor:', error);
//             throw error;
//         }
//     },

//     // ---------- Raw Parsed Resumes (if you ever need them) ----------
//     async listParsedResumes() {
//         try {
//             const query = `
//                 query ListParsedResumes {
//                     listParsedResumes {
//                         id
//                         attachmentId
//                         raw_text_s3_key
//                         text_length
//                         text_preview
//                         parsing_status
//                         createdAt
//                     }
//                 }
//             `;

//             const data = await graphqlClient.query(query);
//             return data.listParsedResumes || [];
//         } catch (error) {
//             console.error('Error fetching parsed resumes:', error);
//             throw error;
//         }
//     },

//     // ---------- Raw Resume Analyses (for admin/debug views) ----------
//     async listResumeAnalyses() {
//         try {
//             const query = `
//                 query ListResumeAnalyses {
//                     listResumeAnalyses {
//                         id
//                         parsed_resume_id
//                         candidate_name
//                         experience_years
//                         experience_level
//                         overall_score
//                         skill_diversity
//                         fit_assessment
//                         key_skills
//                         top_strengths
//                         top_recommendations
//                         summary
//                         key_achievements
//                         education
//                         certifications
//                         skill_breakdown
//                         total_skills
//                         extraction_confidence
//                         created_at
//                     }
//                 }
//             `;

//             const data = await graphqlClient.query(query);
//             return data.listResumeAnalyses || [];
//         } catch (error) {
//             console.error('Error fetching resume analyses:', error);
//             throw error;
//         }
//     },

//     // ---------- Manual processResume (if you ever use it) ----------
//     async processResume(s3Key) {
//         try {
//             const data = await graphqlClient.mutation(
//                 window.GRAPHQL_QUERIES.PROCESS_RESUME,
//                 { s3Key }
//             );
//             return data.processResume; // { success, message, attachmentId, filesProcessed }
//         } catch (error) {
//             console.error('Error processing resume:', error);
//             throw error;
//         }
//     }
// };
// // =======================
// // Additional Queries for Job Matching + Compare
// // =======================

// window.GRAPHQL_QUERIES.MATCH_JOB_DESCRIPTION = `
//     mutation MatchJobDescription($jobDescription: String!) {
//         matchJobDescription(jobDescription: $jobDescription) {
//             attachmentId
//             filename
//             candidate_name
//             overall_score
//             experience_years
//             experience_level
//             fit_assessment
//             match_score
//             matched_skills
//             missing_skills
//             reasoning
//         }
//     }
// `;

// window.GRAPHQL_QUERIES.COMPARE_RESUMES = `
//     query CompareResumes($leftId: ID!, $rightId: ID!, $jobDescription: String) {
//         compareResumes(leftId: $leftId, rightId: $rightId, jobDescription: $jobDescription) {
//             leftAttachmentId
//             rightAttachmentId
//             leftCandidateName
//             rightCandidateName
//             summary
//             betterFit
//             skillOverlap
//             uniqueSkillsLeft
//             uniqueSkillsRight
//             strengthsLeft
//             strengthsRight
//             notes
//         }
//     }
// `;
// // ---------- Job Description Matching ----------
// async matchJobDescription(jobDescription) {
//     try {
//         const data = await graphqlClient.mutation(
//             window.GRAPHQL_QUERIES.MATCH_JOB_DESCRIPTION,
//             { jobDescription }
//         );
//         return data.matchJobDescription || [];
//     } catch (error) {
//         console.error("Error matching job description:", error);
//         throw error;
//     }
// },

// // ---------- Compare Two Resumes ----------
// async compareResumes(leftId, rightId, jobDescription = "") {
//     try {
//         const data = await graphqlClient.query(
//             window.GRAPHQL_QUERIES.COMPARE_RESUMES,
//             { leftId, rightId, jobDescription }
//         );
//         return data.compareResumes;
//     } catch (error) {
//         console.error("Error comparing resumes:", error);
//         throw error;
//     }
// },




// =======================
// GraphQL Queries
// =======================
window.GRAPHQL_QUERIES = {
    GET_SYSTEM_HEALTH: `
        query GetSystemHealth {
            getSystemHealth {
                status
                totalResumes
                processedResumes
                successRate
                lastProcessedAt
            }
        }
    `,

    LIST_RESUMES: `
        query ListResumes {
            listResumes {
                id
                filename
                contentType
                size
                processingStatus
                createdAt
                downloadUrl
            }
        }
    `,

    DASHBOARD_DATA: `
        query DashboardData {
            listResumes {
                id
                filename
                contentType
                size
                processingStatus
                createdAt
                downloadUrl
            }

            listParsedResumes {
                id
                attachmentId
            }

            listResumeAnalyses {
                id
                parsed_resume_id
                candidate_name
                experience_years
                experience_level
                overall_score
                skill_diversity
                fit_assessment
                key_skills
                top_strengths
                top_recommendations
                summary: detailed_summary
                created_at
            }
        }
    `,

    GET_RESUME_ANALYSIS: `
        query GetResumeAnalysis($attachmentId: ID!) {
            getResumeAnalysis(attachmentId: $attachmentId) {
                id
                candidate_name
                experience_years
                experience_level
                overall_score
                skill_diversity
                fit_assessment
                key_skills
                top_strengths
                top_recommendations
                summary
                created_at
            }
        }
    `,

    TRIGGER_S3_MONITOR: `
        mutation TriggerS3Monitor {
            triggerS3Monitor {
                success
                message
                newFilesFound
                processedFiles
            }
        }
    `,

    PROCESS_RESUME: `
        mutation ProcessResume($s3Key: String!) {
            processResume(s3Key: $s3Key) {
                success
                message
                attachmentId
                filesProcessed
            }
        }
    `,

    // NEW: Job Description Matching
    MATCH_JOB_DESCRIPTION: `
        mutation MatchJobDescription($jobDescription: String!) {
            matchJobDescription(jobDescription: $jobDescription) {
                attachmentId
                filename
                candidate_name
                overall_score
                experience_years
                experience_level
                fit_assessment
                match_score
                matched_skills
                missing_skills
                reasoning
            }
        }
    `,

    // NEW: Compare Two Resumes
    COMPARE_RESUMES: `
        query CompareResumes($leftId: ID!, $rightId: ID!, $jobDescription: String) {
            compareResumes(leftId: $leftId, rightId: $rightId, jobDescription: $jobDescription) {
                leftAttachmentId
                rightAttachmentId
                leftCandidateName
                rightCandidateName
                summary
                betterFit
                skillOverlap
                uniqueSkillsLeft
                uniqueSkillsRight
                strengthsLeft
                strengthsRight
                notes
            }
        }
    `
};


// =======================
// GraphQL Client
// =======================

class GraphQLClient {
    constructor() {
        this.endpoint = window.AWS_CONFIG.graphqlEndpoint;
    }

    async query(query, variables = {}) {
        const token = authService.getIdToken();
        if (!token) throw new Error('Not authenticated');

        const response = await fetch(this.endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': token
            },
            body: JSON.stringify({ query, variables })
        });

        const result = await response.json();

        if (result.errors) {
            console.error("GraphQL Error:", result.errors);
            throw new Error(result.errors[0].message);
        }

        return result.data;
    }

    async mutation(mutation, variables = {}) {
        return this.query(mutation, variables);
    }
}

const graphqlClient = new GraphQLClient();


// =======================
// API SERVICES
// =======================

window.apiService = {

    // ---------- System Health ----------
    async getSystemHealth() {
        const data = await graphqlClient.query(window.GRAPHQL_QUERIES.GET_SYSTEM_HEALTH);
        return data.getSystemHealth;
    },

    // ---------- Dashboard Data ----------
    async listResumes() {
        const data = await graphqlClient.query(window.GRAPHQL_QUERIES.DASHBOARD_DATA);

        const resumes = data.listResumes || [];
        const parsedResumes = data.listParsedResumes || [];
        const analyses = data.listResumeAnalyses || [];

        const parsedByAttachment = {};
        parsedResumes.forEach(pr => parsedByAttachment[pr.attachmentId] = pr.id);

        const analysisByParsedId = {};
        analyses.forEach(a => analysisByParsedId[a.parsed_resume_id] = a);

        const enriched = resumes.map(resume => {
            const parsedId = parsedByAttachment[resume.id];
            const analysis = parsedId ? analysisByParsedId[parsedId] : null;
            return { ...resume, analysis };
        });

        return enriched;
    },

    // ---------- Single Resume Analysis ----------
    async getResumeAnalysis(attachmentId) {
        const data = await graphqlClient.query(
            window.GRAPHQL_QUERIES.GET_RESUME_ANALYSIS,
            { attachmentId }
        );
        return data.getResumeAnalysis;
    },

    // ---------- Trigger S3 Monitor ----------
    async triggerS3Monitor() {
        const data = await graphqlClient.mutation(window.GRAPHQL_QUERIES.TRIGGER_S3_MONITOR);
        return data.triggerS3Monitor;
    },

    // ---------- Parsed Resumes ----------
    async listParsedResumes() {
        const query = `
            query {
                listParsedResumes {
                    id
                    attachmentId
                    raw_text_s3_key
                    text_length
                    text_preview
                    parsing_status
                    createdAt
                }
            }
        `;
        const data = await graphqlClient.query(query);
        return data.listParsedResumes;
    },

    // ---------- Resume Analyses ----------
    async listResumeAnalyses() {
        const query = `
            query {
                listResumeAnalyses {
                    id
                    parsed_resume_id
                    candidate_name
                    experience_years
                    experience_level
                    overall_score
                    skill_diversity
                    fit_assessment
                    key_skills
                    top_strengths
                    top_recommendations
                    summary
                    key_achievements
                    education
                    certifications
                    skill_breakdown
                    total_skills
                    extraction_confidence
                    created_at
                }
            }
        `;
        const data = await graphqlClient.query(query);
        return data.listResumeAnalyses;
    },

    // ---------- Manual Process ----------
    async processResume(s3Key) {
        const data = await graphqlClient.mutation(
            window.GRAPHQL_QUERIES.PROCESS_RESUME,
            { s3Key }
        );
        return data.processResume;
    },

    // ======================================================
    // 🔥 NEW FEATURES
    // ======================================================

    // ---------- Match Job Description ----------
    async matchJobDescription(jobDescription) {
        const data = await graphqlClient.mutation(
            window.GRAPHQL_QUERIES.MATCH_JOB_DESCRIPTION,
            { jobDescription }
        );
        return data.matchJobDescription;
    },

    // ---------- Compare Two Resumes ----------
    async compareResumes(leftId, rightId, jobDescription = "") {
        const data = await graphqlClient.query(
            window.GRAPHQL_QUERIES.COMPARE_RESUMES,
            { leftId, rightId, jobDescription }
        );
        return data.compareResumes;
    }
};
