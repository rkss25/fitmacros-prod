import admin from 'firebase-admin';

function readArg(name) {
  const index = process.argv.indexOf(`--${name}`);
  if (index === -1) {
    return '';
  }

  return String(process.argv[index + 1] || '').trim();
}

function hasFlag(name) {
  return process.argv.includes(`--${name}`);
}

function printUsage() {
  console.log(`Usage:
  node scripts/set-admin-claim.mjs --email owner@example.com --role owner
  node scripts/set-admin-claim.mjs --uid firebaseUid --role owner
  node scripts/set-admin-claim.mjs --email owner@example.com --remove

Run from the functions directory in an authenticated Firebase/Google Cloud environment.
`);
}

const email = readArg('email');
const uidArg = readArg('uid');
const role = readArg('role') || 'owner';
const remove = hasFlag('remove');

if (!email && !uidArg) {
  printUsage();
  process.exitCode = 1;
} else {
  admin.initializeApp();

  const userRecord = uidArg
    ? await admin.auth().getUser(uidArg)
    : await admin.auth().getUserByEmail(email);
  const existingClaims = userRecord.customClaims || {};
  const nextClaims = { ...existingClaims };

  if (remove) {
    delete nextClaims.admin;
    delete nextClaims.adminRole;
    delete nextClaims.adminScopes;
  } else {
    nextClaims.admin = true;
    nextClaims.adminRole = role;
  }

  await admin.auth().setCustomUserClaims(userRecord.uid, nextClaims);

  console.log(JSON.stringify({
    uid: userRecord.uid,
    email: userRecord.email || email || '',
    admin: remove ? false : true,
    adminRole: remove ? '' : role,
  }, null, 2));
  console.log('Done. Sign out/in or use Refresh Access on /admin to refresh the ID token.');
}
