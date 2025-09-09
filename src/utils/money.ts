export class Money {
  static toCents(n: number): number {
    if (isNaN(n)) return 0;
    return Math.round(n * 100);
  }

  static fromCents(c: number): number {
    if (isNaN(c)) return 0;
    return c / 100;
  }

  static format(cents: number, currency: string = 'USD'): string {
    if (isNaN(cents)) {
      cents = 0;
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(this.fromCents(cents));
  }
}
