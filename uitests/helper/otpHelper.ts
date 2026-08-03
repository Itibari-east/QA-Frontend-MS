import OTPAuth from 'otpauth';

export class OTPHelper {
  static generateOTP(
    totpSecret: string,
    issuer: string = 'Itibari',
    email: string = '',
    period = 30,
    timestamp = Date.now(),
  ): string {
    const totp = new OTPAuth.TOTP({
      issuer,
      label: email,
      algorithm: 'SHA1',
      digits: 6,
      period,
      secret: totpSecret,
    });

    return totp.generate({ timestamp });
  }

  static generateOTPCandidates(totpSecret: string, issuer: string = 'Itibari', email: string = ''): string[] {
    const now = Date.now();
    const candidates = new Set<string>();

    for (const period of [30, 300]) {
      for (const offset of [0, -1, 1]) {
        candidates.add(this.generateOTP(totpSecret, issuer, email, period, now + offset * period * 1000));
      }
    }

    return [...candidates];
  }

  static splitOTP(otp: string): string[] {
    return otp.split('');
  }

  static isValidOTPFormat(otp: string): boolean {
    return /^\d{6}$/.test(otp);
  }
}
