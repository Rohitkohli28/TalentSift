# Entity Relationship Diagram — TalentSift

## Entities & Relationships

```
┌──────────────────────┐
│        USER          │
├──────────────────────┤
│ _id      : ObjectId  │
│ name     : String    │
│ email    : String    │ ◄── unique
│ password : String    │ ◄── bcrypt hashed
│ role     : String    │
│ createdAt: Date      │
└──────────┬───────────┘
           │
           │ 1:N (postedBy)
           ▼
┌──────────────────────────┐
│          JOB             │
├──────────────────────────┤
│ _id              : ObjId │
│ title            : String│
│ description      : String│
│ requiredSkills   : [Str] │
│ experienceRequired: Num  │
│ deadline         : Date  │
│ status           : String│ ◄── Active | Closed
│ postedBy         : ObjId │ ──► ref: User
│ createdAt        : Date  │
└──────────┬───────────────┘
           │
           │ 1:N (jobId)
           ▼
┌──────────────────────────┐
│       CANDIDATE          │
├──────────────────────────┤
│ _id            : ObjId   │
│ name           : String  │
│ email          : String  │
│ phone          : String  │
│ linkedIn       : String  │
│ skills         : [String]│
│ experienceYears: Number  │
│ education      : String  │
│ certifications : [String]│
│ resumeURL      : String  │
│ matchScore     : Number  │ ◄── 0-100
│ matchedSkills  : [String]│
│ missingSkills  : [String]│
│ status         : String  │ ◄── Pending|Shortlisted|Rejected|On Hold
│ jobId          : ObjId   │ ──► ref: Job
│ createdAt      : Date    │
└──────────────────────────┘
```

## Relationships Summary

| Relationship | Type | Description |
|---|---|---|
| User → Job | 1:N | One HR user posts many jobs |
| Job → Candidate | 1:N | One job has many applicants |

## Indexes
- `User.email` — unique index
- `Candidate.jobId` — regular index for efficient lookups
- `Candidate.matchScore` — regular index for sorting
