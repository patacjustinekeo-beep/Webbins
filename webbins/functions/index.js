// Daily Firestore backup to Cloud Storage. Needs the Blaze plan.
// Setup: create a bucket (e.g. gs://webbins-3a31c-backups) and give the default compute service account
// the roles "Cloud Datastore Import Export Admin" and "Storage Admin" on it. Then: firebase deploy --only functions
import { onSchedule } from "firebase-functions/v2/scheduler";
import { v1 } from "@google-cloud/firestore";
const client = new v1.FirestoreAdminClient();
export const dailyBackup = onSchedule("every day 03:00", async () => {
  const project = process.env.GCLOUD_PROJECT;
  await client.exportDocuments({ name: client.databasePath(project, "(default)"), outputUriPrefix: `gs://${project}-backups/${new Date().toISOString().slice(0, 10)}`, collectionIds: [] });
});
