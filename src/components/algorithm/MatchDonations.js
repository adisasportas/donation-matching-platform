import { collection, getDocs, getFirestore } from 'firebase/firestore';

const SAME_DISTRICT_POINTS = 10;

const normalize = (value) =>
  String(value ?? '')
    .trim()
    .toLowerCase();

/**
 * Scores how well a donation fits an organization.
 * Category is already matched before scoring, so the score ranks candidates within a category.
 */
export function calculateMatchScore(org, donation) {
  let score = 0;
  if (org.district && normalize(donation.district) === normalize(org.district)) {
    score += SAME_DISTRICT_POINTS;
  }
  return score;
}

/**
 * Pure matching logic: for every organization and every category it requests,
 * picks the best-scoring donation in that category (first one wins on a tie).
 */
export function computeMatches(organizations, donations) {
  return organizations.map((org) => {
    const requested = Array.isArray(org.donationRequest) ? org.donationRequest : [];
    const bestPerCategory = new Map();

    for (const category of requested) {
      const key = normalize(category);
      if (!key || bestPerCategory.has(key)) continue;

      let best = null;
      for (const donation of donations) {
        if (normalize(donation.category) !== key) continue;
        const score = calculateMatchScore(org, donation);
        if (!best || score > best.score) {
          best = { organization: org, donor: donation, score };
        }
      }
      if (best) bestPerCategory.set(key, best);
    }

    const matches = [...bestPerCategory.values()];
    return { org, matches, bestMatch: matches };
  });
}

async function fetchCollection(db, name) {
  const snapshot = await getDocs(collection(db, name));
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

/** Loads organizations and donations from Firestore and matches them. */
export async function matchDonations() {
  const db = getFirestore();
  const [organizations, donations] = await Promise.all([
    fetchCollection(db, 'Associations'),
    fetchCollection(db, 'DataDonations'),
  ]);
  return computeMatches(organizations, donations);
}
