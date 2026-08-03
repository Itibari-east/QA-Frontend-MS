export function uniqueName(prefix: string): string {
  return `${prefix}_${Date.now()}`;
}

export function uniqueEmail(): string {
  return `qa.user.${Date.now()}@itibari.io`;
}

export type TestUser = {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  identificationNumber: string;
  companyIdentificationNumber: string;
};

export function uniqueTestUser(prefix = 'QA'): TestUser {
  const id = Date.now();

  return {
    firstName: prefix,
    lastName: `Automation ${id.toString().slice(-4)}`,
    email: `qa.user.${id}@itibari.io`,
    phoneNumber: `705${id.toString().slice(-6)}`,
    identificationNumber: `ID${id}`,
    companyIdentificationNumber: `CO${id}`,
  };
}
