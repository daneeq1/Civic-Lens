# Agency Progress Update - Quick Start Guide

## For Agencies: How to Submit Progress Updates

This guide provides step-by-step instructions for agencies to submit progress updates on reported civic issues through CivicLens.

## Overview

When citizens report issues (potholes, sanitation problems, utility failures, etc.), agencies can now provide real-time progress updates. These updates are displayed directly in the app so citizens can track the status of their reports.

## Status Options Available

When submitting an update, choose from these statuses:

| Status | When to Use | Example |
| --- | --- | --- |
| **Received** | Issue has been logged in your system | "Issue logged in our system on May 18, 2026" |
| **Reviewing** | Your team is analyzing the issue | "Our technical team is inspecting the facility" |
| **In Progress** | Active work is being done | "Repair work underway, 60% complete" |
| **Completed** | Work is finished | "Pothole repaired successfully" |
| **On Hold** | Issue is paused temporarily | "Waiting for parts to arrive from supplier" |

## Submitting an Update

### Required Information

- **Agency Name**: Your agency (auto-filled)
- **Status**: Current status of the work
- **Message**: Brief update about what's being done (2-500 characters)

### Optional Information

- **Contact Person**: Name of person handling the issue
- **Contact Phone**: Phone number for follow-up
- **Contact Email**: Email for correspondence
- **Completion %**: How much work is done (0-100%)
- **Est. Completion Date**: When work should be finished (YYYY-MM-DD format)
- **Attachments**: Photos, inspection reports, etc.

## Example Updates

### Example 1 - Road Maintenance

```text
Agency: Roads and Highways Authority
Status: In Progress
Message: We have assessed the pothole on Main Street. 
         Repairs are underway and should be completed by June 15.
Completion: 65%
Contact: John Owusu, +233 302 123456
Est. Date: 2026-06-15
```

### Example 2 - Sanitation Issue

```text
Agency: Metro Sanitation Services
Status: Received
Message: We have received your report about improper waste disposal 
         at the market. Our team will conduct an inspection this week.
Contact: Mary Boateng, mary@metosan.gov.gh
Est. Date: 2026-06-20
```

### Example 3 - Water Supply

```text
Agency: Water Authority
Status: Completed
Message: We have repaired the burst water pipe on Forest Road. 
         Water supply has been restored to the area.
Completion: 100%
Contact: Engineer Ahmed Hassan, +233 500 654321
```

## Submission Methods

### Via CivicLens Web Portal (Recommended)

1. Log in with your agency credentials
2. Go to "Issues Assigned to Us" or search for an issue
3. Click "Submit Update"
4. Fill in the form
5. Click "Submit"

### Via REST API

```bash
curl -X POST https://api.civiclens.gov.gh/api/issues/{issueId}/agency-updates \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_AGENCY_TOKEN" \
  -d '{
    "agencyId": "roads_dept_001",
    "agencyName": "Roads and Highways Authority",
    "status": "in_progress",
    "message": "Repairs underway on Main Street pothole.",
    "contactPerson": "John Owusu",
    "contactPhone": "+233 302 123456",
    "estimatedCompletionPercentage": 0.65,
    "estimatedCompletionDate": "2026-06-15"
  }'
```

## Best Practices

### Do's

- ✓ Be clear and specific in your message
- ✓ Update frequently (at least weekly)
- ✓ Provide realistic completion percentages
- ✓ Include contact person when possible
- ✓ Use appropriate status transitions
- ✓ Attach photos showing progress
- ✓ Provide estimated completion dates

### Don'ts

- ✗ Don't use offensive language
- ✗ Don't make promises you can't keep
- ✗ Don't ignore issues without updates
- ✗ Don't provide incomplete information
- ✗ Don't send duplicate updates
- ✗ Don't mislead citizens about completion

## Status Transition Examples

### Typical workflow

```text
Received → Reviewing → In Progress → Completed
```

### If delayed

```text
Received → Reviewing → In Progress → On Hold → In Progress → Completed
```

### If more info needed

```text
Received → Reviewing → On Hold (waiting for more info) → Reviewing → In Progress → Completed
```

## What Citizens See

When you submit an update, citizens see:

1. Your agency name with current status
2. Progress percentage (if provided)
3. Your message with styling
4. Estimated completion date
5. Contact information for follow-up
6. Your update timestamp

### Example Display

```text
┌─────────────────────────────────────┐
│ 🔵 Roads Authority - In Progress 65%│
├─────────────────────────────────────┤
│ We are currently repairing the      │
│ pothole on Main Street. The work is │
│ proceeding as scheduled.            │
│                                     │
│ Contact: John Owusu                 │
│ Phone: +233 302 123456              │
│ Est. Completion: June 15, 2026      │
│                                     │
│ Updated May 18, 2026 • 2:30 PM     │
└─────────────────────────────────────┘
```

## Tips for Better Communication

### 1. Be Specific

- ❌ "Working on it"
- ✅ "Inspecting the drainage system and planning repairs"

### 2. Provide Timeline

- ❌ "Will complete soon"
- ✅ "Estimated completion: June 20, 2026 (2-3 weeks)"

### 3. Explain Status Changes

- ❌ Status changed to "On Hold"
- ✅ "Status: On Hold - Waiting for replacement parts from supplier"

### 4. Include Progress

- ❌ Just give percentage
- ✅ "65% complete - Foundation work done, now installing new fixtures"

### 5. Offer Contact Info

- Include name and phone of person handling issue
- Respond to follow-up questions quickly

## Frequency Guidelines

| Status | Update Frequency |
| --- | --- |
| Received | Within 2 days |
| Reviewing | Within 1 week |
| In Progress | Every 2-3 days |
| On Hold | When status changes |
| Completed | Immediately upon completion |

## Common Questions

**Q: Can I edit an update after submitting?**
A: Yes, you can edit any previous update through the portal.

**Q: Can I delete an update?**
A: Updates cannot be deleted but can be edited or replaced with a new status.

**Q: How many updates can I submit?**
A: As many as needed. Update frequently for best citizen engagement.

**Q: What if the issue is not my agency's responsibility?**
A: Contact the correct agency or submit an update noting the transfer.

**Q: Are my updates sent to other agencies too?**
A: No, each agency submits updates independently. Multi-agency issues are handled separately.

## Technical Support

For API or technical issues:

- Email: <agencies@civiclens.gov.gh>
- Phone: +233 XXX XXX XXXX
- Portal: <https://agencies.civiclens.gov.gh/support>

## Response Metrics

Your agency's metrics will be tracked:

- Average response time
- Update frequency
- Resolution rate
- Citizens satisfaction

These metrics help build public trust in your agency.

---

**Remember**: Timely and transparent communication builds citizen trust and confidence in government institutions.

Last Updated: May 2026
