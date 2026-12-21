# Agency Progress State Implementation Guide

## Overview

This guide explains how to implement the agency progress state feature in CivicLens, which allows various agencies to provide progress updates when citizens report issues.

## Data Models

### AgencyProgressUpdate Model

Located in `lib/models/agency_progress_model.dart`

```dart
class AgencyProgressUpdate {
  final String agencyId;           // Unique agency identifier
  final String agencyName;         // Display name of the agency
  final String status;             // Status: 'received', 'reviewing', 'in_progress', 'completed', 'on_hold'
  final String message;            // Update message
  final DateTime timestamp;        // When the update was provided
  final String? contactPerson;     // Agency contact person name
  final String? contactPhone;      // Agency contact phone number
  final String? contactEmail;      // Agency contact email
  final double? estimatedCompletionPercentage; // 0.0 to 1.0
  final String? estimatedCompletionDate;       // e.g., "2026-06-30"
  final List<String>? attachmentUrls;          // URLs to supporting documents/photos
}
```

### IssueModel Enhancement

The `IssueModel` now includes:

```dart
final List<AgencyProgressUpdate> agencyProgressUpdates;
```

## Feature Statuses

Each agency update can have one of the following statuses:

| Status | Color | Meaning |
| --- | --- | --- |
| `received` | Blue | Agency has received the issue |
| `reviewing` | Orange | Agency is reviewing the issue |
| `in_progress` | Amber | Agency is actively working on the issue |
| `completed` | Green | Agency has completed the work |
| `on_hold` | Red | Issue is on hold/paused |

## UI Components

### Display Location

Agency progress updates are displayed in the **Issue Detail Screen** above the comments section, but only if updates exist.

### Agency Progress Card

Each agency update is displayed as a card showing:

- Agency name with current status
- Completion percentage (if available)
- Update message
- Contact information (person, phone, email)
- Estimated completion date
- Update timestamp
- Visual progress bar

## Backend Integration

### API Endpoints Required

#### 1. Add Agency Progress Update

```bash
POST /api/issues/{issueId}/agency-updates
Content-Type: application/json
```

Request body:

```json
{
  "agencyId": "health_dept_001",
  "agencyName": "Health Department",
  "status": "in_progress",
  "message": "We are inspecting the sanitation facility",
  "contactPerson": "Dr. John Smith",
  "contactPhone": "+233 21 123 4567",
  "contactEmail": "john.smith@health.gov.gh",
  "estimatedCompletionPercentage": 0.65,
  "estimatedCompletionDate": "2026-06-15",
  "attachmentUrls": ["https://..."]
}
```

Response:

```json
{
  "success": true,
  "updateId": "update_123"
}
```

#### 2. Get Agency Progress Updates

```bash
GET /api/issues/{issueId}/agency-updates
```

Response:

```json
[
  {
    "agencyId": "health_dept_001",
    "agencyName": "Health Department",
    "status": "in_progress",
    "message": "We are inspecting the sanitation facility"
  }
]
```

#### 3. Update Agency Progress Update

```bash
PATCH /api/issues/{issueId}/agency-updates/{updateId}
Content-Type: application/json
```

Request body:

```json
{
  "status": "completed",
  "message": "Inspection completed. Recommendations provided.",
  "estimatedCompletionPercentage": 1.0
}
```

#### 4. Get Agency Updates by Status

```bash
GET /api/issues/{issueId}/agency-updates?status=in_progress
```

## Implementation Steps

### Step 1: Create API Collections

Create the following database structure:

```yaml
issues/
  {issueId}/
    agencyUpdates/
      {updateId}/
        agencyId: string
        agencyName: string
        status: string
        message: string
        timestamp: timestamp
        contactPerson: string
        contactPhone: string
        contactEmail: string
        estimatedCompletionPercentage: number
        estimatedCompletionDate: string
        attachmentUrls: array
```

### Step 2: Update IssueProvider

Add these methods to `lib/core/providers/issue_provider.dart`:

```dart
// Add agency progress update
Future<bool> addAgencyProgressUpdate(
  String issueId,
  AgencyProgressUpdate update,
) async {
  try {
    await _issueService.addAgencyProgressUpdate(issueId, update);
    // Refresh issue details to fetch new updates
    await getIssueDetails(issueId);
    return true;
  } catch (e) {
    AppLogger.error('Error adding agency progress update: $e');
    return false;
  }
}

// Watch agency updates in real-time
Stream<List<AgencyProgressUpdate>> watchAgencyUpdates(String issueId) {
  return _issueService.getAgencyProgressUpdates(issueId);
}
```

### Step 3: Create Agency Dashboard/Admin Interface

Create a new screen for agencies to submit updates:

```dart
// File: lib/features/agencies/screens/submit_update_screen.dart
class SubmitAgencyUpdateScreen extends StatefulWidget {
  final String issueId;
  
  const SubmitAgencyUpdateScreen({required this.issueId});
  
  @override
  State<SubmitAgencyUpdateScreen> createState() => _SubmitAgencyUpdateScreenState();
}

// Form fields:
// - Agency Name (dropdown or auto-filled)
// - Status (dropdown)
// - Message (text field)
// - Contact Person (text field)
// - Contact Phone (text field)
// - Contact Email (text field)
// - Estimated Completion % (slider)
// - Estimated Completion Date (date picker)
// - Attachments (file upload)
```

### Step 4: Add Notifications

Update notification system to alert citizens when agencies provide updates:

```dart
// Send notification when agency provides update
Future<void> _sendAgencyUpdateNotification(
  String issueId,
  AgencyProgressUpdate update,
) async {
  // Get issue to get reporter ID
  final issue = await getIssueDetails(issueId);
  if (issue == null) return;
  
  // Send notification
  await _notificationService.sendNotification(
    userId: issue.reporterId,
    title: '${update.agencyName} provided an update',
    body: update.message,
    data: {
      'issueId': issueId,
      'type': 'agency_update',
    },
  );
}
```

### Step 5: Add Real-time Streaming

Automatically update the UI when agency sends new updates:

```dart
// In IssueDetailScreen
Consumer<IssueProvider>(
  builder: (context, issueProvider, _) {
    return StreamBuilder<List<AgencyProgressUpdate>>(
      stream: issueProvider.watchAgencyUpdates(widget.issueId),
      builder: (context, snapshot) {
        if (snapshot.hasData) {
          return _AgencyProgressList(updates: snapshot.data ?? []);
        }
        return const SizedBox();
      },
    );
  },
)
```

## Database Schema

### Issues Collection

```yaml
issues/
  {issueId}/
    id: string
    title: string
    description: string
    status: string
    reporterId: string
    agencyProgressUpdates: array (will be populated from subcollection)
    createdAt: timestamp
    updatedAt: timestamp
```

### Agency Updates Subcollection

```yaml
issues/{issueId}/agencyUpdates/
  {updateId}/
    agencyId: string
    agencyName: string
    status: string (enum)
    message: string
    timestamp: timestamp
    contactPerson: string (optional)
    contactPhone: string (optional)
    contactEmail: string (optional)
    estimatedCompletionPercentage: number (0.0-1.0, optional)
    estimatedCompletionDate: string (optional)
    attachmentUrls: array (optional)
```

## Testing the Feature

### Manual Testing Checklist

- [ ] Add agency progress update via API
- [ ] Verify update displays in Issue Detail Screen
- [ ] Test all status types and verify colors
- [ ] Check contact information displays correctly
- [ ] Verify completion percentage progress bar displays
- [ ] Test with multiple agency updates
- [ ] Verify timestamps display correctly
- [ ] Test update without optional fields

### Test Data

```dart
final testUpdate = AgencyProgressUpdate(
  agencyId: 'roads_dept_001',
  agencyName: 'Roads and Highways Agency',
  status: 'in_progress',
  message: 'We are currently assessing the road condition and planning repairs.',
  timestamp: DateTime.now(),
  contactPerson: 'Mr. Kwame Asante',
  contactPhone: '+233 302 123456',
  contactEmail: 'kwame@roads.gov.gh',
  estimatedCompletionPercentage: 0.60,
  estimatedCompletionDate: '2026-07-31',
  attachmentUrls: [
    'https://example.com/photo1.jpg',
    'https://example.com/report.pdf',
  ],
);
```

## Security Considerations

### Agency Verification

- Only verified agencies can submit updates
- Implement role-based access control (RBAC)
- Agencies can only update their own agency's issues

### Data Validation

- Validate completion percentage (0.0-1.0)
- Validate status values
- Validate email format
- Validate phone number format
- Sanitize message text to prevent XSS

### Permissions

- Users can view updates for public issues
- Reporters get notifications for all updates
- Agencies can only modify their own updates

## Future Enhancements

1. **Agency Analytics**
   - Track agency response times
   - Response rate statistics
   - Popular status transitions

2. **Automated Updates**
   - Integration with agency management systems
   - Automatic status updates based on external data

3. **Two-Way Communication**
   - Reporters can reply to agency updates
   - Chat-like interface for communication

4. **Escalation**
   - Auto-escalate if no update for 7 days
   - Track escalation history

5. **Templates**
   - Pre-defined update messages for common scenarios
   - Quick update feature

6. **Multi-Language**
   - Support for multiple languages
   - Regional agency names and messages

## Files Modified and Created

### Created

- `lib/models/agency_progress_model.dart` - AgencyProgressUpdate model
- `lib/features/agencies/` - (future) Agency management screens

### Modified

- `lib/models/issue_model.dart` - Added agencyProgressUpdates field
- `lib/models/models.dart` - Exported AgencyProgressUpdate
- `lib/features/issues/screens/issue_detail_screen.dart` - Added agency updates display
- `lib/core/services/issue_service.dart` - Added agency update methods

## API Documentation

For complete API documentation for agencies, refer to:

- Backend API Documentation (to be provided separately)
- Agency Integration Guide (to be provided to registered agencies)

## Support

For implementation questions or issues:

1. Check this guide thoroughly
2. Review the test data examples
3. Contact the development team

---

Last Updated: May 2026
Version: 1.0
