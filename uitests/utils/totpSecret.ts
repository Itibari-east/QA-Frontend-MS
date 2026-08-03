import { _database } from './database';

const TOTP_PERSON_ID = 5;

export async function getLoginTotpSecretOrCode() {
  if (process.env.ITIBARI_OTP_CODE) {
    return process.env.ITIBARI_OTP_CODE;
  }

  const database = new _database();

  try {
    return await database.getTotpSecretForPerson(TOTP_PERSON_ID);
  } finally {
    await database.close();
  }
}
