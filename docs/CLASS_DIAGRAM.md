# Class Diagram — TalentSift

## Server-Side Models

```
┌─────────────────────────┐
│      «Model» User       │
├─────────────────────────┤
│ + name: String          │
│ + email: String         │
│ + password: String      │
│ + role: String          │
├─────────────────────────┤
│ + comparePassword()     │
│ + pre('save') → hash    │
└─────────────────────────┘

┌─────────────────────────┐
│      «Model» Job        │
├─────────────────────────┤
│ + title: String         │
│ + description: String   │
│ + requiredSkills: [Str] │
│ + experienceRequired: # │
│ + deadline: Date        │
│ + status: String        │
│ + postedBy: → User      │
└─────────────────────────┘

┌─────────────────────────┐
│  «Model» Candidate      │
├─────────────────────────┤
│ + name: String          │
│ + email: String         │
│ + phone: String         │
│ + linkedIn: String      │
│ + skills: [String]      │
│ + experienceYears: #    │
│ + education: String     │
│ + certifications: [Str] │
│ + resumeURL: String     │
│ + matchScore: Number    │
│ + matchedSkills: [Str]  │
│ + missingSkills: [Str]  │
│ + status: String        │
│ + jobId: → Job          │
└─────────────────────────┘
```

## Utility Classes

```
┌───────────────────────────────┐
│       «Utility» nlpParser    │
├───────────────────────────────┤
│ + parseResume(filePath)       │
│ + extractSkills(text)         │
│ + extractExperience(text)     │
│ + extractEducation(text)      │
│ + extractEmail(text)          │
│ + extractPhone(text)          │
│ + extractName(text)           │
│ + extractCertifications(text) │
│ + extractLinkedIn(text)       │
└───────────────────────────────┘

┌───────────────────────────────┐
│       «Utility» scorer       │
├───────────────────────────────┤
│ + scoreCandidate(job, cand)   │
│   → { matchScore,            │
│       matchedSkills,          │
│       missingSkills }         │
└───────────────────────────────┘
```

## Controllers

| Controller | Methods |
|---|---|
| `authController` | register, login, getMe |
| `jobController` | createJob, getJobs, getJobById, updateJob, deleteJob |
| `candidateController` | uploadResume, getCandidates, getCandidateById, updateCandidateStatus, exportCandidatesCSV |
| `dashboardController` | getDashboardStats |
