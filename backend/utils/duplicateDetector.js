/**
 * duplicateDetector.js
 * Flags whether a new issue report is likely a duplicate of an existing,
 * unresolved report nearby — so 50 people reporting the same pothole become
 * 50 upvotes on one issue instead of 50 separate tickets.
 *
 * Logic: same category + within DUPLICATE_RADIUS_METERS + reported in the
 * last DUPLICATE_WINDOW_DAYS + not yet resolved.
 */

const DUPLICATE_RADIUS_METERS = 150;
const DUPLICATE_WINDOW_DAYS = 45;

// Haversine formula — distance between two lat/lng points in meters
function distanceMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function findPossibleDuplicates(newIssue, existingIssues) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - DUPLICATE_WINDOW_DAYS);

  return existingIssues
    .filter((issue) => {
      if (issue.status === "Resolved") return false;
      if (issue.category !== newIssue.category) return false;
      if (new Date(issue.createdAt) < cutoff) return false;
      const dist = distanceMeters(
        newIssue.location.lat, newIssue.location.lng,
        issue.location.lat, issue.location.lng
      );
      return dist <= DUPLICATE_RADIUS_METERS;
    })
    .map((issue) => ({
      _id: issue._id,
      title: issue.title,
      category: issue.category,
      upvoteCount: issue.upvotes.length,
      distanceMeters: Math.round(
        distanceMeters(newIssue.location.lat, newIssue.location.lng, issue.location.lat, issue.location.lng)
      ),
    }));
}

module.exports = { findPossibleDuplicates, distanceMeters };
